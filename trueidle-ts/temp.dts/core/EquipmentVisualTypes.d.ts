/**
 * Equipment visual identity value types.
 *
 * Faithful TypeScript port of the enums in `EquipmentVisualIdentity.kt`.
 * The Kotlin enums are mirrored with string-literal unions plus metadata tables
 * and order arrays so that declaration order (and therefore ordinal) is preserved.
 */
export declare const ArmorVisualFamily: {
    readonly SCOUT: "SCOUT";
    readonly TACTICAL: "TACTICAL";
    readonly HEAVY: "HEAVY";
    readonly ARC_TECH: "ARC_TECH";
    readonly VOID: "VOID";
    readonly DIVINE: "DIVINE";
    readonly ASCENDANT: "ASCENDANT";
};
export type ArmorVisualFamily = (typeof ArmorVisualFamily)[keyof typeof ArmorVisualFamily];
export interface ArmorVisualFamilyMeta {
    readonly displayName: string;
    readonly silhouetteHint: string;
}
export declare const ARMOR_VISUAL_FAMILY_ORDER: readonly ArmorVisualFamily[];
export declare function armorFamilyMeta(family: ArmorVisualFamily): ArmorVisualFamilyMeta;
export declare function armorFamilyDisplayName(family: ArmorVisualFamily): string;
export declare function armorFamilySilhouetteHint(family: ArmorVisualFamily): string;
export declare function armorFamilyOrdinal(family: ArmorVisualFamily): number;
export declare const HelmetSilhouette: {
    readonly CLOSED_VISOR: "CLOSED_VISOR";
    readonly SPLIT_OPTIC: "SPLIT_OPTIC";
    readonly HEAVY_JUGGERNAUT: "HEAVY_JUGGERNAUT";
    readonly HORNED_HELM: "HORNED_HELM";
    readonly CROWN_HELM: "CROWN_HELM";
};
export type HelmetSilhouette = (typeof HelmetSilhouette)[keyof typeof HelmetSilhouette];
export declare function helmetSilhouetteDisplayName(silhouette: HelmetSilhouette): string;
export declare const WeaponSilhouette: {
    readonly NONE: "NONE";
    readonly TACTICAL_DAGGER: "TACTICAL_DAGGER";
    readonly KATANA_BLADE: "KATANA_BLADE";
    readonly GREATSWORD: "GREATSWORD";
    readonly PLASMA_SABER: "PLASMA_SABER";
    readonly SPEAR_HALBERD: "SPEAR_HALBERD";
    readonly ENERGY_SCYTHE: "ENERGY_SCYTHE";
    readonly ASSAULT_CARBINE: "ASSAULT_CARBINE";
    readonly PRECISION_RAIL: "PRECISION_RAIL";
    readonly PLASMA_LANCE: "PLASMA_LANCE";
    readonly SINGULARITY_CANNON: "SINGULARITY_CANNON";
    readonly ROTARY_VULCAN: "ROTARY_VULCAN";
    readonly QUAD_GATLING: "QUAD_GATLING";
    readonly AETHER_STORM: "AETHER_STORM";
};
export type WeaponSilhouette = (typeof WeaponSilhouette)[keyof typeof WeaponSilhouette];
export declare const WEAPON_SILHOUETTE_ORDER: readonly WeaponSilhouette[];
export declare function weaponSilhouetteDisplayName(silhouette: WeaponSilhouette): string;
export declare const BackAttachmentKind: {
    readonly NONE: "NONE";
    readonly SCOUT_PACK: "SCOUT_PACK";
    readonly BACK_SCABBARD: "BACK_SCABBARD";
    readonly SCARF_CAPE: "SCARF_CAPE";
    readonly REACTOR_CAPACITOR: "REACTOR_CAPACITOR";
    readonly DRONE_PINS: "DRONE_PINS";
    readonly VOID_HALO: "VOID_HALO";
    readonly TACTICAL_PACK: "TACTICAL_PACK";
    readonly APEX_FIN_HALO: "APEX_FIN_HALO";
};
export type BackAttachmentKind = (typeof BackAttachmentKind)[keyof typeof BackAttachmentKind];
export declare function backAttachmentDisplayName(kind: BackAttachmentKind): string;
export declare const VisualProgressionRank: {
    readonly BASIC: "BASIC";
    readonly UNCOMMON: "UNCOMMON";
    readonly RARE: "RARE";
    readonly EPIC: "EPIC";
    readonly LEGENDARY: "LEGENDARY";
    readonly TRANSCENDENT: "TRANSCENDENT";
    readonly MYTHICAL: "MYTHICAL";
    readonly DIVINE: "DIVINE";
};
export type VisualProgressionRank = (typeof VisualProgressionRank)[keyof typeof VisualProgressionRank];
export interface VisualProgressionRankMeta {
    readonly displayName: string;
    readonly mkStage: number;
}
export declare const VISUAL_PROGRESSION_RANK_ORDER: readonly VisualProgressionRank[];
export declare function progressionRankMeta(rank: VisualProgressionRank): VisualProgressionRankMeta;
export declare function progressionRankDisplayName(rank: VisualProgressionRank): string;
export declare function progressionRankMkStage(rank: VisualProgressionRank): number;
/** Kotlin `VisualProgressionRank.markLabel`. */
export declare function progressionRankMarkLabel(rank: VisualProgressionRank): string;
export declare const WeaponSheetKind: {
    readonly NONE: "NONE";
    readonly BLADE: "BLADE";
    readonly RIFLE: "RIFLE";
    readonly SIDEARM: "SIDEARM";
};
export type WeaponSheetKind = (typeof WeaponSheetKind)[keyof typeof WeaponSheetKind];
