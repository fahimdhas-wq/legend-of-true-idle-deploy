"use strict";
/**
 * Modular catalogue entries for the 4 Ascendant tier families (tiers 28..34):
 * SSR Flux, UR Valkyrie, URR Tempest, EX Overlord. All share ARC_TECH (MK-III).
 *
 * Faithful port of `EquipmentAscendantCatalogue.kt`.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildAscendantArmorEntries = buildAscendantArmorEntries;
exports.buildAscendantWeaponEntries = buildAscendantWeaponEntries;
exports.buildAscendantNodeEntries = buildAscendantNodeEntries;
const SlotRules_1 = require("./SlotRules");
const EquipmentAssetIds_1 = require("./EquipmentAssetIds");
const EquipmentVisualTypes_1 = require("./EquipmentVisualTypes");
const EquipmentVisualCatalogueTypes_1 = require("./EquipmentVisualCatalogueTypes");
const EquipmentFedCatalogue_1 = require("./EquipmentFedCatalogue");
function ascendantArmorEntry(visualId, canonicalName, slot, fedCol, silhouetteLabel, helmet = null, back = EquipmentVisualTypes_1.BackAttachmentKind.NONE, atlasRow = 3) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family: EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH,
        silhouetteLabel,
        prototypeMkStage: 3,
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
function buildAscendantArmorEntries() {
    const specs = [
        {
            idSuffix: "valkyrie_ur",
            prefix: "Valkyrie",
            fedCol: 10,
            visorName: "Valkyrie Wing Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM,
            dusterName: "Valkyrie Aero Duster",
            rigName: "Valkyrie Thruster Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.DRONE_PINS,
        },
        {
            idSuffix: "tempest_urr",
            prefix: "Tempest",
            fedCol: 11,
            visorName: "Tempest Horn Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM,
            dusterName: "Tempest Storm Duster",
            rigName: "Tempest Pylon Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.REACTOR_CAPACITOR,
        },
        {
            idSuffix: "overlord_ex",
            prefix: "Overlord",
            fedCol: 12,
            visorName: "Overlord Crown Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM,
            dusterName: "Overlord Command Duster",
            rigName: "Overlord Orbital Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.APEX_FIN_HALO,
        },
    ];
    const list = [];
    for (const b of specs) {
        list.push(ascendantArmorEntry(`visor_${b.idSuffix}`, b.visorName, SlotRules_1.SLOT_VISOR, b.fedCol, (0, EquipmentVisualTypes_1.helmetSilhouetteDisplayName)(b.helmet), b.helmet, EquipmentVisualTypes_1.BackAttachmentKind.NONE, 6), ascendantArmorEntry(`vest_${b.idSuffix}`, `${b.prefix} Vest`, SlotRules_1.SLOT_VEST, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH).toUpperCase()), ascendantArmorEntry(`grips_${b.idSuffix}`, `${b.prefix} Grips`, SlotRules_1.SLOT_GRIPS, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH).toUpperCase()), ascendantArmorEntry(`pants_${b.idSuffix}`, `${b.prefix} Pants`, SlotRules_1.SLOT_PANTS, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH).toUpperCase()), ascendantArmorEntry(`boots_${b.idSuffix}`, `${b.prefix} Boots`, SlotRules_1.SLOT_BOOTS, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH).toUpperCase()), ascendantArmorEntry(`duster_${b.idSuffix}`, b.dusterName, SlotRules_1.SLOT_DUSTER, b.fedCol, (0, EquipmentVisualTypes_1.backAttachmentDisplayName)(EquipmentVisualTypes_1.BackAttachmentKind.SCARF_CAPE), null, EquipmentVisualTypes_1.BackAttachmentKind.SCARF_CAPE), ascendantArmorEntry(`rig_${b.idSuffix}`, b.rigName, SlotRules_1.SLOT_RIG, b.fedCol, (0, EquipmentVisualTypes_1.backAttachmentDisplayName)(b.rigBack), null, b.rigBack));
    }
    return list;
}
function ascendantWeaponEntry(visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId, anchors) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family: EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH,
        silhouetteLabel: (0, EquipmentVisualTypes_1.weaponSilhouetteDisplayName)(silhouette),
        prototypeMkStage: 3,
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
function buildAscendantWeaponEntries(anchors) {
    const specs = [
        ["rifle_flux_ssr", "Flux Pulse Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.PRECISION_RAIL, 1, 9, 0, "rifle_assault_carbine"],
        ["sidearm_flux_ssr", "Flux Accelerator Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.QUAD_GATLING, 2, 9, 1, "sidearm_rotary_vulcan"],
        ["blade_valkyrie_ur", "Valkyrie Volt Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_SABER, 0, 10, 2, "blade_tactical_dagger"],
        ["rifle_valkyrie_ur", "Valkyrie Lance Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_LANCE, 1, 10, 0, "rifle_assault_carbine"],
        ["sidearm_valkyrie_ur", "Valkyrie Aero Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.QUAD_GATLING, 2, 10, 1, "sidearm_rotary_vulcan"],
        ["blade_tempest_urr", "Tempest Halberd Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.SPEAR_HALBERD, 0, 11, 2, "blade_tactical_dagger"],
        ["rifle_tempest_urr", "Tempest Coil Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.PRECISION_RAIL, 1, 11, 0, "rifle_assault_carbine"],
        ["sidearm_tempest_urr", "Tempest Storm Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.QUAD_GATLING, 2, 11, 1, "sidearm_rotary_vulcan"],
        ["blade_overlord_ex", "Overlord Phase Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.GREATSWORD, 0, 12, 2, "blade_tactical_dagger"],
        ["rifle_overlord_ex", "Overlord Singularity Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, 1, 12, 0, "rifle_assault_carbine"],
        ["sidearm_overlord_ex", "Overlord Gatling Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, 2, 12, 1, "sidearm_rotary_vulcan"],
    ];
    return specs.map(([visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId]) => ascendantWeaponEntry(visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId, anchors));
}
function ascendantNodeEntry(visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family: EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH,
        silhouetteLabel,
        prototypeMkStage: 3,
        helmetSilhouette: null,
        weaponSilhouette: EquipmentVisualTypes_1.WeaponSilhouette.NONE,
        backAttachment: EquipmentVisualTypes_1.BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds_1.EquipmentAssetIds.EQUIP_NANO_ASCENDANT_ATLAS,
        atlasRow: iconRow,
        iconCoord: (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, iconRow, { isNode: true, isFed: true }),
        fallbackVisualId,
        fedVariantCol: fedCol,
    });
}
function buildAscendantNodeEntries() {
    const specs = [
        ["node_i_flux_ssr", "Flux Relay Node I", SlotRules_1.SLOT_NODE_I, "FLUX RELAY MODULE", 9, 10, "node_i_sensor_mk1"],
        ["node_i_valkyrie_ur", "Valkyrie Wing Node I", SlotRules_1.SLOT_NODE_I, "VALKYRIE WING MODULE", 10, 10, "node_i_sensor_mk1"],
        ["node_i_tempest_urr", "Tempest Arc Node I", SlotRules_1.SLOT_NODE_I, "TEMPEST ARC MODULE", 11, 10, "node_i_sensor_mk1"],
        ["node_i_overlord_ex", "Overlord Imperial Node I", SlotRules_1.SLOT_NODE_I, "OVERLORD IMPERIAL MODULE", 12, 10, "node_i_sensor_mk1"],
        ["node_ii_flux_ssr", "Flux Capacitor Node II", SlotRules_1.SLOT_NODE_II, "FLUX CAPACITOR CORE", 9, 11, "node_ii_reactor_mk3"],
        ["node_ii_valkyrie_ur", "Valkyrie Aero Node II", SlotRules_1.SLOT_NODE_II, "VALKYRIE AERO CORE", 10, 11, "node_ii_reactor_mk3"],
        ["node_ii_tempest_urr", "Tempest Coil Node II", SlotRules_1.SLOT_NODE_II, "TEMPEST COIL CORE", 11, 11, "node_ii_reactor_mk3"],
        ["node_ii_overlord_ex", "Overlord Nexus Node II", SlotRules_1.SLOT_NODE_II, "OVERLORD NEXUS CORE", 12, 11, "node_ii_reactor_mk3"],
        ["node_iii_flux_ssr", "Flux Crest Node III", SlotRules_1.SLOT_NODE_III, "FLUX CREST MODULE", 9, 12, "node_iii_phase_mk6"],
        ["node_iii_valkyrie_ur", "Valkyrie Crest Node III", SlotRules_1.SLOT_NODE_III, "VALKYRIE CREST MODULE", 10, 12, "node_iii_phase_mk6"],
        ["node_iii_tempest_urr", "Tempest Storm Node III", SlotRules_1.SLOT_NODE_III, "TEMPEST STORM MODULE", 11, 12, "node_iii_phase_mk6"],
        ["node_iii_overlord_ex", "Overlord Crown Node III", SlotRules_1.SLOT_NODE_III, "OVERLORD CROWN MODULE", 12, 12, "node_iii_phase_mk6"],
    ];
    return specs.map(([visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId]) => ascendantNodeEntry(visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId));
}
