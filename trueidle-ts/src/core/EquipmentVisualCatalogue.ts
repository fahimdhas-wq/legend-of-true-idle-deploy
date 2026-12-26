/**
 * Authoritative authored visual catalogue for all 13 canonical equipment groups, 7 engineering
 * families, 6 hardware marks, weapon anchors, and shared icon atlas metadata.
 *
 * Faithful port of `EquipmentVisualCatalogue.kt`.
 */

import {
    NODE_SLOTS,
    SLOT_BLADE,
    SLOT_DUSTER,
    SLOT_NODE_I,
    SLOT_NODE_II,
    SLOT_NODE_III,
    SLOT_RIFLE,
    SLOT_RIG,
    SLOT_SIDEARM,
    SLOT_VISOR,
    canonicalSlot,
    isWeapon,
} from "./SlotRules";
import {
    type AtlasIconCoord,
    type CatalogEntry,
    type PosesRange,
    type ResolutionResult,
    type WeaponAnchorProfile,
    makeResolutionResult,
} from "./EquipmentVisualCatalogueTypes";
import { ArmorVisualFamily, HelmetSilhouette, WeaponSilhouette, armorFamilyOrdinal } from "./EquipmentVisualTypes";
import {
    defaultFamilyForHelm,
    defaultHelmForFamily,
    familyForTier,
    resolveBackAttachment,
    resolveFamilyFromKeywords,
    resolveHelmetFromKeywords,
    resolveProgressionRank,
    resolveWeaponFromKeywords,
    weaponSilhouetteForTier,
} from "./EquipmentVisualRules";
import { stageForTier } from "./EquipmentTierEvolution";
import {
    buildAllArmorEntries,
    buildAllNodeEntries,
    buildAllWeaponEntries,
} from "./EquipmentFedCatalogue";

export const WEAPON_ANCHORS: ReadonlyMap<WeaponSilhouette, WeaponAnchorProfile> = new Map<
    WeaponSilhouette,
    WeaponAnchorProfile
>([
    [WeaponSilhouette.TACTICAL_DAGGER, makeAnchor(64, 59, 62, 60, 0.068, 0.56)],
    [WeaponSilhouette.KATANA_BLADE, makeAnchor(64, 59, 61, 60, 0.088, 0.54)],
    [WeaponSilhouette.GREATSWORD, makeAnchor(64, 58, 60, 60, 0.095, 0.53)],
    [WeaponSilhouette.PLASMA_SABER, makeAnchor(64, 59, 62, 60, 0.09, 0.54)],
    [WeaponSilhouette.SPEAR_HALBERD, makeAnchor(64, 59, 59, 61, 0.104, 0.52)],
    [WeaponSilhouette.ENERGY_SCYTHE, makeAnchor(64, 58, 59, 60, 0.102, 0.52)],
    [WeaponSilhouette.ASSAULT_CARBINE, makeAnchor(64, 55, 52, 55, 0.092, 0.545)],
    [WeaponSilhouette.PRECISION_RAIL, makeAnchor(64, 55, 52, 55, 0.112, 0.542)],
    [WeaponSilhouette.PLASMA_LANCE, makeAnchor(64, 55, 52, 55, 0.104, 0.544)],
    [WeaponSilhouette.SINGULARITY_CANNON, makeAnchor(64, 55, 51, 56, 0.108, 0.548)],
    [WeaponSilhouette.ROTARY_VULCAN, makeAnchor(65, 62, 54, 62, 0.1, 0.585)],
    [WeaponSilhouette.QUAD_GATLING, makeAnchor(65, 62, 54, 62, 0.108, 0.583)],
    [WeaponSilhouette.AETHER_STORM, makeAnchor(65, 62, 53, 62, 0.114, 0.582)],
]);

function makeAnchor(
    gripX: number,
    gripY: number,
    pivotX: number,
    pivotY: number,
    muzzleXOffsetNorm: number,
    muzzleYNorm: number,
    allowMirror = false,
): WeaponAnchorProfile {
    return { gripX, gripY, pivotX, pivotY, muzzleXOffsetNorm, muzzleYNorm, allowMirror };
}

export function anchorFor(silhouette: WeaponSilhouette): WeaponAnchorProfile | null {
    return WEAPON_ANCHORS.get(silhouette) ?? null;
}

const FAMILY_STAGE_MAP: ReadonlyMap<ArmorVisualFamily, number> = new Map<
    ArmorVisualFamily,
    number
>([
    [ArmorVisualFamily.SCOUT, 1],
    [ArmorVisualFamily.TACTICAL, 1],
    [ArmorVisualFamily.HEAVY, 2],
    [ArmorVisualFamily.ARC_TECH, 3],
    [ArmorVisualFamily.VOID, 4],
    [ArmorVisualFamily.DIVINE, 5],
    [ArmorVisualFamily.ASCENDANT, 6],
]);

export function mkStageForFamily(family: ArmorVisualFamily): number {
    return FAMILY_STAGE_MAP.get(family) ?? 1;
}

export { familyForTier, weaponSilhouetteForTier };

export const ENTRIES: readonly CatalogEntry[] = [
    ...buildAllArmorEntries(),
    ...buildAllWeaponEntries(WEAPON_ANCHORS),
    ...buildAllNodeEntries(),
];

const BY_VISUAL_ID = new Map<string, CatalogEntry>();
const BY_NAME_LOWER = new Map<string, CatalogEntry>();
const BY_SLOT = new Map<string, CatalogEntry[]>();

function initialize(): void {
    for (const entry of ENTRIES) {
        const idKey = entry.visualId.toLowerCase();
        if (idKey !== entry.visualId || idKey.trim().length === 0) {
            throw new Error(`Invalid visualId in EquipmentVisualCatalogue: '${entry.visualId}'`);
        }
        if (BY_VISUAL_ID.has(idKey)) {
            throw new Error(`Duplicate visualId in EquipmentVisualCatalogue: '${entry.visualId}'`);
        }
        BY_VISUAL_ID.set(idKey, entry);

        const nameKey = entry.canonicalName.trim().toLowerCase();
        if (nameKey.length === 0) {
            throw new Error(`Blank canonicalName for ${entry.visualId}`);
        }
        if (BY_NAME_LOWER.has(nameKey)) {
            throw new Error(`Duplicate canonicalName in EquipmentVisualCatalogue: '${entry.canonicalName}'`);
        }
        BY_NAME_LOWER.set(nameKey, entry);
    }
    for (const entry of ENTRIES) {
        const fallback = BY_VISUAL_ID.get(entry.fallbackVisualId);
        if (fallback === undefined || fallback.slot !== entry.slot) {
            throw new Error(`Invalid fallbackVisualId '${entry.fallbackVisualId}' for ${entry.visualId}`);
        }
        if (BY_NAME_LOWER.has(entry.visualId)) {
            throw new Error(`visualId '${entry.visualId}' collides with canonicalName`);
        }
    }
    for (const entry of ENTRIES) {
        const list = BY_SLOT.get(entry.slot);
        if (list === undefined) {
            BY_SLOT.set(entry.slot, [entry]);
        } else {
            list.push(entry);
        }
    }
}

initialize();

export function byVisualId(visualId: string): CatalogEntry | null {
    return BY_VISUAL_ID.get(visualId.trim().toLowerCase()) ?? null;
}

export function entriesForSlot(slot: string): readonly CatalogEntry[] {
    return BY_SLOT.get(canonicalSlot(slot)) ?? [];
}

export function fedColForTier(tier: number): number | null {
    if (tier >= 1 && tier <= 27) return Math.trunc((tier - 1) / 3);
    if (tier >= 28 && tier <= 29) return 9;
    if (tier >= 30 && tier <= 31) return 10;
    if (tier === 32) return 11;
    if (tier >= 33 && tier <= 34) return 12;
    if (tier >= 35 && tier <= 39) return 25;
    if (tier >= 40 && tier <= 44) return 26;
    if (tier >= 45 && tier <= 49) return 27;
    if (tier >= 50 && tier <= 54) return 13;
    if (tier >= 55 && tier <= 59) return 14;
    if (tier >= 60 && tier <= 64) return 15;
    if (tier >= 65 && tier <= 69) return 16;
    if (tier >= 70 && tier <= 74) return 17;
    if (tier >= 75 && tier <= 79) return 18;
    if (tier >= 80 && tier <= 84) return 19;
    if (tier >= 85 && tier <= 89) return 20;
    if (tier >= 90 && tier <= 94) return 21;
    if (tier >= 95 && tier <= 99) return 22;
    if (tier >= 100 && tier <= 104) return 23;
    if (tier >= 105 && tier <= 109) return 24;
    return null;
}

export function fedVariantDisplayName(fedCol: number): string | null {
    const names: readonly string[] = [
        "RECON",
        "BREACHER",
        "VANGUARD",
        "TACTICAL",
        "INTERCEPTOR",
        "JUGGERNAUT",
        "WARDEN",
        "PALADIN",
        "HYPERION",
        "FLUX",
        "VALKYRIE",
        "TEMPEST",
        "OVERLORD",
        "OMNI",
        "SINGULARITY",
        "CONTINUUM",
        "PARADOX",
        "REALITY",
        "CHRONOS",
        "ETERNAL",
        "ABSOLUTE",
        "OMEGA",
        "ZENITH",
        "APOTHEOSIS",
        "INFINITE",
        "TRANSCENDENT",
        "ETHEREAL",
        "COSMIC",
    ];
    return fedCol >= 0 && fedCol < names.length ? names[fedCol] : null;
}

const TIER_SIZE = 109;

export function canonicalNameFor(slot: string, tier: number): string {
    const canonical = canonicalSlot(slot);
    const entries = BY_SLOT.get(canonical) ?? [];
    if (entries.length === 0) return canonical;
    const safeTier = Math.max(1, Math.min(TIER_SIZE, tier));
    const fedCol = fedColForTier(safeTier);
    if (fedCol !== null) {
        if (canonical === SLOT_VISOR && safeTier === 12) {
            const match = entries.find((e) => e.visualId === "visor_tactical_array_mk3");
            if (match !== undefined) return match.canonicalName;
        }
        if (canonical === SLOT_VISOR && safeTier === 29) {
            const match = entries.find((e) => e.visualId === "visor_flux_optic_mk3");
            if (match !== undefined) return match.canonicalName;
        }
        const fed = entries.find((e) => e.fedVariantCol === fedCol);
        if (fed !== undefined) return fed.canonicalName;
    }
    if (isWeapon(canonical)) {
        const silhouette = weaponSilhouetteForTier(canonical, safeTier);
        const cleared = entries.find(
            (e) => e.weaponSilhouette === silhouette && e.fedVariantCol === null,
        );
        if (cleared !== undefined) return cleared.canonicalName;
        const any = entries.find((e) => e.weaponSilhouette === silhouette);
        if (any !== undefined) return any.canonicalName;
    }
    if (NODE_SLOTS.includes(canonical)) {
        const core = entries.find((e) => e.fedVariantCol === null);
        if (core !== undefined) return core.canonicalName;
        return entries[0]!.canonicalName;
    }
    const family = familyForTier(safeTier);
    const familyEntries = entries.filter((e) => e.family === family);
    if (familyEntries.length > 0) {
        if (canonical === SLOT_VISOR && familyEntries.length > 1) {
            let pick: string | null = null;
            if (family === ArmorVisualFamily.TACTICAL) {
                pick = safeTier >= 12 ? "visor_tactical_array_mk3" : "visor_tactical_mk1";
            } else if (family === ArmorVisualFamily.ARC_TECH) {
                pick = safeTier >= 30 ? "visor_arc_tech_mk3" : "visor_flux_optic_mk3";
            }
            if (pick !== null) {
                const match = familyEntries.find((e) => e.visualId === pick);
                if (match !== undefined) return match.canonicalName;
            }
        }
        const flagship =
            familyEntries.find((e) => e.fedVariantCol === null) ?? familyEntries[0]!;
        return flagship.canonicalName;
    }
    const index = (safeTier - 1) % entries.length;
    return entries[index]!.canonicalName;
}

function legacyFallbackEntryFor(slot: string, tier: number): CatalogEntry | null {
    const entries = BY_SLOT.get(slot) ?? [];
    if (entries.length === 0) return null;

    const fedCol = fedColForTier(tier);
    if (fedCol !== null) {
        const fed = entries.find((e) => e.fedVariantCol === fedCol);
        if (fed !== undefined) return fed;
    }
    if (isWeapon(slot)) {
        const silhouette = weaponSilhouetteForTier(slot, tier);
        const cleared = entries.find(
            (e) => e.weaponSilhouette === silhouette && e.fedVariantCol === null,
        );
        if (cleared !== undefined) return cleared;
        const any = entries.find((e) => e.weaponSilhouette === silhouette);
        if (any !== undefined) return any;
    }

    const family = familyForTier(tier);
    const familyFlagship = entries.find(
        (e) => e.family === family && e.fedVariantCol === null,
    );
    if (familyFlagship !== undefined) return familyFlagship;
    const familyAny = entries.find((e) => e.family === family);
    if (familyAny !== undefined) return familyAny;
    return entries[0] ?? null;
}

const LEGACY_NAME_TO_VISUAL_ID: ReadonlyMap<string, string> = new Map<string, string>([
    [`${SLOT_BLADE}|tactical dagger blade`, "blade_tactical_dagger"],
    [`${SLOT_BLADE}|breacher cleaver blade`, "blade_greatsword"],
    [`${SLOT_RIFLE}|precision rail rifle`, "rifle_precision_rail"],
    [`${SLOT_SIDEARM}|hyperion rotary sidearm`, "sidearm_aether_storm"],
]);

function containsAny(norm: string, keywords: readonly string[]): boolean {
    return keywords.some((keyword) => norm.includes(keyword));
}

function authoredKeywordMatch(
    canonicalSlot: string,
    norm: string,
    tier: number,
): CatalogEntry | null {
    if (norm.trim().length === 0) return null;
    const hasExplicitFamily = containsAny(norm, [
        "ascendant", "eternal", "infinite", "apex", "zenith", "reality", "chronos", "absolute",
        "omega", "apotheosis", "divine", "seraph", "solar", "sovereign", "holy", "omni",
        "singularity", "continuum", "paradox", "transcendent", "ethereal", "cosmic", "void",
        "shadow", "wraith", "phase", "eclipse", "arc", "flux", "plasma", "rail", "pulse", "cyber",
        "heavy", "juggernaut", "titan", "bulwark", "steel", "iron", "tactical", "combat",
        "vanguard", "warden", "striker", "interceptor", "paladin", "hyperion", "valkyrie",
        "tempest", "overlord", "scout", "recon", "stealth", "rusty", "tattered", "scrapper",
        "breacher",
    ]);

    let hasExplicitForm = false;
    switch (canonicalSlot) {
        case SLOT_VISOR:
            hasExplicitForm = containsAny(norm, [
                "crown", "royal", "halo", "array", "command", "horn", "oni", "demon", "mast",
                "juggernaut", "heavy", "blast", "titan", "split", "dual", "optic", "closed",
                "sealed",
            ]);
            break;
        case SLOT_BLADE:
            hasExplicitForm = containsAny(norm, [
                "scythe", "reaper", "spear", "halberd", "glaive", "polearm", "plasma", "saber",
                "laser", "greatsword", "claymore", "broadsword", "cleaver", "katana", "sabre",
                "dagger", "knife", "shiv", "rusty",
            ]);
            break;
        case SLOT_RIFLE:
            hasExplicitForm = containsAny(norm, [
                "singularity", "cannon", "nova", "plasma", "lance", "rail", "sniper", "carbine",
                "pulse",
            ]);
            break;
        case SLOT_SIDEARM:
            hasExplicitForm = containsAny(norm, [
                "aether", "storm", "omni", "hyperion", "quad", "gatling", "vulcan", "rotary",
            ]);
            break;
        case SLOT_RIG:
            hasExplicitForm = containsAny(norm, [
                "halo", "orbital", "drone", "wing", "pylon", "propulsion", "reactor", "capacitor",
                "scabbard", "mount", "pack", "thruster",
            ]);
            break;
        case SLOT_DUSTER:
            hasExplicitForm = containsAny(norm, [
                "cape", "scarf", "cloak", "split", "halo",
            ]);
            break;
        case SLOT_NODE_I:
        case SLOT_NODE_II:
        case SLOT_NODE_III:
            hasExplicitForm = containsAny(norm, [
                "ember", "band", "sigil", "node", "sensor", "core",
            ]);
            break;
        default:
            hasExplicitForm = false;
    }

    if (!hasExplicitFamily && !hasExplicitForm) return null;

    let fedKeywordCol: number | null = null;
    if (norm.includes("scrapper")) fedKeywordCol = 0;
    else if (norm.includes("breacher") && !norm.includes("cleaver")) fedKeywordCol = 1;
    else if (norm.includes("vanguard")) fedKeywordCol = 2;
    else if (norm.includes("striker")) fedKeywordCol = 3;
    else if (norm.includes("interceptor")) fedKeywordCol = 4;
    else if (norm.includes("bulwark")) fedKeywordCol = 5;
    else if (norm.includes("warden") && !norm.includes("sigil")) fedKeywordCol = 6;
    else if (norm.includes("paladin")) fedKeywordCol = 7;
    else if (norm.includes("hyperion") && !norm.includes("rotary") && !norm.includes("aether")) {
        fedKeywordCol = 8;
    } else if (norm.includes("flux")) fedKeywordCol = 9;
    else if (norm.includes("valkyrie")) fedKeywordCol = 10;
    else if (norm.includes("tempest")) fedKeywordCol = 11;
    else if (norm.includes("overlord")) fedKeywordCol = 12;
    else if (norm.includes("omni")) fedKeywordCol = 13;
    else if (norm.includes("singularity") && !norm.includes("cannon")) fedKeywordCol = 14;
    else if (norm.includes("continuum")) fedKeywordCol = 15;
    else if (norm.includes("paradox")) fedKeywordCol = 16;
    else if (norm.includes("reality")) fedKeywordCol = 17;
    else if (norm.includes("chronos")) fedKeywordCol = 18;
    else if (norm.includes("eternal")) fedKeywordCol = 19;
    else if (norm.includes("absolute")) fedKeywordCol = 20;
    else if (norm.includes("omega")) fedKeywordCol = 21;
    else if (norm.includes("zenith")) fedKeywordCol = 22;
    else if (norm.includes("apotheosis")) fedKeywordCol = 23;
    else if (norm.includes("infinite")) fedKeywordCol = 24;
    else if (norm.includes("transcendent")) fedKeywordCol = 25;
    else if (norm.includes("ethereal")) fedKeywordCol = 26;
    else if (norm.includes("cosmic")) fedKeywordCol = 27;

    const explicitFamily = resolveFamilyFromKeywords(norm);
    const slotEntries = BY_SLOT.get(canonicalSlot) ?? [];
    if (fedKeywordCol !== null) {
        const match = slotEntries.find((e) => e.fedVariantCol === fedKeywordCol);
        if (match !== undefined) return match;
    }

    switch (canonicalSlot) {
        case SLOT_VISOR: {
            const helm =
                resolveHelmetFromKeywords(norm) ??
                (explicitFamily !== null ? defaultHelmForFamily(explicitFamily) : null) ??
                HelmetSilhouette.CLOSED_VISOR;
            const fam = explicitFamily ?? defaultFamilyForHelm(helm);
            return (
                slotEntries.find((e) => e.family === fam && e.helmetSilhouette === helm) ??
                slotEntries.find((e) => e.helmetSilhouette === helm) ??
                slotEntries.find((e) => e.family === fam) ??
                null
            );
        }
        case SLOT_BLADE:
        case SLOT_RIFLE:
        case SLOT_SIDEARM: {
            const wep = resolveWeaponFromKeywords(canonicalSlot, norm);
            if (wep !== null) {
                return slotEntries.find((e) => e.weaponSilhouette === wep) ?? null;
            }
            return explicitFamily !== null
                ? slotEntries.find((e) => e.family === explicitFamily) ?? null
                : null;
        }
        case SLOT_NODE_I:
        case SLOT_NODE_II:
        case SLOT_NODE_III: {
            const tierCol = fedColForTier(tier);
            if (explicitFamily !== null && !norm.includes("sigil")) {
                return (
                    slotEntries.find(
                        (e) => e.family === explicitFamily && e.fedVariantCol === tierCol,
                    ) ??
                    slotEntries.find((e) => e.family === explicitFamily) ??
                    legacyFallbackEntryFor(canonicalSlot, tier)
                );
            }
            return legacyFallbackEntryFor(canonicalSlot, tier);
        }
        case SLOT_RIG: {
            if (explicitFamily !== null) {
                const match = slotEntries.find((e) => e.family === explicitFamily);
                if (match !== undefined) return match;
            }
            const back = resolveBackAttachment(canonicalSlot, norm, 1);
            return slotEntries.find((e) => e.backAttachment === back) ?? null;
        }
        case SLOT_DUSTER: {
            if (explicitFamily !== null) {
                const match = slotEntries.find((e) => e.family === explicitFamily);
                if (match !== undefined) return match;
            }
            if (norm.includes("halo") || norm.includes("orbital")) {
                return slotEntries.find((e) => e.family === ArmorVisualFamily.DIVINE) ?? null;
            }
            return slotEntries.find((e) => e.family === ArmorVisualFamily.TACTICAL) ?? null;
        }
        default:
            return explicitFamily !== null
                ? slotEntries.find((e) => e.family === explicitFamily) ?? null
                : null;
    }
}

export function resolve(
    slot: string,
    itemName: string,
    tier: number,
    stars = 0,
): ResolutionResult {
    const canonical = canonicalSlot(slot, itemName);
    const safeTier = Math.max(1, tier);
    const effectiveVisualTier = Math.max(1, safeTier + Math.max(0, stars));
    const progressionRank = resolveProgressionRank(effectiveVisualTier);
    const mkStage = stageForTier(safeTier);
    const norm = itemName.trim().toLowerCase();

    const exact =
        byNameSlot(norm, canonical) ?? byIdSlot(norm, canonical);
    if (exact !== null) {
        return makeResolutionResult(exact, progressionRank, mkStage, false, true);
    }

    const legacyAliasId = LEGACY_NAME_TO_VISUAL_ID.get(`${canonical}|${norm}`);
    const legacyEntry =
        legacyAliasId !== undefined ? byVisualId(legacyAliasId) : null;
    if (legacyEntry !== null && legacyEntry.slot === canonical) {
        return makeResolutionResult(legacyEntry, progressionRank, mkStage, false, true);
    }

    const keywordMatch = authoredKeywordMatch(canonical, norm, safeTier);
    if (keywordMatch !== null && keywordMatch.slot === canonical) {
        return makeResolutionResult(keywordMatch, progressionRank, mkStage, false);
    }

    const stageCompatible = legacyFallbackEntryFor(canonical, safeTier);
    if (stageCompatible !== null) {
        return makeResolutionResult(stageCompatible, progressionRank, mkStage, true);
    }

    const slotFallback = BY_SLOT.get(canonical)?.[0] ?? ENTRIES[0]!;
    return makeResolutionResult(slotFallback, progressionRank, mkStage, true);
}

function byNameSlot(norm: string, slot: string): CatalogEntry | null {
    const entry = BY_NAME_LOWER.get(norm);
    return entry !== undefined && entry.slot === slot ? entry : null;
}

function byIdSlot(norm: string, slot: string): CatalogEntry | null {
    const entry = byVisualId(norm);
    return entry !== null && entry.slot === slot ? entry : null;
}

// Re-exported shape helpers referenced by callers/tests.
export type { AtlasIconCoord, CatalogEntry, PosesRange, WeaponAnchorProfile };
export { armorFamilyOrdinal };
