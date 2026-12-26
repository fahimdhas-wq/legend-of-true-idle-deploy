"use strict";
/**
 * Pure visual-selection rules ported from `EquipmentVisualIdentity.kt`.
 *
 * Kept separate from `EquipmentVisualTypes.ts` so that data types never depend on
 * equipment slot constants, and from the catalogue builder so there is no import cycle.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveHelmetRowIndex = resolveHelmetRowIndex;
exports.resolveBackAttachmentRowIndex = resolveBackAttachmentRowIndex;
exports.resolveWeaponSheetKind = resolveWeaponSheetKind;
exports.resolveWeaponRowIndex = resolveWeaponRowIndex;
exports.resolveNodeSpriteIndex = resolveNodeSpriteIndex;
exports.resolveProgressionRank = resolveProgressionRank;
exports.resolveFamilyFromKeywords = resolveFamilyFromKeywords;
exports.resolveHelmetFromKeywords = resolveHelmetFromKeywords;
exports.resolveWeaponFromKeywords = resolveWeaponFromKeywords;
exports.resolveArmorFamily = resolveArmorFamily;
exports.resolveFamilyForTierFallback = resolveFamilyForTierFallback;
exports.resolveHelmetSilhouette = resolveHelmetSilhouette;
exports.resolveWeaponSilhouette = resolveWeaponSilhouette;
exports.resolveBackAttachment = resolveBackAttachment;
exports.defaultHelmForFamily = defaultHelmForFamily;
exports.defaultFamilyForHelm = defaultFamilyForHelm;
exports.familyForTier = familyForTier;
exports.weaponSilhouetteForTier = weaponSilhouetteForTier;
exports.isSlotWeapon = isSlotWeapon;
const SlotRules_1 = require("./SlotRules");
const EquipmentVisualTypes_1 = require("./EquipmentVisualTypes");
function hasAny(norm, needles) {
    return needles.some((needle) => norm.includes(needle));
}
function resolveHelmetRowIndex(silhouette, family) {
    switch (silhouette) {
        case EquipmentVisualTypes_1.HelmetSilhouette.CLOSED_VISOR:
            return 0;
        case EquipmentVisualTypes_1.HelmetSilhouette.SPLIT_OPTIC:
            return family === EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH ? 5 : 1;
        case EquipmentVisualTypes_1.HelmetSilhouette.HEAVY_JUGGERNAUT:
            return 2;
        case EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM:
            return family === EquipmentVisualTypes_1.ArmorVisualFamily.VOID ? 6 : 3;
        case EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM:
            if (family === EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT)
                return 8;
            if (family === EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE)
                return 7;
            return 4;
    }
}
function resolveBackAttachmentRowIndex(kind) {
    switch (kind) {
        case EquipmentVisualTypes_1.BackAttachmentKind.NONE:
            return null;
        case EquipmentVisualTypes_1.BackAttachmentKind.SCOUT_PACK:
            return 0;
        case EquipmentVisualTypes_1.BackAttachmentKind.BACK_SCABBARD:
            return 1;
        case EquipmentVisualTypes_1.BackAttachmentKind.SCARF_CAPE:
            return 2;
        case EquipmentVisualTypes_1.BackAttachmentKind.REACTOR_CAPACITOR:
            return 3;
        case EquipmentVisualTypes_1.BackAttachmentKind.DRONE_PINS:
            return 4;
        case EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO:
            return 5;
        case EquipmentVisualTypes_1.BackAttachmentKind.TACTICAL_PACK:
            return 6;
        case EquipmentVisualTypes_1.BackAttachmentKind.APEX_FIN_HALO:
            return 7;
    }
}
function resolveWeaponSheetKind(silhouette) {
    switch (silhouette) {
        case EquipmentVisualTypes_1.WeaponSilhouette.NONE:
            return EquipmentVisualTypes_1.WeaponSheetKind.NONE;
        case EquipmentVisualTypes_1.WeaponSilhouette.TACTICAL_DAGGER:
        case EquipmentVisualTypes_1.WeaponSilhouette.KATANA_BLADE:
        case EquipmentVisualTypes_1.WeaponSilhouette.GREATSWORD:
        case EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_SABER:
        case EquipmentVisualTypes_1.WeaponSilhouette.SPEAR_HALBERD:
        case EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE:
            return EquipmentVisualTypes_1.WeaponSheetKind.BLADE;
        case EquipmentVisualTypes_1.WeaponSilhouette.ASSAULT_CARBINE:
        case EquipmentVisualTypes_1.WeaponSilhouette.PRECISION_RAIL:
        case EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_LANCE:
        case EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON:
            return EquipmentVisualTypes_1.WeaponSheetKind.RIFLE;
        case EquipmentVisualTypes_1.WeaponSilhouette.ROTARY_VULCAN:
        case EquipmentVisualTypes_1.WeaponSilhouette.QUAD_GATLING:
        case EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM:
            return EquipmentVisualTypes_1.WeaponSheetKind.SIDEARM;
    }
}
function resolveWeaponRowIndex(silhouette) {
    switch (silhouette) {
        case EquipmentVisualTypes_1.WeaponSilhouette.NONE:
            return null;
        case EquipmentVisualTypes_1.WeaponSilhouette.TACTICAL_DAGGER:
        case EquipmentVisualTypes_1.WeaponSilhouette.ASSAULT_CARBINE:
        case EquipmentVisualTypes_1.WeaponSilhouette.ROTARY_VULCAN:
            return 0;
        case EquipmentVisualTypes_1.WeaponSilhouette.KATANA_BLADE:
        case EquipmentVisualTypes_1.WeaponSilhouette.PRECISION_RAIL:
        case EquipmentVisualTypes_1.WeaponSilhouette.QUAD_GATLING:
            return 1;
        case EquipmentVisualTypes_1.WeaponSilhouette.GREATSWORD:
        case EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_LANCE:
        case EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM:
            return 2;
        case EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_SABER:
        case EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON:
            return 3;
        case EquipmentVisualTypes_1.WeaponSilhouette.SPEAR_HALBERD:
            return 4;
        case EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE:
            return 5;
    }
}
function resolveNodeSpriteIndex(canonicalSlot) {
    switch (canonicalSlot) {
        case SlotRules_1.SLOT_NODE_I:
            return 0;
        case SlotRules_1.SLOT_NODE_II:
            return 1;
        case SlotRules_1.SLOT_NODE_III:
            return 2;
        default:
            return null;
    }
}
function resolveProgressionRank(tier) {
    const clamped = Math.max(1, tier);
    if (clamped <= 3)
        return "BASIC";
    if (clamped <= 9)
        return "UNCOMMON";
    if (clamped <= 18)
        return "RARE";
    if (clamped <= 27)
        return "EPIC";
    if (clamped <= 34)
        return "LEGENDARY";
    if (clamped <= 49)
        return "TRANSCENDENT";
    if (clamped <= 69)
        return "MYTHICAL";
    return "DIVINE";
}
function resolveFamilyFromKeywords(norm) {
    if (hasAny(norm, [
        "ascendant", "eternal", "infinite", "apex", "zenith", "reality", "chronos",
        "absolute", "omega", "apotheosis", "singularity cannon",
    ])) {
        return EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT;
    }
    if (hasAny(norm, [
        "divine", "seraph", "solar", "sovereign", "holy", "omni", "continuum", "paradox",
    ]) ||
        (norm.includes("singularity") && !norm.includes("cannon"))) {
        return EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE;
    }
    if (hasAny(norm, [
        "transcendent", "ethereal", "cosmic", "void", "shadow", "wraith", "phase", "eclipse",
    ])) {
        return EquipmentVisualTypes_1.ArmorVisualFamily.VOID;
    }
    if (hasAny(norm, [
        "arc", "flux", "plasma", "rail", "pulse", "cyber", "valkyrie", "tempest", "overlord",
    ]) ||
        (norm.includes("hyperion") && !norm.includes("rotary") && !norm.includes("aether"))) {
        return EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH;
    }
    if (hasAny(norm, ["heavy", "juggernaut", "titan", "bulwark", "steel", "iron", "paladin"]) ||
        (norm.includes("warden") && !norm.includes("sigil"))) {
        return EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY;
    }
    if (hasAny(norm, ["tactical", "vanguard", "striker", "interceptor", "warden"])) {
        return EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL;
    }
    if (hasAny(norm, [
        "scout", "recon", "stealth", "rusty", "tattered", "scrapper", "breacher",
    ])) {
        return EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT;
    }
    if (norm.includes("combat"))
        return EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL;
    return null;
}
function resolveHelmetFromKeywords(norm) {
    if (hasAny(norm, ["crown", "royal", "halo", "command", "array"])) {
        return EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM;
    }
    if (hasAny(norm, ["horn", "oni", "demon", "mast"])) {
        return EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM;
    }
    if (hasAny(norm, ["juggernaut", "heavy", "blast", "titan"])) {
        return EquipmentVisualTypes_1.HelmetSilhouette.HEAVY_JUGGERNAUT;
    }
    if (hasAny(norm, ["split", "dual", "optic"])) {
        return EquipmentVisualTypes_1.HelmetSilhouette.SPLIT_OPTIC;
    }
    if (hasAny(norm, ["closed", "sealed"])) {
        return EquipmentVisualTypes_1.HelmetSilhouette.CLOSED_VISOR;
    }
    if (hasAny(norm, ["sovereign", "apex"])) {
        return EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM;
    }
    if (hasAny(norm, ["void", "phase"])) {
        return EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM;
    }
    return null;
}
function resolveWeaponFromKeywords(canonicalSlot, norm) {
    switch (canonicalSlot) {
        case SlotRules_1.SLOT_BLADE:
            if (hasAny(norm, ["scythe", "reaper"]))
                return EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE;
            if (hasAny(norm, ["spear", "halberd", "glaive", "polearm"])) {
                return EquipmentVisualTypes_1.WeaponSilhouette.SPEAR_HALBERD;
            }
            if (hasAny(norm, ["plasma", "saber", "laser"]))
                return EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_SABER;
            if (hasAny(norm, ["greatsword", "claymore", "broadsword", "cleaver"])) {
                return EquipmentVisualTypes_1.WeaponSilhouette.GREATSWORD;
            }
            if (hasAny(norm, ["katana", "sabre"]))
                return EquipmentVisualTypes_1.WeaponSilhouette.KATANA_BLADE;
            if (hasAny(norm, ["dagger", "kukri", "knife", "shiv", "rusty"])) {
                return EquipmentVisualTypes_1.WeaponSilhouette.TACTICAL_DAGGER;
            }
            return null;
        case SlotRules_1.SLOT_RIFLE:
            if (hasAny(norm, ["singularity", "cannon", "nova"])) {
                return EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON;
            }
            if (hasAny(norm, ["plasma", "lance"]))
                return EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_LANCE;
            if (hasAny(norm, ["rail", "sniper"]))
                return EquipmentVisualTypes_1.WeaponSilhouette.PRECISION_RAIL;
            if (hasAny(norm, ["carbine", "pulse", "assault"])) {
                return EquipmentVisualTypes_1.WeaponSilhouette.ASSAULT_CARBINE;
            }
            return null;
        case SlotRules_1.SLOT_SIDEARM:
            if (hasAny(norm, ["aether", "storm", "omni", "hyperion"])) {
                return EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM;
            }
            if (hasAny(norm, ["quad", "gatling"]))
                return EquipmentVisualTypes_1.WeaponSilhouette.QUAD_GATLING;
            if (hasAny(norm, ["vulcan", "rotary"]))
                return EquipmentVisualTypes_1.WeaponSilhouette.ROTARY_VULCAN;
            return null;
        default:
            return null;
    }
}
function resolveArmorFamily(itemName, tier) {
    const norm = itemName.trim().toLowerCase();
    return (resolveFamilyFromKeywords(norm) ??
        resolveFamilyForTierFallback(tier));
}
/**
 * Kotlin `EquipmentVisualIdentity.resolveArmorFamily` uses the catalogue's tier fallback
 * table (`familyForTier`), not the standalone keyword path.
 */
function resolveFamilyForTierFallback(tier) {
    if (tier <= 6)
        return EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT;
    if (tier <= 15)
        return EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL;
    if (tier <= 24)
        return EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY;
    if (tier <= 34)
        return EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH;
    if (tier <= 49)
        return EquipmentVisualTypes_1.ArmorVisualFamily.VOID;
    if (tier <= 69)
        return EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE;
    return EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT;
}
function resolveHelmetSilhouette(itemName, tier, family = resolveArmorFamily(itemName, tier)) {
    const norm = itemName.trim().toLowerCase();
    const keyword = resolveHelmetFromKeywords(norm);
    if (keyword !== null)
        return keyword;
    switch (family) {
        case EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT:
            return tier >= 4 ? EquipmentVisualTypes_1.HelmetSilhouette.SPLIT_OPTIC : EquipmentVisualTypes_1.HelmetSilhouette.CLOSED_VISOR;
        case EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL:
            return tier % 2 === 0 ? EquipmentVisualTypes_1.HelmetSilhouette.SPLIT_OPTIC : EquipmentVisualTypes_1.HelmetSilhouette.CLOSED_VISOR;
        case EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY:
            return EquipmentVisualTypes_1.HelmetSilhouette.HEAVY_JUGGERNAUT;
        case EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH:
            return tier >= 30 ? EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM : EquipmentVisualTypes_1.HelmetSilhouette.SPLIT_OPTIC;
        case EquipmentVisualTypes_1.ArmorVisualFamily.VOID:
            return EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM;
        case EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE:
        case EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT:
            return EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM;
    }
}
function resolveWeaponSilhouette(slot, itemName, tier) {
    const canonical = slot;
    if (canonical === SlotRules_1.SLOT_BLADE || canonical === SlotRules_1.SLOT_RIFLE || canonical === SlotRules_1.SLOT_SIDEARM) {
        const norm = itemName.trim().toLowerCase();
        const keyword = resolveWeaponFromKeywords(canonical, norm);
        if (keyword !== null)
            return keyword;
        return weaponSilhouetteForTier(canonical, tier);
    }
    return EquipmentVisualTypes_1.WeaponSilhouette.NONE;
}
function resolveBackAttachment(canonicalSlot, itemName, tier, family = resolveArmorFamily(itemName, tier)) {
    const norm = itemName.trim().toLowerCase();
    switch (canonicalSlot) {
        case SlotRules_1.SLOT_RIG:
            if (hasAny(norm, ["tactical", "radio", "comms"]))
                return EquipmentVisualTypes_1.BackAttachmentKind.TACTICAL_PACK;
            if (hasAny(norm, ["apex", "fin", "crown"]))
                return EquipmentVisualTypes_1.BackAttachmentKind.APEX_FIN_HALO;
            if (hasAny(norm, ["halo", "orbital"]))
                return EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO;
            if (hasAny(norm, ["drone", "wing", "pylon", "propulsion"])) {
                return EquipmentVisualTypes_1.BackAttachmentKind.DRONE_PINS;
            }
            if (hasAny(norm, ["reactor", "capacitor"]))
                return EquipmentVisualTypes_1.BackAttachmentKind.REACTOR_CAPACITOR;
            if (hasAny(norm, ["scabbard", "mount"]))
                return EquipmentVisualTypes_1.BackAttachmentKind.BACK_SCABBARD;
            if (hasAny(norm, ["pack", "thruster"]))
                return EquipmentVisualTypes_1.BackAttachmentKind.SCOUT_PACK;
            switch (family) {
                case EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT:
                    return EquipmentVisualTypes_1.BackAttachmentKind.SCOUT_PACK;
                case EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL:
                    return EquipmentVisualTypes_1.BackAttachmentKind.TACTICAL_PACK;
                case EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY:
                    return EquipmentVisualTypes_1.BackAttachmentKind.BACK_SCABBARD;
                case EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH:
                    return EquipmentVisualTypes_1.BackAttachmentKind.REACTOR_CAPACITOR;
                case EquipmentVisualTypes_1.ArmorVisualFamily.VOID:
                    return EquipmentVisualTypes_1.BackAttachmentKind.DRONE_PINS;
                case EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE:
                    return EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO;
                case EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT:
                    return EquipmentVisualTypes_1.BackAttachmentKind.APEX_FIN_HALO;
            }
        // eslint-disable-next-line no-fallthrough
        case SlotRules_1.SLOT_DUSTER:
            if (hasAny(norm, ["halo", "orbital"]))
                return EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO;
            if (hasAny(norm, ["cape", "scarf", "cloak", "split"]))
                return EquipmentVisualTypes_1.BackAttachmentKind.SCARF_CAPE;
            if (family === EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE || family === EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT) {
                return EquipmentVisualTypes_1.BackAttachmentKind.VOID_HALO;
            }
            if (family === EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT)
                return EquipmentVisualTypes_1.BackAttachmentKind.NONE;
            return EquipmentVisualTypes_1.BackAttachmentKind.SCARF_CAPE;
        default:
            return EquipmentVisualTypes_1.BackAttachmentKind.NONE;
    }
}
function defaultHelmForFamily(family) {
    switch (family) {
        case EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT:
            return EquipmentVisualTypes_1.HelmetSilhouette.CLOSED_VISOR;
        case EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL:
        case EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH:
            return EquipmentVisualTypes_1.HelmetSilhouette.SPLIT_OPTIC;
        case EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY:
            return EquipmentVisualTypes_1.HelmetSilhouette.HEAVY_JUGGERNAUT;
        case EquipmentVisualTypes_1.ArmorVisualFamily.VOID:
            return EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM;
        case EquipmentVisualTypes_1.ArmorVisualFamily.DIVINE:
        case EquipmentVisualTypes_1.ArmorVisualFamily.ASCENDANT:
            return EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM;
    }
}
function defaultFamilyForHelm(helm) {
    switch (helm) {
        case EquipmentVisualTypes_1.HelmetSilhouette.CLOSED_VISOR:
            return EquipmentVisualTypes_1.ArmorVisualFamily.SCOUT;
        case EquipmentVisualTypes_1.HelmetSilhouette.SPLIT_OPTIC:
            return EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL;
        case EquipmentVisualTypes_1.HelmetSilhouette.HEAVY_JUGGERNAUT:
            return EquipmentVisualTypes_1.ArmorVisualFamily.HEAVY;
        case EquipmentVisualTypes_1.HelmetSilhouette.HORNED_HELM:
            return EquipmentVisualTypes_1.ArmorVisualFamily.ARC_TECH;
        case EquipmentVisualTypes_1.HelmetSilhouette.CROWN_HELM:
            return EquipmentVisualTypes_1.ArmorVisualFamily.TACTICAL;
    }
}
function familyForTier(tier) {
    return resolveFamilyForTierFallback(tier);
}
function weaponSilhouetteForTier(canonicalSlot, tier) {
    switch (canonicalSlot) {
        case SlotRules_1.SLOT_BLADE:
            if (tier <= 6)
                return EquipmentVisualTypes_1.WeaponSilhouette.TACTICAL_DAGGER;
            if (tier <= 15)
                return EquipmentVisualTypes_1.WeaponSilhouette.KATANA_BLADE;
            if (tier <= 24)
                return EquipmentVisualTypes_1.WeaponSilhouette.GREATSWORD;
            if (tier <= 34)
                return EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_SABER;
            if (tier <= 49)
                return EquipmentVisualTypes_1.WeaponSilhouette.SPEAR_HALBERD;
            return EquipmentVisualTypes_1.WeaponSilhouette.ENERGY_SCYTHE;
        case SlotRules_1.SLOT_RIFLE:
            if (tier <= 12)
                return EquipmentVisualTypes_1.WeaponSilhouette.ASSAULT_CARBINE;
            if (tier <= 27)
                return EquipmentVisualTypes_1.WeaponSilhouette.PRECISION_RAIL;
            if (tier <= 49)
                return EquipmentVisualTypes_1.WeaponSilhouette.PLASMA_LANCE;
            return EquipmentVisualTypes_1.WeaponSilhouette.SINGULARITY_CANNON;
        case SlotRules_1.SLOT_SIDEARM:
            if (tier <= 24)
                return EquipmentVisualTypes_1.WeaponSilhouette.ROTARY_VULCAN;
            if (tier <= 49)
                return EquipmentVisualTypes_1.WeaponSilhouette.QUAD_GATLING;
            return EquipmentVisualTypes_1.WeaponSilhouette.AETHER_STORM;
        default:
            return EquipmentVisualTypes_1.WeaponSilhouette.NONE;
    }
}
/**
 * Legacy-name fallback only; newly generated gear resolves through an authored catalogue entry.
 */
function isSlotWeapon(slot) {
    return slot === SlotRules_1.SLOT_BLADE || slot === SlotRules_1.SLOT_RIFLE || slot === SlotRules_1.SLOT_SIDEARM;
}
