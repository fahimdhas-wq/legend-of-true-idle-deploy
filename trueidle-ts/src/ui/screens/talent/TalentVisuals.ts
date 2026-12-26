// TalentVisuals.ts — TS port of Kotlin ui/assets/SkillVisuals.kt.
//
// The Kotlin originals render 128x128 pixel-art emblem sprites. The TS asset set does
// not contain those sprites, so the screen renders the same 3-letter glyph codes with
// CSS instead. The accent mapping is mirrored exactly, but points at the local CSS
// variables declared on .talent-screen rather than at Compose GameColors.

const SKILL_CODES: Readonly<Record<string, string>> = {
  berserk: "BSK",
  nanite_heal: "NAN",
  support_overclock: "OVR",
  mana_rampage: "TMP",
  aegis_bastion: "AEG",
  arcane_enchant: "ARC",
  phoenix_protocol: "PHX",
  void_pulse: "VOD",
  struggle_hp: "HP+",
  struggle_def: "DEF",
  struggle_mana: "MP+",
  struggle_atk: "ATK",
  struggle_shield: "SHD",
};

const SKILL_ACCENTS: Readonly<Record<string, string>> = {
  berserk: "var(--talent-red)",
  nanite_heal: "var(--talent-green)",
  support_overclock: "var(--talent-gold)",
  mana_rampage: "var(--talent-mana)",
  aegis_bastion: "var(--talent-shield)",
  arcane_enchant: "var(--talent-neon)",
  phoenix_protocol: "var(--talent-gold)",
  void_pulse: "var(--talent-diamond)",
  struggle_hp: "var(--talent-red)",
  struggle_def: "var(--talent-neon)",
  struggle_mana: "var(--talent-mana)",
  struggle_atk: "var(--talent-gold)",
  struggle_shield: "var(--talent-shield)",
};

function normalizeId(talentId: string): string {
  return talentId.trim().toLowerCase();
}

/** SkillVisuals.codeFor. */
export function talentCode(talentId: string): string {
  const key = normalizeId(talentId);
  return SKILL_CODES[key] ?? key.slice(0, 3).toUpperCase();
}

/** SkillVisuals.accentFor, expressed as a CSS variable value. */
export function talentAccentVar(talentId: string): string {
  return SKILL_ACCENTS[normalizeId(talentId)] ?? "var(--talent-neon)";
}
