/**
 * Modular catalogue entries for the 3 Transcendent tier families (tiers 35..49, VOID, MK-IV):
 * Transcendent, Ethereal, Cosmic.
 *
 * Faithful port of `EquipmentTranscendentCatalogue.kt`.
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

interface TranscendentArmorBandSpec {
    readonly idSuffix: string;
    readonly prefix: string;
    readonly fedCol: number;
    readonly visorName: string;
    readonly helmet: HelmetSilhouette;
    readonly dusterName: string;
    readonly dusterBack: BackAttachmentKind;
    readonly rigName: string;
    readonly rigBack: BackAttachmentKind;
}

function transcendentArmorEntry(
    visualId: string,
    canonicalName: string,
    slot: string,
    fedCol: number,
    silhouetteLabel: string,
    helmet: HelmetSilhouette | null = null,
    back: BackAttachmentKind = BackAttachmentKind.NONE,
    atlasRow: number = 4,
): CatalogEntry {
    return makeCatalogEntry({
        visualId,
        canonicalName,
        slot,
        family: ArmorVisualFamily.VOID,
        silhouetteLabel,
        prototypeMkStage: 4,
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

export function buildTranscendentArmorEntries(): CatalogEntry[] {
    const specs: readonly TranscendentArmorBandSpec[] = [
        {
            idSuffix: "transcendent_t1",
            prefix: "Transcendent",
            fedCol: 25,
            visorName: "Transcendent Twin Visor",
            helmet: HelmetSilhouette.HORNED_HELM,
            dusterName: "Transcendent Fin Duster",
            dusterBack: BackAttachmentKind.SCARF_CAPE,
            rigName: "Transcendent Wing Rig",
            rigBack: BackAttachmentKind.DRONE_PINS,
        },
        {
            idSuffix: "ethereal_t2",
            prefix: "Ethereal",
            fedCol: 26,
            visorName: "Ethereal Wraith Visor",
            helmet: HelmetSilhouette.HORNED_HELM,
            dusterName: "Ethereal Tattered Duster",
            dusterBack: BackAttachmentKind.SCARF_CAPE,
            rigName: "Ethereal Spectral Rig",
            rigBack: BackAttachmentKind.DRONE_PINS,
        },
        {
            idSuffix: "cosmic_t3",
            prefix: "Cosmic",
            fedCol: 27,
            visorName: "Cosmic Crown Visor",
            helmet: HelmetSilhouette.CROWN_HELM,
            dusterName: "Cosmic Starfield Duster",
            dusterBack: BackAttachmentKind.VOID_HALO,
            rigName: "Cosmic Orbit Rig",
            rigBack: BackAttachmentKind.APEX_FIN_HALO,
        },
    ];
    const list: CatalogEntry[] = [];
    for (const b of specs) {
        list.push(
            transcendentArmorEntry(
                `visor_${b.idSuffix}`,
                b.visorName,
                SLOT_VISOR,
                b.fedCol,
                helmetSilhouetteDisplayName(b.helmet),
                b.helmet,
                BackAttachmentKind.NONE,
                6,
            ),
            transcendentArmorEntry(
                `vest_${b.idSuffix}`,
                `${b.prefix} Vest`,
                SLOT_VEST,
                b.fedCol,
                armorFamilySilhouetteHint(ArmorVisualFamily.VOID).toUpperCase(),
            ),
            transcendentArmorEntry(
                `grips_${b.idSuffix}`,
                `${b.prefix} Grips`,
                SLOT_GRIPS,
                b.fedCol,
                armorFamilySilhouetteHint(ArmorVisualFamily.VOID).toUpperCase(),
            ),
            transcendentArmorEntry(
                `pants_${b.idSuffix}`,
                `${b.prefix} Pants`,
                SLOT_PANTS,
                b.fedCol,
                armorFamilySilhouetteHint(ArmorVisualFamily.VOID).toUpperCase(),
            ),
            transcendentArmorEntry(
                `boots_${b.idSuffix}`,
                `${b.prefix} Boots`,
                SLOT_BOOTS,
                b.fedCol,
                armorFamilySilhouetteHint(ArmorVisualFamily.VOID).toUpperCase(),
            ),
            transcendentArmorEntry(
                `duster_${b.idSuffix}`,
                b.dusterName,
                SLOT_DUSTER,
                b.fedCol,
                backAttachmentDisplayName(b.dusterBack),
                null,
                b.dusterBack,
            ),
            transcendentArmorEntry(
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

function transcendentWeaponEntry(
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
        family: ArmorVisualFamily.VOID,
        silhouetteLabel: weaponSilhouetteDisplayName(silhouette),
        prototypeMkStage: 4,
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

export function buildTranscendentWeaponEntries(
    anchors: ReadonlyMap<WeaponSilhouette, WeaponAnchorProfile>,
): CatalogEntry[] {
    const specs: readonly [string, string, string, WeaponSilhouette, number, number, number, string][] = [
        ["blade_transcendent_t1", "Transcendent Void Blade", SLOT_BLADE, WeaponSilhouette.PLASMA_SABER, 0, 25, 2, "blade_tactical_dagger"],
        ["rifle_transcendent_t1", "Transcendent Rail Rifle", SLOT_RIFLE, WeaponSilhouette.PLASMA_LANCE, 1, 25, 0, "rifle_assault_carbine"],
        ["sidearm_transcendent_t1", "Transcendent Rotary Sidearm", SLOT_SIDEARM, WeaponSilhouette.QUAD_GATLING, 2, 25, 1, "sidearm_rotary_vulcan"],
        ["blade_ethereal_t2", "Ethereal Halberd Blade", SLOT_BLADE, WeaponSilhouette.SPEAR_HALBERD, 0, 26, 2, "blade_tactical_dagger"],
        ["rifle_ethereal_t2", "Ethereal Lance Rifle", SLOT_RIFLE, WeaponSilhouette.PLASMA_LANCE, 1, 26, 0, "rifle_assault_carbine"],
        ["sidearm_ethereal_t2", "Ethereal Twin-Drum Sidearm", SLOT_SIDEARM, WeaponSilhouette.QUAD_GATLING, 2, 26, 1, "sidearm_rotary_vulcan"],
        ["blade_cosmic_t3", "Cosmic Scythe Blade", SLOT_BLADE, WeaponSilhouette.ENERGY_SCYTHE, 0, 27, 2, "blade_tactical_dagger"],
        ["rifle_cosmic_t3", "Cosmic Gravity Rifle", SLOT_RIFLE, WeaponSilhouette.SINGULARITY_CANNON, 1, 27, 0, "rifle_assault_carbine"],
        ["sidearm_cosmic_t3", "Cosmic Orbital Sidearm", SLOT_SIDEARM, WeaponSilhouette.AETHER_STORM, 2, 27, 1, "sidearm_rotary_vulcan"],
    ];
    return specs.map(([visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId]) =>
        transcendentWeaponEntry(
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

function transcendentNodeEntry(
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
        family: ArmorVisualFamily.VOID,
        silhouetteLabel,
        prototypeMkStage: 4,
        helmetSilhouette: null,
        weaponSilhouette: WeaponSilhouette.NONE,
        backAttachment: BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds.EQUIP_NANO_TRANSCENDENT_ATLAS,
        atlasRow: iconRow,
        iconCoord: atlasIconCoord(fedCol, iconRow, { isNode: true, isFed: true }),
        fallbackVisualId,
        fedVariantCol: fedCol,
    });
}

export function buildTranscendentNodeEntries(): CatalogEntry[] {
    const specs: readonly [string, string, string, string, number, number, string][] = [
        ["node_i_transcendent_t1", "Transcendent Aperture Node I", SLOT_NODE_I, "TRANSCENDENT APERTURE MODULE", 25, 10, "node_i_sensor_mk1"],
        ["node_i_ethereal_t2", "Ethereal Rune Node I", SLOT_NODE_I, "ETHEREAL RUNE MODULE", 26, 10, "node_i_sensor_mk1"],
        ["node_i_cosmic_t3", "Cosmic Atom Node I", SLOT_NODE_I, "COSMIC ATOM MODULE", 27, 10, "node_i_sensor_mk1"],
        ["node_ii_transcendent_t1", "Transcendent Void Core Node II", SLOT_NODE_II, "TRANSCENDENT VOID CORE", 25, 11, "node_ii_reactor_mk3"],
        ["node_ii_ethereal_t2", "Ethereal Matrix Node II", SLOT_NODE_II, "ETHEREAL MATRIX CORE", 26, 11, "node_ii_reactor_mk3"],
        ["node_ii_cosmic_t3", "Cosmic Vortex Node II", SLOT_NODE_II, "COSMIC VORTEX CORE", 27, 11, "node_ii_reactor_mk3"],
        ["node_iii_transcendent_t1", "Transcendent Crest Node III", SLOT_NODE_III, "TRANSCENDENT CREST MODULE", 25, 12, "node_iii_phase_mk6"],
        ["node_iii_ethereal_t2", "Ethereal Halo Node III", SLOT_NODE_III, "ETHEREAL HALO MODULE", 26, 12, "node_iii_phase_mk6"],
        ["node_iii_cosmic_t3", "Cosmic Crown Node III", SLOT_NODE_III, "COSMIC CROWN MODULE", 27, 12, "node_iii_phase_mk6"],
    ];
    return specs.map(([visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId]) =>
        transcendentNodeEntry(visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId),
    );
}
