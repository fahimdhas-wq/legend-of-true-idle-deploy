"use strict";
/**
 * Pure catalogue entry builders covering the 7 flagship armor/weapon/node families and
 * the bespoke F..SSS modular hardware variants.
 *
 * Faithful port of `EquipmentFedCatalogue.kt`.
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.stageRow = stageRow;
exports.buildAllArmorEntries = buildAllArmorEntries;
exports.buildAllWeaponEntries = buildAllWeaponEntries;
exports.buildAllNodeEntries = buildAllNodeEntries;
const SlotRules_1 = require("./SlotRules");
const EquipmentAssetIds_1 = require("./EquipmentAssetIds");
const EquipmentVisualTypes_1 = require("./EquipmentVisualTypes");
const EquipmentVisualCatalogueTypes_1 = require("./EquipmentVisualCatalogueTypes");
const EquipmentVisualRules_1 = require("./EquipmentVisualRules");
function familyPrefix(family) {
    switch (family) {
        case EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT:
            return "Recon";
        case EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL:
            return "Tactical";
        case EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY:
            return "Juggernaut";
        case EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH:
            return "Flux";
        case EquipmentVisualTypes_1.ArmorVisualFamily.VOID:
            return "Phase";
        case EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE:
            return "Sovereign";
        case EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT:
            return "Apex";
    }
}
function modularColForFlagshipFamily(family) {
    switch (family) {
        case EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT:
            return 0;
        case EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL:
            return 3;
        case EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY:
            return 5;
        case EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH:
            return 9;
        default:
            return null;
    }
}
function atlasIdForSlot(slot) {
    switch (slot) {
        case SlotRules_1.SLOT_VISOR:
        case SlotRules_1.SLOT_VEST:
        case SlotRules_1.SLOT_GRIPS:
        case SlotRules_1.SLOT_PANTS:
        case SlotRules_1.SLOT_BOOTS:
        case SlotRules_1.SLOT_DUSTER:
        case SlotRules_1.SLOT_RIG:
            return EquipmentAssetIds_1.EquipmentAssetIds.HERO_ARMOR_FED;
        case SlotRules_1.SLOT_BLADE:
        case SlotRules_1.SLOT_RIFLE:
        case SlotRules_1.SLOT_SIDEARM:
            return EquipmentAssetIds_1.EquipmentAssetIds.HERO_WEAPONS_FED;
        case SlotRules_1.SLOT_NODE_I:
        case SlotRules_1.SLOT_NODE_II:
        case SlotRules_1.SLOT_NODE_III:
            return EquipmentAssetIds_1.EquipmentAssetIds.EQUIP_NANO_FED_ATLAS;
        default:
            return EquipmentAssetIds_1.EquipmentAssetIds.HERO_ARMOR_FED;
    }
}
function stageRow(slot) {
    switch (slot) {
        case SlotRules_1.SLOT_RIFLE:
            return 0;
        case SlotRules_1.SLOT_SIDEARM:
            return 1;
        case SlotRules_1.SLOT_BLADE:
            return 2;
        case SlotRules_1.SLOT_VISOR:
            return 3;
        case SlotRules_1.SLOT_VEST:
            return 4;
        case SlotRules_1.SLOT_GRIPS:
            return 5;
        case SlotRules_1.SLOT_PANTS:
            return 6;
        case SlotRules_1.SLOT_BOOTS:
            return 7;
        case SlotRules_1.SLOT_DUSTER:
            return 8;
        case SlotRules_1.SLOT_RIG:
            return 9;
        case SlotRules_1.SLOT_NODE_I:
            return 10;
        case SlotRules_1.SLOT_NODE_II:
            return 11;
        case SlotRules_1.SLOT_NODE_III:
            return 12;
        default:
            return 4;
    }
}
function fedArmorEntry(visualId, canonicalName, slot, family, fedCol, silhouetteLabel, options = {}) {
    const prototypeMkStage = options.prototypeMkStage ?? (fedCol >= 6 ? 2 : 1);
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family,
        silhouetteLabel,
        prototypeMkStage,
        helmetSilhouette: options.helmet ?? null,
        weaponSilhouette: EquipmentVisualTypes_1.WeaponSilhouette.NONE,
        backAttachment: options.back ?? EquipmentVisualTypes_1.BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds_1.EquipmentAssetIds.HERO_ARMOR_FED,
        atlasRow: options.atlasRow ?? (0, EquipmentVisualTypes_1.armorFamilyOrdinal)(family),
        iconCoord: (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, stageRow(slot), { isFed: true }),
        fallbackVisualId: `${slot.toLowerCase()}_scout_mk1`,
        fedVariantCol: fedCol,
    });
}
function buildAllArmorEntries() {
    const list = [];
    const visorDefs = [
        [EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT, EquipmentVisualTypes_1.HelmetSilhouette.CLOSED_VISOR, "Recon Sealed Visor"],
        [EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, EquipmentVisualTypes_1.HelmetSilhouette.SPLIT_OPTIC, "Tactical Optic Visor"],
        [EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, EquipmentVisualTypes_1.HelmetSilhouette.HEAVY_JUGGERNAUT, "Juggernaut Blast Visor"],
        [EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH, EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM, "Flux Mast Visor"],
        [EquipmentVisualTypes_1.ArmorVisualFamily.VOID, EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM, "Phase Mast Visor"],
        [EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE, EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM, "Sovereign Array Visor"],
        [EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT, EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM, "Apex Command Visor"],
    ];
    for (const [family, helm, name] of visorDefs) {
        const mk = mkStageForFamily(family);
        const fedCol = modularColForFlagshipFamily(family);
        const row = (0, EquipmentVisualRules_1.resolveHelmetRowIndex)(helm, family);
        const coord = fedCol !== null
            ? (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, 3, { isFed: true })
            : row <= 6
                ? (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(row, 6)
                : (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(row - 7, 7);
        list.push((0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
            visualId: `visor_${family.toLowerCase()}_mk${mk}`,
            canonicalName: name,
            slot: SlotRules_1.SLOT_VISOR,
            family,
            silhouetteLabel: (0, EquipmentVisualTypes_1.helmetSilhouetteDisplayName)(helm),
            prototypeMkStage: mk,
            helmetSilhouette: helm,
            weaponSilhouette: EquipmentVisualTypes_1.WeaponSilhouette.NONE,
            backAttachment: EquipmentVisualTypes_1.BackAttachmentKind.NONE,
            atlasId: EquipmentAssetIds_1.EquipmentAssetIds.HERO_ARMOR_FED,
            atlasRow: fedCol !== null ? 6 : row,
            iconCoord: coord,
            fallbackVisualId: "visor_scout_mk1",
            fedVariantCol: fedCol,
            isLegacyAlias: (family === EquipmentVisualTypes_1.ArmorVisualFamily.VOID ||
                family === EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE ||
                family === EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT) &&
                fedCol === null,
        }));
    }
    list.push((0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId: "visor_tactical_array_mk3",
        canonicalName: "Tactical Command Visor",
        slot: SlotRules_1.SLOT_VISOR,
        family: EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL,
        silhouetteLabel: (0, EquipmentVisualTypes_1.helmetSilhouetteDisplayName)(EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM),
        prototypeMkStage: 3,
        helmetSilhouette: EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM,
        weaponSilhouette: EquipmentVisualTypes_1.WeaponSilhouette.NONE,
        backAttachment: EquipmentVisualTypes_1.BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds_1.EquipmentAssetIds.HERO_ARMOR_FED,
        atlasRow: 6,
        iconCoord: (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(3, 3, { isFed: true }),
        fallbackVisualId: "visor_scout_mk1",
        fedVariantCol: 3,
    }));
    list.push((0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId: "visor_flux_optic_mk3",
        canonicalName: "Flux Split-Optic Visor",
        slot: SlotRules_1.SLOT_VISOR,
        family: EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH,
        silhouetteLabel: (0, EquipmentVisualTypes_1.helmetSilhouetteDisplayName)(EquipmentVisualTypes_1.HelmetSilhouette.SPLIT_OPTIC),
        prototypeMkStage: 3,
        helmetSilhouette: EquipmentVisualTypes_1.HelmetSilhouette.SPLIT_OPTIC,
        weaponSilhouette: EquipmentVisualTypes_1.WeaponSilhouette.NONE,
        backAttachment: EquipmentVisualTypes_1.BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds_1.EquipmentAssetIds.HERO_ARMOR_FED,
        atlasRow: 6,
        iconCoord: (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(9, 3, { isFed: true }),
        fallbackVisualId: "visor_scout_mk1",
        fedVariantCol: 9,
    }));
    const coreSlots = [
        [SlotRules_1.SLOT_VEST, 0],
        [SlotRules_1.SLOT_GRIPS, 1],
        [SlotRules_1.SLOT_PANTS, 2],
        [SlotRules_1.SLOT_BOOTS, 3],
    ];
    for (const [slot, iconRow] of coreSlots) {
        for (const family of ARMOR_FAMILY_ORDER) {
            const mk = mkStageForFamily(family);
            const prefix = familyPrefix(family);
            const fedCol = modularColForFlagshipFamily(family);
            list.push((0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
                visualId: `${slot.toLowerCase()}_${family.toLowerCase()}_mk${mk}`,
                canonicalName: `${prefix} ${slot}`,
                slot,
                family,
                silhouetteLabel: (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(family).toUpperCase(),
                prototypeMkStage: mk,
                helmetSilhouette: null,
                weaponSilhouette: EquipmentVisualTypes_1.WeaponSilhouette.NONE,
                backAttachment: EquipmentVisualTypes_1.BackAttachmentKind.NONE,
                atlasId: fedCol !== null ? EquipmentAssetIds_1.EquipmentAssetIds.HERO_ARMOR_FED : atlasIdForSlot(slot),
                atlasRow: (0, EquipmentVisualTypes_1.armorFamilyOrdinal)(family),
                iconCoord: fedCol !== null
                    ? (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, stageRow(slot), { isFed: true })
                    : (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)((0, EquipmentVisualTypes_1.armorFamilyOrdinal)(family), iconRow),
                fallbackVisualId: `${slot.toLowerCase()}_scout_mk1`,
                fedVariantCol: fedCol,
                isLegacyAlias: (family === EquipmentVisualTypes_1.ArmorVisualFamily.VOID ||
                    family === EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE ||
                    family === EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT) &&
                    fedCol === null,
            }));
        }
    }
    for (const family of ARMOR_FAMILY_ORDER) {
        const mk = mkStageForFamily(family);
        const prefix = familyPrefix(family);
        const fedCol = modularColForFlagshipFamily(family);
        const back = family === EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT
            ? EquipmentVisualTypes_1.BackAttachmentKind.NONE
            : family === EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE || family === EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT
                ? EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO
                : EquipmentVisualTypes_1.BackAttachmentKind.SCARF_CAPE;
        const canonicalName = family === EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL
            ? "Split-Tail Tactical Duster"
            : `${prefix} Combat Duster`;
        list.push((0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
            visualId: `duster_${family.toLowerCase()}_mk${mk}`,
            canonicalName,
            slot: SlotRules_1.SLOT_DUSTER,
            family,
            silhouetteLabel: (0, EquipmentVisualTypes_1.backAttachmentDisplayName)(EquipmentVisualTypes_1.BackAttachmentKind.SCARF_CAPE),
            prototypeMkStage: mk,
            helmetSilhouette: null,
            weaponSilhouette: EquipmentVisualTypes_1.WeaponSilhouette.NONE,
            backAttachment: back,
            atlasId: EquipmentAssetIds_1.EquipmentAssetIds.HERO_ARMOR_FED,
            atlasRow: (0, EquipmentVisualTypes_1.armorFamilyOrdinal)(family),
            iconCoord: fedCol !== null
                ? (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, 8, { isFed: true })
                : (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)((0, EquipmentVisualTypes_1.armorFamilyOrdinal)(family), 4),
            fallbackVisualId: "duster_scout_mk1",
            fedVariantCol: fedCol,
            isLegacyAlias: (family === EquipmentVisualTypes_1.ArmorVisualFamily.VOID ||
                family === EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE ||
                family === EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT) &&
                fedCol === null,
        }));
    }
    const rigNames = {
        SCOUT: ["Recon Thruster Rig", EquipmentVisualTypes_1.BackAttachmentKind.SCOUT_PACK],
        TACTICAL: ["Tactical Pack Rig", EquipmentVisualTypes_1.BackAttachmentKind.TACTICAL_PACK],
        HEAVY: ["Juggernaut Mount Rig", EquipmentVisualTypes_1.BackAttachmentKind.BACK_SCABBARD],
        ARC_TECH: ["Flux Capacitor Rig", EquipmentVisualTypes_1.BackAttachmentKind.REACTOR_CAPACITOR],
        VOID: ["Phase Propulsion Rig", EquipmentVisualTypes_1.BackAttachmentKind.DRONE_PINS],
        DIVINE: ["Sovereign Orbital Rig", EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO],
        ASCENDANT: ["Apex Orbital Rig", EquipmentVisualTypes_1.BackAttachmentKind.APEX_FIN_HALO],
    };
    for (const family of ARMOR_FAMILY_ORDER) {
        const mk = mkStageForFamily(family);
        const [name, back] = rigNames[family];
        const fedCol = modularColForFlagshipFamily(family);
        list.push((0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
            visualId: `rig_${family.toLowerCase()}_mk${mk}`,
            canonicalName: name,
            slot: SlotRules_1.SLOT_RIG,
            family,
            silhouetteLabel: (0, EquipmentVisualTypes_1.backAttachmentDisplayName)(back),
            prototypeMkStage: mk,
            helmetSilhouette: null,
            weaponSilhouette: EquipmentVisualTypes_1.WeaponSilhouette.NONE,
            backAttachment: back,
            atlasId: EquipmentAssetIds_1.EquipmentAssetIds.HERO_ARMOR_FED,
            atlasRow: (0, EquipmentVisualTypes_1.armorFamilyOrdinal)(family),
            iconCoord: fedCol !== null
                ? (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, 9, { isFed: true })
                : (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)((0, EquipmentVisualTypes_1.armorFamilyOrdinal)(family), 5),
            fallbackVisualId: "rig_scout_mk1",
            fedVariantCol: fedCol,
            isLegacyAlias: (family === EquipmentVisualTypes_1.ArmorVisualFamily.VOID ||
                family === EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE ||
                family === EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT) &&
                fedCol === null,
        }));
    }
    const extraBands = [
        {
            idSuffix: "breacher_e",
            prefix: "Breacher",
            family: EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT,
            fedCol: 1,
            visorName: "Breacher Optic Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.SPLIT_OPTIC,
            dusterName: "Breacher Combat Duster",
            rigName: "Breacher Comms Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.TACTICAL_PACK,
        },
        {
            idSuffix: "vanguard_d",
            prefix: "Vanguard",
            family: EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL,
            fedCol: 2,
            visorName: "Vanguard Crest Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.CLOSED_VISOR,
            dusterName: "Vanguard Combat Duster",
            rigName: "Vanguard Propulsion Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.DRONE_PINS,
        },
        {
            idSuffix: "interceptor_b",
            prefix: "Interceptor",
            family: EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL,
            fedCol: 4,
            visorName: "Interceptor Aero Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.SPLIT_OPTIC,
            dusterName: "Interceptor Combat Duster",
            rigName: "Interceptor Vector Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.TACTICAL_PACK,
        },
        {
            idSuffix: "warden_s",
            prefix: "Warden",
            family: EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY,
            fedCol: 6,
            visorName: "Warden Mast Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM,
            dusterName: "Warden Combat Duster",
            rigName: "Warden Stabilizer Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.REACTOR_CAPACITOR,
        },
        {
            idSuffix: "paladin_ss",
            prefix: "Paladin",
            family: EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY,
            fedCol: 7,
            visorName: "Paladin Wing Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM,
            dusterName: "Paladin Mantle Duster",
            rigName: "Paladin Thruster Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.DRONE_PINS,
        },
        {
            idSuffix: "hyperion_sss",
            prefix: "Hyperion",
            family: EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH,
            fedCol: 8,
            visorName: "Hyperion Crown Visor",
            helmet: EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM,
            dusterName: "Hyperion Wing Duster",
            rigName: "Hyperion Fin Rig",
            rigBack: EquipmentVisualTypes_1.BackAttachmentKind.APEX_FIN_HALO,
        },
    ];
    for (const band of extraBands) {
        const mkStage = band.fedCol >= 6 ? 2 : 1;
        list.push(fedArmorEntry(`visor_${band.idSuffix}`, band.visorName, SlotRules_1.SLOT_VISOR, band.family, band.fedCol, (0, EquipmentVisualTypes_1.helmetSilhouetteDisplayName)(band.helmet), {
            prototypeMkStage: mkStage,
            helmet: band.helmet,
            atlasRow: 6,
        }));
        for (const [slot, noun] of [
            [SlotRules_1.SLOT_VEST, "Vest"],
            [SlotRules_1.SLOT_GRIPS, "Grips"],
            [SlotRules_1.SLOT_PANTS, "Pants"],
            [SlotRules_1.SLOT_BOOTS, "Boots"],
        ]) {
            list.push(fedArmorEntry(`${slot.toLowerCase()}_${band.idSuffix}`, `${band.prefix} ${noun}`, slot, band.family, band.fedCol, (0, EquipmentVisualTypes_1.armorFamilySilhouetteHint)(band.family).toUpperCase(), {
                prototypeMkStage: mkStage,
            }));
        }
        list.push(fedArmorEntry(`duster_${band.idSuffix}`, band.dusterName, SlotRules_1.SLOT_DUSTER, band.family, band.fedCol, (0, EquipmentVisualTypes_1.backAttachmentDisplayName)(EquipmentVisualTypes_1.BackAttachmentKind.SCARF_CAPE), {
            prototypeMkStage: mkStage,
            back: EquipmentVisualTypes_1.BackAttachmentKind.SCARF_CAPE,
        }));
        list.push(fedArmorEntry(`rig_${band.idSuffix}`, band.rigName, SlotRules_1.SLOT_RIG, band.family, band.fedCol, (0, EquipmentVisualTypes_1.backAttachmentDisplayName)(band.rigBack), {
            prototypeMkStage: mkStage,
            back: band.rigBack,
        }));
    }
    list.push(...EquipmentAscendantCatalogue.buildAscendantArmorEntries());
    list.push(...EquipmentTranscendentCatalogue.buildTranscendentArmorEntries());
    list.push(...EquipmentUniversalCatalogue.buildUniversalArmorEntries());
    list.push(...EquipmentInfinityCatalogue.buildInfinityArmorEntries());
    return list;
}
// Imported lazily to avoid a runtime circular import through the catalogue registry.
const EquipmentAscendantCatalogue = __importStar(require("./EquipmentAscendantCatalogue"));
const EquipmentTranscendentCatalogue = __importStar(require("./EquipmentTranscendentCatalogue"));
const EquipmentUniversalCatalogue = __importStar(require("./EquipmentUniversalCatalogue"));
const EquipmentInfinityCatalogue = __importStar(require("./EquipmentInfinityCatalogue"));
function buildAllWeaponEntries(anchors) {
    const list = [];
    const blades = [
        { sil: EquipmentVisualTypes_1.WeaponSilhouette.TACTICAL_DAGGER, fam: EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT, name: "Scrapper Dagger Blade", mk: 1, fedCol: 0 },
        { sil: EquipmentVisualTypes_1.WeaponSilhouette.KATANA_BLADE, fam: EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, name: "Alloy Katana Blade", mk: 1, fedCol: 3 },
        { sil: EquipmentVisualTypes_1.WeaponSilhouette.GREATSWORD, fam: EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, name: "Juggernaut Cleaver Blade", mk: 2, fedCol: 5 },
        { sil: EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_SABER, fam: EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH, name: "Plasma Saber Blade", mk: 3, fedCol: 9 },
        { sil: EquipmentVisualTypes_1.WeaponSilhouette.SPEAR_HALBERD, fam: EquipmentVisualTypes_1.ArmorVisualFamily.VOID, name: "Phase Polearm Blade", mk: 4, fedCol: null },
        { sil: EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE, fam: EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT, name: "Arc Scythe Blade", mk: 6, fedCol: null },
    ];
    blades.forEach((spec, idx) => {
        const { sil, fam, name, mk, fedCol } = spec;
        list.push((0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
            visualId: `blade_${sil.toLowerCase()}`,
            canonicalName: name,
            slot: SlotRules_1.SLOT_BLADE,
            family: fam,
            silhouetteLabel: (0, EquipmentVisualTypes_1.weaponSilhouetteDisplayName)(sil),
            prototypeMkStage: mk,
            helmetSilhouette: null,
            weaponSilhouette: sil,
            backAttachment: EquipmentVisualTypes_1.BackAttachmentKind.NONE,
            atlasId: fedCol !== null ? EquipmentAssetIds_1.EquipmentAssetIds.HERO_WEAPONS_FED : EquipmentAssetIds_1.EquipmentAssetIds.HERO_WEAPONS_FED,
            atlasRow: fedCol !== null ? 0 : idx,
            iconCoord: fedCol !== null ? (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, 2, { isFed: true }) : (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(1 + idx, 8),
            weaponAnchor: anchors.get(sil) ?? null,
            fallbackVisualId: "blade_tactical_dagger",
            fedVariantCol: fedCol,
            isLegacyAlias: sil === EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE || sil === EquipmentVisualTypes_1.WeaponSilhouette.SPEAR_HALBERD,
        }));
    });
    const rifles = [
        { sil: EquipmentVisualTypes_1.WeaponSilhouette.ASSAULT_CARBINE, fam: EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, name: "Assault Carbine Rifle", mk: 1, fedCol: 3 },
        { sil: EquipmentVisualTypes_1.WeaponSilhouette.PRECISION_RAIL, fam: EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH, name: "Hyperion Rail Rifle", mk: 2, fedCol: 8 },
        { sil: EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_LANCE, fam: EquipmentVisualTypes_1.ArmorVisualFamily.VOID, name: "Plasma Lance Rifle", mk: 4, fedCol: null },
        { sil: EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON, fam: EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT, name: "Singularity Cannon Rifle", mk: 6, fedCol: null },
    ];
    rifles.forEach((spec, idx) => {
        const { sil, fam, name, mk, fedCol } = spec;
        list.push((0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
            visualId: `rifle_${sil.toLowerCase()}`,
            canonicalName: name,
            slot: SlotRules_1.SLOT_RIFLE,
            family: fam,
            silhouetteLabel: (0, EquipmentVisualTypes_1.weaponSilhouetteDisplayName)(sil),
            prototypeMkStage: mk,
            helmetSilhouette: null,
            weaponSilhouette: sil,
            backAttachment: EquipmentVisualTypes_1.BackAttachmentKind.NONE,
            atlasId: EquipmentAssetIds_1.EquipmentAssetIds.HERO_WEAPONS_FED,
            atlasRow: fedCol !== null ? 1 : idx,
            iconCoord: fedCol !== null ? (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, 0, { isFed: true }) : (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(idx, 9),
            weaponAnchor: anchors.get(sil) ?? null,
            fallbackVisualId: "rifle_assault_carbine",
            fedVariantCol: fedCol,
            isLegacyAlias: sil === EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON || sil === EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_LANCE,
        }));
    });
    const sidearms = [
        { sil: EquipmentVisualTypes_1.WeaponSilhouette.ROTARY_VULCAN, fam: EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, name: "Rotary Vulcan Sidearm", mk: 2, fedCol: 5 },
        { sil: EquipmentVisualTypes_1.WeaponSilhouette.QUAD_GATLING, fam: EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH, name: "Quad Gatling Sidearm", mk: 4, fedCol: null },
        { sil: EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM, fam: EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT, name: "Apex Rotary Sidearm", mk: 6, fedCol: null },
    ];
    sidearms.forEach((spec, idx) => {
        const { sil, fam, name, mk, fedCol } = spec;
        list.push((0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
            visualId: `sidearm_${sil.toLowerCase()}`,
            canonicalName: name,
            slot: SlotRules_1.SLOT_SIDEARM,
            family: fam,
            silhouetteLabel: (0, EquipmentVisualTypes_1.weaponSilhouetteDisplayName)(sil),
            prototypeMkStage: mk,
            helmetSilhouette: null,
            weaponSilhouette: sil,
            backAttachment: EquipmentVisualTypes_1.BackAttachmentKind.NONE,
            atlasId: EquipmentAssetIds_1.EquipmentAssetIds.HERO_WEAPONS_FED,
            atlasRow: fedCol !== null ? 2 : idx,
            iconCoord: fedCol !== null ? (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, 1, { isFed: true }) : (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(4 + idx, 9),
            weaponAnchor: anchors.get(sil) ?? null,
            fallbackVisualId: "sidearm_rotary_vulcan",
            fedVariantCol: fedCol,
            isLegacyAlias: sil === EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM || sil === EquipmentVisualTypes_1.WeaponSilhouette.QUAD_GATLING,
        }));
    });
    list.push(...buildFedWeaponEntries(anchors));
    list.push(...EquipmentAscendantCatalogue.buildAscendantWeaponEntries(anchors));
    list.push(...EquipmentTranscendentCatalogue.buildTranscendentWeaponEntries(anchors));
    list.push(...EquipmentUniversalCatalogue.buildUniversalWeaponEntries(anchors));
    list.push(...EquipmentInfinityCatalogue.buildInfinityWeaponEntries(anchors));
    return list;
}
function fedWeaponEntry(visualId, canonicalName, slot, family, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId, anchors) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family,
        silhouetteLabel: (0, EquipmentVisualTypes_1.weaponSilhouetteDisplayName)(silhouette),
        prototypeMkStage: fedCol >= 6 ? 2 : 1,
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
function buildFedWeaponEntries(anchors) {
    const specs = [
        ["blade_breacher_e", "Breacher Kukri Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT, EquipmentVisualTypes_1.WeaponSilhouette.TACTICAL_DAGGER, 0, 1, 2, "blade_tactical_dagger"],
        ["blade_vanguard_d", "Vanguard Katana Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, EquipmentVisualTypes_1.WeaponSilhouette.KATANA_BLADE, 0, 2, 2, "blade_tactical_dagger"],
        ["blade_interceptor_b", "Interceptor Carbon Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, EquipmentVisualTypes_1.WeaponSilhouette.KATANA_BLADE, 0, 4, 2, "blade_tactical_dagger"],
        ["blade_warden_s", "Warden Shock Claymore Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, EquipmentVisualTypes_1.WeaponSilhouette.GREATSWORD, 0, 6, 2, "blade_tactical_dagger"],
        ["blade_paladin_ss", "Paladin Flux Saber Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_SABER, 0, 7, 2, "blade_tactical_dagger"],
        ["blade_hyperion_sss", "Hyperion Phase Glaive Blade", SlotRules_1.SLOT_BLADE, EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH, EquipmentVisualTypes_1.WeaponSilhouette.SPEAR_HALBERD, 0, 8, 2, "blade_tactical_dagger"],
        ["rifle_scrapper_f", "Scrapper Carbine Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT, EquipmentVisualTypes_1.WeaponSilhouette.ASSAULT_CARBINE, 1, 0, 0, "rifle_assault_carbine"],
        ["rifle_breacher_e", "Breacher Burst Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT, EquipmentVisualTypes_1.WeaponSilhouette.ASSAULT_CARBINE, 1, 1, 0, "rifle_assault_carbine"],
        ["rifle_vanguard_d", "Vanguard Carbine Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, EquipmentVisualTypes_1.WeaponSilhouette.ASSAULT_CARBINE, 1, 2, 0, "rifle_assault_carbine"],
        ["rifle_interceptor_b", "Interceptor Marksman Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, EquipmentVisualTypes_1.WeaponSilhouette.PRECISION_RAIL, 1, 4, 0, "rifle_assault_carbine"],
        ["rifle_bulwark_a", "Bulwark Battle Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, EquipmentVisualTypes_1.WeaponSilhouette.ASSAULT_CARBINE, 1, 5, 0, "rifle_assault_carbine"],
        ["rifle_warden_s", "Warden Rail Carbine Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, EquipmentVisualTypes_1.WeaponSilhouette.PRECISION_RAIL, 1, 6, 0, "rifle_assault_carbine"],
        ["rifle_paladin_ss", "Paladin Twin-Coil Rifle", SlotRules_1.SLOT_RIFLE, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, EquipmentVisualTypes_1.WeaponSilhouette.PRECISION_RAIL, 1, 7, 0, "rifle_assault_carbine"],
        ["sidearm_scrapper_f", "Scrapper Rotary Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT, EquipmentVisualTypes_1.WeaponSilhouette.ROTARY_VULCAN, 2, 0, 1, "sidearm_rotary_vulcan"],
        ["sidearm_breacher_e", "Breacher Twin-Drum Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT, EquipmentVisualTypes_1.WeaponSilhouette.ROTARY_VULCAN, 2, 1, 1, "sidearm_rotary_vulcan"],
        ["sidearm_vanguard_d", "Vanguard Gyro Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, EquipmentVisualTypes_1.WeaponSilhouette.ROTARY_VULCAN, 2, 2, 1, "sidearm_rotary_vulcan"],
        ["sidearm_striker_c", "Striker Pulse Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, EquipmentVisualTypes_1.WeaponSilhouette.ROTARY_VULCAN, 2, 3, 1, "sidearm_rotary_vulcan"],
        ["sidearm_interceptor_b", "Interceptor Shroud Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, EquipmentVisualTypes_1.WeaponSilhouette.ROTARY_VULCAN, 2, 4, 1, "sidearm_rotary_vulcan"],
        ["sidearm_warden_s", "Warden Cryo-Vulcan Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, EquipmentVisualTypes_1.WeaponSilhouette.ROTARY_VULCAN, 2, 6, 1, "sidearm_rotary_vulcan"],
        ["sidearm_paladin_ss", "Paladin Quad-Drum Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, EquipmentVisualTypes_1.WeaponSilhouette.QUAD_GATLING, 2, 7, 1, "sidearm_rotary_vulcan"],
        ["sidearm_hyperion_sss", "Hyperion Arc Sidearm", SlotRules_1.SLOT_SIDEARM, EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH, EquipmentVisualTypes_1.WeaponSilhouette.QUAD_GATLING, 2, 8, 1, "sidearm_rotary_vulcan"],
    ];
    return specs.map(([visualId, canonicalName, slot, family, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId]) => fedWeaponEntry(visualId, canonicalName, slot, family, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId, anchors));
}
function fedNodeEntry(visualId, canonicalName, slot, family, silhouetteLabel, fedCol, iconRow, fallbackVisualId) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family,
        silhouetteLabel,
        prototypeMkStage: fedCol >= 6 ? 2 : 1,
        helmetSilhouette: null,
        weaponSilhouette: EquipmentVisualTypes_1.WeaponSilhouette.NONE,
        backAttachment: EquipmentVisualTypes_1.BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds_1.EquipmentAssetIds.EQUIP_NANO_FED_ATLAS,
        atlasRow: iconRow,
        iconCoord: (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(fedCol, iconRow, { isNode: true, isFed: true }),
        fallbackVisualId,
        fedVariantCol: fedCol,
    });
}
function legacyNodeEntry(visualId, canonicalName, slot, family, silhouetteLabel, prototypeMkStage, atlasRow, iconCoord, fallbackVisualId) {
    return (0, EquipmentVisualCatalogueTypes_1.makeCatalogEntry)({
        visualId,
        canonicalName,
        slot,
        family,
        silhouetteLabel,
        prototypeMkStage,
        helmetSilhouette: null,
        weaponSilhouette: EquipmentVisualTypes_1.WeaponSilhouette.NONE,
        backAttachment: EquipmentVisualTypes_1.BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds_1.EquipmentAssetIds.EQUIP_NANO_FED_ATLAS,
        atlasRow,
        iconCoord,
        fallbackVisualId,
        isLegacyAlias: true,
    });
}
function buildAllNodeEntries() {
    const list = [
        fedNodeEntry("node_i_sensor_mk1", "Recon Sensor Node I", SlotRules_1.SLOT_NODE_I, EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT, "UTILITY SENSOR MODULE", 0, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_breacher_e", "Breacher Lens Node I", SlotRules_1.SLOT_NODE_I, EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT, "RELAY SENSOR MODULE", 1, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_vanguard_d", "Vanguard Pulse Node I", SlotRules_1.SLOT_NODE_I, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, "OPTIC PULSE MODULE", 2, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_tactical_c", "Tactical Prism Node I", SlotRules_1.SLOT_NODE_I, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, "TACTICAL PRISM MODULE", 3, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_interceptor_b", "Interceptor Relay Node I", SlotRules_1.SLOT_NODE_I, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, "AERO RELAY MODULE", 4, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_juggernaut_a", "Juggernaut Hex Node I", SlotRules_1.SLOT_NODE_I, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, "HEX SHIELD MODULE", 5, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_warden_s", "Warden Prism Node I", SlotRules_1.SLOT_NODE_I, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, "HEROIC PRISM MODULE", 6, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_paladin_ss", "Paladin Optic Node I", SlotRules_1.SLOT_NODE_I, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, "COBALT OPTIC MODULE", 7, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_hyperion_sss", "Hyperion Array Node I", SlotRules_1.SLOT_NODE_I, EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH, "PHASE ARRAY MODULE", 8, 10, "node_i_sensor_mk1"),
        legacyNodeEntry("node_i_tactical_mk1", "Tactical Sensor Node I", SlotRules_1.SLOT_NODE_I, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, "UTILITY SENSOR MODULE", 1, 0, (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(0, 0, { isNode: true }), "node_i_sensor_mk1"),
        fedNodeEntry("node_ii_scrapper_f", "Scrapper Relay Node II", SlotRules_1.SLOT_NODE_II, EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT, "FIELD CAPACITOR CORE", 0, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_breacher_e", "Breacher Core Node II", SlotRules_1.SLOT_NODE_II, EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT, "CELL REACTOR CORE", 1, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_vanguard_d", "Vanguard Core Node II", SlotRules_1.SLOT_NODE_II, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, "DUAL CONDUIT CORE", 2, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_tactical_c", "Tactical Capacitor Node II", SlotRules_1.SLOT_NODE_II, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, "GYRO CAPACITOR CORE", 3, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_interceptor_b", "Interceptor Gyro Node II", SlotRules_1.SLOT_NODE_II, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, "VECTOR GYRO CORE", 4, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_juggernaut_a", "Juggernaut Core Node II", SlotRules_1.SLOT_NODE_II, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, "ARMORED REACTOR CORE", 5, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_warden_s", "Warden Reactor Node II", SlotRules_1.SLOT_NODE_II, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, "EMERALD REACTOR CORE", 6, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_paladin_ss", "Paladin Dynamo Node II", SlotRules_1.SLOT_NODE_II, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, "TWIN-RING DYNAMO CORE", 7, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_hyperion_sss", "Hyperion Flux Node II", SlotRules_1.SLOT_NODE_II, EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH, "TRI-RING FLUX CORE", 8, 11, "node_ii_reactor_mk3"),
        legacyNodeEntry("node_ii_reactor_mk3", "Flux Core Node II", SlotRules_1.SLOT_NODE_II, EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH, "POWER DISTRIBUTION CORE", 3, 1, (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(1, 0, { isNode: true }), "node_ii_reactor_mk3"),
        fedNodeEntry("node_iii_scrapper_f", "Scrapper Link Node III", SlotRules_1.SLOT_NODE_III, EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT, "CREST UPLINK MODULE", 0, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_breacher_e", "Breacher Link Node III", SlotRules_1.SLOT_NODE_III, EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT, "WINGED UPLINK MODULE", 1, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_vanguard_d", "Vanguard Halo Node III", SlotRules_1.SLOT_NODE_III, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, "CREST HALO MODULE", 2, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_tactical_c", "Tactical Crest Node III", SlotRules_1.SLOT_NODE_III, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, "COMMAND CREST MODULE", 3, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_interceptor_b", "Interceptor Wing Node III", SlotRules_1.SLOT_NODE_III, EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL, "AERO WING MODULE", 4, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_juggernaut_a", "Juggernaut Crest Node III", SlotRules_1.SLOT_NODE_III, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, "AEGIS CREST MODULE", 5, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_warden_s", "Warden Crest Node III", SlotRules_1.SLOT_NODE_III, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, "WARDEN HALO MODULE", 6, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_paladin_ss", "Paladin Halo Node III", SlotRules_1.SLOT_NODE_III, EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY, "PALADIN HALO MODULE", 7, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_hyperion_sss", "Hyperion Crown Node III", SlotRules_1.SLOT_NODE_III, EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH, "SOVEREIGN CROWN MODULE", 8, 12, "node_iii_phase_mk6"),
        legacyNodeEntry("node_iii_phase_mk6", "Apex Phase Node III", SlotRules_1.SLOT_NODE_III, EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT, "COMMAND PHASE MODULE", 6, 2, (0, EquipmentVisualCatalogueTypes_1.atlasIconCoord)(2, 0, { isNode: true }), "node_iii_phase_mk6"),
    ];
    list.push(...EquipmentAscendantCatalogue.buildAscendantNodeEntries());
    list.push(...EquipmentTranscendentCatalogue.buildTranscendentNodeEntries());
    list.push(...EquipmentUniversalCatalogue.buildUniversalNodeEntries());
    list.push(...EquipmentInfinityCatalogue.buildInfinityNodeEntries());
    return list;
}
const ARMOR_FAMILY_ORDER = [
    EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT,
    EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL,
    EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY,
    EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH,
    EquipmentVisualTypes_1.ArmorVisualFamily.VOID,
    EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE,
    EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT,
];
function mkStageForFamily(family) {
    switch (family) {
        case EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT:
        case EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL:
            return 1;
        case EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY:
            return 2;
        case EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH:
            return 3;
        case EquipmentVisualTypes_1.ArmorVisualFamily.VOID:
            return 4;
        case EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE:
            return 5;
        case EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT:
            return 6;
    }
}
