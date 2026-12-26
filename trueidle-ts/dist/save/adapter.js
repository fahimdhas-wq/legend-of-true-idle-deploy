// Browser save adapter (TypeScript) — Kotlin data/SaveRepository.kt truth.
// Envelope shape: { format: "true-idle", schema, savedWallMs, crc32: 8 hex digits, payload }
// Slots: "slot", "slot.prev", "slot.quarantine" in localStorage.
import { CURRENT_SCHEMA, SAVE_FORMAT } from "./migrations_config";
import { applyMigrations } from "./migrations";
export const FORMAT = SAVE_FORMAT;
export const SLOT = "slot";
export const PREV = "slot.prev";
export const QUARANTINE = "slot.quarantine";
export const SANDBOX_SLOT = "slot.sandbox";
export const SANDBOX_PREV = "slot.sandbox.prev";
export const SANDBOX_QUARANTINE = "slot.sandbox.quarantine";
const SLOTS_KEY = "trueidle_save_slots_v1";
const SANDBOX_ACTIVE_KEY = "trueidle_sandbox_active_v1";
function storage() {
    try {
        return typeof localStorage !== "undefined" ? localStorage : null;
    }
    catch {
        return null;
    }
}
export function slotsKey(slotId) {
    return `trueidle_save_slot_${slotId}_v1`;
}
export function crcHex(text) {
    return crc32OfUtf8(text).toString(16).padStart(8, "0");
}
/** Kotlin SaveRepository.crc: CRC32 of UTF-8 bytes as 8 lowercase hex digits. */
export function crc(text) {
    return crcHex(text);
}
export function encodeSave(state) {
    const payload = JSON.stringify(state);
    return {
        format: FORMAT,
        schema: CURRENT_SCHEMA,
        savedWallMs: state.meta.savedWallMs ?? 0,
        crc32: crcHex(payload),
        payload,
    };
}
export function exportText(state) {
    return JSON.stringify(encodeSave(state));
}
function hasFutureSchema(raw) {
    try {
        const root = JSON.parse(raw);
        if (!root || root.format !== FORMAT)
            return false;
        if (typeof root.schema !== "number" || root.schema <= CURRENT_SCHEMA)
            return false;
        if (typeof root.payload !== "string" || typeof root.crc32 !== "string")
            return false;
        return root.crc32 === crcHex(root.payload);
    }
    catch {
        return false;
    }
}
function looksLikeGameState(root) {
    return "player" in root || "meta" in root || "lifetime" in root;
}
/** Decode raw save text: envelope (format "true-idle") or bare legacy GameState (schema 0). */
export function decodeRaw(raw) {
    if (raw == null)
        return null;
    try {
        const root = JSON.parse(raw);
        if (!root || typeof root !== "object" || Array.isArray(root))
            return null;
        if (root.format === FORMAT) {
            const env = root;
            if (typeof env.schema !== "number" || env.schema > CURRENT_SCHEMA)
                return null;
            if (typeof env.payload !== "string" || env.crc32 !== crcHex(env.payload))
                return null;
            const payload = JSON.parse(env.payload);
            if (!payload || typeof payload !== "object" || Array.isArray(payload))
                return null;
            return applyMigrations(payload, env.schema);
        }
        if (!looksLikeGameState(root))
            return null;
        return applyMigrations(root, 0);
    }
    catch {
        return null;
    }
}
function writeSlot(key, value) {
    storage()?.setItem(key, value);
}
function readSlot(key) {
    try {
        return storage()?.getItem(key) ?? null;
    }
    catch {
        return null;
    }
}
/** Encode, self-verify, then rotate the old valid main slot into prev. */
export function saveSave(state) {
    try {
        const raw = exportText(state);
        if (decodeRaw(raw) == null)
            return false;
        const old = readSlot(SLOT);
        if (old != null && decodeRaw(old) != null)
            writeSlot(PREV, old);
        writeSlot(SLOT, raw);
        const slots = loadSlots();
        const id = state.meta.bootCount;
        const slot = { id, name: state.meta.playerName, lastPlayedMs: Date.now(), playerName: state.meta.playerName };
        const existing = slots.findIndex((s) => s.id === id);
        if (existing >= 0)
            slots[existing] = slot;
        else
            slots.push(slot);
        writeSlot(SLOTS_KEY, JSON.stringify(slots));
        return true;
    }
    catch {
        return false;
    }
}
export function loadOutcome() {
    const main = readSlot(SLOT);
    if (main != null && hasFutureSchema(main)) {
        try {
            writeSlot(QUARANTINE, main);
        }
        catch {
            return { kind: "failed", reason: "SAVE_NEWER_VERSION_BACKUP_FAILED", raw: main };
        }
        return { kind: "failed", reason: "SAVE_NEWER_VERSION", raw: main };
    }
    const mainState = decodeRaw(main);
    if (mainState)
        return { kind: "ok", state: mainState };
    const prev = readSlot(PREV);
    const prevState = decodeRaw(prev);
    if (prevState)
        return { kind: "recovered", state: prevState, from: PREV };
    if (main == null && prev == null)
        return { kind: "empty" };
    const raw = main ?? prev;
    try {
        if (raw != null)
            writeSlot(QUARANTINE, raw);
    }
    catch { /* keep the original */ }
    return { kind: "failed", reason: "SAVE_UNREADABLE", raw };
}
export function loadSave() {
    const outcome = loadOutcome();
    return outcome.kind === "ok" || outcome.kind === "recovered" ? outcome.state : null;
}
// ─── Sandbox save slot (Kotlin SandboxSwitch.kt / SaveRepository) ───
// The sandbox is a completely separate slot. The normal slot is never written
// while the sandbox is active, and the sandbox slot is never written while it
// is inactive (except when the player explicitly copies the normal save).
/** Encode, self-verify, then rotate the old valid sandbox slot into its prev. */
export function saveSandboxSave(state) {
    try {
        const raw = exportText(state);
        if (decodeRaw(raw) == null)
            return false;
        const old = readSlot(SANDBOX_SLOT);
        if (old != null && decodeRaw(old) != null)
            writeSlot(SANDBOX_PREV, old);
        writeSlot(SANDBOX_SLOT, raw);
        return true;
    }
    catch {
        return false;
    }
}
export function loadSandboxOutcome() {
    const main = readSlot(SANDBOX_SLOT);
    if (main != null && hasFutureSchema(main)) {
        try {
            writeSlot(SANDBOX_QUARANTINE, main);
        }
        catch {
            return { kind: "failed", reason: "SAVE_NEWER_VERSION_BACKUP_FAILED", raw: main };
        }
        return { kind: "failed", reason: "SAVE_NEWER_VERSION", raw: main };
    }
    const mainState = decodeRaw(main);
    if (mainState)
        return { kind: "ok", state: mainState };
    const prev = readSlot(SANDBOX_PREV);
    const prevState = decodeRaw(prev);
    if (prevState)
        return { kind: "recovered", state: prevState, from: SANDBOX_PREV };
    if (main == null && prev == null)
        return { kind: "empty" };
    const raw = main ?? prev;
    try {
        if (raw != null)
            writeSlot(SANDBOX_QUARANTINE, raw);
    }
    catch { /* keep the original */ }
    return { kind: "failed", reason: "SAVE_UNREADABLE", raw };
}
export function loadSandboxSave() {
    const outcome = loadSandboxOutcome();
    return outcome.kind === "ok" || outcome.kind === "recovered" ? outcome.state : null;
}
/** Mirrors Kotlin `sandboxRepo.exists()`: true even when the file is unreadable. */
export function sandboxSaveExists() {
    return readSlot(SANDBOX_SLOT) != null
        || readSlot(SANDBOX_PREV) != null
        || readSlot(SANDBOX_QUARANTINE) != null;
}
export function deleteSandboxSave() {
    try {
        const s = storage();
        if (!s)
            return false;
        for (const key of [SANDBOX_SLOT, SANDBOX_PREV, SANDBOX_QUARANTINE])
            s.removeItem(key);
        return true;
    }
    catch {
        return false;
    }
}
/** Kotlin profileStore.isSandbox(): remembers which slot was active across reloads. */
export function isSandboxActive() {
    return readSlot(SANDBOX_ACTIVE_KEY) === "1";
}
export function setSandboxActive(active) {
    try {
        const s = storage();
        if (!s)
            return;
        if (active)
            s.setItem(SANDBOX_ACTIVE_KEY, "1");
        else
            s.removeItem(SANDBOX_ACTIVE_KEY);
    }
    catch {
        // Storage may be unavailable in a private or restricted context.
    }
}
/** Autosave/pagehide target: sandbox while active, normal slot otherwise. */
export function saveActiveState(state) {
    return isSandboxActive() ? saveSandboxSave(state) : saveSave(state);
}
/**
 * Boot loader: resumes the sandbox if it was active, otherwise the normal slot.
 * A sandbox that cannot be read falls back to the normal save instead of
 * trapping the player in a broken slot (Kotlin loadBootState).
 */
export function loadActiveOutcome() {
    if (isSandboxActive()) {
        const outcome = loadSandboxOutcome();
        if (outcome.kind === "ok" || outcome.kind === "recovered")
            return outcome;
        setSandboxActive(false);
    }
    return loadOutcome();
}
export function loadSlots() {
    try {
        const raw = readSlot(SLOTS_KEY);
        return raw ? JSON.parse(raw) : [];
    }
    catch {
        return [];
    }
}
export function importSave(json) {
    const state = decodeRaw(json);
    if (!state)
        return null;
    state.meta.bootCount = (state.meta.bootCount ?? 0) + 1;
    const slots = loadSlots();
    slots.push({ id: state.meta.bootCount, name: state.meta.playerName, lastPlayedMs: Date.now(), playerName: state.meta.playerName });
    writeSlot(SLOTS_KEY, JSON.stringify(slots));
    return state;
}
/** Export the live engine state (not the stored slot), matching Kotlin exportText(state). */
export function exportSave(state) {
    try {
        const live = state ?? loadSave();
        if (!live)
            return null;
        return exportText(live);
    }
    catch {
        return null;
    }
}
export function clearSave() {
    try {
        const s = storage();
        if (!s)
            return false;
        for (const key of [SLOT, PREV, QUARANTINE, SLOTS_KEY])
            s.removeItem(key);
        return true;
    }
    catch {
        return false;
    }
}
export function ensureEnvelope(parsed) {
    if (!parsed || typeof parsed !== "object")
        return null;
    const p = parsed;
    if (p.format === FORMAT && typeof p.payload === "string" && typeof p.crc32 === "string") {
        return p;
    }
    if (p.format === FORMAT && typeof p.payload_json === "string") {
        // Accept the earlier TS/Rust dev envelope shape and normalize it.
        return {
            format: FORMAT,
            schema: Number(p.schema ?? CURRENT_SCHEMA),
            savedWallMs: Number(p.saved_wall_ms ?? 0),
            crc32: crcHex(p.payload_json),
            payload: p.payload_json,
        };
    }
    if (typeof p.state !== "object" || p.state == null)
        return null;
    const payload = JSON.stringify(p.state);
    return { format: FORMAT, schema: CURRENT_SCHEMA, savedWallMs: 0, crc32: crcHex(payload), payload };
}
export function isValidEnvelope(envelope) {
    return crcOk(envelope) && schemaOk(envelope) && envelope.format === FORMAT;
}
export function crcOk(envelope) {
    return envelope.crc32 === crcHex(envelope.payload);
}
// IEEE CRC-32 over UTF-8 bytes, matching Kotlin java.util.zip.CRC32 and the Rust codec.
export function crc32OfUtf8(text) {
    const bytes = new TextEncoder().encode(text);
    let crc = 0xffffffff >>> 0;
    for (let i = 0; i < bytes.length; i++) {
        crc ^= bytes[i];
        for (let j = 0; j < 8; j++) {
            if ((crc & 1) !== 0) {
                crc = (crc >>> 1) ^ 0xedb88320;
            }
            else {
                crc = crc >>> 1;
            }
        }
    }
    return (crc ^ 0xffffffff) >>> 0;
}
export function schemaOk(envelope) {
    return envelope.schema === CURRENT_SCHEMA;
}
export function decodeSave(envelope) {
    if (!crcOk(envelope) || !schemaOk(envelope) || envelope.format !== FORMAT)
        return null;
    try {
        return JSON.parse(envelope.payload);
    }
    catch {
        return null;
    }
}
export const SAVE_MIGRATION_NOTE = "schema 1 envelope; bare legacy payloads migrate old block keys (schema 0 -> 1 partial)";
