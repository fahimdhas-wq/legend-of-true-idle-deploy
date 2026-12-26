"use strict";
/**
 * Equipment visual identity value types.
 *
 * Faithful TypeScript port of the enums in `EquipmentVisualIdentity.kt`.
 * The Kotlin enums are mirrored with string-literal unions plus metadata tables
 * and order arrays so that declaration order (and therefore ordinal) is preserved.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeaponSheetKind = exports.VISUAL_PROGRESSION_RANK_ORDER = exports.VisualProgressionRank = exports.BackAttachmentKind = exports.WEAPON_SILHOUETTE_ORDER = exports.WeaponSilhouette = exports.HelmetSilhouette = exports.ARMOR_VISUAL_FAMILY_ORDER = exports.ArmorVisualFamily = void 0;
exports.armorFamilyMeta = armorFamilyMeta;
exports.armorFamilyDisplayName = armorFamilyDisplayName;
exports.armorFamilySilhouetteHint = armorFamilySilhouetteHint;
exports.armorFamilyOrdinal = armorFamilyOrdinal;
exports.helmetSilhouetteDisplayName = helmetSilhouetteDisplayName;
exports.weaponSilhouetteDisplayName = weaponSilhouetteDisplayName;
exports.backAttachmentDisplayName = backAttachmentDisplayName;
exports.progressionRankMeta = progressionRankMeta;
exports.progressionRankDisplayName = progressionRankDisplayName;
exports.progressionRankMkStage = progressionRankMkStage;
exports.progressionRankMarkLabel = progressionRankMarkLabel;
exports.ArmorVisualFamily = {
    SCOUT: "SCOUT",
    TACTICAL: "TACTICAL",
    HEAVY: "HEAVY",
    ARC_TECH: "ARC_TECH",
    VOID: "VOID",
    DIVINE: "DIVINE",
    ASCENDANT: "ASCENDANT",
};
const ARMOR_META = {
    SCOUT: { displayName: "RECON", silhouetteHint: "Lightweight Reconnaissance Frame" },
    TACTICAL: { displayName: "TACTICAL", silhouetteHint: "Modular Military Combat Plate" },
    HEAVY: { displayName: "JUGGERNAUT", silhouetteHint: "Heavy Assault Bulwark" },
    ARC_TECH: { displayName: "FLUX", silhouetteHint: "Reactor & Conduit Frame" },
    VOID: { displayName: "PHASE", silhouetteHint: "Experimental Phase Shroud" },
    DIVINE: { displayName: "SOVEREIGN", silhouetteHint: "Sovereign Command Armor" },
    ASCENDANT: { displayName: "APEX", silhouetteHint: "Apex Exotic Composite" },
};
exports.ARMOR_VISUAL_FAMILY_ORDER = [
    exports.ArmorVisualFamily.SCOUT,
    exports.ArmorVisualFamily.TACTICAL,
    exports.ArmorVisualFamily.HEAVY,
    exports.ArmorVisualFamily.ARC_TECH,
    exports.ArmorVisualFamily.VOID,
    exports.ArmorVisualFamily.DIVINE,
    exports.ArmorVisualFamily.ASCENDANT,
];
function armorFamilyMeta(family) {
    return ARMOR_META[family];
}
function armorFamilyDisplayName(family) {
    return ARMOR_META[family].displayName;
}
function armorFamilySilhouetteHint(family) {
    return ARMOR_META[family].silhouetteHint;
}
function armorFamilyOrdinal(family) {
    return exports.ARMOR_VISUAL_FAMILY_ORDER.indexOf(family);
}
exports.HelmetSilhouette = {
    CLOSED_VISOR: "CLOSED_VISOR",
    SPLIT_OPTIC: "SPLIT_OPTIC",
    HEAVY_JUGGERNAUT: "HEAVY_JUGGERNAUT",
    HORNED_HELM: "HORNED_HELM",
    CROWN_HELM: "CROWN_HELM",
};
const HELMET_META = {
    CLOSED_VISOR: { displayName: "SEALED TACTICAL HELM" },
    SPLIT_OPTIC: { displayName: "DUAL-SENSOR RECON HELM" },
    HEAVY_JUGGERNAUT: { displayName: "REINFORCED ASSAULT HELM" },
    HORNED_HELM: { displayName: "DIRECTIONAL SENSOR MAST" },
    CROWN_HELM: { displayName: "COMMAND SENSOR ARRAY" },
};
function helmetSilhouetteDisplayName(silhouette) {
    return HELMET_META[silhouette].displayName;
}
exports.WeaponSilhouette = {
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
};
const WEAPON_META = {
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
exports.WEAPON_SILHOUETTE_ORDER = [
    exports.WeaponSilhouette.NONE,
    exports.WeaponSilhouette.TACTICAL_DAGGER,
    exports.WeaponSilhouette.KATANA_BLADE,
    exports.WeaponSilhouette.GREATSWORD,
    exports.WeaponSilhouette.PLASMA_SABER,
    exports.WeaponSilhouette.SPEAR_HALBERD,
    exports.WeaponSilhouette.ENERGY_SCYTHE,
    exports.WeaponSilhouette.ASSAULT_CARBINE,
    exports.WeaponSilhouette.PRECISION_RAIL,
    exports.WeaponSilhouette.PLASMA_LANCE,
    exports.WeaponSilhouette.SINGULARITY_CANNON,
    exports.WeaponSilhouette.ROTARY_VULCAN,
    exports.WeaponSilhouette.QUAD_GATLING,
    exports.WeaponSilhouette.AETHER_STORM,
];
function weaponSilhouetteDisplayName(silhouette) {
    return WEAPON_META[silhouette].displayName;
}
exports.BackAttachmentKind = {
    NONE: "NONE",
    SCOUT_PACK: "SCOUT_PACK",
    BACK_SCABBARD: "BACK_SCABBARD",
    SCARF_CAPE: "SCARF_CAPE",
    REACTOR_CAPACITOR: "REACTOR_CAPACITOR",
    DRONE_PINS: "DRONE_PINS",
    VOID_HALO: "VOID_HALO",
    TACTICAL_PACK: "TACTICAL_PACK",
    APEX_FIN_HALO: "APEX_FIN_HALO",
};
const BACK_ATTACHMENT_META = {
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
function backAttachmentDisplayName(kind) {
    return BACK_ATTACHMENT_META[kind].displayName;
}
exports.VisualProgressionRank = {
    BASIC: "BASIC",
    UNCOMMON: "UNCOMMON",
    RARE: "RARE",
    EPIC: "EPIC",
    LEGENDARY: "LEGENDARY",
    TRANSCENDENT: "TRANSCENDENT",
    MYTHICAL: "MYTHICAL",
    DIVINE: "DIVINE",
};
const PROGRESSION_META = {
    BASIC: { displayName: "BASIC", mkStage: 1 },
    UNCOMMON: { displayName: "UNCOMMON", mkStage: 1 },
    RARE: { displayName: "RARE", mkStage: 1 },
    EPIC: { displayName: "EPIC", mkStage: 2 },
    LEGENDARY: { displayName: "LEGENDARY", mkStage: 3 },
    TRANSCENDENT: { displayName: "TRANSCENDENT", mkStage: 4 },
    MYTHICAL: { displayName: "MYTHICAL", mkStage: 5 },
    DIVINE: { displayName: "APEX", mkStage: 6 },
};
exports.VISUAL_PROGRESSION_RANK_ORDER = [
    exports.VisualProgressionRank.BASIC,
    exports.VisualProgressionRank.UNCOMMON,
    exports.VisualProgressionRank.RARE,
    exports.VisualProgressionRank.EPIC,
    exports.VisualProgressionRank.LEGENDARY,
    exports.VisualProgressionRank.TRANSCENDENT,
    exports.VisualProgressionRank.MYTHICAL,
    exports.VisualProgressionRank.DIVINE,
];
function progressionRankMeta(rank) {
    return PROGRESSION_META[rank];
}
function progressionRankDisplayName(rank) {
    return PROGRESSION_META[rank].displayName;
}
function progressionRankMkStage(rank) {
    return PROGRESSION_META[rank].mkStage;
}
/** Kotlin `VisualProgressionRank.markLabel`. */
function progressionRankMarkLabel(rank) {
    return `MK-${ROMAN_STAGES[PROGRESSION_META[rank].mkStage] ?? "VI"}`;
}
const ROMAN_STAGES = {
    1: "I",
    2: "II",
    3: "III",
    4: "IV",
    5: "V",
    6: "VI",
};
exports.WeaponSheetKind = {
    NONE: "NONE",
    BLADE: "BLADE",
    RIFLE: "RIFLE",
    SIDEARM: "SIDEARM",
};
