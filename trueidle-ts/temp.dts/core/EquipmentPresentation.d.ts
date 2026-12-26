/**
 * Player-facing equipment organization. Groups are presentation-only; their child slots remain
 * the persisted canonical equipment positions.
 *
 * Faithful port of `EquipmentPresentation.kt`.
 */
export interface EquipmentPresentationGroup {
    readonly id: string;
    readonly title: string;
    readonly slots: readonly string[];
}
export declare const EquipmentPresentationGroups: {
    readonly RIFLE: {
        readonly id: "RIFLE";
        readonly title: "Rifle";
        readonly slots: readonly ["Rifle"];
    };
    readonly SIDEARM: {
        readonly id: "SIDEARM";
        readonly title: "Sidearm";
        readonly slots: readonly ["Sidearm"];
    };
    readonly BLADE: {
        readonly id: "BLADE";
        readonly title: "Blade";
        readonly slots: readonly ["Blade"];
    };
    readonly HEAD: {
        readonly id: "HEAD";
        readonly title: "Head";
        readonly slots: readonly ["Visor"];
    };
    readonly BODY: {
        readonly id: "BODY";
        readonly title: "Body";
        readonly slots: readonly ["Vest", "Duster"];
    };
    readonly ARMS: {
        readonly id: "ARMS";
        readonly title: "Arms";
        readonly slots: readonly ["Grips"];
    };
    readonly LEGS: {
        readonly id: "LEGS";
        readonly title: "Legs";
        readonly slots: readonly ["Pants", "Boots"];
    };
    readonly SUPPORT: {
        readonly id: "SUPPORT";
        readonly title: "Support";
        readonly slots: readonly ["Rig", "Node I", "Node II", "Node III"];
    };
};
export type EquipmentPresentationGroupId = keyof typeof EquipmentPresentationGroups;
export declare const GROUPS: readonly EquipmentPresentationGroup[];
export declare const WEAPON_GROUPS: readonly EquipmentPresentationGroup[];
export declare const GEAR_GROUPS: readonly EquipmentPresentationGroup[];
/** All canonical positions represented exactly once by GROUPS. */
export declare const CANONICAL_SLOTS: readonly string[];
export declare function groupFor(slot: string): EquipmentPresentationGroup | null;
/** Returns the canonical child-position name, or null for an unknown slot. */
export declare function positionFor(slot: string): string | null;
/** Counts how many of the 8 presentation groups have at least one equipped slot. */
export declare function equippedGroupCount(equippedBySlot: ReadonlyMap<string, unknown>): number;
