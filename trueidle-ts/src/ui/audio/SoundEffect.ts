export type SoundEffectTag =
  | "NAV_COMBAT"
  | "NAV_TRAINING"
  | "NAV_CLASS"
  | "NAV_STATS"
  | "NAV_ARSENAL"
  | "NAV_SETTINGS"
  | "CLASS_DRAWER_TOGGLE"
  | "SUB_TAB_SWITCH"
  | "FILTER_CHIP"
  | "BOOT_LOGIN"
  | "LOADING_SURGE"
  | "LOADING_TICK"
  | "LOADING_COMPLETE"
  | "MODAL_CONFIRM"
  | "MODAL_DISMISS"
  | "CELEBRATION"
  | "FLOOR_STEP_BACK"
  | "FLOOR_STEP_NEXT"
  | "AUTO_ENGAGE"
  | "POTION_QUAFF"
  | "LOG_FILTER"
  | "LOG_CLEAR"
  | "WEAPON_DAGGER_SLASH"
  | "WEAPON_RIFLE_SHOT"
  | "WEAPON_MINIGUN_SHOT"
  | "WEAPON_RELOAD"
  | "WEAPON_UNARMED_STRIKE"
  | "WEAPON_CRIT_HIT"
  | "SHIELD_IMPACT"
  | "MONSTER_STRIKE"
  | "ENEMY_KILL"
  | "HARVEST_PLUCK"
  | "HARVEST_AUTO_TOGGLE"
  | "MINE_STRIKE"
  | "MINE_AUTO_TOGGLE"
  | "FORGE_HAMMER"
  | "FORGE_BATCH"
  | "ALCHEMY_BREW"
  | "ALCHEMY_BATCH"
  | "BEAST_SELECT"
  | "BEAST_FUSE"
  | "BEAST_SALVAGE"
  | "NECRO_SUMMON"
  | "TRAINING_PULSE"
  | "TRAINING_BULK"
  | "UPGRADE_BUY"
  | "SLAYER_REROLL"
  | "SLAYER_AUTO_RUN"
  | "SLAYER_COMPLETE"
  | "TALENT_ACTIVATE"
  | "TALENT_UPGRADE"
  | "SKILL_BERSERK"
  | "SKILL_NANITE_HEAL"
  | "SKILL_SUPPORT_OVERCLOCK"
  | "SKILL_MANA_RAMPAGE"
  | "SKILL_AEGIS_BASTION"
  | "SKILL_ARCANE_ENCHANT"
  | "SKILL_PHOENIX_PROTOCOL"
  | "SKILL_VOID_PULSE"
  | "EQUIP_GEAR"
  | "UNEQUIP_GEAR"
  | "WEAPON_SWAP"
  | "MERGE_GEAR"
  | "DISMANTLE_GEAR"
  | "SELL_COINS"
  | "REWARD_CLAIM"
  | "SETTING_TOGGLE"
  | "DEV_ACTION"
  | "UI_TAP";

export const SOUND_EFFECT_TAG_CLASS = "sound-effect-tag";

export function soundEffectForTalent(talentId: string): SoundEffectTag {
  return ({
    berserk: "SKILL_BERSERK",
    nanite_heal: "SKILL_NANITE_HEAL",
    support_overclock: "SKILL_SUPPORT_OVERCLOCK",
    mana_rampage: "SKILL_MANA_RAMPAGE",
    aegis_bastion: "SKILL_AEGIS_BASTION",
    arcane_enchant: "SKILL_ARCANE_ENCHANT",
    phoenix_protocol: "SKILL_PHOENIX_PROTOCOL",
    void_pulse: "SKILL_VOID_PULSE",
  } as const)[talentId] ?? "TALENT_ACTIVATE";
}

export function soundEffectForWeaponSlot(slot: string | null): SoundEffectTag {
  const s = (slot ?? "").trim().toLowerCase();
  if (s === "blade") return "WEAPON_DAGGER_SLASH";
  if (s === "rifle") return "WEAPON_RIFLE_SHOT";
  if (s === "sidearm") return "WEAPON_MINIGUN_SHOT";
  return "WEAPON_UNARMED_STRIKE";
}
