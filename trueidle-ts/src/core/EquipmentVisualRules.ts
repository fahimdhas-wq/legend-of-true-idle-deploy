/**
 * Pure visual-selection rules ported from `EquipmentVisualIdentity.kt`.
 *
 * Kept separate from `EquipmentVisualTypes.ts` so that data types never depend on
 * equipment slot constants, and from the catalogue builder so there is no import cycle.
 */

import {
    SLOT_BLADE,
    SLOT_DUSTER,
    SLOT_NODE_I,
    SLOT_NODE_II,
    SLOT_NODE_III,
    SLOT_RIFLE,
    SLOT_RIG,
    SLOT_SIDEARM,
} from "./SlotRules";
import {
    ArmorVisualFamily,
    BackAttachmentKind,
    HelmetSilhouette,
    WeaponSheetKind,
    WeaponSilhouette,
} from "./EquipmentVisualTypes";

function hasAny(norm: string, needles: readonly string[]): boolean {
    return needles.some((needle) => norm.includes(needle));
}

export function resolveHelmetRowIndex(
    silhouette: HelmetSilhouette,
    family: ArmorVisualFamily,
): number {
    switch (silhouette) {
        case HelmetSilhouette.CLOSED_VISOR:
            return 0;
        case HelmetSilhouette.SPLIT_OPTIC:
            return family === ArmorVisualFamily.ARC_TECH ? 5 : 1;
        case HelmetSilhouette.HEAVY_JUGGERNAUT:
            return 2;
        case HelmetSilhouette.HORNED_HELM:
            return family === ArmorVisualFamily.VOID ? 6 : 3;
        case HelmetSilhouette.CROWN_HELM:
            if (family === ArmorVisualFamily.ASCENDANT) return 8;
            if (family === ArmorVisualFamily.DIVINE) return 7;
            return 4;
    }
}

export function resolveBackAttachmentRowIndex(kind: BackAttachmentKind): number | null {
    switch (kind) {
        case BackAttachmentKind.NONE:
            return null;
        case BackAttachmentKind.SCOUT_PACK:
            return 0;
        case BackAttachmentKind.BACK_SCABBARD:
            return 1;
        case BackAttachmentKind.SCARF_CAPE:
            return 2;
        case BackAttachmentKind.REACTOR_CAPACITOR:
            return 3;
        case BackAttachmentKind.DRONE_PINS:
            return 4;
        case BackAttachmentKind.VOID_HALO:
            return 5;
        case BackAttachmentKind.TACTICAL_PACK:
            return 6;
        case BackAttachmentKind.APEX_FIN_HALO:
            return 7;
    }
}

export function resolveWeaponSheetKind(silhouette: WeaponSilhouette): WeaponSheetKind {
    switch (silhouette) {
        case WeaponSilhouette.NONE:
            return WeaponSheetKind.NONE;
        case WeaponSilhouette.TACTICAL_DAGGER:
        case WeaponSilhouette.KATANA_BLADE:
        case WeaponSilhouette.GREATSWORD:
        case WeaponSilhouette.PLASMA_SABER:
        case WeaponSilhouette.SPEAR_HALBERD:
        case WeaponSilhouette.ENERGY_SCYTHE:
            return WeaponSheetKind.BLADE;
        case WeaponSilhouette.ASSAULT_CARBINE:
        case WeaponSilhouette.PRECISION_RAIL:
        case WeaponSilhouette.PLASMA_LANCE:
        case WeaponSilhouette.SINGULARITY_CANNON:
            return WeaponSheetKind.RIFLE;
        case WeaponSilhouette.ROTARY_VULCAN:
        case WeaponSilhouette.QUAD_GATLING:
        case WeaponSilhouette.AETHER_STORM:
            return WeaponSheetKind.SIDEARM;
    }
}

export function resolveWeaponRowIndex(silhouette: WeaponSilhouette): number | null {
    switch (silhouette) {
        case WeaponSilhouette.NONE:
            return null;
        case WeaponSilhouette.TACTICAL_DAGGER:
        case WeaponSilhouette.ASSAULT_CARBINE:
        case WeaponSilhouette.ROTARY_VULCAN:
            return 0;
        case WeaponSilhouette.KATANA_BLADE:
        case WeaponSilhouette.PRECISION_RAIL:
        case WeaponSilhouette.QUAD_GATLING:
            return 1;
        case WeaponSilhouette.GREATSWORD:
        case WeaponSilhouette.PLASMA_LANCE:
        case WeaponSilhouette.AETHER_STORM:
            return 2;
        case WeaponSilhouette.PLASMA_SABER:
        case WeaponSilhouette.SINGULARITY_CANNON:
            return 3;
        case WeaponSilhouette.SPEAR_HALBERD:
            return 4;
        case WeaponSilhouette.ENERGY_SCYTHE:
            return 5;
    }
}

export function resolveNodeSpriteIndex(canonicalSlot: string): number | null {
    switch (canonicalSlot) {
        case SLOT_NODE_I:
            return 0;
        case SLOT_NODE_II:
            return 1;
        case SLOT_NODE_III:
            return 2;
        default:
            return null;
    }
}

export function resolveProgressionRank(tier: number): import("./EquipmentVisualTypes").VisualProgressionRank {
    const clamped = Math.max(1, tier);
    if (clamped <= 3) return "BASIC";
    if (clamped <= 9) return "UNCOMMON";
    if (clamped <= 18) return "RARE";
    if (clamped <= 27) return "EPIC";
    if (clamped <= 34) return "LEGENDARY";
    if (clamped <= 49) return "TRANSCENDENT";
    if (clamped <= 69) return "MYTHICAL";
    return "DIVINE";
}

export function resolveFamilyFromKeywords(norm: string): ArmorVisualFamily | null {
    if (
        hasAny(norm, [
            "ascendant", "eternal", "infinite", "apex", "zenith", "reality", "chronos",
            "absolute", "omega", "apotheosis", "singularity cannon",
        ])
    ) {
        return ArmorVisualFamily.ASCENDANT;
    }
    if (
        hasAny(norm, [
            "divine", "seraph", "solar", "sovereign", "holy", "omni", "continuum", "paradox",
        ]) ||
        (norm.includes("singularity") && !norm.includes("cannon"))
    ) {
        return ArmorVisualFamily.DIVINE;
    }
    if (
        hasAny(norm, [
            "transcendent", "ethereal", "cosmic", "void", "shadow", "wraith", "phase", "eclipse",
        ])
    ) {
        return ArmorVisualFamily.VOID;
    }
    if (
        hasAny(norm, [
            "arc", "flux", "plasma", "rail", "pulse", "cyber", "valkyrie", "tempest", "overlord",
        ]) ||
        (norm.includes("hyperion") && !norm.includes("rotary") && !norm.includes("aether"))
    ) {
        return ArmorVisualFamily.ARC_TECH;
    }
    if (
        hasAny(norm, ["heavy", "juggernaut", "titan", "bulwark", "steel", "iron", "paladin"]) ||
        (norm.includes("warden") && !norm.includes("sigil"))
    ) {
        return ArmorVisualFamily.HEAVY;
    }
    if (hasAny(norm, ["tactical", "vanguard", "striker", "interceptor", "warden"])) {
        return ArmorVisualFamily.TACTICAL;
    }
    if (hasAny(norm, [
        "scout", "recon", "stealth", "rusty", "tattered", "scrapper", "breacher",
    ])) {
        return ArmorVisualFamily.SCOUT;
    }
    if (norm.includes("combat")) return ArmorVisualFamily.TACTICAL;
    return null;
}

export function resolveHelmetFromKeywords(norm: string): HelmetSilhouette | null {
    if (hasAny(norm, ["crown", "royal", "halo", "command", "array"])) {
        return HelmetSilhouette.CROWN_HELM;
    }
    if (hasAny(norm, ["horn", "oni", "demon", "mast"])) {
        return HelmetSilhouette.HORNED_HELM;
    }
    if (hasAny(norm, ["juggernaut", "heavy", "blast", "titan"])) {
        return HelmetSilhouette.HEAVY_JUGGERNAUT;
    }
    if (hasAny(norm, ["split", "dual", "optic"])) {
        return HelmetSilhouette.SPLIT_OPTIC;
    }
    if (hasAny(norm, ["closed", "sealed"])) {
        return HelmetSilhouette.CLOSED_VISOR;
    }
    if (hasAny(norm, ["sovereign", "apex"])) {
        return HelmetSilhouette.CROWN_HELM;
    }
    if (hasAny(norm, ["void", "phase"])) {
        return HelmetSilhouette.HORNED_HELM;
    }
    return null;
}

export function resolveWeaponFromKeywords(
    canonicalSlot: string,
    norm: string,
): WeaponSilhouette | null {
    switch (canonicalSlot) {
        case SLOT_BLADE:
            if (hasAny(norm, ["scythe", "reaper"])) return WeaponSilhouette.ENERGY_SCYTHE;
            if (hasAny(norm, ["spear", "halberd", "glaive", "polearm"])) {
                return WeaponSilhouette.SPEAR_HALBERD;
            }
            if (hasAny(norm, ["plasma", "saber", "laser"])) return WeaponSilhouette.PLASMA_SABER;
            if (hasAny(norm, ["greatsword", "claymore", "broadsword", "cleaver"])) {
                return WeaponSilhouette.GREATSWORD;
            }
            if (hasAny(norm, ["katana", "sabre"])) return WeaponSilhouette.KATANA_BLADE;
            if (hasAny(norm, ["dagger", "kukri", "knife", "shiv", "rusty"])) {
                return WeaponSilhouette.TACTICAL_DAGGER;
            }
            return null;
        case SLOT_RIFLE:
            if (hasAny(norm, ["singularity", "cannon", "nova"])) {
                return WeaponSilhouette.SINGULARITY_CANNON;
            }
            if (hasAny(norm, ["plasma", "lance"])) return WeaponSilhouette.PLASMA_LANCE;
            if (hasAny(norm, ["rail", "sniper"])) return WeaponSilhouette.PRECISION_RAIL;
            if (hasAny(norm, ["carbine", "pulse", "assault"])) {
                return WeaponSilhouette.ASSAULT_CARBINE;
            }
            return null;
        case SLOT_SIDEARM:
            if (hasAny(norm, ["aether", "storm", "omni", "hyperion"])) {
                return WeaponSilhouette.AETHER_STORM;
            }
            if (hasAny(norm, ["quad", "gatling"])) return WeaponSilhouette.QUAD_GATLING;
            if (hasAny(norm, ["vulcan", "rotary"])) return WeaponSilhouette.ROTARY_VULCAN;
            return null;
        default:
            return null;
    }
}

export function resolveArmorFamily(itemName: string, tier: number): ArmorVisualFamily {
    const norm = itemName.trim().toLowerCase();
    return (
        resolveFamilyFromKeywords(norm) ??
        resolveFamilyForTierFallback(tier)
    );
}

/**
 * Kotlin `EquipmentVisualIdentity.resolveArmorFamily` uses the catalogue's tier fallback
 * table (`familyForTier`), not the standalone keyword path.
 */
export function resolveFamilyForTierFallback(tier: number): ArmorVisualFamily {
    if (tier <= 6) return ArmorVisualFamily.SCOUT;
    if (tier <= 15) return ArmorVisualFamily.TACTICAL;
    if (tier <= 24) return ArmorVisualFamily.HEAVY;
    if (tier <= 34) return ArmorVisualFamily.ARC_TECH;
    if (tier <= 49) return ArmorVisualFamily.VOID;
    if (tier <= 69) return ArmorVisualFamily.DIVINE;
    return ArmorVisualFamily.ASCENDANT;
}

export function resolveHelmetSilhouette(
    itemName: string,
    tier: number,
    family: ArmorVisualFamily = resolveArmorFamily(itemName, tier),
): HelmetSilhouette {
    const norm = itemName.trim().toLowerCase();
    const keyword = resolveHelmetFromKeywords(norm);
    if (keyword !== null) return keyword;
    switch (family) {
        case ArmorVisualFamily.SCOUT:
            return tier >= 4 ? HelmetSilhouette.SPLIT_OPTIC : HelmetSilhouette.CLOSED_VISOR;
        case ArmorVisualFamily.TACTICAL:
            return tier % 2 === 0 ? HelmetSilhouette.SPLIT_OPTIC : HelmetSilhouette.CLOSED_VISOR;
        case ArmorVisualFamily.HEAVY:
            return HelmetSilhouette.HEAVY_JUGGERNAUT;
        case ArmorVisualFamily.ARC_TECH:
            return tier >= 30 ? HelmetSilhouette.HORNED_HELM : HelmetSilhouette.SPLIT_OPTIC;
        case ArmorVisualFamily.VOID:
            return HelmetSilhouette.HORNED_HELM;
        case ArmorVisualFamily.DIVINE:
        case ArmorVisualFamily.ASCENDANT:
            return HelmetSilhouette.CROWN_HELM;
    }
}

export function resolveWeaponSilhouette(
    slot: string,
    itemName: string,
    tier: number,
): WeaponSilhouette {
    const canonical = slot;
    if (canonical === SLOT_BLADE || canonical === SLOT_RIFLE || canonical === SLOT_SIDEARM) {
        const norm = itemName.trim().toLowerCase();
        const keyword = resolveWeaponFromKeywords(canonical, norm);
        if (keyword !== null) return keyword;
        return weaponSilhouetteForTier(canonical, tier);
    }
    return WeaponSilhouette.NONE;
}

export function resolveBackAttachment(
    canonicalSlot: string,
    itemName: string,
    tier: number,
    family: ArmorVisualFamily = resolveArmorFamily(itemName, tier),
): BackAttachmentKind {
    const norm = itemName.trim().toLowerCase();
    switch (canonicalSlot) {
        case SLOT_RIG:
            if (hasAny(norm, ["tactical", "radio", "comms"])) return BackAttachmentKind.TACTICAL_PACK;
            if (hasAny(norm, ["apex", "fin", "crown"])) return BackAttachmentKind.APEX_FIN_HALO;
            if (hasAny(norm, ["halo", "orbital"])) return BackAttachmentKind.VOID_HALO;
            if (hasAny(norm, ["drone", "wing", "pylon", "propulsion"])) {
                return BackAttachmentKind.DRONE_PINS;
            }
            if (hasAny(norm, ["reactor", "capacitor"])) return BackAttachmentKind.REACTOR_CAPACITOR;
            if (hasAny(norm, ["scabbard", "mount"])) return BackAttachmentKind.BACK_SCABBARD;
            if (hasAny(norm, ["pack", "thruster"])) return BackAttachmentKind.SCOUT_PACK;
            switch (family) {
                case ArmorVisualFamily.SCOUT:
                    return BackAttachmentKind.SCOUT_PACK;
                case ArmorVisualFamily.TACTICAL:
                    return BackAttachmentKind.TACTICAL_PACK;
                case ArmorVisualFamily.HEAVY:
                    return BackAttachmentKind.BACK_SCABBARD;
                case ArmorVisualFamily.ARC_TECH:
                    return BackAttachmentKind.REACTOR_CAPACITOR;
                case ArmorVisualFamily.VOID:
                    return BackAttachmentKind.DRONE_PINS;
                case ArmorVisualFamily.DIVINE:
                    return BackAttachmentKind.VOID_HALO;
                case ArmorVisualFamily.ASCENDANT:
                    return BackAttachmentKind.APEX_FIN_HALO;
            }
        // eslint-disable-next-line no-fallthrough
        case SLOT_DUSTER:
            if (hasAny(norm, ["halo", "orbital"])) return BackAttachmentKind.VOID_HALO;
            if (hasAny(norm, ["cape", "scarf", "cloak", "split"])) return BackAttachmentKind.SCARF_CAPE;
            if (family === ArmorVisualFamily.DIVINE || family === ArmorVisualFamily.ASCENDANT) {
                return BackAttachmentKind.VOID_HALO;
            }
            if (family === ArmorVisualFamily.SCOUT) return BackAttachmentKind.NONE;
            return BackAttachmentKind.SCARF_CAPE;
        default:
            return BackAttachmentKind.NONE;
    }
}

export function defaultHelmForFamily(family: ArmorVisualFamily): HelmetSilhouette {
    switch (family) {
        case ArmorVisualFamily.SCOUT:
            return HelmetSilhouette.CLOSED_VISOR;
        case ArmorVisualFamily.TACTICAL:
        case ArmorVisualFamily.ARC_TECH:
            return HelmetSilhouette.SPLIT_OPTIC;
        case ArmorVisualFamily.HEAVY:
            return HelmetSilhouette.HEAVY_JUGGERNAUT;
        case ArmorVisualFamily.VOID:
            return HelmetSilhouette.HORNED_HELM;
        case ArmorVisualFamily.DIVINE:
        case ArmorVisualFamily.ASCENDANT:
            return HelmetSilhouette.CROWN_HELM;
    }
}

export function defaultFamilyForHelm(helm: HelmetSilhouette): ArmorVisualFamily {
    switch (helm) {
        case HelmetSilhouette.CLOSED_VISOR:
            return ArmorVisualFamily.SCOUT;
        case HelmetSilhouette.SPLIT_OPTIC:
            return ArmorVisualFamily.TACTICAL;
        case HelmetSilhouette.HEAVY_JUGGERNAUT:
            return ArmorVisualFamily.HEAVY;
        case HelmetSilhouette.HORNED_HELM:
            return ArmorVisualFamily.ARC_TECH;
        case HelmetSilhouette.CROWN_HELM:
            return ArmorVisualFamily.TACTICAL;
    }
}

export function familyForTier(tier: number): ArmorVisualFamily {
    return resolveFamilyForTierFallback(tier);
}

export function weaponSilhouetteForTier(canonicalSlot: string, tier: number): WeaponSilhouette {
    switch (canonicalSlot) {
        case SLOT_BLADE:
            if (tier <= 6) return WeaponSilhouette.TACTICAL_DAGGER;
            if (tier <= 15) return WeaponSilhouette.KATANA_BLADE;
            if (tier <= 24) return WeaponSilhouette.GREATSWORD;
            if (tier <= 34) return WeaponSilhouette.PLASMA_SABER;
            if (tier <= 49) return WeaponSilhouette.SPEAR_HALBERD;
            return WeaponSilhouette.ENERGY_SCYTHE;
        case SLOT_RIFLE:
            if (tier <= 12) return WeaponSilhouette.ASSAULT_CARBINE;
            if (tier <= 27) return WeaponSilhouette.PRECISION_RAIL;
            if (tier <= 49) return WeaponSilhouette.PLASMA_LANCE;
            return WeaponSilhouette.SINGULARITY_CANNON;
        case SLOT_SIDEARM:
            if (tier <= 24) return WeaponSilhouette.ROTARY_VULCAN;
            if (tier <= 49) return WeaponSilhouette.QUAD_GATLING;
            return WeaponSilhouette.AETHER_STORM;
        default:
            return WeaponSilhouette.NONE;
    }
}

/**
 * Legacy-name fallback only; newly generated gear resolves through an authored catalogue entry.
 */
export function isSlotWeapon(slot: string): boolean {
    return slot === SLOT_BLADE || slot === SLOT_RIFLE || slot === SLOT_SIDEARM;
}
