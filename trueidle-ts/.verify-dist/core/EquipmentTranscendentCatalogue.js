"use strict";
/**
 * Modular catalogue entries for the 3 Transcendent tier families (tiers 35..49, VOID, MK-IV):
 * Transcendent, Ethereal, Cosmic.
 *
 * Faithful port of `EquipmentTranscendentCatalogue.kt`.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildTranscendentArmorEntries = buildTranscendentArmorEntries;
exports.buildTranscendentWeaponEntries = buildTranscendentWeaponEntries;
exports.buildTranscendentNodeEntries = buildTranscendentNodeEntries;
const SlotRules_1 = require("./SlotRules");
const EquipmentAssetIds_1 = require("./EquipmentAssetIds");
const EquipmentVisualTypes_1 = require("./EquipmentVisualTypes");
const EquipmentVisualCatalogueTypes_1 = require("./EquipmentVisualCatalogueTypes");
const EquipmentFedCatalogue_1 = require("./EquipmentFedCatalogue");
function transcendentArmorEntry(visualId, canonicalName, slot, fedCol, silhouetteLabel, helmet = null, back = EquipmentVisualTypes_1.BackAttachmentKind.NONE, atlasRow = 4) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family: EquipmentVisualTypes_1.ArmorVisualFamily.VOID,
        silhouetteLabel,
        prototypeMkStage: 4,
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
function buildTranscendentArmorEntries() {
    const specs = [
        {
            idSuffix: "transcendent_t1",
            prefix: "Transcendent",
            fedCol: 25,
            visorName: "Transcendent Twin Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM,
            dusterName: "Transcendent Fin Duster",
            dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.SCARF_CAPE,
            rigName: "Transcendent Wing Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.DRONE_PINS,
        },
        {
            idSuffix: "ethereal_t2",
            prefix: "Ethereal",
            fedCol: 26,
            visorName: "Ethereal Wraith Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM,
            dusterName: "Ethereal Tattered Duster",
            dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.SCARF_CAPE,
            rigName: "Ethereal Spectral Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.DRONE_PINS,
        },
        {
            idSuffix: "cosmic_t3",
            prefix: "Cosmic",
            fedCol: 27,
            visorName: "Cosmic Crown Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM,
            dusterName: "Cosmic Starfield Duster",
            dusterBack: EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO,
            rigName: "Cosmic Orbit Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.APEX_FIN_HALO,
        },
    ];
    const list = [];
    for (const b of specs) {
        list.push(transcendentArmorEntry(`visor_${b.idSuffix}`, b.visorName, SlotRules_1.SLOT_VISOR, b.fedCol, (0, EquipmentVisualTypes_1.helmetSilhouetteDisplayName)(b.helmet), b.helmet, EquipmentVisualTypes_1.BackAttachmentKind.NONE, 6), transcendentArmorEntry(`vest_${b.idSuffix}`, `${b.prefix} Vest`, SlotRules_1.SLOT_VEST, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.VOID).toUpperCase()), transcendentArmorEntry(`grips_${b.idSuffix}`, `${b.prefix} Grips`, SlotRules_1.SLOT_GRIPS, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.VOID).toUpperCase()), transcendentArmorEntry(`pants_${b.idSuffix}`, `${b.prefix} Pants`, SlotRules_1.SLOT_PANTS, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.VOID).toUpperCase()), transcendentArmorEntry(`boots_${b.idSuffix}`, `${b.prefix} Boots`, SlotRules_1.SLOT_BOOTS, b.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(EquipmentVisualTypes_1.ArmorVisualFamily.VOID).toUpperCase()), transcendentArmorEntry(`duster_${b.idSuffix}`, b.dusterName, SlotRules_1.SLOT_DUSTER, b.fedCol, (0, EquipmentVisualTypes_1.backAttachmentDisplayName)(b.dusterBack), null, b.dusterBack), transcendentArmorEntry(`rig_${b.idSuffix}`, b.rigName, SlotRules_1.SLOT_RIG, b.fedCol, (0, EquipmentVisualTypes_1.backAttachmentDisplayName)(b.rigBack), null, b.rigBack));
    }
    return list;
}
function transcendentWeaponEntry(visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId, anchors) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family: EquipmentVisualTypes_1.ArmorVisualFamily.VOID,
        silhouetteLabel: (0, EquipmentVisualTypes_1.weaponSilhouetteDisplayName)(silhouette),
        prototypeMkStage: 4,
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
function buildTranscendentWeaponEntries(anchors) {
    const specs = [
        ["blade_transcendent_t1", "Transcendent Void Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_SABER, 0, 25, 2, "blade_tactical_dagger"],
        ["rifle_transcendent_t1", "Transcendent Rail Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_LANCE, 1, 25, 0, "rifle_assault_carbine"],
        ["sidearm_transcendent_t1", "Transcendent Rotary Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.QUAD_GATLING, 2, 25, 1, "sidearm_rotary_vulcan"],
        ["blade_ethereal_t2", "Ethereal Halberd Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.SPEAR_HALBERD, 0, 26, 2, "blade_tactical_dagger"],
        ["rifle_ethereal_t2", "Ethereal Lance Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_LANCE, 1, 26, 0, "rifle_assault_carbine"],
        ["sidearm_ethereal_t2", "Ethereal Twin-Drum Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.QUAD_GATLING, 2, 26, 1, "sidearm_rotary_vulcan"],
        ["blade_cosmic_t3", "Cosmic Scythe Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE, 0, 27, 2, "blade_tactical_dagger"],
        ["rifle_cosmic_t3", "Cosmic Gravity Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, 1, 27, 0, "rifle_assault_carbine"],
        ["sidearm_cosmic_t3", "Cosmic Orbital Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, 2, 27, 1, "sidearm_rotary_vulcan"],
    ];
    return specs.map(([visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId]) => transcendentWeaponEntry(visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId, anchors));
}
function transcendentNodeEntry(visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family: EquipmentVisualTypes_1.ArmorVisualFamily.VOID,
        silhouetteLabel,
        prototypeMkStage: 4,
        helmetSilhouette: null,
        weaponSilhouette: EquipmentVisualTypes_1.WeaponSilhouette.NONE,
        backAttachment: EquipmentVisualTypes_1.BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds_1.EquipmentAssetIds.EQUIP_NANO_TRANSCENDENT_ATLAS,
        atlasRow: iconRow,
        iconCoord: (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, iconRow, { isNode: true, isFed: true }),
        fallbackVisualId,
        fedVariantCol: fedCol,
    });
}
function buildTranscendentNodeEntries() {
    const specs = [
        ["node_i_transcendent_t1", "Transcendent Aperture Node I", SlotRules_1.SLOT_NODE_I, "TRANSCENDENT APERTURE MODULE", 25, 10, "node_i_sensor_mk1"],
        ["node_i_ethereal_t2", "Ethereal Rune Node I", SlotRules_1.SLOT_NODE_I, "ETHEREAL RUNE MODULE", 26, 10, "node_i_sensor_mk1"],
        ["node_i_cosmic_t3", "Cosmic Atom Node I", SlotRules_1.SLOT_NODE_I, "COSMIC ATOM MODULE", 27, 10, "node_i_sensor_mk1"],
        ["node_ii_transcendent_t1", "Transcendent Void Core Node II", SlotRules_1.SLOT_NODE_II, "TRANSCENDENT VOID CORE", 25, 11, "node_ii_reactor_mk3"],
        ["node_ii_ethereal_t2", "Ethereal Matrix Node II", SlotRules_1.SLOT_NODE_II, "ETHEREAL MATRIX CORE", 26, 11, "node_ii_reactor_mk3"],
        ["node_ii_cosmic_t3", "Cosmic Vortex Node II", SlotRules_1.SLOT_NODE_II, "COSMIC VORTEX CORE", 27, 11, "node_ii_reactor_mk3"],
        ["node_iii_transcendent_t1", "Transcendent Crest Node III", SlotRules_1.SLOT_NODE_III, "TRANSCENDENT CREST MODULE", 25, 12, "node_iii_phase_mk6"],
        ["node_iii_ethereal_t2", "Ethereal Halo Node III", SlotRules_1.SLOT_NODE_III, "ETHEREAL HALO MODULE", 26, 12, "node_iii_phase_mk6"],
        ["node_iii_cosmic_t3", "Cosmic Crown Node III", SlotRules_1.SLOT_NODE_III, "COSMIC CROWN MODULE", 27, 12, "node_iii_phase_mk6"],
    ];
    return specs.map(([visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId]) => transcendentNodeEntry(visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId));
}
