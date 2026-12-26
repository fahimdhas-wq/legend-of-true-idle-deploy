"use strict";
/**
 * Modular catalogue entries for the 8 Infinity tier families (tiers 70..109, ASCENDANT, MK-VI):
 * Wave A Realities 17..20 and Wave B 21..24.
 *
 * Faithful port of `EquipmentInfinityCatalogue.kt`.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildInfinityArmorEntries = buildInfinityArmorEntries;
exports.buildInfinityWeaponEntries = buildInfinityWeaponEntries;
exports.buildInfinityNodeEntries = buildInfinityNodeEntries;
const SlotRules_1 = require("./SlotRules");
const EquipmentAssetIds_1 = require("./EquipmentAssetIds");
const EquipmentVisualTypes_1 = require("./EquipmentVisualTypes");
const EquipmentVisualCatalogueTypes_1 = require("./EquipmentVisualCatalogueTypes");
const EquipmentFedCatalogue_1 = require("./EquipmentFedCatalogue");
function equipAtlasForCol(fedCol) {
    return fedCol < 21
        ? EquipmentAssetIds_1.EquipmentAssetIds.EQUIP_NANO_INFINITY_A_ATLAS
        : EquipmentAssetIds_1.EquipmentAssetIds.EQUIP_NANO_INFINITY_B_ATLAS;
}
function infinityArmorEntry(visualId, canonicalName, slot, fedCol, silhouetteLabel, helmet = null, back = EquipmentVisualTypes_1.BackAttachmentKind.NONE, atlasRow = 6) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family: EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT,
        silhouetteLabel,
        prototypeMkStage: 6,
        helmetSilhouette: helmet,
        weaponSilhouette: EquipmentVisualTypes_1.WeaponSilhouette.NONE,
        backAttachment: back,
        atlasId: EquipmentAssetIds_1.EquipmentAssetIds.HERO_ARMOR_FED,
        atlasRow,
        iconCoord: (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, (0, EquipmentFedCatalogue_1.stageRow)(slot), { isFed: true }),
        fallbackVisualId: `${slot.toLowerCase()}_scout_mk1`,
        fedVariantCol: fedCol,
    });
}
function buildInfinityArmorEntries() {
    const specs = [
        { idSuffix: "reality_i1", prefix: "Reality", fedCol: 17, visorName: "Reality Crown Visor", helmet: EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM, dusterName: "Reality Sovereign Duster", dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO, rigName: "Reality Seraph Rig", rigBack: EquipmentVisualTypes_1.BackAttachmentKind.APEX_FIN_HALO },
        { idSuffix: "chronos_i2", prefix: "Chronos", fedCol: 18, visorName: "Chronos Horn Visor", helmet: EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM, dusterName: "Chronos Shroud Duster", dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.SCARF_CAPE, rigName: "Chronos Wing Rig", rigBack: EquipmentVisualTypes_1.BackAttachmentKind.DRONE_PINS },
        { idSuffix: "eternal_i3", prefix: "Eternal", fedCol: 19, visorName: "Eternal Seraph Visor", helmet: EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM, dusterName: "Eternal Coat Duster", dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.SCARF_CAPE, rigName: "Eternal Wing Rig", rigBack: EquipmentVisualTypes_1.BackAttachmentKind.APEX_FIN_HALO },
        { idSuffix: "absolute_i4", prefix: "Absolute", fedCol: 20, visorName: "Absolute Monolith Visor", helmet: EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM, dusterName: "Absolute Aegis Duster", dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO, rigName: "Absolute Orbital Rig", rigBack: EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO },
        { idSuffix: "omega_i5", prefix: "Omega", fedCol: 21, visorName: "Omega Horn Visor", helmet: EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM, dusterName: "Omega Combat Duster", dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO, rigName: "Omega Spire Rig", rigBack: EquipmentVisualTypes_1.BackAttachmentKind.APEX_FIN_HALO },
        { idSuffix: "zenith_i6", prefix: "Zenith", fedCol: 22, visorName: "Zenith Star Visor", helmet: EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM, dusterName: "Zenith Mantle Duster", dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO, rigName: "Zenith Starlight Rig", rigBack: EquipmentVisualTypes_1.BackAttachmentKind.APEX_FIN_HALO },
        { idSuffix: "apotheosis_i7", prefix: "Apotheosis", fedCol: 23, visorName: "Apotheosis Wing Visor", helmet: EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM, dusterName: "Apotheosis Seraph Duster", dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO, rigName: "Apotheosis Halo Rig", rigBack: EquipmentVisualTypes_1.BackAttachmentKind.APEX_FIN_HALO },
        { idSuffix: "infinite_i8", prefix: "Infinite", fedCol: 24, visorName: "Infinite Astral Visor", helmet: EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM, dusterName: "Infinite Astral Duster", dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO, rigName: "Infinite Crown Rig", rigBack: EquipmentVisualTypes_1.BackAttachmentKind.APEX_FIN_HALO },
    ];
    const list = [];
    for (const b of specs) {
        list.push(infinityArmorEntry(`visor_${b.idSuffix}`, b.visorName, SlotRules_1.SLOT_VISOR, b.fedCol, (0, EquipmentVisualTypes_1.helmetSilhouetteDisplayName)(b.helmet), b.helmet, EquipmentVisualTypes_1.BackAttachmentKind.NONE, 6), infinityArmorEntry(`vest_${b.idSuffix}`, `${b.prefix} Vest`, SlotRules_1.SLOT_VEST, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT).toUpperCase()), infinityArmorEntry(`grips_${b.idSuffix}`, `${b.prefix} Grips`, SlotRules_1.SLOT_GRIPS, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT).toUpperCase()), infinityArmorEntry(`pants_${b.idSuffix}`, `${b.prefix} Pants`, SlotRules_1.SLOT_PANTS, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT).toUpperCase()), infinityArmorEntry(`boots_${b.idSuffix}`, `${b.prefix} Boots`, SlotRules_1.SLOT_BOOTS, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT).toUpperCase()), infinityArmorEntry(`duster_${b.idSuffix}`, b.dusterName, SlotRules_1.SLOT_DUSTER, b.fedCol, (0, EquipmentVisualTypes_1.backAttachmentDisplayName)(b.dusterBack), null, b.dusterBack), infinityArmorEntry(`rig_${b.idSuffix}`, b.rigName, SlotRules_1.SLOT_RIG, b.fedCol, (0, EquipmentVisualTypes_1.backAttachmentDisplayName)(b.rigBack), null, b.rigBack));
    }
    return list;
}
function infinityWeaponEntry(visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId, anchors) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family: EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT,
        silhouetteLabel: (0, EquipmentVisualTypes_1.weaponSilhouetteDisplayName)(silhouette),
        prototypeMkStage: 6,
        helmetSilhouette: null,
        weaponSilhouette: silhouette,
        backAttachment: EquipmentVisualTypes_1.BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds_1.EquipmentAssetIds.HERO_WEAPONS_FED,
        atlasRow,
        iconCoord: (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, iconRow, { isFed: true }),
        weaponAnchor: anchors.get(silhouette) ?? null,
        fallbackVisualId,
        fedVariantCol: fedCol,
    });
}
function buildInfinityWeaponEntries(anchors) {
    const specs = [
        ["blade_reality_i1", "Reality Sovereign Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE, 0, 17, 2, "blade_tactical_dagger"],
        ["rifle_reality_i1", "Reality Nova Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, 1, 17, 0, "rifle_assault_carbine"],
        ["sidearm_reality_i1", "Reality Storm Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, 2, 17, 1, "sidearm_rotary_vulcan"],
        ["blade_chronos_i2", "Chronos Hourglass Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.SPEAR_HALBERD, 0, 18, 2, "blade_tactical_dagger"],
        ["rifle_chronos_i2", "Chronos Temporal Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, 1, 18, 0, "rifle_assault_carbine"],
        ["sidearm_chronos_i2", "Chronos Dual Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, 2, 18, 1, "sidearm_rotary_vulcan"],
        ["blade_eternal_i3", "Eternal Halberd Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.SPEAR_HALBERD, 0, 19, 2, "blade_tactical_dagger"],
        ["rifle_eternal_i3", "Eternal Lance Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, 1, 19, 0, "rifle_assault_carbine"],
        ["sidearm_eternal_i3", "Eternal Vulcan Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, 2, 19, 1, "sidearm_rotary_vulcan"],
        ["blade_absolute_i4", "Absolute Greatsword Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE, 0, 20, 2, "blade_tactical_dagger"],
        ["rifle_absolute_i4", "Absolute Siege Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, 1, 20, 0, "rifle_assault_carbine"],
        ["sidearm_absolute_i4", "Absolute Quad Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, 2, 20, 1, "sidearm_rotary_vulcan"],
        ["blade_omega_i5", "Omega Reaver Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE, 0, 21, 2, "blade_tactical_dagger"],
        ["rifle_omega_i5", "Omega Coil Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, 1, 21, 0, "rifle_assault_carbine"],
        ["sidearm_omega_i5", "Omega Rotary Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, 2, 21, 1, "sidearm_rotary_vulcan"],
        ["blade_zenith_i6", "Zenith Sabre Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE, 0, 22, 2, "blade_tactical_dagger"],
        ["rifle_zenith_i6", "Zenith Rail Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, 1, 22, 0, "rifle_assault_carbine"],
        ["sidearm_zenith_i6", "Zenith Gatling Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, 2, 22, 1, "sidearm_rotary_vulcan"],
        ["blade_apotheosis_i7", "Apotheosis Glaive Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.SPEAR_HALBERD, 0, 23, 2, "blade_tactical_dagger"],
        ["rifle_apotheosis_i7", "Apotheosis Arc Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, 1, 23, 0, "rifle_assault_carbine"],
        ["sidearm_apotheosis_i7", "Apotheosis Storm Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, 2, 23, 1, "sidearm_rotary_vulcan"],
        ["blade_infinite_i8", "Infinite Astra Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE, 0, 24, 2, "blade_tactical_dagger"],
        ["rifle_infinite_i8", "Infinite Oblivion Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, 1, 24, 0, "rifle_assault_carbine"],
        ["sidearm_infinite_i8", "Infinite Celestial Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, 2, 24, 1, "sidearm_rotary_vulcan"],
    ];
    return specs.map(([visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId]) => infinityWeaponEntry(visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId, anchors));
}
function infinityNodeEntry(visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family: EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT,
        silhouetteLabel,
        prototypeMkStage: 6,
        helmetSilhouette: null,
        weaponSilhouette: EquipmentVisualTypes_1.WeaponSilhouette.NONE,
        backAttachment: EquipmentVisualTypes_1.BackAttachmentKind.NONE,
        atlasId: equipAtlasForCol(fedCol),
        atlasRow: iconRow,
        iconCoord: (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, iconRow, { isNode: true, isFed: true }),
        fallbackVisualId,
        fedVariantCol: fedCol,
    });
}
function buildInfinityNodeEntries() {
    const specs = [
        ["node_i_reality_i1", "Reality Lens Node I", SlotRules_1.SLOT_NODE_I, "REALITY LENS MODULE", 17, 10, "node_i_sensor_mk1"],
        ["node_i_chronos_i2", "Chronos Dial Node I", SlotRules_1.SLOT_NODE_I, "CHRONOS DIAL MODULE", 18, 10, "node_i_sensor_mk1"],
        ["node_i_eternal_i3", "Eternal Wing Node I", SlotRules_1.SLOT_NODE_I, "ETERNAL WING MODULE", 19, 10, "node_i_sensor_mk1"],
        ["node_i_absolute_i4", "Absolute Ring Node I", SlotRules_1.SLOT_NODE_I, "ABSOLUTE RING MODULE", 20, 10, "node_i_sensor_mk1"],
        ["node_i_omega_i5", "Omega Prism Node I", SlotRules_1.SLOT_NODE_I, "OMEGA PRISM MODULE", 21, 10, "node_i_sensor_mk1"],
        ["node_i_zenith_i6", "Zenith Star Node I", SlotRules_1.SLOT_NODE_I, "ZENITH STAR MODULE", 22, 10, "node_i_sensor_mk1"],
        ["node_i_apotheosis_i7", "Apotheosis Array Node I", SlotRules_1.SLOT_NODE_I, "APOTHEOSIS ARRAY MODULE", 23, 10, "node_i_sensor_mk1"],
        ["node_i_infinite_i8", "Infinite Astral Node I", SlotRules_1.SLOT_NODE_I, "INFINITE ASTRAL MODULE", 24, 10, "node_i_sensor_mk1"],
        ["node_ii_reality_i1", "Reality Core Node II", SlotRules_1.SLOT_NODE_II, "REALITY MATRIX CORE", 17, 11, "node_ii_reactor_mk3"],
        ["node_ii_chronos_i2", "Chronos Reactor Node II", SlotRules_1.SLOT_NODE_II, "CHRONOS REACTOR CORE", 18, 11, "node_ii_reactor_mk3"],
        ["node_ii_eternal_i3", "Eternal Dynamo Node II", SlotRules_1.SLOT_NODE_II, "ETERNAL DYNAMO CORE", 19, 11, "node_ii_reactor_mk3"],
        ["node_ii_absolute_i4", "Absolute Matrix Node II", SlotRules_1.SLOT_NODE_II, "ABSOLUTE MATRIX CORE", 20, 11, "node_ii_reactor_mk3"],
        ["node_ii_omega_i5", "Omega Core Node II", SlotRules_1.SLOT_NODE_II, "OMEGA REACTOR CORE", 21, 11, "node_ii_reactor_mk3"],
        ["node_ii_zenith_i6", "Zenith Conduit Node II", SlotRules_1.SLOT_NODE_II, "ZENITH CONDUIT CORE", 22, 11, "node_ii_reactor_mk3"],
        ["node_ii_apotheosis_i7", "Apotheosis Reactor Node II", SlotRules_1.SLOT_NODE_II, "APOTHEOSIS REACTOR CORE", 23, 11, "node_ii_reactor_mk3"],
        ["node_ii_infinite_i8", "Infinite Nexus Node II", SlotRules_1.SLOT_NODE_II, "INFINITE NEXUS CORE", 24, 11, "node_ii_reactor_mk3"],
        ["node_iii_reality_i1", "Reality Crest Node III", SlotRules_1.SLOT_NODE_III, "REALITY CREST MODULE", 17, 12, "node_iii_phase_mk6"],
        ["node_iii_chronos_i2", "Chronos Spire Node III", SlotRules_1.SLOT_NODE_III, "CHRONOS SPIRE MODULE", 18, 12, "node_iii_phase_mk6"],
        ["node_iii_eternal_i3", "Eternal Halo Node III", SlotRules_1.SLOT_NODE_III, "ETERNAL HALO MODULE", 19, 12, "node_iii_phase_mk6"],
        ["node_iii_absolute_i4", "Absolute Monolith Node III", SlotRules_1.SLOT_NODE_III, "ABSOLUTE MONOLITH MODULE", 20, 12, "node_iii_phase_mk6"],
        ["node_iii_omega_i5", "Omega Crown Node III", SlotRules_1.SLOT_NODE_III, "OMEGA CROWN MODULE", 21, 12, "node_iii_phase_mk6"],
        ["node_iii_zenith_i6", "Zenith Spire Node III", SlotRules_1.SLOT_NODE_III, "ZENITH SPIRE MODULE", 22, 12, "node_iii_phase_mk6"],
        ["node_iii_apotheosis_i7", "Apotheosis Halo Node III", SlotRules_1.SLOT_NODE_III, "APOTHEOSIS HALO MODULE", 23, 12, "node_iii_phase_mk6"],
        ["node_iii_infinite_i8", "Infinite Astra Node III", SlotRules_1.SLOT_NODE_III, "INFINITE ASTRA MODULE", 24, 12, "node_iii_phase_mk6"],
    ];
    return specs.map(([visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId]) => infinityNodeEntry(visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId));
}
