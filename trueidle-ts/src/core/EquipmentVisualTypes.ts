/**
 * Equipment visual identity value types.
 *
 * Faithful TypeScript port of the enums in `EquipmentVisualIdentity.kt`.
 * The Kotlin enums are mirrored with string-literal unions plus metadata tables
 * and order arrays so that declaration order (and therefore ordinal) is preserved.
 */

export const ArmorVisualFamily = {
    SCOUT: "SCOUT",
    TACTICAL: "TACTICAL",
    HEAVY: "HEAVY",
    ARC_TECH: "ARC_TECH",
    VOID: "VOID",
    DIVINE: "DIVINE",
    ASCENDANT: "ASCENDANT",
} as const;
export type ArmorVisualFamily = (typeof ArmorVisualFamily)[keyof typeof ArmorVisualFamily];

export interface ArmorVisualFamilyMeta {
    readonly displayName: string;
    readonly silhouetteHint: string;
}

const ARMOR_META: Readonly<Record<ArmorVisualFamily, ArmorVisualFamilyMeta>> = {
    SCOUT: { displayName: "RECON", silhouetteHint: "Lightweight Reconnaissance Frame" },
    TACTICAL: { displayName: "TACTICAL", silhouetteHint: "Modular Military Combat Plate" },
    HEAVY: { displayName: "JUGGERNAUT", silhouetteHint: "Heavy Assault Bulwark" },
    ARC_TECH: { displayName: "FLUX", silhouetteHint: "Reactor & Conduit Frame" },
    VOID: { displayName: "PHASE", silhouetteHint: "Experimental Phase Shroud" },
    DIVINE: { displayName: "SOVEREIGN", silhouetteHint: "Sovereign Command Armor" },
    ASCENDANT: { displayName: "APEX", silhouetteHint: "Apex Exotic Composite" },
};

export const ARMOR_VISUAL_FAMILY_ORDER: readonly ArmorVisualFamily[] = [
    ArmorVisualFamily.SCOUT,
    ArmorVisualFamily.TACTICAL,
    ArmorVisualFamily.HEAVY,
    ArmorVisualFamily.ARC_TECH,
    ArmorVisualFamily.VOID,
    ArmorVisualFamily.DIVINE,
    ArmorVisualFamily.ASCENDANT,
];

export function armorFamilyMeta(family: ArmorVisualFamily): ArmorVisualFamilyMeta {
    return ARMOR_META[family];
}

export function armorFamilyDisplayName(family: ArmorVisualFamily): string {
    return ARMOR_META[family].displayName;
}

export function armorFamilySilhouetteHint(family: ArmorVisualFamily): string {
    return ARMOR_META[family].silhouetteHint;
}

export function armorFamilyOrdinal(family: ArmorVisualFamily): number {
    return ARMOR_VISUAL_FAMILY_ORDER.indexOf(family);
}

export const HelmetSilhouette = {
    CLOSED_VISOR: "CLOSED_VISOR",
    SPLIT_OPTIC: "SPLIT_OPTIC",
    HEAVY_JUGGERNAUT: "HEAVY_JUGGERNAUT",
    HORNED_HELM: "HORNED_HELM",
    CROWN_HELM: "CROWN_HELM",
} as const;
export type HelmetSilhouette = (typeof HelmetSilhouette)[keyof typeof HelmetSilhouette];

const HELMET_META: Readonly<Record<HelmetSilhouette, { readonly displayName: string }>> = {
    CLOSED_VISOR: { displayName: "SEALED TACTICAL HELM" },
    SPLIT_OPTIC: { displayName: "DUAL-SENSOR RECON HELM" },
    HEAVY_JUGGERNAUT: { displayName: "REINFORCED ASSAULT HELM" },
    HORNED_HELM: { displayName: "DIRECTIONAL SENSOR MAST" },
    CROWN_HELM: { displayName: "COMMAND SENSOR ARRAY" },
};

export function helmetSilhouetteDisplayName(silhouette: HelmetSilhouette): string {
    return HELMET_META[silhouette].displayName;
}

export const WeaponSilhouette = {
    NONE: "NONE",
    TACTICAL_DAGGER: "TACTICAL_DAGGER",
    KATANA_BLADE: "KATANA_BLADE",
    GREATSWORD: "GREATSWORD",
    PLASMA_SABER: "PLASMA_SABER",
    SPEAR_HALBERD: "SPEAR_HALBERD",
    ENERGY_SCYTHE: "ENERGY_SCYTHE",
    ASSAULT_CARBINE: "ASSAULT_CARBINE",
    PRECISION_RAIL: "PRECISION_RAIL",
    PLASMA_LANCE: "PLASMA_LANCE",
    SINGULARITY_CANNON: "SINGULARITY_CANNON",
    ROTARY_VULCAN: "ROTARY_VULCAN",
    QUAD_GATLING: "QUAD_GATLING",
    AETHER_STORM: "AETHER_STORM",
} as const;
export type WeaponSilhouette = (typeof WeaponSilhouette)[keyof typeof WeaponSilhouette];

const WEAPON_META: Readonly<Record<WeaponSilhouette, { readonly displayName: string }>> = {
    NONE: { displayName: "UNARMED" },
    TACTICAL_DAGGER: { displayName: "TACTICAL DAGGER" },
    KATANA_BLADE: { displayName: "KATANA BLADE" },
    GREATSWORD: { displayName: "BREACHER CLEAVER" },
    PLASMA_SABER: { displayName: "PLASMA SABER" },
    SPEAR_HALBERD: { displayName: "POLEARM HALBERD" },
    ENERGY_SCYTHE: { displayName: "ENERGY SCYTHE" },
    ASSAULT_CARBINE: { displayName: "ASSAULT CARBINE" },
    PRECISION_RAIL: { displayName: "PRECISION RAILGUN" },
    PLASMA_LANCE: { displayName: "PLASMA LANCE" },
    SINGULARITY_CANNON: { displayName: "SINGULARITY CANNON" },
    ROTARY_VULCAN: { displayName: "ROTARY VULCAN" },
    QUAD_GATLING: { displayName: "QUAD GATLING" },
    AETHER_STORM: { displayName: "HYPERION ROTARY" },
};

export const WEAPON_SILHOUETTE_ORDER: readonly WeaponSilhouette[] = [
    WeaponSilhouette.NONE,
    WeaponSilhouette.TACTICAL_DAGGER,
    WeaponSilhouette.KATANA_BLADE,
    WeaponSilhouette.GREATSWORD,
    WeaponSilhouette.PLASMA_SABER,
    WeaponSilhouette.SPEAR_HALBERD,
    WeaponSilhouette.ENERGY_SCYTHE,
    WeaponSilhouette.ASSAULT_CARBINE,
    WeaponSilhouette.PRECISION_RAIL,
    WeaponSilhouette.PLASMA_LANCE,
    WeaponSilhouette.SINGULARITY_CANNON,
    WeaponSilhouette.ROTARY_VULCAN,
    WeaponSilhouette.QUAD_GATLING,
    WeaponSilhouette.AETHER_STORM,
];

export function weaponSilhouetteDisplayName(silhouette: WeaponSilhouette): string {
    return WEAPON_META[silhouette].displayName;
}

export const BackAttachmentKind = {
    NONE: "NONE",
    SCOUT_PACK: "SCOUT_PACK",
    BACK_SCABBARD: "BACK_SCABBARD",
    SCARF_CAPE: "SCARF_CAPE",
    REACTOR_CAPACITOR: "REACTOR_CAPACITOR",
    DRONE_PINS: "DRONE_PINS",
    VOID_HALO: "VOID_HALO",
    TACTICAL_PACK: "TACTICAL_PACK",
    APEX_FIN_HALO: "APEX_FIN_HALO",
} as const;
export type BackAttachmentKind = (typeof BackAttachmentKind)[keyof typeof BackAttachmentKind];

const BACK_ATTACHMENT_META: Readonly<Record<BackAttachmentKind, { readonly displayName: string }>> = {
    NONE: { displayName: "NONE" },
    SCOUT_PACK: { displayName: "RECON THRUSTER PACK" },
    BACK_SCABBARD: { displayName: "REAR WEAPON MOUNT" },
    SCARF_CAPE: { displayName: "SPLIT-TAIL DUSTER RIG" },
    REACTOR_CAPACITOR: { displayName: "REACTOR CAPACITOR RIG" },
    DRONE_PINS: { displayName: "PROPULSION FIN ARRAY" },
    VOID_HALO: { displayName: "ORBITAL FIELD RING" },
    TACTICAL_PACK: { displayName: "TACTICAL FIELD PACK" },
    APEX_FIN_HALO: { displayName: "APEX FIN ARRAY" },
};

export function backAttachmentDisplayName(kind: BackAttachmentKind): string {
    return BACK_ATTACHMENT_META[kind].displayName;
}

export const VisualProgressionRank = {
    BASIC: "BASIC",
    UNCOMMON: "UNCOMMON",
    RARE: "RARE",
    EPIC: "EPIC",
    LEGENDARY: "LEGENDARY",
    TRANSCENDENT: "TRANSCENDENT",
    MYTHICAL: "MYTHICAL",
    DIVINE: "DIVINE",
} as const;
export type VisualProgressionRank = (typeof VisualProgressionRank)[keyof typeof VisualProgressionRank];

export interface VisualProgressionRankMeta {
    readonly displayName: string;
    readonly mkStage: number;
}

const PROGRESSION_META: Readonly<Record<VisualProgressionRank, VisualProgressionRankMeta>> = {
    BASIC: { displayName: "BASIC", mkStage: 1 },
    UNCOMMON: { displayName: "UNCOMMON", mkStage: 1 },
    RARE: { displayName: "RARE", mkStage: 1 },
    EPIC: { displayName: "EPIC", mkStage: 2 },
    LEGENDARY: { displayName: "LEGENDARY", mkStage: 3 },
    TRANSCENDENT: { displayName: "TRANSCENDENT", mkStage: 4 },
    MYTHICAL: { displayName: "MYTHICAL", mkStage: 5 },
    DIVINE: { displayName: "APEX", mkStage: 6 },
};

export const VISUAL_PROGRESSION_RANK_ORDER: readonly VisualProgressionRank[] = [
    VisualProgressionRank.BASIC,
    VisualProgressionRank.UNCOMMON,
    VisualProgressionRank.RARE,
    VisualProgressionRank.EPIC,
    VisualProgressionRank.LEGENDARY,
    VisualProgressionRank.TRANSCENDENT,
    VisualProgressionRank.MYTHICAL,
    VisualProgressionRank.DIVINE,
];

export function progressionRankMeta(rank: VisualProgressionRank): VisualProgressionRankMeta {
    return PROGRESSION_META[rank];
}

export function progressionRankDisplayName(rank: VisualProgressionRank): string {
    return PROGRESSION_META[rank].displayName;
}

export function progressionRankMkStage(rank: VisualProgressionRank): number {
    return PROGRESSION_META[rank].mkStage;
}

/** Kotlin `VisualProgressionRank.markLabel`. */
export function progressionRankMarkLabel(rank: VisualProgressionRank): string {
    return `MK-${ROMAN_STAGES[PROGRESSION_META[rank].mkStage] ?? "VI"}`;
}

const ROMAN_STAGES: Readonly<Record<number, string>> = {
    1: "I",
    2: "II",
    3: "III",
    4: "IV",
    5: "V",
    6: "VI",
};

export const WeaponSheetKind = {
    NONE: "NONE",
    BLADE: "BLADE",
    RIFLE: "RIFLE",
    SIDEARM: "SIDEARM",
} as const;
export type WeaponSheetKind = (typeof WeaponSheetKind)[keyof typeof WeaponSheetKind];
