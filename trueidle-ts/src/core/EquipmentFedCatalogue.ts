/**
 * Pure catalogue entry builders covering the 7 flagship armor/weapon/node families and
 * the bespoke F..SSS modular hardware variants.
 *
 * Faithful port of `EquipmentFedCatalogue.kt`.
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
    armorFamilyOrdinal,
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
import {
    resolveHelmetRowIndex,
} from "./EquipmentVisualRules";

function familyPrefix(family: ArmorVisualFamily): string {
    switch (family) {
        case ArmorVisualFamily.SCOUT:
            return "Recon";
        case ArmorVisualFamily.TACTICAL:
            return "Tactical";
        case ArmorVisualFamily.HEAVY:
            return "Juggernaut";
        case ArmorVisualFamily.ARC_TECH:
            return "Flux";
        case ArmorVisualFamily.VOID:
            return "Phase";
        case ArmorVisualFamily.DIVINE:
            return "Sovereign";
        case ArmorVisualFamily.ASCENDANT:
            return "Apex";
    }
}

function modularColForFlagshipFamily(family: ArmorVisualFamily): number | null {
    switch (family) {
        case ArmorVisualFamily.SCOUT:
            return 0;
        case ArmorVisualFamily.TACTICAL:
            return 3;
        case ArmorVisualFamily.HEAVY:
            return 5;
        case ArmorVisualFamily.ARC_TECH:
            return 9;
        default:
            return null;
    }
}

function atlasIdForSlot(slot: string): string {
    switch (slot) {
        case SLOT_VISOR:
        case SLOT_VEST:
        case SLOT_GRIPS:
        case SLOT_PANTS:
        case SLOT_BOOTS:
        case SLOT_DUSTER:
        case SLOT_RIG:
            return EquipmentAssetIds.HERO_ARMOR_FED;
        case SLOT_BLADE:
        case SLOT_RIFLE:
        case SLOT_SIDEARM:
            return EquipmentAssetIds.HERO_WEAPONS_FED;
        case SLOT_NODE_I:
        case SLOT_NODE_II:
        case SLOT_NODE_III:
            return EquipmentAssetIds.EQUIP_NANO_FED_ATLAS;
        default:
            return EquipmentAssetIds.HERO_ARMOR_FED;
    }
}

export function stageRow(slot: string): number {
    switch (slot) {
        case SLOT_RIFLE:
            return 0;
        case SLOT_SIDEARM:
            return 1;
        case SLOT_BLADE:
            return 2;
        case SLOT_VISOR:
            return 3;
        case SLOT_VEST:
            return 4;
        case SLOT_GRIPS:
            return 5;
        case SLOT_PANTS:
            return 6;
        case SLOT_BOOTS:
            return 7;
        case SLOT_DUSTER:
            return 8;
        case SLOT_RIG:
            return 9;
        case SLOT_NODE_I:
            return 10;
        case SLOT_NODE_II:
            return 11;
        case SLOT_NODE_III:
            return 12;
        default:
            return 4;
    }
}

function fedArmorEntry(
    visualId: string,
    canonicalName: string,
    slot: string,
    family: ArmorVisualFamily,
    fedCol: number,
    silhouetteLabel: string,
    options: {
        prototypeMkStage?: number;
        helmet?: HelmetSilhouette | null;
        back?: BackAttachmentKind;
        atlasRow?: number;
    } = {},
): CatalogEntry {
    const prototypeMkStage =
        options.prototypeMkStage ?? (fedCol >= 6 ? 2 : 1);
    return makeCatalogEntry({
        visualId,
        canonicalName,
        slot,
        family,
        silhouetteLabel,
        prototypeMkStage,
        helmetSilhouette: options.helmet ?? null,
        weaponSilhouette: WeaponSilhouette.NONE,
        backAttachment: options.back ?? BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds.HERO_ARMOR_FED,
        atlasRow: options.atlasRow ?? armorFamilyOrdinal(family),
        iconCoord: atlasIconCoord(fedCol, stageRow(slot), { isFed: true }),
        fallbackVisualId: `${slot.toLowerCase()}_scout_mk1`,
        fedVariantCol: fedCol,
    });
}

interface FedArmorBandSpec {
    readonly idSuffix: string;
    readonly prefix: string;
    readonly family: ArmorVisualFamily;
    readonly fedCol: number;
    readonly visorName: string;
    readonly helmet: HelmetSilhouette;
    readonly dusterName: string;
    readonly rigName: string;
    readonly rigBack: BackAttachmentKind;
}

export function buildAllArmorEntries(): CatalogEntry[] {
    const list: CatalogEntry[] = [];

    const visorDefs: readonly [ArmorVisualFamily, HelmetSilhouette, string][] = [
        [ArmorVisualFamily.SCOUT, HelmetSilhouette.CLOSED_VISOR, "Recon Sealed Visor"],
        [ArmorVisualFamily.TACTICAL, HelmetSilhouette.SPLIT_OPTIC, "Tactical Optic Visor"],
        [ArmorVisualFamily.HEAVY, HelmetSilhouette.HEAVY_JUGGERNAUT, "Juggernaut Blast Visor"],
        [ArmorVisualFamily.ARC_TECH, HelmetSilhouette.HORNED_HELM, "Flux Mast Visor"],
        [ArmorVisualFamily.VOID, HelmetSilhouette.HORNED_HELM, "Phase Mast Visor"],
        [ArmorVisualFamily.DIVINE, HelmetSilhouette.CROWN_HELM, "Sovereign Array Visor"],
        [ArmorVisualFamily.ASCENDANT, HelmetSilhouette.CROWN_HELM, "Apex Command Visor"],
    ];
    for (const [family, helm, name] of visorDefs) {
        const mk = mkStageForFamily(family);
        const fedCol = modularColForFlagshipFamily(family);
        const row = resolveHelmetRowIndex(helm, family);
        const coord =
            fedCol !== null
                ? atlasIconCoord(fedCol, 3, { isFed: true })
                : row <= 6
                    ? atlasIconCoord(row, 6)
                    : atlasIconCoord(row - 7, 7);
        list.push(
            makeCatalogEntry({
                visualId: `visor_${family.toLowerCase()}_mk${mk}`,
                canonicalName: name,
                slot: SLOT_VISOR,
                family,
                silhouetteLabel: helmetSilhouetteDisplayName(helm),
                prototypeMkStage: mk,
                helmetSilhouette: helm,
                weaponSilhouette: WeaponSilhouette.NONE,
                backAttachment: BackAttachmentKind.NONE,
                atlasId: EquipmentAssetIds.HERO_ARMOR_FED,
                atlasRow: fedCol !== null ? 6 : row,
                iconCoord: coord,
                fallbackVisualId: "visor_scout_mk1",
                fedVariantCol: fedCol,
                isLegacyAlias:
                    (family === ArmorVisualFamily.VOID ||
                        family === ArmorVisualFamily.DIVINE ||
                        family === ArmorVisualFamily.ASCENDANT) &&
                    fedCol === null,
            }),
        );
    }
    list.push(
        makeCatalogEntry({
            visualId: "visor_tactical_array_mk3",
            canonicalName: "Tactical Command Visor",
            slot: SLOT_VISOR,
            family: ArmorVisualFamily.TACTICAL,
            silhouetteLabel: helmetSilhouetteDisplayName(HelmetSilhouette.CROWN_HELM),
            prototypeMkStage: 3,
            helmetSilhouette: HelmetSilhouette.CROWN_HELM,
            weaponSilhouette: WeaponSilhouette.NONE,
            backAttachment: BackAttachmentKind.NONE,
            atlasId: EquipmentAssetIds.HERO_ARMOR_FED,
            atlasRow: 6,
            iconCoord: atlasIconCoord(3, 3, { isFed: true }),
            fallbackVisualId: "visor_scout_mk1",
            fedVariantCol: 3,
        }),
    );
    list.push(
        makeCatalogEntry({
            visualId: "visor_flux_optic_mk3",
            canonicalName: "Flux Split-Optic Visor",
            slot: SLOT_VISOR,
            family: ArmorVisualFamily.ARC_TECH,
            silhouetteLabel: helmetSilhouetteDisplayName(HelmetSilhouette.SPLIT_OPTIC),
            prototypeMkStage: 3,
            helmetSilhouette: HelmetSilhouette.SPLIT_OPTIC,
            weaponSilhouette: WeaponSilhouette.NONE,
            backAttachment: BackAttachmentKind.NONE,
            atlasId: EquipmentAssetIds.HERO_ARMOR_FED,
            atlasRow: 6,
            iconCoord: atlasIconCoord(9, 3, { isFed: true }),
            fallbackVisualId: "visor_scout_mk1",
            fedVariantCol: 9,
        }),
    );

    const coreSlots: readonly [string, number][] = [
        [SLOT_VEST, 0],
        [SLOT_GRIPS, 1],
        [SLOT_PANTS, 2],
        [SLOT_BOOTS, 3],
    ];
    for (const [slot, iconRow] of coreSlots) {
        for (const family of ARMOR_FAMILY_ORDER) {
            const mk = mkStageForFamily(family);
            const prefix = familyPrefix(family);
            const fedCol = modularColForFlagshipFamily(family);
            list.push(
                makeCatalogEntry({
                    visualId: `${slot.toLowerCase()}_${family.toLowerCase()}_mk${mk}`,
                    canonicalName: `${prefix} ${slot}`,
                    slot,
                    family,
                    silhouetteLabel: armorFamilySilhouetteHint(family).toUpperCase(),
                    prototypeMkStage: mk,
                    helmetSilhouette: null,
                    weaponSilhouette: WeaponSilhouette.NONE,
                    backAttachment: BackAttachmentKind.NONE,
                    atlasId: fedCol !== null ? EquipmentAssetIds.HERO_ARMOR_FED : atlasIdForSlot(slot),
                    atlasRow: armorFamilyOrdinal(family),
                    iconCoord:
                        fedCol !== null
                            ? atlasIconCoord(fedCol, stageRow(slot), { isFed: true })
                            : atlasIconCoord(armorFamilyOrdinal(family), iconRow),
                    fallbackVisualId: `${slot.toLowerCase()}_scout_mk1`,
                    fedVariantCol: fedCol,
                    isLegacyAlias:
                        (family === ArmorVisualFamily.VOID ||
                            family === ArmorVisualFamily.DIVINE ||
                            family === ArmorVisualFamily.ASCENDANT) &&
                        fedCol === null,
                }),
            );
        }
    }

    for (const family of ARMOR_FAMILY_ORDER) {
        const mk = mkStageForFamily(family);
        const prefix = familyPrefix(family);
        const fedCol = modularColForFlagshipFamily(family);
        const back =
            family === ArmorVisualFamily.SCOUT
                ? BackAttachmentKind.NONE
                : family === ArmorVisualFamily.DIVINE || family === ArmorVisualFamily.ASCENDANT
                    ? BackAttachmentKind.VOID_HALO
                    : BackAttachmentKind.SCARF_CAPE;
        const canonicalName =
            family === ArmorVisualFamily.TACTICAL
                ? "Split-Tail Tactical Duster"
                : `${prefix} Combat Duster`;
        list.push(
            makeCatalogEntry({
                visualId: `duster_${family.toLowerCase()}_mk${mk}`,
                canonicalName,
                slot: SLOT_DUSTER,
                family,
                silhouetteLabel: backAttachmentDisplayName(BackAttachmentKind.SCARF_CAPE),
                prototypeMkStage: mk,
                helmetSilhouette: null,
                weaponSilhouette: WeaponSilhouette.NONE,
                backAttachment: back,
                atlasId: EquipmentAssetIds.HERO_ARMOR_FED,
                atlasRow: armorFamilyOrdinal(family),
                iconCoord:
                    fedCol !== null
                        ? atlasIconCoord(fedCol, 8, { isFed: true })
                        : atlasIconCoord(armorFamilyOrdinal(family), 4),
                fallbackVisualId: "duster_scout_mk1",
                fedVariantCol: fedCol,
                isLegacyAlias:
                    (family === ArmorVisualFamily.VOID ||
                        family === ArmorVisualFamily.DIVINE ||
                        family === ArmorVisualFamily.ASCENDANT) &&
                    fedCol === null,
            }),
        );
    }

    const rigNames: Readonly<
        Record<ArmorVisualFamily, readonly [string, BackAttachmentKind]>
    > = {
        SCOUT: ["Recon Thruster Rig", BackAttachmentKind.SCOUT_PACK],
        TACTICAL: ["Tactical Pack Rig", BackAttachmentKind.TACTICAL_PACK],
        HEAVY: ["Juggernaut Mount Rig", BackAttachmentKind.BACK_SCABBARD],
        ARC_TECH: ["Flux Capacitor Rig", BackAttachmentKind.REACTOR_CAPACITOR],
        VOID: ["Phase Propulsion Rig", BackAttachmentKind.DRONE_PINS],
        DIVINE: ["Sovereign Orbital Rig", BackAttachmentKind.VOID_HALO],
        ASCENDANT: ["Apex Orbital Rig", BackAttachmentKind.APEX_FIN_HALO],
    };
    for (const family of ARMOR_FAMILY_ORDER) {
        const mk = mkStageForFamily(family);
        const [name, back] = rigNames[family];
        const fedCol = modularColForFlagshipFamily(family);
        list.push(
            makeCatalogEntry({
                visualId: `rig_${family.toLowerCase()}_mk${mk}`,
                canonicalName: name,
                slot: SLOT_RIG,
                family,
                silhouetteLabel: backAttachmentDisplayName(back),
                prototypeMkStage: mk,
                helmetSilhouette: null,
                weaponSilhouette: WeaponSilhouette.NONE,
                backAttachment: back,
                atlasId: EquipmentAssetIds.HERO_ARMOR_FED,
                atlasRow: armorFamilyOrdinal(family),
                iconCoord:
                    fedCol !== null
                        ? atlasIconCoord(fedCol, 9, { isFed: true })
                        : atlasIconCoord(armorFamilyOrdinal(family), 5),
                fallbackVisualId: "rig_scout_mk1",
                fedVariantCol: fedCol,
                isLegacyAlias:
                    (family === ArmorVisualFamily.VOID ||
                        family === ArmorVisualFamily.DIVINE ||
                        family === ArmorVisualFamily.ASCENDANT) &&
                    fedCol === null,
            }),
        );
    }

    const extraBands: readonly FedArmorBandSpec[] = [
        {
            idSuffix: "breacher_e",
            prefix: "Breacher",
            family: ArmorVisualFamily.SCOUT,
            fedCol: 1,
            visorName: "Breacher Optic Visor",
            helmet: HelmetSilhouette.SPLIT_OPTIC,
            dusterName: "Breacher Combat Duster",
            rigName: "Breacher Comms Rig",
            rigBack: BackAttachmentKind.TACTICAL_PACK,
        },
        {
            idSuffix: "vanguard_d",
            prefix: "Vanguard",
            family: ArmorVisualFamily.TACTICAL,
            fedCol: 2,
            visorName: "Vanguard Crest Visor",
            helmet: HelmetSilhouette.CLOSED_VISOR,
            dusterName: "Vanguard Combat Duster",
            rigName: "Vanguard Propulsion Rig",
            rigBack: BackAttachmentKind.DRONE_PINS,
        },
        {
            idSuffix: "interceptor_b",
            prefix: "Interceptor",
            family: ArmorVisualFamily.TACTICAL,
            fedCol: 4,
            visorName: "Interceptor Aero Visor",
            helmet: HelmetSilhouette.SPLIT_OPTIC,
            dusterName: "Interceptor Combat Duster",
            rigName: "Interceptor Vector Rig",
            rigBack: BackAttachmentKind.TACTICAL_PACK,
        },
        {
            idSuffix: "warden_s",
            prefix: "Warden",
            family: ArmorVisualFamily.HEAVY,
            fedCol: 6,
            visorName: "Warden Mast Visor",
            helmet: HelmetSilhouette.HORNED_HELM,
            dusterName: "Warden Combat Duster",
            rigName: "Warden Stabilizer Rig",
            rigBack: BackAttachmentKind.REACTOR_CAPACITOR,
        },
        {
            idSuffix: "paladin_ss",
            prefix: "Paladin",
            family: ArmorVisualFamily.HEAVY,
            fedCol: 7,
            visorName: "Paladin Wing Visor",
            helmet: HelmetSilhouette.HORNED_HELM,
            dusterName: "Paladin Mantle Duster",
            rigName: "Paladin Thruster Rig",
            rigBack: BackAttachmentKind.DRONE_PINS,
        },
        {
            idSuffix: "hyperion_sss",
            prefix: "Hyperion",
            family: ArmorVisualFamily.ARC_TECH,
            fedCol: 8,
            visorName: "Hyperion Crown Visor",
            helmet: HelmetSilhouette.CROWN_HELM,
            dusterName: "Hyperion Wing Duster",
            rigName: "Hyperion Fin Rig",
            rigBack: BackAttachmentKind.APEX_FIN_HALO,
        },
    ];
    for (const band of extraBands) {
        const mkStage = band.fedCol >= 6 ? 2 : 1;
        list.push(
            fedArmorEntry(`visor_${band.idSuffix}`, band.visorName, SLOT_VISOR, band.family, band.fedCol, helmetSilhouetteDisplayName(band.helmet), {
                prototypeMkStage: mkStage,
                helmet: band.helmet,
                atlasRow: 6,
            }),
        );
        for (const [slot, noun] of [
            [SLOT_VEST, "Vest"],
            [SLOT_GRIPS, "Grips"],
            [SLOT_PANTS, "Pants"],
            [SLOT_BOOTS, "Boots"],
        ] as const) {
            list.push(
                fedArmorEntry(`${slot.toLowerCase()}_${band.idSuffix}`, `${band.prefix} ${noun}`, slot, band.family, band.fedCol, armorFamilySilhouetteHint(band.family).toUpperCase(), {
                    prototypeMkStage: mkStage,
                }),
            );
        }
        list.push(
            fedArmorEntry(`duster_${band.idSuffix}`, band.dusterName, SLOT_DUSTER, band.family, band.fedCol, backAttachmentDisplayName(BackAttachmentKind.SCARF_CAPE), {
                prototypeMkStage: mkStage,
                back: BackAttachmentKind.SCARF_CAPE,
            }),
        );
        list.push(
            fedArmorEntry(`rig_${band.idSuffix}`, band.rigName, SLOT_RIG, band.family, band.fedCol, backAttachmentDisplayName(band.rigBack), {
                prototypeMkStage: mkStage,
                back: band.rigBack,
            }),
        );
    }

    list.push(...EquipmentAscendantCatalogue.buildAscendantArmorEntries());
    list.push(...EquipmentTranscendentCatalogue.buildTranscendentArmorEntries());
    list.push(...EquipmentUniversalCatalogue.buildUniversalArmorEntries());
    list.push(...EquipmentInfinityCatalogue.buildInfinityArmorEntries());
    return list;
}

// Imported lazily to avoid a runtime circular import through the catalogue registry.
import * as EquipmentAscendantCatalogue from "./EquipmentAscendantCatalogue";
import * as EquipmentTranscendentCatalogue from "./EquipmentTranscendentCatalogue";
import * as EquipmentUniversalCatalogue from "./EquipmentUniversalCatalogue";
import * as EquipmentInfinityCatalogue from "./EquipmentInfinityCatalogue";

export function buildAllWeaponEntries(
    anchors: ReadonlyMap<WeaponSilhouette, WeaponAnchorProfile>,
): CatalogEntry[] {
    const list: CatalogEntry[] = [];

    interface BladeSpec {
        readonly sil: WeaponSilhouette;
        readonly fam: ArmorVisualFamily;
        readonly name: string;
        readonly mk: number;
        readonly fedCol: number | null;
    }
    const blades: readonly BladeSpec[] = [
        { sil: WeaponSilhouette.TACTICAL_DAGGER, fam: ArmorVisualFamily.SCOUT, name: "Scrapper Dagger Blade", mk: 1, fedCol: 0 },
        { sil: WeaponSilhouette.KATANA_BLADE, fam: ArmorVisualFamily.TACTICAL, name: "Alloy Katana Blade", mk: 1, fedCol: 3 },
        { sil: WeaponSilhouette.GREATSWORD, fam: ArmorVisualFamily.HEAVY, name: "Juggernaut Cleaver Blade", mk: 2, fedCol: 5 },
        { sil: WeaponSilhouette.PLASMA_SABER, fam: ArmorVisualFamily.ARC_TECH, name: "Plasma Saber Blade", mk: 3, fedCol: 9 },
        { sil: WeaponSilhouette.SPEAR_HALBERD, fam: ArmorVisualFamily.VOID, name: "Phase Polearm Blade", mk: 4, fedCol: null },
        { sil: WeaponSilhouette.ENERGY_SCYTHE, fam: ArmorVisualFamily.ASCENDANT, name: "Arc Scythe Blade", mk: 6, fedCol: null },
    ];
    blades.forEach((spec, idx) => {
        const { sil, fam, name, mk, fedCol } = spec;
        list.push(
            makeCatalogEntry({
                visualId: `blade_${sil.toLowerCase()}`,
                canonicalName: name,
                slot: SLOT_BLADE,
                family: fam,
                silhouetteLabel: weaponSilhouetteDisplayName(sil),
                prototypeMkStage: mk,
                helmetSilhouette: null,
                weaponSilhouette: sil,
                backAttachment: BackAttachmentKind.NONE,
                atlasId: fedCol !== null ? EquipmentAssetIds.HERO_WEAPONS_FED : EquipmentAssetIds.HERO_WEAPONS_FED,
                atlasRow: fedCol !== null ? 0 : idx,
                iconCoord: fedCol !== null ? atlasIconCoord(fedCol, 2, { isFed: true }) : atlasIconCoord(1 + idx, 8),
                weaponAnchor: anchors.get(sil) ?? null,
                fallbackVisualId: "blade_tactical_dagger",
                fedVariantCol: fedCol,
                isLegacyAlias: sil === WeaponSilhouette.ENERGY_SCYTHE || sil === WeaponSilhouette.SPEAR_HALBERD,
            }),
        );
    });

    interface RifleSpec {
        readonly sil: WeaponSilhouette;
        readonly fam: ArmorVisualFamily;
        readonly name: string;
        readonly mk: number;
        readonly fedCol: number | null;
    }
    const rifles: readonly RifleSpec[] = [
        { sil: WeaponSilhouette.ASSAULT_CARBINE, fam: ArmorVisualFamily.TACTICAL, name: "Assault Carbine Rifle", mk: 1, fedCol: 3 },
        { sil: WeaponSilhouette.PRECISION_RAIL, fam: ArmorVisualFamily.ARC_TECH, name: "Hyperion Rail Rifle", mk: 2, fedCol: 8 },
        { sil: WeaponSilhouette.PLASMA_LANCE, fam: ArmorVisualFamily.VOID, name: "Plasma Lance Rifle", mk: 4, fedCol: null },
        { sil: WeaponSilhouette.SINGULARITY_CANNON, fam: ArmorVisualFamily.ASCENDANT, name: "Singularity Cannon Rifle", mk: 6, fedCol: null },
    ];
    rifles.forEach((spec, idx) => {
        const { sil, fam, name, mk, fedCol } = spec;
        list.push(
            makeCatalogEntry({
                visualId: `rifle_${sil.toLowerCase()}`,
                canonicalName: name,
                slot: SLOT_RIFLE,
                family: fam,
                silhouetteLabel: weaponSilhouetteDisplayName(sil),
                prototypeMkStage: mk,
                helmetSilhouette: null,
                weaponSilhouette: sil,
                backAttachment: BackAttachmentKind.NONE,
                atlasId: EquipmentAssetIds.HERO_WEAPONS_FED,
                atlasRow: fedCol !== null ? 1 : idx,
                iconCoord: fedCol !== null ? atlasIconCoord(fedCol, 0, { isFed: true }) : atlasIconCoord(idx, 9),
                weaponAnchor: anchors.get(sil) ?? null,
                fallbackVisualId: "rifle_assault_carbine",
                fedVariantCol: fedCol,
                isLegacyAlias:
                    sil === WeaponSilhouette.SINGULARITY_CANNON || sil === WeaponSilhouette.PLASMA_LANCE,
            }),
        );
    });

    interface SidearmSpec {
        readonly sil: WeaponSilhouette;
        readonly fam: ArmorVisualFamily;
        readonly name: string;
        readonly mk: number;
        readonly fedCol: number | null;
    }
    const sidearms: readonly SidearmSpec[] = [
        { sil: WeaponSilhouette.ROTARY_VULCAN, fam: ArmorVisualFamily.HEAVY, name: "Rotary Vulcan Sidearm", mk: 2, fedCol: 5 },
        { sil: WeaponSilhouette.QUAD_GATLING, fam: ArmorVisualFamily.ARC_TECH, name: "Quad Gatling Sidearm", mk: 4, fedCol: null },
        { sil: WeaponSilhouette.AETHER_STORM, fam: ArmorVisualFamily.ASCENDANT, name: "Apex Rotary Sidearm", mk: 6, fedCol: null },
    ];
    sidearms.forEach((spec, idx) => {
        const { sil, fam, name, mk, fedCol } = spec;
        list.push(
            makeCatalogEntry({
                visualId: `sidearm_${sil.toLowerCase()}`,
                canonicalName: name,
                slot: SLOT_SIDEARM,
                family: fam,
                silhouetteLabel: weaponSilhouetteDisplayName(sil),
                prototypeMkStage: mk,
                helmetSilhouette: null,
                weaponSilhouette: sil,
                backAttachment: BackAttachmentKind.NONE,
                atlasId: EquipmentAssetIds.HERO_WEAPONS_FED,
                atlasRow: fedCol !== null ? 2 : idx,
                iconCoord: fedCol !== null ? atlasIconCoord(fedCol, 1, { isFed: true }) : atlasIconCoord(4 + idx, 9),
                weaponAnchor: anchors.get(sil) ?? null,
                fallbackVisualId: "sidearm_rotary_vulcan",
                fedVariantCol: fedCol,
                isLegacyAlias:
                    sil === WeaponSilhouette.AETHER_STORM || sil === WeaponSilhouette.QUAD_GATLING,
            }),
        );
    });

    list.push(...buildFedWeaponEntries(anchors));
    list.push(...EquipmentAscendantCatalogue.buildAscendantWeaponEntries(anchors));
    list.push(...EquipmentTranscendentCatalogue.buildTranscendentWeaponEntries(anchors));
    list.push(...EquipmentUniversalCatalogue.buildUniversalWeaponEntries(anchors));
    list.push(...EquipmentInfinityCatalogue.buildInfinityWeaponEntries(anchors));
    return list;
}

function fedWeaponEntry(
    visualId: string,
    canonicalName: string,
    slot: string,
    family: ArmorVisualFamily,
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
        family,
        silhouetteLabel: weaponSilhouetteDisplayName(silhouette),
        prototypeMkStage: fedCol >= 6 ? 2 : 1,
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

function buildFedWeaponEntries(
    anchors: ReadonlyMap<WeaponSilhouette, WeaponAnchorProfile>,
): CatalogEntry[] {
    const specs: readonly [string, string, string, ArmorVisualFamily, WeaponSilhouette, number, number, number, string][] = [
        ["blade_breacher_e", "Breacher Kukri Blade", SLOT_BLADE, ArmorVisualFamily.SCOUT, WeaponSilhouette.TACTICAL_DAGGER, 0, 1, 2, "blade_tactical_dagger"],
        ["blade_vanguard_d", "Vanguard Katana Blade", SLOT_BLADE, ArmorVisualFamily.TACTICAL, WeaponSilhouette.KATANA_BLADE, 0, 2, 2, "blade_tactical_dagger"],
        ["blade_interceptor_b", "Interceptor Carbon Blade", SLOT_BLADE, ArmorVisualFamily.TACTICAL, WeaponSilhouette.KATANA_BLADE, 0, 4, 2, "blade_tactical_dagger"],
        ["blade_warden_s", "Warden Shock Claymore Blade", SLOT_BLADE, ArmorVisualFamily.HEAVY, WeaponSilhouette.GREATSWORD, 0, 6, 2, "blade_tactical_dagger"],
        ["blade_paladin_ss", "Paladin Flux Saber Blade", SLOT_BLADE, ArmorVisualFamily.HEAVY, WeaponSilhouette.PLASMA_SABER, 0, 7, 2, "blade_tactical_dagger"],
        ["blade_hyperion_sss", "Hyperion Phase Glaive Blade", SLOT_BLADE, ArmorVisualFamily.ARC_TECH, WeaponSilhouette.SPEAR_HALBERD, 0, 8, 2, "blade_tactical_dagger"],
        ["rifle_scrapper_f", "Scrapper Carbine Rifle", SLOT_RIFLE, ArmorVisualFamily.SCOUT, WeaponSilhouette.ASSAULT_CARBINE, 1, 0, 0, "rifle_assault_carbine"],
        ["rifle_breacher_e", "Breacher Burst Rifle", SLOT_RIFLE, ArmorVisualFamily.SCOUT, WeaponSilhouette.ASSAULT_CARBINE, 1, 1, 0, "rifle_assault_carbine"],
        ["rifle_vanguard_d", "Vanguard Carbine Rifle", SLOT_RIFLE, ArmorVisualFamily.TACTICAL, WeaponSilhouette.ASSAULT_CARBINE, 1, 2, 0, "rifle_assault_carbine"],
        ["rifle_interceptor_b", "Interceptor Marksman Rifle", SLOT_RIFLE, ArmorVisualFamily.TACTICAL, WeaponSilhouette.PRECISION_RAIL, 1, 4, 0, "rifle_assault_carbine"],
        ["rifle_bulwark_a", "Bulwark Battle Rifle", SLOT_RIFLE, ArmorVisualFamily.HEAVY, WeaponSilhouette.ASSAULT_CARBINE, 1, 5, 0, "rifle_assault_carbine"],
        ["rifle_warden_s", "Warden Rail Carbine Rifle", SLOT_RIFLE, ArmorVisualFamily.HEAVY, WeaponSilhouette.PRECISION_RAIL, 1, 6, 0, "rifle_assault_carbine"],
        ["rifle_paladin_ss", "Paladin Twin-Coil Rifle", SLOT_RIFLE, ArmorVisualFamily.HEAVY, WeaponSilhouette.PRECISION_RAIL, 1, 7, 0, "rifle_assault_carbine"],
        ["sidearm_scrapper_f", "Scrapper Rotary Sidearm", SLOT_SIDEARM, ArmorVisualFamily.SCOUT, WeaponSilhouette.ROTARY_VULCAN, 2, 0, 1, "sidearm_rotary_vulcan"],
        ["sidearm_breacher_e", "Breacher Twin-Drum Sidearm", SLOT_SIDEARM, ArmorVisualFamily.SCOUT, WeaponSilhouette.ROTARY_VULCAN, 2, 1, 1, "sidearm_rotary_vulcan"],
        ["sidearm_vanguard_d", "Vanguard Gyro Sidearm", SLOT_SIDEARM, ArmorVisualFamily.TACTICAL, WeaponSilhouette.ROTARY_VULCAN, 2, 2, 1, "sidearm_rotary_vulcan"],
        ["sidearm_striker_c", "Striker Pulse Sidearm", SLOT_SIDEARM, ArmorVisualFamily.TACTICAL, WeaponSilhouette.ROTARY_VULCAN, 2, 3, 1, "sidearm_rotary_vulcan"],
        ["sidearm_interceptor_b", "Interceptor Shroud Sidearm", SLOT_SIDEARM, ArmorVisualFamily.TACTICAL, WeaponSilhouette.ROTARY_VULCAN, 2, 4, 1, "sidearm_rotary_vulcan"],
        ["sidearm_warden_s", "Warden Cryo-Vulcan Sidearm", SLOT_SIDEARM, ArmorVisualFamily.HEAVY, WeaponSilhouette.ROTARY_VULCAN, 2, 6, 1, "sidearm_rotary_vulcan"],
        ["sidearm_paladin_ss", "Paladin Quad-Drum Sidearm", SLOT_SIDEARM, ArmorVisualFamily.HEAVY, WeaponSilhouette.QUAD_GATLING, 2, 7, 1, "sidearm_rotary_vulcan"],
        ["sidearm_hyperion_sss", "Hyperion Arc Sidearm", SLOT_SIDEARM, ArmorVisualFamily.ARC_TECH, WeaponSilhouette.QUAD_GATLING, 2, 8, 1, "sidearm_rotary_vulcan"],
    ];
    return specs.map(
        ([visualId, canonicalName, slot, family, silhouette, atlasRow, fedCol, iconRow, fallbackVisualId]) =>
            fedWeaponEntry(
                visualId,
                canonicalName,
                slot,
                family,
                silhouette,
                atlasRow,
                fedCol,
                iconRow,
                fallbackVisualId,
                anchors,
            ),
    );
}

function fedNodeEntry(
    visualId: string,
    canonicalName: string,
    slot: string,
    family: ArmorVisualFamily,
    silhouetteLabel: string,
    fedCol: number,
    iconRow: number,
    fallbackVisualId: string,
): CatalogEntry {
    return makeCatalogEntry({
        visualId,
        canonicalName,
        slot,
        family,
        silhouetteLabel,
        prototypeMkStage: fedCol >= 6 ? 2 : 1,
        helmetSilhouette: null,
        weaponSilhouette: WeaponSilhouette.NONE,
        backAttachment: BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds.EQUIP_NANO_FED_ATLAS,
        atlasRow: iconRow,
        iconCoord: atlasIconCoord(fedCol, iconRow, { isNode: true, isFed: true }),
        fallbackVisualId,
        fedVariantCol: fedCol,
    });
}

function legacyNodeEntry(
    visualId: string,
    canonicalName: string,
    slot: string,
    family: ArmorVisualFamily,
    silhouetteLabel: string,
    prototypeMkStage: number,
    atlasRow: number,
    iconCoord: ReturnType<typeof atlasIconCoord>,
    fallbackVisualId: string,
): CatalogEntry {
    return makeCatalogEntry({
        visualId,
        canonicalName,
        slot,
        family,
        silhouetteLabel,
        prototypeMkStage,
        helmetSilhouette: null,
        weaponSilhouette: WeaponSilhouette.NONE,
        backAttachment: BackAttachmentKind.NONE,
        atlasId: EquipmentAssetIds.EQUIP_NANO_FED_ATLAS,
        atlasRow,
        iconCoord,
        fallbackVisualId,
        isLegacyAlias: true,
    });
}

export function buildAllNodeEntries(): CatalogEntry[] {
    const list: CatalogEntry[] = [
        fedNodeEntry("node_i_sensor_mk1", "Recon Sensor Node I", SLOT_NODE_I, ArmorVisualFamily.SCOUT, "UTILITY SENSOR MODULE", 0, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_breacher_e", "Breacher Lens Node I", SLOT_NODE_I, ArmorVisualFamily.SCOUT, "RELAY SENSOR MODULE", 1, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_vanguard_d", "Vanguard Pulse Node I", SLOT_NODE_I, ArmorVisualFamily.TACTICAL, "OPTIC PULSE MODULE", 2, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_tactical_c", "Tactical Prism Node I", SLOT_NODE_I, ArmorVisualFamily.TACTICAL, "TACTICAL PRISM MODULE", 3, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_interceptor_b", "Interceptor Relay Node I", SLOT_NODE_I, ArmorVisualFamily.TACTICAL, "AERO RELAY MODULE", 4, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_juggernaut_a", "Juggernaut Hex Node I", SLOT_NODE_I, ArmorVisualFamily.HEAVY, "HEX SHIELD MODULE", 5, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_warden_s", "Warden Prism Node I", SLOT_NODE_I, ArmorVisualFamily.HEAVY, "HEROIC PRISM MODULE", 6, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_paladin_ss", "Paladin Optic Node I", SLOT_NODE_I, ArmorVisualFamily.HEAVY, "COBALT OPTIC MODULE", 7, 10, "node_i_sensor_mk1"),
        fedNodeEntry("node_i_hyperion_sss", "Hyperion Array Node I", SLOT_NODE_I, ArmorVisualFamily.ARC_TECH, "PHASE ARRAY MODULE", 8, 10, "node_i_sensor_mk1"),
        legacyNodeEntry("node_i_tactical_mk1", "Tactical Sensor Node I", SLOT_NODE_I, ArmorVisualFamily.TACTICAL, "UTILITY SENSOR MODULE", 1, 0, atlasIconCoord(0, 0, { isNode: true }), "node_i_sensor_mk1"),
        fedNodeEntry("node_ii_scrapper_f", "Scrapper Relay Node II", SLOT_NODE_II, ArmorVisualFamily.SCOUT, "FIELD CAPACITOR CORE", 0, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_breacher_e", "Breacher Core Node II", SLOT_NODE_II, ArmorVisualFamily.SCOUT, "CELL REACTOR CORE", 1, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_vanguard_d", "Vanguard Core Node II", SLOT_NODE_II, ArmorVisualFamily.TACTICAL, "DUAL CONDUIT CORE", 2, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_tactical_c", "Tactical Capacitor Node II", SLOT_NODE_II, ArmorVisualFamily.TACTICAL, "GYRO CAPACITOR CORE", 3, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_interceptor_b", "Interceptor Gyro Node II", SLOT_NODE_II, ArmorVisualFamily.TACTICAL, "VECTOR GYRO CORE", 4, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_juggernaut_a", "Juggernaut Core Node II", SLOT_NODE_II, ArmorVisualFamily.HEAVY, "ARMORED REACTOR CORE", 5, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_warden_s", "Warden Reactor Node II", SLOT_NODE_II, ArmorVisualFamily.HEAVY, "EMERALD REACTOR CORE", 6, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_paladin_ss", "Paladin Dynamo Node II", SLOT_NODE_II, ArmorVisualFamily.HEAVY, "TWIN-RING DYNAMO CORE", 7, 11, "node_ii_reactor_mk3"),
        fedNodeEntry("node_ii_hyperion_sss", "Hyperion Flux Node II", SLOT_NODE_II, ArmorVisualFamily.ARC_TECH, "TRI-RING FLUX CORE", 8, 11, "node_ii_reactor_mk3"),
        legacyNodeEntry("node_ii_reactor_mk3", "Flux Core Node II", SLOT_NODE_II, ArmorVisualFamily.ARC_TECH, "POWER DISTRIBUTION CORE", 3, 1, atlasIconCoord(1, 0, { isNode: true }), "node_ii_reactor_mk3"),
        fedNodeEntry("node_iii_scrapper_f", "Scrapper Link Node III", SLOT_NODE_III, ArmorVisualFamily.SCOUT, "CREST UPLINK MODULE", 0, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_breacher_e", "Breacher Link Node III", SLOT_NODE_III, ArmorVisualFamily.SCOUT, "WINGED UPLINK MODULE", 1, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_vanguard_d", "Vanguard Halo Node III", SLOT_NODE_III, ArmorVisualFamily.TACTICAL, "CREST HALO MODULE", 2, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_tactical_c", "Tactical Crest Node III", SLOT_NODE_III, ArmorVisualFamily.TACTICAL, "COMMAND CREST MODULE", 3, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_interceptor_b", "Interceptor Wing Node III", SLOT_NODE_III, ArmorVisualFamily.TACTICAL, "AERO WING MODULE", 4, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_juggernaut_a", "Juggernaut Crest Node III", SLOT_NODE_III, ArmorVisualFamily.HEAVY, "AEGIS CREST MODULE", 5, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_warden_s", "Warden Crest Node III", SLOT_NODE_III, ArmorVisualFamily.HEAVY, "WARDEN HALO MODULE", 6, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_paladin_ss", "Paladin Halo Node III", SLOT_NODE_III, ArmorVisualFamily.HEAVY, "PALADIN HALO MODULE", 7, 12, "node_iii_phase_mk6"),
        fedNodeEntry("node_iii_hyperion_sss", "Hyperion Crown Node III", SLOT_NODE_III, ArmorVisualFamily.ARC_TECH, "SOVEREIGN CROWN MODULE", 8, 12, "node_iii_phase_mk6"),
        legacyNodeEntry("node_iii_phase_mk6", "Apex Phase Node III", SLOT_NODE_III, ArmorVisualFamily.ASCENDANT, "COMMAND PHASE MODULE", 6, 2, atlasIconCoord(2, 0, { isNode: true }), "node_iii_phase_mk6"),
    ];
    list.push(...EquipmentAscendantCatalogue.buildAscendantNodeEntries());
    list.push(...EquipmentTranscendentCatalogue.buildTranscendentNodeEntries());
    list.push(...EquipmentUniversalCatalogue.buildUniversalNodeEntries());
    list.push(...EquipmentInfinityCatalogue.buildInfinityNodeEntries());
    return list;
}

const ARMOR_FAMILY_ORDER: readonly ArmorVisualFamily[] = [
    ArmorVisualFamily.SCOUT,
    ArmorVisualFamily.TACTICAL,
    ArmorVisualFamily.HEAVY,
    ArmorVisualFamily.ARC_TECH,
    ArmorVisualFamily.VOID,
    ArmorVisualFamily.DIVINE,
    ArmorVisualFamily.ASCENDANT,
];

function mkStageForFamily(family: ArmorVisualFamily): number {
    switch (family) {
        case ArmorVisualFamily.SCOUT:
        case ArmorVisualFamily.TACTICAL:
            return 1;
        case ArmorVisualFamily.HEAVY:
            return 2;
        case ArmorVisualFamily.ARC_TECH:
            return 3;
        case ArmorVisualFamily.VOID:
            return 4;
        case ArmorVisualFamily.DIVINE:
            return 5;
        case ArmorVisualFamily.ASCENDANT:
            return 6;
    }
}
