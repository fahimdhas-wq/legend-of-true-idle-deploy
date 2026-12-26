/**
 * Player-facing equipment organization. Groups are presentation-only; their child slots remain
 * the persisted canonical equipment positions.
 *
 * Faithful port of `EquipmentPresentation.kt`.
 */
import { SLOT_BLADE, SLOT_BOOTS, SLOT_DUSTER, SLOT_GRIPS, SLOT_NODE_I, SLOT_NODE_II, SLOT_NODE_III, SLOT_PANTS, SLOT_RIFLE, SLOT_RIG, SLOT_SIDEARM, SLOT_VEST, SLOT_VISOR, canonicalSlot, } from "./SlotRules";
export const EquipmentPresentationGroups = {
    RIFLE: { id: "RIFLE", title: "Rifle", slots: [SLOT_RIFLE] },
    SIDEARM: { id: "SIDEARM", title: "Sidearm", slots: [SLOT_SIDEARM] },
    BLADE: { id: "BLADE", title: "Blade", slots: [SLOT_BLADE] },
    HEAD: { id: "HEAD", title: "Head", slots: [SLOT_VISOR] },
    BODY: { id: "BODY", title: "Body", slots: [SLOT_VEST, SLOT_DUSTER] },
    ARMS: { id: "ARMS", title: "Arms", slots: [SLOT_GRIPS] },
    LEGS: { id: "LEGS", title: "Legs", slots: [SLOT_PANTS, SLOT_BOOTS] },
    SUPPORT: {
        id: "SUPPORT",
        title: "Support",
        slots: [SLOT_RIG, SLOT_NODE_I, SLOT_NODE_II, SLOT_NODE_III],
    },
};
export const GROUPS = [
    EquipmentPresentationGroups.RIFLE,
    EquipmentPresentationGroups.SIDEARM,
    EquipmentPresentationGroups.BLADE,
    EquipmentPresentationGroups.HEAD,
    EquipmentPresentationGroups.BODY,
    EquipmentPresentationGroups.ARMS,
    EquipmentPresentationGroups.LEGS,
    EquipmentPresentationGroups.SUPPORT,
];
export const WEAPON_GROUPS = [
    EquipmentPresentationGroups.RIFLE,
    EquipmentPresentationGroups.SIDEARM,
    EquipmentPresentationGroups.BLADE,
];
export const GEAR_GROUPS = [
    EquipmentPresentationGroups.HEAD,
    EquipmentPresentationGroups.BODY,
    EquipmentPresentationGroups.ARMS,
    EquipmentPresentationGroups.LEGS,
    EquipmentPresentationGroups.SUPPORT,
];
/** All canonical positions represented exactly once by GROUPS. */
export const CANONICAL_SLOTS = GROUPS.flatMap((group) => [...group.slots]);
export function groupFor(slot) {
    const canonical = canonicalSlot(slot);
    return (GROUPS.find((group) => group.slots.some((candidate) => candidate.toLowerCase() === canonical.toLowerCase())) ?? null);
}
/** Returns the canonical child-position name, or null for an unknown slot. */
export function positionFor(slot) {
    const canonical = canonicalSlot(slot);
    return (CANONICAL_SLOTS.find((candidate) => candidate.toLowerCase() === canonical.toLowerCase()) ??
        null);
}
/** Counts how many of the 8 presentation groups have at least one equipped slot. */
export function equippedGroupCount(equippedBySlot) {
    return GROUPS.filter((group) => group.slots.some((slot) => [...equippedBySlot.keys()].some((key) => key.toLowerCase() === slot.toLowerCase()))).length;
}
