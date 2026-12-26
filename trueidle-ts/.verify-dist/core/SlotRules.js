"use strict";
// SlotRules.ts — canonical equipment slot identities and helpers from Kotlin Equipment.kt.
// Kept separate from ContentCatalog so visual catalogues can import slot rules without a cycle.
Object.defineProperty(exports, "__esModule", { value: true });
exports.LEGACY_NAMES = exports.SLOTS = exports.GROUPS = exports.NODE_SLOTS = exports.ARMOR_SLOTS = exports.WEAPON_SLOTS = exports.SLOT_NODE_III = exports.SLOT_NODE_II = exports.SLOT_NODE_I = exports.SLOT_RIG = exports.SLOT_DUSTER = exports.SLOT_BOOTS = exports.SLOT_PANTS = exports.SLOT_GRIPS = exports.SLOT_VEST = exports.SLOT_VISOR = exports.SLOT_BLADE = exports.SLOT_SIDEARM = exports.SLOT_RIFLE = void 0;
exports.canonicalSlot = canonicalSlot;
exports.isWeapon = isWeapon;
exports.SLOT_RIFLE = "Rifle";
exports.SLOT_SIDEARM = "Sidearm";
exports.SLOT_BLADE = "Blade";
exports.SLOT_VISOR = "Visor";
exports.SLOT_VEST = "Vest";
exports.SLOT_GRIPS = "Grips";
exports.SLOT_PANTS = "Pants";
exports.SLOT_BOOTS = "Boots";
exports.SLOT_DUSTER = "Duster";
exports.SLOT_RIG = "Rig";
exports.SLOT_NODE_I = "Node I";
exports.SLOT_NODE_II = "Node II";
exports.SLOT_NODE_III = "Node III";
exports.WEAPON_SLOTS = [exports.SLOT_RIFLE, exports.SLOT_SIDEARM, exports.SLOT_BLADE];
exports.ARMOR_SLOTS = [
    exports.SLOT_VISOR, exports.SLOT_VEST, exports.SLOT_GRIPS, exports.SLOT_PANTS, exports.SLOT_BOOTS, exports.SLOT_DUSTER, exports.SLOT_RIG,
];
exports.NODE_SLOTS = [exports.SLOT_NODE_I, exports.SLOT_NODE_II, exports.SLOT_NODE_III];
exports.GROUPS = [
    exports.SLOT_NODE_I, exports.SLOT_NODE_II, exports.SLOT_NODE_III,
    exports.SLOT_RIFLE, exports.SLOT_SIDEARM, exports.SLOT_BLADE,
    exports.SLOT_VISOR, exports.SLOT_VEST, exports.SLOT_GRIPS, exports.SLOT_PANTS, exports.SLOT_BOOTS, exports.SLOT_DUSTER, exports.SLOT_RIG,
];
exports.SLOTS = [...exports.WEAPON_SLOTS, ...exports.ARMOR_SLOTS, ...exports.NODE_SLOTS];
exports.LEGACY_NAMES = {
    "Iron Greatsword": exports.SLOT_BLADE,
    "Steel Plate": exports.SLOT_VEST,
    "Rusty Blade": exports.SLOT_BLADE,
    "Tattered Leather": exports.SLOT_DUSTER,
    "Ember Band": exports.SLOT_NODE_I,
    "Warden Sigil": exports.SLOT_NODE_II,
};
function canonicalSlot(slot, name = "") {
    if (name in exports.LEGACY_NAMES)
        return exports.LEGACY_NAMES[name];
    if (slot === "Weapon")
        return exports.SLOT_RIFLE;
    if (slot === "Armor")
        return exports.SLOT_VEST;
    if (slot === "Ring")
        return exports.SLOT_NODE_I;
    if (slot === "Amulet")
        return exports.SLOT_NODE_II;
    return slot;
}
function isWeapon(slot) {
    return exports.WEAPON_SLOTS.some(s => s.toLowerCase() === slot.toLowerCase()) || slot.toLowerCase() === "weapon";
}
