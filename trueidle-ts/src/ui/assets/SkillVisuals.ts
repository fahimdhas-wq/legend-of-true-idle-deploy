// SkillVisuals.ts — TS port of Kotlin ui/assets/SkillVisuals.kt.
// Single source of truth mapping all active combat skills and survival passives
// to their 128x128 sci-fi pixel-art emblem sprites, short codes and role colours.

import { colors } from "../theme";
import { glyphSpriteHTML, spriteImgHTML } from "./assetUrl";

const SKILL_FILES: Readonly<Record<string, string>> = {
  berserk: "img_skill_berserk.png",
  nanite_heal: "img_skill_nanite_heal.png",
  support_overclock: "img_skill_support_overclock.png",
  mana_rampage: "img_skill_mana_rampage.png",
  aegis_bastion: "img_skill_aegis_bastion.png",
  arcane_enchant: "img_skill_arcane_enchant.png",
  phoenix_protocol: "img_skill_phoenix_protocol.png",
  void_pulse: "img_skill_void_pulse.png",
  struggle_hp: "img_skill_struggle_hp.png",
  struggle_def: "img_skill_struggle_def.png",
  struggle_mana: "img_skill_struggle_mana.png",
  struggle_atk: "img_skill_struggle_atk.png",
  struggle_shield: "img_skill_struggle_shield.png",
};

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

/** Kotlin SkillVisuals.drawableFor — returns the asset file name, or null. */
export function skillDrawableFor(talentId: string): string | null {
  return SKILL_FILES[(talentId ?? "").trim().toLowerCase()] ?? null;
}

/** Kotlin SkillVisuals.codeFor. */
export function skillCodeFor(talentId: string): string {
  const key = (talentId ?? "").trim().toLowerCase();
  return SKILL_CODES[key] ?? talentId.slice(0, 3).toUpperCase();
}

/** Kotlin SkillVisuals.accentFor mapped onto the TS palette. */
export function skillAccentFor(talentId: string): string {
  switch ((talentId ?? "").trim().toLowerCase()) {
    case "berserk": return colors.hp;
    case "nanite_heal": return colors.success;
    case "support_overclock": return colors.credits;
    case "mana_rampage": return colors.mana;
    case "aegis_bastion": return colors.shield;
    case "arcane_enchant": return colors.chrome;
    case "phoenix_protocol": return colors.warn;
    case "void_pulse": return colors.diamonds;
    case "struggle_hp": return colors.hp;
    case "struggle_def": return colors.chrome;
    case "struggle_mana": return colors.mana;
    case "struggle_atk": return colors.warn;
    case "struggle_shield": return colors.shield;
    default: return colors.chrome;
  }
}

/** Kotlin SkillSprite with a glyph fallback when the talent has no sprite. */
export function skillSpriteHTML(talentId: string, size = 36, className = "skill-sprite"): string {
  const file = skillDrawableFor(talentId);
  if (file) return spriteImgHTML(file, talentId, size, className);
  return glyphSpriteHTML(skillCodeFor(talentId), size, className);
}
