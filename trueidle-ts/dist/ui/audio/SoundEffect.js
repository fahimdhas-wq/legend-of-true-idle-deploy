export const SOUND_EFFECT_TAG_CLASS = "sound-effect-tag";
export function soundEffectForTalent(talentId) {
    return {
        berserk: "SKILL_BERSERK",
        nanite_heal: "SKILL_NANITE_HEAL",
        support_overclock: "SKILL_SUPPORT_OVERCLOCK",
        mana_rampage: "SKILL_MANA_RAMPAGE",
        aegis_bastion: "SKILL_AEGIS_BASTION",
        arcane_enchant: "SKILL_ARCANE_ENCHANT",
        phoenix_protocol: "SKILL_PHOENIX_PROTOCOL",
        void_pulse: "SKILL_VOID_PULSE",
    }[talentId] ?? "TALENT_ACTIVATE";
}
export function soundEffectForWeaponSlot(slot) {
    const s = (slot ?? "").trim().toLowerCase();
    if (s === "blade")
        return "WEAPON_DAGGER_SLASH";
    if (s === "rifle")
        return "WEAPON_RIFLE_SHOT";
    if (s === "sidearm")
        return "WEAPON_MINIGUN_SHOT";
    return "WEAPON_UNARMED_STRIKE";
}
