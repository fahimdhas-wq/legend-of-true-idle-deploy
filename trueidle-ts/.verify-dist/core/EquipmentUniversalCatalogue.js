"use strict";
/**
 * Modular catalogue entries for the 4 Universal tier families (tiers 50..69, DIVINE, MK-V):
 * Omni, Singularity, Continuum, Paradox.
 *
 * Faithful port of `EquipmentUniversalCatalogue.kt`.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildUniversalArmorEntries = buildUniversalArmorEntries;
exports.buildUniversalWeaponEntries = buildUniversalWeaponEntries;
exports.buildUniversalNodeEntries = buildUniversalNodeEntries;
const SlotRules_1 = require("./SlotRules");
const EquipmentAssetIds_1 = require("./EquipmentAssetIds");
const EquipmentVisualTypes_1 = require("./EquipmentVisualTypes");
const EquipmentVisualCatalogueTypes_1 = require("./EquipmentVisualCatalogueTypes");
const EquipmentFedCatalogue_1 = require("./EquipmentFedCatalogue");
function universalArmorEntry(visualId, canonicalName, slot, fedCol, silhouetteLabel, helmet = null, back = EquipmentVisualTypes_1.BackAttachmentKind.NONE, atlasRow = 5) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family: EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE,
        silhouetteLabel,
        prototypeMkStage: 5,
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
function buildUniversalArmorEntries() {
    const specs = [
        {
            idSuffix: "omni_u1",
            prefix: "Omni",
            fedCol: 13,
            visorName: "Omni Halo Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM,
            dusterName: "Omni Orbital Duster",
            dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO,
            rigName: "Omni Wing Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO,
        },
        {
            idSuffix: "singularity_u2",
            prefix: "Singularity",
            fedCol: 14,
            visorName: "Singularity Horn Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM,
            dusterName: "Singularity Shroud Duster",
            dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.SCARF_CAPE,
            rigName: "Singularity Vortex Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.DRONE_PINS,
        },
        {
            idSuffix: "continuum_u3",
            prefix: "Continuum",
            fedCol: 15,
            visorName: "Continuum Crown Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM,
            dusterName: "Continuum Mantle Duster",
            dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO,
            rigName: "Continuum Fin Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.APEX_FIN_HALO,
        },
        {
            idSuffix: "paradox_u4",
            prefix: "Paradox",
            fedCol: 16,
            visorName: "Paradox Crest Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM,
            dusterName: "Paradox Eclipse Duster",
            dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO,
            rigName: "Paradox Orbital Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO,
        },
    ];
    const list = [];
    for (const b of specs) {
        list.push(universalArmorEntry(`visor_${b.idSuffix}`, b.visorName, SlotRules_1.SLOT_VISOR, b.fedCol, (0, EquipmentVisualTypes_1.helmetSilhouetteDisplayName)(b.helmet), b.helmet, EquipmentVisualTypes_1.BackAttachmentKind.NONE, 6), universalArmorEntry(`vest_${b.idSuffix}`, `${b.prefix} Vest`, SlotRules_1.SLOT_VEST, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE).toUpperCase()), universalArmorEntry(`grips_${b.idSuffix}`, `${b.prefix} Grips`, SlotRules_1.SLOT_GRIPS, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE).toUpperCase()), universalArmorEntry(`pants_${b.idSuffix}`, `${b.prefix} Pants`, SlotRules_1.SLOT_PANTS, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE).toUpperCase()), universalArmorEntry(`boots_${b.idSuffix}`, `${b.prefix} Boots`, SlotRules_1.SLOT_BOOTS, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE).toUpperCase()), universalArmorEntry(`duster_${b.idSuffix}`, b.dusterName, SlotRules_1.SLOT_DUSTER, b.fedCol, (0, EquipmentVisualTypes_1.backAttachmentDisplayName)(b.dusterBack), null, b.dusterBack), universalArmorEntry(`rig_${b.idSuffix}`, b.rigName, SlotRules_1.SLOT_RIG, b.fedCol, (0, EquipmentVisualTypes_1.backAttachmentDisplayName)(b.rigBack), null, b.rigBack));
    }
    return list;
}
function universalWeaponEntry(visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId, anchors) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family: EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE,
        silhouetteLabel: (0, EquipmentVisualTypes_1.weaponSilhouetteDisplayName)(silhouette),
        prototypeMkStage: 5,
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
function buildUniversalWeaponEntries(anchors) {
    const specs = [
        ["blade_omni_u1", "Omni Radiant Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE, 0, 13, 2, "blade_tactical_dagger"],
        ["rifle_omni_u1", "Omni Pulse Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, 1, 13, 0, "rifle_assault_carbine"],
        ["sidearm_omni_u1", "Omni Aether Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, 2, 13, 1, "sidearm_rotary_vulcan"],
        ["blade_singularity_u2", "Singularity Cleaver Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE, 0, 14, 2, "blade_tactical_dagger"],
        ["rifle_singularity_u2", "Singularity Rift Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, 1, 14, 0, "rifle_assault_carbine"],
        ["sidearm_singularity_u2", "Singularity Vortex Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, 2, 14, 1, "sidearm_rotary_vulcan"],
        ["blade_continuum_u3", "Continuum Lance Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.SPEAR_HALBERD, 0, 15, 2, "blade_tactical_dagger"],
        ["rifle_continuum_u3", "Continuum Rail Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, 1, 15, 0, "rifle_assault_carbine"],
        ["sidearm_continuum_u3", "Continuum Rotary Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, 2, 15, 1, "sidearm_rotary_vulcan"],
        ["blade_paradox_u4", "Paradox Scythe Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE, 0, 16, 2, "blade_tactical_dagger"],
        ["rifle_paradox_u4", "Paradox Nova Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, 1, 16, 0, "rifle_assault_carbine"],
        ["sidearm_paradox_u4", "Paradox Rotary Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, 2, 16, 1, "sidearm_rotary_vulcan"],
    ];
    return specs.map(([visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId]) => universalWeaponEntry(visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId, anchors));
}
function universalNodeEntry(visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family: EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE,
        silhouetteLabel,
        prototypeMkStage: 5,
        helmetSilhouette: null,
        weaponSilhouette: EquipmentVisualTypes_1.WeaponSilhouette.NONE,
        backAttachment: EquipmentVisualTypes_1.BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds_1.EquipmentAssetIds.EQUIP_NANO_UNIVERSAL_ATLAS,
        atlasRow: iconRow,
        iconCoord: (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, iconRow, { isNode: true, isFed: true }),
        fallbackVisualId,
        fedVariantCol: fedCol,
    });
}
function buildUniversalNodeEntries() {
    const specs = [
        ["node_i_omni_u1", "Omni Halo Node I", SlotRules_1.SLOT_NODE_I, "OMNI HALO MODULE", 13, 10, "node_i_sensor_mk1"],
        ["node_i_singularity_u2", "Singularity Rift Node I", SlotRules_1.SLOT_NODE_I, "SINGULARITY RIFT MODULE", 14, 10, "node_i_sensor_mk1"],
        ["node_i_continuum_u3", "Continuum Prism Node I", SlotRules_1.SLOT_NODE_I, "CONTINUUM PRISM MODULE", 15, 10, "node_i_sensor_mk1"],
        ["node_i_paradox_u4", "Paradox Eclipse Node I", SlotRules_1.SLOT_NODE_I, "PARADOX ECLIPSE MODULE", 16, 10, "node_i_sensor_mk1"],
        ["node_ii_omni_u1", "Omni Core Node II", SlotRules_1.SLOT_NODE_II, "OMNI REACTOR CORE", 13, 11, "node_ii_reactor_mk3"],
        ["node_ii_singularity_u2", "Singularity Core Node II", SlotRules_1.SLOT_NODE_II, "SINGULARITY WELL CORE", 14, 11, "node_ii_reactor_mk3"],
        ["node_ii_continuum_u3", "Continuum Reactor Node II", SlotRules_1.SLOT_NODE_II, "CONTINUUM REACTOR CORE", 15, 11, "node_ii_reactor_mk3"],
        ["node_ii_paradox_u4", "Paradox Conduit Node II", SlotRules_1.SLOT_NODE_II, "PARADOX CONDUIT CORE", 16, 11, "node_ii_reactor_mk3"],
        ["node_iii_omni_u1", "Omni Crown Node III", SlotRules_1.SLOT_NODE_III, "OMNI CROWN MODULE", 13, 12, "node_iii_phase_mk6"],
        ["node_iii_singularity_u2", "Singularity Vortex Node III", SlotRules_1.SLOT_NODE_III, "SINGULARITY VORTEX MODULE", 14, 12, "node_iii_phase_mk6"],
        ["node_iii_continuum_u3", "Continuum Spire Node III", SlotRules_1.SLOT_NODE_III, "CONTINUUM SPIRE MODULE", 15, 12, "node_iii_phase_mk6"],
        ["node_iii_paradox_u4", "Paradox Halo Node III", SlotRules_1.SLOT_NODE_III, "PARADOX HALO MODULE", 16, 12, "node_iii_phase_mk6"],
    ];
    return specs.map(([visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId]) => universalNodeEntry(visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId));
}
