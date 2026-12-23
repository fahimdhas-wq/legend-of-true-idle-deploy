// save_contract.rs — TrueIdle save envelope contract (Kotlin data/SaveRepository.kt truth)
//
// Kotlin envelope JSON:
//   {"format":"true-idle","schema":1,"savedWallMs":0,"crc32":"8 hex digits","payload":"<GameState JSON>"}
// The payload is camelCase JSON (Kotlin serialization defaults). The envelope CRC is the IEEE
// CRC-32 of the payload UTF-8 bytes, written as 8 lowercase hex digits.

use crate::model::GameState;
use serde::{Deserialize, Serialize};

pub const FORMAT: &str = "true-idle";
pub const CURRENT_SCHEMA: i32 = 1;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct SaveEnvelope {
    pub format: String,
    pub schema: i32,
    pub saved_wall_ms: i64,
    pub crc32: String,
    pub payload: String,
}

impl Default for SaveEnvelope {
    fn default() -> Self {
        Self {
            format: FORMAT.into(),
            schema: CURRENT_SCHEMA,
            saved_wall_ms: 0,
            crc32: String::new(),
            payload: String::new(),
        }
    }
}

/// Kotlin SaveRepository.crc: CRC32 of the payload as 8 lowercase hex digits.
pub fn crc_hex(text: &str) -> String {
    format!("{:08x}", crc32_of_ascii(text))
}

pub fn envelope_with_payload(payload: String, saved_wall_ms: i64, crc32: &str) -> SaveEnvelope {
    SaveEnvelope {
        format: FORMAT.into(),
        schema: CURRENT_SCHEMA,
        saved_wall_ms,
        crc32: crc32.to_string(),
        payload,
    }
}

/// Encode a GameState into the Kotlin envelope. `savedWallMs` comes from `state.meta.savedWallMs`
/// (the parameter is kept for callers that pass the same value; 0 falls back to state meta).
pub fn encode_save(state: &GameState, saved_wall_ms: i64) -> SaveEnvelope {
    let payload = serde_json::to_string(state).expect("save codec must serialize GameState");
    let crc = crc_hex(&payload);
    let wall = if saved_wall_ms != 0 { saved_wall_ms } else { state.meta.saved_wall_ms };
    envelope_with_payload(payload, wall, &crc)
}

/// Encode as the exact text stored/exported by Kotlin `exportText`.
pub fn encode_save_text(state: &GameState) -> String {
    serde_json::to_string(&encode_save(state, 0)).expect("save envelope must serialize")
}

/// Decode a parsed envelope into a GameState. Mirrors Kotlin decode: schema gate, CRC gate,
/// then payload decode. Future schemas are rejected; schema 0 payloads must go through
/// `decode_bytes`/migrations.
pub fn decode_save(envelope: &SaveEnvelope) -> Result<GameState, String> {
    if envelope.schema > CURRENT_SCHEMA {
        return Err(format!("save schema {} is newer than current {}", envelope.schema, CURRENT_SCHEMA));
    }
    if envelope.format != FORMAT {
        return Err(format!("save format mismatch: {}", envelope.format));
    }
    if envelope.crc32 != crc_hex(&envelope.payload) {
        return Err("save payload CRC mismatch".into());
    }
    let value: serde_json::Value = serde_json::from_str(&envelope.payload)
        .map_err(|e| format!("save payload decode error: {}", e))?;
    crate::migrations::apply(value, envelope.schema as i64)
}

/// Kotlin FileSaveRepository.decode: accepts an envelope with format "true-idle" or a bare legacy
/// GameState object (schema 0). Bare objects must look like a GameState (player/meta/lifetime).
pub fn decode_bytes(text: &str) -> Result<GameState, String> {
    let value: serde_json::Value = serde_json::from_str(text)
        .map_err(|e| format!("save is not valid JSON: {}", e))?;
    let obj = value.as_object().ok_or_else(|| "save root is not an object".to_string())?;
    if obj.get("format").and_then(|v| v.as_str()) == Some(FORMAT) {
        let envelope: SaveEnvelope = serde_json::from_value(value)
            .map_err(|e| format!("save envelope decode error: {}", e))?;
        return decode_save(&envelope);
    }
    let looks_like_state = obj.contains_key("player") || obj.contains_key("meta") || obj.contains_key("lifetime");
    if !looks_like_state {
        return Err("save has neither envelope format nor GameState fields".into());
    }
    // Bare legacy save: schema 0, full Kotlin migration chain + decode.
    crate::migrations::apply(value, 0)
        .map_err(|e| format!("legacy save payload decode error: {}", e))
}

pub fn checksum_ok(envelope: &SaveEnvelope) -> bool {
    envelope.crc32 == crc_hex(&envelope.payload)
}

/// IEEE CRC-32 over UTF-8 bytes.
pub fn crc32_of_ascii(text: &str) -> u32 {
    let bytes = text.as_bytes();
    let mut crc: u32 = 0xFFFF_FFFF;
    for &b in bytes {
        let mut c = (crc ^ b as u32) & 0xFFFF_FFFF;
        for _ in 0..8 {
            if c & 1 != 0 {
                c = (c >> 1) ^ 0xEDB8_8320;
            } else {
                c >>= 1;
            }
        }
        crc = c;
    }
    crc ^ 0xFFFF_FFFF
}

/// Compatibility intent on load (sanitizer hook).
/// Kotlin save load pipeline: raw migrations -> decode -> StateSanitizer -> ContentCatalog.reconcile.
/// Applies the current-schema repair steps too (training keys, slayer automation, forge, hierarchy, boot).
pub fn load_compatibility(payload_json: &str) -> Result<GameState, String> {
    crate::migrations::apply_and_load(payload_json, crate::migrations::CURRENT_SCHEMA)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn crc32_is_deterministic() {
        assert_eq!(crc32_of_ascii("hello"), crc32_of_ascii("hello"));
    }

    #[test]
    fn crc32_matches_known_ieee_vector() {
        // CRC-32("123456789") = 0xCBF43926 (standard IEEE check value)
        assert_eq!(crc32_of_ascii("123456789"), 0xCBF4_3926);
        assert_eq!(crc_hex("hello"), "3610a686");
    }

    #[test]
    fn crc32_differs_on_different_input() {
        assert_ne!(crc32_of_ascii("hello"), crc32_of_ascii("world"));
    }

    #[test]
    fn envelope_json_uses_kotlin_field_names() {
        let state = GameState::default();
        let env = encode_save(&state, 1_234_567_890);
        let json = serde_json::to_string(&env).unwrap();
        assert!(json.contains("\"format\":\"true-idle\""), "json={}", json);
        assert!(json.contains("\"savedWallMs\":1234567890"), "json={}", json);
        assert!(json.contains("\"crc32\":\""), "json={}", json);
        assert!(json.contains("\"payload\":\""), "json={}", json);
        assert!(!json.contains("payload_json"), "json={}", json);
        assert!(!json.contains("saved_wall_ms"), "json={}", json);
    }

    #[test]
    fn payload_uses_kotlin_camel_case_keys() {
        let state = GameState::default();
        let payload = serde_json::to_string(&state).unwrap();
        assert!(payload.contains("\"maxStageIndex\""), "payload={}", payload);
        assert!(!payload.contains("\"max_stage_index\""), "payload={}", payload);
        assert!(!payload.contains("achievement_progress_start"), "payload={}", payload);
    }

    #[test]
    fn encode_and_decode_keep_state() {
        let mut state = minimal_game_state(1_234_567_890);
        state.meta.saved_wall_ms = 1_234_567_890;
        let envelope = encode_save(&state, 1_234_567_890);
        assert_eq!(envelope.schema, CURRENT_SCHEMA);
        assert_eq!(envelope.format, "true-idle");
        assert!(checksum_ok(&envelope));
        let decoded = decode_save(&envelope).expect("round-trip must succeed");
        assert_eq!(decoded.meta.saved_wall_ms, 1_234_567_890);
        // text round-trip through decode_bytes
        let text = encode_save_text(&state);
        let decoded2 = decode_bytes(&text).expect("text round-trip must succeed");
        assert_eq!(decoded2.player.lvl, 1);
    }

    #[test]
    fn decode_rejects_bad_crc() {
        let state = minimal_game_state(0);
        let envelope = encode_save(&state, 0);
        let mut bad = envelope.clone();
        bad.crc32 = "00000000".into();
        assert!(!checksum_ok(&bad));
        assert!(decode_save(&bad).is_err());
    }

    #[test]
    fn decode_rejects_future_schema() {
        let state = minimal_game_state(0);
        let mut envelope = encode_save(&state, 0);
        envelope.schema = 99;
        assert!(decode_save(&envelope).is_err());
    }

    #[test]
    fn legacy_bare_state_is_accepted_with_block_renames() {
        let legacy = r#"{"player":{"lvl":7},"gathering":{"farmingLvl":3},"sanctified":{"faith":9}}"#;
        let state = decode_bytes(legacy).expect("legacy save must decode");
        assert_eq!(state.player.lvl, 7);
        assert_eq!(state.harvest.farming_lvl, 3);
        assert_eq!(state.essence.faith, 9);
        assert!(decode_bytes("{}").is_err());
    }

    fn minimal_game_state(saved_wall_ms: i64) -> GameState {
        let mut state = GameState::default();
        state.meta.saved_wall_ms = saved_wall_ms;
        state.meta.player_name = "Hero".into();
        state.monster = crate::model::Monster {
            name: "Cave Rat".into(),
            lvl: 1,
            hp: 82.5,
            max_hp: 82.5,
            shield: 0.0,
            max_shield: 0.0,
            damage: 10.5,
            armor: 1.5,
            tag: "Normal".into(),
            is_boss: false,
            gold_reward: 5,
            xp_reward: 15,
            kills_required: 1,
        };
        state
    }
}
