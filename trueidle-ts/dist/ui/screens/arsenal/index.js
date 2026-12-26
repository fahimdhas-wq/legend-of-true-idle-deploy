// Arsenal vocabulary (TS) — mirrors Kotlin ui/screens/arsenal vocabulary.
// Pure UI-layer vocabulary; no engine or Android imports.
export const VAULT_TABS = ["GEAR", "BREWS", "MATS", "ALL"];
export const GEAR_SUB_TABS = [
    "ALL", "RIFLE", "SIDEARM", "BLADE", "HEAD", "BODY", "ARMS", "LEGS", "SUPPORT",
];
export const SLOT_TAG = {
    "Blade": "BLADE",
    "Rifle": "RIFLE",
    "Sidearm": "SIDEARM",
    "Duster": "DUSTER",
    "Node I": "NODE 1",
    "Node II": "NODE 2",
    "Node III": "NODE 3",
    "Visor": "HEAD",
    "Vest": "BODY",
    "Grips": "ARMS",
    "Pants": "LEGS",
    "Rig": "SUPPORT",
};
export const SLOT_LABEL_CASE = {
    "Blade": "BLADE",
    "Rifle": "RIFLE",
    "Sidearm": "SIDEARM",
    "Duster": "DUSTER",
    "Node I": "NODE 1",
    "Node II": "NODE 2",
    "Node III": "NODE 3",
    "Visor": "HEAD",
    "Vest": "BODY",
    "Grips": "ARMS",
    "Pants": "LEGS",
    "Rig": "SUPPORT",
};
export function isVaultGear(tab, item) {
    if (item.category === "Equipment")
        return tab === "GEAR" || tab === "ALL";
    return matchesVaultOtherItem(tab, item);
}
export function isGearSubTab(tab, slot) {
    if (tab === "ALL")
        return true;
    const groups = {
        "ALL": [],
        "RIFLE": ["Rifle"],
        "SIDEARM": ["Sidearm"],
        "BLADE": ["Blade"],
        "HEAD": ["Visor"],
        "BODY": ["Vest"],
        "ARMS": ["Grips"],
        "LEGS": ["Pants"],
        "SUPPORT": ["Rig"],
    };
    return groups[tab]?.some(g => g === slot) ?? false;
}
export function slotTag(slot) {
    return SLOT_TAG[slot] ?? slot.toUpperCase();
}
export function loadoutCategoryLabel(slot) {
    return SLOT_LABEL_CASE[slot] ?? slot.toUpperCase();
}
export function shortSlotLabel(slot) {
    return SLOT_LABEL_CASE[slot] ?? slot.toUpperCase();
}
export function compactTierBadge(tierId) {
    if (tierId.length <= 5)
        return tierId;
    const suffix = tierId.endsWith(" EX") ? " EX"
        : tierId.endsWith("+++") ? "+++"
            : tierId.endsWith("++") ? "++"
                : tierId.endsWith("+") ? "+"
                    : "";
    const base = suffix ? tierId.slice(0, -suffix.length) : tierId;
    const code = {
        "Transcendent": "TRN",
        "Ethereal": "ETH",
        "Cosmic": "CSM",
        "Omni": "OMN",
        "Singularity": "SNG",
        "Continuum": "CNT",
        "Paradox": "PRX",
        "Reality": "RLT",
        "Eternal": "ETR",
        "Absolute": "ABS",
        "Omega": "OMG",
        "Zenith": "ZNT",
        "Apotheosis": "APT",
        "Infinite": "INF",
    };
    return (code[base] || base.slice(0, 3).toUpperCase()) + suffix;
}
export function matchesVaultOtherItem(tab, item) {
    if (item.category === "Equipment")
        return false;
    if (item.isEquipped)
        return false;
    if (tab === "GEAR")
        return false;
    if (tab === "BREWS")
        return item.category === "Potion";
    if (tab === "MATS")
        return item.category === "Resource" || item.category === "Trophy";
    return true;
}
export function matchesGearSubTab(item, subTab) {
    if (subTab === "ALL")
        return true;
    return isGearSubTab(subTab, item.slot);
}
export function tierIdFor(item) {
    return `T${item.tier}`;
}
export function tacticLabel(slot) {
    return SLOT_LABEL_CASE[slot] ?? slot.toUpperCase();
}
export function vaultTabRowHTML(label, active, onClick) {
    return `
    <div class="arsenal-tab ${active ? "active" : ""}" data-tab="${label}">
      <button class="arsenal-tab-btn" data-tab="${label}">${label}</button>
    </div>
  `;
}
