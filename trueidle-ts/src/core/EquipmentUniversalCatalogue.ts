/**
 * Modular catalogue entries for the 4 Universal tier families (tiers 50..69, DIVINE, MK-V):
 * Omni, Singularity, Continuum, Paradox.
 *
 * Faithful port of `EquipmentUniversalCatalogue.kt`.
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

interface UniversalArmorBandSpec {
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

function universalArmorEntry(
    visualId: string,
    canonicalName: string,
    slot: string,
    fedCol: number,
    silhouetteLabel: string,
    helmet: HelmetSilhouette | null = null,
    back: BackAttachmentKind = BackAttachmentKind.NONE,
    atlasRow: number = 5,
): CatalogEntry {
    return makeCatalogEntry({
        visualId,
        canonicalName,
        slot,
        family: ArmorVisualFamily.DIVINE,
        silhouetteLabel,
        prototypeMkStage: 5,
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

export function buildUniversalArmorEntries(): CatalogEntry[] {
    const specs: readonly UniversalArmorBandSpec[] = [
        {
            idSuffix: "omni_u1",
            prefix: "Omni",
            fedCol: 13,
            visorName: "Omni Halo Visor",
            helmet: HelmetSilhouette.CROWN_HELM,
            dusterName: "Omni Orbital Duster",
            dusterBack: BackAttachmentKind.VOID_HALO,
            rigName: "Omni Wing Rig",
            rigBack: BackAttachmentKind.VOID_HALO,
        },
        {
            idSuffix: "singularity_u2",
            prefix: "Singularity",
            fedCol: 14,
            visorName: "Singularity Horn Visor",
            helmet: HelmetSilhouette.HORNED_HELM,
            dusterName: "Singularity Shroud Duster",
            dusterBack: BackAttachmentKind.SCARF_CAPE,
            rigName: "Singularity Vortex Rig",
            rigBack: BackAttachmentKind.DRONE_PINS,
        },
        {
            idSuffix: "continuum_u3",
            prefix: "Continuum",
            fedCol: 15,
            visorName: "Continuum Crown Visor",
            helmet: HelmetSilhouette.CROWN_HELM,
            dusterName: "Continuum Mantle Duster",
            dusterBack: BackAttachmentKind.VOID_HALO,
            rigName: "Continuum Fin Rig",
            rigBack: BackAttachmentKind.APEX_FIN_HALO,
        },
        {
            idSuffix: "paradox_u4",
            prefix: "Paradox",
            fedCol: 16,
            visorName: "Paradox Crest Visor",
            helmet: HelmetSilhouette.CROWN_HELM,
            dusterName: "Paradox Eclipse Duster",
            dusterBack: BackAttachmentKind.VOID_HALO,
            rigName: "Paradox Orbital Rig",
            rigBack: BackAttachmentKind.VOID_HALO,
        },
    ];
    const list: CatalogEntry[] = [];
    for (const b of specs) {
        list.push(
            universalArmorEntry(
                `visor_${b.idSuffix}`,
                b.visorName,
                SLOT_VISOR,
                b.fedCol,
                helmetSilhouetteDisplayName(b.helmet),
                b.helmet,
                BackAttachmentKind.NONE,
                6,
            ),
            universalArmorEntry(
                `vest_${b.idSuffix}`,
                `${b.prefix} Vest`,
                SLOT_VEST,
                b.fedCol,
                armorFamilySilhouetteHint(ArmorVisualFamily.DIVINE).toUpperCase(),
            ),
            universalArmorEntry(
                `grips_${b.idSuffix}`,
                `${b.prefix} Grips`,
                SLOT_GRIPS,
                b.fedCol,
                armorFamilySilhouetteHint(ArmorVisualFamily.DIVINE).toUpperCase(),
            ),
            universalArmorEntry(
                `pants_${b.idSuffix}`,
                `${b.prefix} Pants`,
                SLOT_PANTS,
                b.fedCol,
                armorFamilySilhouetteHint(ArmorVisualFamily.DIVINE).toUpperCase(),
            ),
            universalArmorEntry(
                `boots_${b.idSuffix}`,
                `${b.prefix} Boots`,
                SLOT_BOOTS,
                b.fedCol,
                armorFamilySilhouetteHint(ArmorVisualFamily.DIVINE).toUpperCase(),
            ),
            universalArmorEntry(
                `duster_${b.idSuffix}`,
                b.dusterName,
                SLOT_DUSTER,
                b.fedCol,
                backAttachmentDisplayName(b.dusterBack),
                null,
                b.dusterBack,
            ),
            universalArmorEntry(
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

function universalWeaponEntry(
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
        family: ArmorVisualFamily.DIVINE,
        silhouetteLabel: weaponSilhouetteDisplayName(silhouette),
        prototypeMkStage: 5,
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

export function buildUniversalWeaponEntries(
    anchors: ReadonlyMap<WeaponSilhouette, WeaponAnchorProfile>,
): CatalogEntry[] {
    const specs: readonly [string, string, string, WeaponSilhouette, number, number, number, string][] = [
        ["blade_omni_u1", "Omni Radiant Blade", SLOT_BLADE, WeaponSilhouette.ENERGY_SCYTHE, 0, 13, 2, "blade_tactical_dagger"],
        ["rifle_omni_u1", "Omni Pulse Rifle", SLOT_RIFLE, WeaponSilhouette.SINGULARITY_CANNON, 1, 13, 0, "rifle_assault_carbine"],
        ["sidearm_omni_u1", "Omni Aether Sidearm", SLOT_SIDEARM, WeaponSilhouette.AETHER_STORM, 2, 13, 1, "sidearm_rotary_vulcan"],
        ["blade_singularity_u2", "Singularity Cleaver Blade", SLOT_BLADE, WeaponSilhouette.ENERGY_SCYTHE, 0, 14, 2, "blade_tactical_dagger"],
        ["rifle_singularity_u2", "Singularity Rift Rifle", SLOT_RIFLE, WeaponSilhouette.SINGULARITY_CANNON, 1, 14, 0, "rifle_assault_carbine"],
        ["sidearm_singularity_u2", "Singularity Vortex Sidearm", SLOT_SIDEARM, WeaponSilhouette.AETHER_STORM, 2, 14, 1, "sidearm_rotary_vulcan"],
        ["blade_continuum_u3", "Continuum Lance Blade", SLOT_BLADE, WeaponSilhouette.SPEAR_HALBERD, 0, 15, 2, "blade_tactical_dagger"],
        ["rifle_continuum_u3", "Continuum Rail Rifle", SLOT_RIFLE, WeaponSilhouette.SINGULARITY_CANNON, 1, 15, 0, "rifle_assault_carbine"],
        ["sidearm_continuum_u3", "Continuum Rotary Sidearm", SLOT_SIDEARM, WeaponSilhouette.AETHER_STORM, 2, 15, 1, "sidearm_rotary_vulcan"],
        ["blade_paradox_u4", "Paradox Scythe Blade", SLOT_BLADE, WeaponSilhouette.ENERGY_SCYTHE, 0, 16, 2, "blade_tactical_dagger"],
        ["rifle_paradox_u4", "Paradox Nova Rifle", SLOT_RIFLE, WeaponSilhouette.SINGULARITY_CANNON, 1, 16, 0, "rifle_assault_carbine"],
        ["sidearm_paradox_u4", "Paradox Rotary Sidearm", SLOT_SIDEARM, WeaponSilhouette.AETHER_STORM, 2, 16, 1, "sidearm_rotary_vulcan"],
    ];
    return specs.map(([visualId, canonicalName, slot, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId]) =>
        universalWeaponEntry(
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

function universalNodeEntry(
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
        family: ArmorVisualFamily.DIVINE,
        silhouetteLabel,
        prototypeMkStage: 5,
        helmetSilhouette: null,
        weaponSilhouette: WeaponSilhouette.NONE,
        backAttachment: BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds.EQUIP_NANO_UNIVERSAL_ATLAS,
        atlasRow: iconRow,
        iconCoord: atlasIconCoord(fedCol, iconRow, { isNode: true, isFed: true }),
        fallbackVisualId,
        fedVariantCol: fedCol,
    });
}

export function buildUniversalNodeEntries(): CatalogEntry[] {
    const specs: readonly [string, string, string, string, number, number, string][] = [
        ["node_i_omni_u1", "Omni Halo Node I", SLOT_NODE_I, "OMNI HALO MODULE", 13, 10, "node_i_sensor_mk1"],
        ["node_i_singularity_u2", "Singularity Rift Node I", SLOT_NODE_I, "SINGULARITY RIFT MODULE", 14, 10, "node_i_sensor_mk1"],
        ["node_i_continuum_u3", "Continuum Prism Node I", SLOT_NODE_I, "CONTINUUM PRISM MODULE", 15, 10, "node_i_sensor_mk1"],
        ["node_i_paradox_u4", "Paradox Eclipse Node I", SLOT_NODE_I, "PARADOX ECLIPSE MODULE", 16, 10, "node_i_sensor_mk1"],
        ["node_ii_omni_u1", "Omni Core Node II", SLOT_NODE_II, "OMNI REACTOR CORE", 13, 11, "node_ii_reactor_mk3"],
        ["node_ii_singularity_u2", "Singularity Core Node II", SLOT_NODE_II, "SINGULARITY WELL CORE", 14, 11, "node_ii_reactor_mk3"],
        ["node_ii_continuum_u3", "Continuum Reactor Node II", SLOT_NODE_II, "CONTINUUM REACTOR CORE", 15, 11, "node_ii_reactor_mk3"],
        ["node_ii_paradox_u4", "Paradox Conduit Node II", SLOT_NODE_II, "PARADOX CONDUIT CORE", 16, 11, "node_ii_reactor_mk3"],
        ["node_iii_omni_u1", "Omni Crown Node III", SLOT_NODE_III, "OMNI CROWN MODULE", 13, 12, "node_iii_phase_mk6"],
        ["node_iii_singularity_u2", "Singularity Vortex Node III", SLOT_NODE_III, "SINGULARITY VORTEX MODULE", 14, 12, "node_iii_phase_mk6"],
        ["node_iii_continuum_u3", "Continuum Spire Node III", SLOT_NODE_III, "CONTINUUM SPIRE MODULE", 15, 12, "node_iii_phase_mk6"],
        ["node_iii_paradox_u4", "Paradox Halo Node III", SLOT_NODE_III, "PARADOX HALO MODULE", 16, 12, "node_iii_phase_mk6"],
    ];
    return specs.map(([visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId]) =>
        universalNodeEntry(visualId, canonicalName, slot, silhouetteLabel, fedCol, iconRow, fallbackVisualId),
    );
}
