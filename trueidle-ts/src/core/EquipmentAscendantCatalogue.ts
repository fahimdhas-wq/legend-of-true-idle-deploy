/**
 * Modular catalogue entries for the 4 Ascendant tier families (tiers 28..34):
 * SSR Flux, UR Valkyrie, URR Tempest, EX Overlord. All share ARC_TECH (MK-III).
 *
 * Faithful port of `EquipmentAscendantCatalogue.kt`.
 */

import {
    SLOT_BLADE,
    SLOT_BOOTS,
    SLOT_DUSTER,
    SLOT_GRIPS,
    SLOT_NODE_I,
    SLOT_NODE_II,
    SLOT_NODE_III,
    SLOT_PANTS,
    SLOT_RIFLE,
    SLOT_RIG,
    SLOT_SIDEARM,
    SLOT_VEST,
    SLOT_VISOR,
} from "./SlotRules";
import { EquipmentAssetIds } from "./EquipmentAssetIds";
import {
    ArmorVisualFamily,
    BackAttachmentKind,
    HelmetSilhouette,
    WeaponSilhouette,
    armorFamilySilhouetteHint,
    backAttachmentDisplayName,
    helmetSilhouetteDisplayName,
    weaponSilhouetteDisplayName,
} from "./EquipmentVisualTypes";
import {
    type CatalogEntry,
    type WeaponAnchorProfile,
    atlasIconCoord,
    makeCatalogEntry,
} from "./EquipmentVisualCatalogueTypes";
import { stageRow } from "./EquipmentFedCatalogue";

interface AscendantArmorBandSpec {
    readonly idSuffix: string;
    readonly prefix: string;
    readonly fedCol: number;
    readonly visorName: string;
    readonly helmet: HelmetSilhouette;
    readonly dusterName: string;
    readonly rigName: string;
    readonly rigBack: BackAttachmentKind;
}

function ascendantArmorEntry(
    visualId: string,
    canonicalName: string,
    slot: string,
    fedCol: number,
    silhouetteLabel: string,
    helmet: HelmetSilhouette | null = null,
    back: BackAttachmentKind = BackAttachmentKind.NONE,
    atlasRow: number = 3,
): CatalogEntry {
    return makeCatalogEntry({
        visualId,
        canonicalName,
        slot,
        family: ArmorVisualFamily.ARC_TECH,
        silhouetteLabel,
        prototypeMkStage: 3,
        helmetSilhouette: helmet,
        weaponSilhouette: WeaponSilhouette.NONE,
        backAttachment: back,
        atlasId: EquipmentAssetIds.HERO_ARMOR_FED,
        atlasRow,
        iconCoord: atlasIconCoord(fedCol, stageRow(slot), { isFed: true }),
        fallbackVisualId: `${slot.toLowerCase()}_scout_mk1`,
        fedVariantCol: fedCol,
    });
}

export function buildAscendantArmorEntries(): CatalogEntry[] {
    const specs: readonly AscendantArmorBandSpec[] = [
        {
            idSuffix: "valkyrie_ur",
            prefix: "Valkyrie",
            fedCol: 10,
            visorName: "Valkyrie Wing Visor",
            helmet: HelmetSilhouette.HORNED_HELM,
            dusterName: "Valkyrie Aero Duster",
            rigName: "Valkyrie Thruster Rig",
            rigBack: BackAttachmentKind.DRONE_PINS,
        },
        {
            idSuffix: "tempest_urr",
            prefix: "Tempest",
            fedCol: 11,
            visorName: "Tempest Horn Visor",
            helmet: HelmetSilhouette.HORNED_HELM,
            dusterName: "Tempest Storm Duster",
            rigName: "Tempest Pylon Rig",
            rigBack: BackAttachmentKind.REACTOR_CAPACITOR,
        },
        {
            idSuffix: "overlord_ex",
            prefix: "Overlord",
            fedCol: 12,
            visorName: "Overlord Crown Visor",
            helmet: HelmetSilhouette.CROWN_HELM,
            dusterName: "Overlord Command Duster",
            rigName: "Overlord Orbital Rig",
            rigBack: BackAttachmentKind.APEX_FIN_HALO,
        },
    ];
    const list: CatalogEntry[] = [];
    for (const b of specs) {
        list.push(
            ascendantArmorEntry(
                `visor_${b.idSuffix}`,
                b.visorName,
                SLOT_VISOR,
                b.fedCol,
                helmetSilhouetteDisplayName(b.helmet),
                b.helmet,
                BackAttachmentKind.NONE,
                6,
            ),
            ascendantArmorEntry(
                `vest_${b.idSuffix}`,
                `${b.prefix} Vest`,
                SLOT_VEST,
                b.fedCol,
                armorFamilySilhouetteHint(ArmorVisualFamily.ARC_TECH).toUpperCase(),
            ),
            ascendantArmorEntry(
                `grips_${b.idSuffix}`,
                `${b.prefix} Grips`,
                SLOT_GRIPS,
                b.fedCol,
                armorFamilySilhouetteHint(ArmorVisualFamily.ARC_TECH).toUpperCase(),
            ),
            ascendantArmorEntry(
                `pants_${b.idSuffix}`,
                `${b.prefix} Pants`,
                SLOT_PANTS,
                b.fedCol,
                armorFamilySilhouetteHint(ArmorVisualFamily.ARC_TECH).toUpperCase(),
            ),
            ascendantArmorEntry(
                `boots_${b.idSuffix}`,
                `${b.prefix} Boots`,
                SLOT_BOOTS,
                b.fedCol,
                armorFamilySilhouetteHint(ArmorVisualFamily.ARC_TECH).toUpperCase(),
            ),
            ascendantArmorEntry(
                `duster_${b.idSuffix}`,
                b.dusterName,
                SLOT_DUSTER,
                b.fedCol,
                backAttachmentDisplayName(BackAttachmentKind.SCARF_CAPE),
                null,
                BackAttachmentKind.SCARF_CAPE,
            ),
            ascendantArmorEntry(
                `rig_${b.idSuffix}`,
                b.rigName,
                SLOT_RIG,
                b.fedCol,
                backAttachmentDisplayName(b.rigBack),
                null,
                b.rigBack,
            ),
        );
    }
    return list;
}

function ascendantWeaponEntry(
    visualId: string,
    canonicalName: string,
    slot: string,
    silhouette: WeaponSilhouette,
    atlasRow: number,
    fedCol: number,
    iconRow: number,
    fallbackVisualId: string,
    anchors: ReadonlyMap<WeaponSilhouette, WeaponAnchorProfile>,
): CatalogEntry {
    return makeCatalogEntry({
        visualId,
        canonicalName,
        slot,
        family: ArmorVisualFamily.ARC_TECH,
        silhouetteLabel: weaponSilhouetteDisplayName(silhouette),
        prototypeMkStage: 3,
        helmetSilhouette: null,
        weaponSilhouette: silhouette,
        backAttachment: BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds.HERO_WEAPONS_FED,
        atlasRow,
        iconCoord: atlasIconCoord(fedCol, iconRow, { isFed: true }),
        weaponAnchor: anchors.get(silhouette) ?? null,
        fallbackVisualId,
        fedVariantCol: fedCol,
    });
}

export function buildAscendantWeaponEntries(
    anchors: ReadonlyMap<WeaponSilhouette, WeaponAnchorProfile>,
): CatalogEntry[] {
    const specs: readonly [string, string, string, WeaponSilhouette, number, number, number, string][] = [
        ["rifle_flux_ssr", "Flux Pulse Rifle", SLOT_RIFLE, WeaponSilhouette.PRECISION_RAIL, 1, 9, 0, "rifle_assault_carbine"],
        ["sidearm_flux_ssr", "Flux Accelerator Sidearm", SLOT_SIDEARM, WeaponSilhouette.QUAD_GATLING, 2, 9, 1, "sidearm_rotary_vulcan"],
        ["blade_valkyrie_ur", "Valkyrie Volt Blade", SLOT_BLADE, WeaponSilhouette.PLASMA_SABER, 0, 10, 2, "blade_tactical_dagger"],
        ["rifle_valkyrie_ur", "Valkyrie Lance Rifle", SLOT_RIFLE, WeaponSilhouette.PLASMA_LANCE, 1, 10, 0, "rifle_assault_carbine"],
        ["sidearm_valkyrie_ur", "Valkyrie Aero Sidearm", SLOT_SIDEARM, WeaponSilhouette.QUAD_GATLING, 2, 10, 1, "sidearm_rotary_vulcan"],
        ["blade_tempest_urr", "Tempest Halberd Blade", SLOT_BLADE, WeaponSilhouette.SPEAR_HALBERD, 0, 11, 2, "blade_tactical_dagger"],
        ["rifle_tempest_urr", "Tempest Coil Rifle", SLOT_RIFLE, WeaponSilhouette.PRECISION_RAIL, 1, 11, 0, "rifle_assault_carbine"],
        ["sidearm_tempest_urr", "Tempest Storm Sidearm", SLOT_SIDEARM, WeaponSilhouette.QUAD_GATLING, 2, 11, 1, "sidearm_rotary_vulcan"],
        ["blade_overlord_ex", "Overlord Phase Blade", SLOT_BLADE, WeaponSilhouette.GREATSWORD, 0, 12, 2, "blade_tactical_dagger"],
        ["rifle_overlord_ex", "Overlord Singularity Rifle", SLOT_RIFLE, WeaponSilhouette.SINGULARITY_CANNON, 1, 12, 0, "rifle_assault_carbine"],
        ["sidearm_overlord_ex", "Overlord Gatling Sidearm", SLOT_SIDEARM, WeaponSilhouette.AETHER_STORM, 2, 12, 1, "sidearm_rotary_vulcan"],
    ];
    return specs.map(([visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId]) =>
        ascendantWeaponEntry(
            visualId,
            canonicalName,
            slot,
            silhouette,
            atlasRow,
            fedCol,
            iconRow,
            fallbackVisualId,
            anchors,
        ),
    );
}

function ascendantNodeEntry(
    visualId: string,
    canonicalName: string,
    slot: string,
    silhouetteLabel: string,
    fedCol: number,
    iconRow: number,
    fallbackVisualId: string,
): CatalogEntry {
    return makeCatalogEntry({
        visualId,
        canonicalName,
        slot,
        family: ArmorVisualFamily.ARC_TECH,
        silhouetteLabel,
        prototypeMkStage: 3,
        helmetSilhouette: null,
        weaponSilhouette: WeaponSilhouette.NONE,
        backAttachment: BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds.EQUIP_NANO_ASCENDANT_ATLAS,
        atlasRow: iconRow,
        iconCoord: atlasIconCoord(fedCol, iconRow, { isNode: true, isFed: true }),
        fallbackVisualId,
        fedVariantCol: fedCol,
    });
}

export function buildAscendantNodeEntries(): CatalogEntry[] {
    const specs: readonly [string, string, string, string, number, number, string][] = [
        ["node_i_flux_ssr", "Flux Relay Node I", SLOT_NODE_I, "FLUX RELAY MODULE", 9, 10, "node_i_sensor_mk1"],
        ["node_i_valkyrie_ur", "Valkyrie Wing Node I", SLOT_NODE_I, "VALKYRIE WING MODULE", 10, 10, "node_i_sensor_mk1"],
        ["node_i_tempest_urr", "Tempest Arc Node I", SLOT_NODE_I, "TEMPEST ARC MODULE", 11, 10, "node_i_sensor_mk1"],
        ["node_i_overlord_ex", "Overlord Imperial Node I", SLOT_NODE_I, "OVERLORD IMPERIAL MODULE", 12, 10, "node_i_sensor_mk1"],
        ["node_ii_flux_ssr", "Flux Capacitor Node II", SLOT_NODE_II, "FLUX CAPACITOR CORE", 9, 11, "node_ii_reactor_mk3"],
        ["node_ii_valkyrie_ur", "Valkyrie Aero Node II", SLOT_NODE_II, "VALKYRIE AERO CORE", 10, 11, "node_ii_reactor_mk3"],
        ["node_ii_tempest_urr", "Tempest Coil Node II", SLOT_NODE_II, "TEMPEST COIL CORE", 11, 11, "node_ii_reactor_mk3"],
        ["node_ii_overlord_ex", "Overlord Nexus Node II", SLOT_NODE_II, "OVERLORD NEXUS CORE", 12, 11, "node_ii_reactor_mk3"],
        ["node_iii_flux_ssr", "Flux Crest Node III", SLOT_NODE_III, "FLUX CREST MODULE", 9, 12, "node_iii_phase_mk6"],
        ["node_iii_valkyrie_ur", "Valkyrie Crest Node III", SLOT_NODE_III, "VALKYRIE CREST MODULE", 10, 12, "node_iii_phase_mk6"],
        ["node_iii_tempest_urr", "Tempest Storm Node III", SLOT_NODE_III, "TEMPEST STORM MODULE", 11, 12, "node_iii_phase_mk6"],
        ["node_iii_overlord_ex", "Overlord Crown Node III", SLOT_NODE_III, "OVERLORD CROWN MODULE", 12, 12, "node_iii_phase_mk6"],
    ];
    return specs.map(([visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId]) =>
        ascendantNodeEntry(visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId),
    );
}
