/**
 * Equipment visual identity: armor family silhouette, helmet shape, weapon shape, optional back
 * attachment, and resolved tier progression rank.
 *
 * Faithful port of `EquipmentVisualIdentity.kt`.
 */
import { isWeapon, SLOT_DUSTER, SLOT_RIG, SLOT_VISOR } from "./SlotRules";
import { anchorFor, resolve as resolveCatalogEntry, } from "./EquipmentVisualCatalogue";
import { armorFamilyDisplayName, armorFamilyOrdinal, backAttachmentDisplayName, BackAttachmentKind as BackKinds, helmetSilhouetteDisplayName, progressionRankDisplayName, weaponSilhouetteDisplayName, WeaponSilhouette as Weapons, } from "./EquipmentVisualTypes";
import { resolveBackAttachment, resolveBackAttachmentRowIndex, resolveFamilyFromKeywords, resolveHelmetFromKeywords, resolveHelmetRowIndex, resolveNodeSpriteIndex, resolveWeaponRowIndex, resolveWeaponSheetKind, resolveWeaponSilhouette, } from "./EquipmentVisualRules";
export { resolveArmorFamily, resolveFamilyFromKeywords, resolveHelmetFromKeywords, resolveHelmetSilhouette, resolveProgressionRank, resolveWeaponFromKeywords, resolveWeaponSilhouette, resolveBackAttachment, resolveHelmetRowIndex, resolveBackAttachmentRowIndex, resolveWeaponSheetKind, resolveWeaponRowIndex, resolveNodeSpriteIndex, } from "./EquipmentVisualRules";
export class PieceVisualIdentity {
    canonicalSlot;
    armorFamily;
    helmetSilhouette;
    weaponSilhouette;
    backAttachment;
    progressionRank;
    mkStage;
    catalogVisualId;
    iconCoord;
    weaponAnchor;
    usedTierFallback;
    fedVariantCol;
    constructor(params) {
        this.canonicalSlot = params.canonicalSlot;
        this.armorFamily = params.armorFamily;
        this.helmetSilhouette = params.helmetSilhouette;
        this.weaponSilhouette = params.weaponSilhouette;
        this.backAttachment = params.backAttachment;
        this.progressionRank = params.progressionRank;
        this.mkStage = params.mkStage ?? 1;
        this.catalogVisualId = params.catalogVisualId ?? "";
        this.iconCoord = params.iconCoord ?? null;
        this.weaponAnchor = params.weaponAnchor ?? null;
        this.usedTierFallback = params.usedTierFallback ?? false;
        this.fedVariantCol = params.fedVariantCol ?? null;
    }
    get armorFamilyRowIndex() {
        return armorFamilyOrdinal(this.armorFamily);
    }
    get helmetRowIndex() {
        return this.helmetSilhouette === null
            ? null
            : resolveHelmetRowIndex(this.helmetSilhouette, this.armorFamily);
    }
    get backAttachmentRowIndex() {
        return resolveBackAttachmentRowIndex(this.backAttachment);
    }
    get weaponSheetKind() {
        return resolveWeaponSheetKind(this.weaponSilhouette);
    }
    get weaponRowIndex() {
        return resolveWeaponRowIndex(this.weaponSilhouette);
    }
    get nodeSpriteIndex() {
        return resolveNodeSpriteIndex(this.canonicalSlot);
    }
    get assetKey() {
        if (this.catalogVisualId.trim().length > 0)
            return this.catalogVisualId;
        const weaponRow = this.weaponRowIndex;
        if (weaponRow !== null) {
            return `weapon:${this.weaponSheetKind.toLowerCase()}:${weaponRow}`;
        }
        const helmetRow = this.helmetRowIndex;
        if (helmetRow !== null)
            return `visor:${helmetRow}`;
        const nodeRow = this.nodeSpriteIndex;
        if (nodeRow !== null)
            return `node:${nodeRow}`;
        const backRow = this.backAttachmentRowIndex;
        if (backRow !== null && this.canonicalSlot === SLOT_RIG) {
            return `rig:${armorFamilyOrdinal(this.armorFamily)}:back:${backRow}`;
        }
        return `armor:${armorFamilyOrdinal(this.armorFamily)}:${this.canonicalSlot.toLowerCase()}`;
    }
    get primaryFormLabel() {
        if (this.weaponSilhouette !== Weapons.NONE) {
            return weaponSilhouetteDisplayName(this.weaponSilhouette);
        }
        if (this.helmetSilhouette !== null) {
            return helmetSilhouetteDisplayName(this.helmetSilhouette);
        }
        if (this.backAttachment !== BackKinds.NONE) {
            return backAttachmentDisplayName(this.backAttachment);
        }
        return `${armorFamilyDisplayName(this.armorFamily)} ${this.canonicalSlot.toUpperCase()}`;
    }
}
export function resolvePiece(slot, itemName, tier, stars = 0) {
    const resolved = resolveCatalogEntry(slot, itemName, tier, stars);
    const entry = resolved.entry;
    const canonical = entry.slot;
    const norm = itemName.trim().toLowerCase();
    const family = resolved.isExactMatch
        ? entry.family
        : resolveFamilyFromKeywords(norm) ?? entry.family;
    const helmet = canonical === SLOT_VISOR
        ? resolved.isExactMatch
            ? entry.helmetSilhouette
            : resolveHelmetFromKeywords(norm) ?? entry.helmetSilhouette
        : null;
    const weapon = isWeapon(canonical)
        ? entry.weaponSilhouette !== Weapons.NONE
            ? entry.weaponSilhouette
            : resolveWeaponSilhouette(canonical, itemName, tier)
        : Weapons.NONE;
    const back = canonical === SLOT_RIG || canonical === SLOT_DUSTER
        ? resolved.isExactMatch
            ? entry.backAttachment
            : resolveBackAttachment(canonical, itemName, tier, family)
        : BackKinds.NONE;
    return new PieceVisualIdentity({
        canonicalSlot: canonical,
        armorFamily: family,
        helmetSilhouette: helmet,
        weaponSilhouette: weapon,
        backAttachment: back,
        progressionRank: resolved.progressionRank,
        mkStage: resolved.mkStage,
        catalogVisualId: entry.visualId,
        iconCoord: entry.iconCoord,
        weaponAnchor: entry.weaponAnchor ?? anchorFor(weapon),
        usedTierFallback: resolved.usedTierFallback,
        fedVariantCol: entry.fedVariantCol,
    });
}
export function describeVisualChange(candidate, currentlyWorn) {
    const cId = resolvePiece(candidate.slot, candidate.name, candidate.tier, candidate.stars);
    if (currentlyWorn === null) {
        return `ADDS ${armorFamilyDisplayName(cId.armorFamily)} · ${cId.primaryFormLabel} · ${progressionRankDisplayName(cId.progressionRank)}`;
    }
    const wId = resolvePiece(currentlyWorn.slot, currentlyWorn.name, currentlyWorn.tier, currentlyWorn.stars);
    const changes = [];
    if (cId.weaponSilhouette !== wId.weaponSilhouette && cId.weaponSilhouette !== Weapons.NONE) {
        changes.push(`${weaponSilhouetteDisplayName(wId.weaponSilhouette)} -> ${weaponSilhouetteDisplayName(cId.weaponSilhouette)}`);
    }
    else if (cId.helmetSilhouette !== null &&
        cId.helmetSilhouette !== wId.helmetSilhouette) {
        changes.push(`${wId.helmetSilhouette === null ? "VISOR" : helmetSilhouetteDisplayName(wId.helmetSilhouette)} -> ${helmetSilhouetteDisplayName(cId.helmetSilhouette)}`);
    }
    else if (cId.backAttachment !== wId.backAttachment &&
        cId.backAttachment !== BackKinds.NONE) {
        changes.push(`${backAttachmentDisplayName(wId.backAttachment)} -> ${backAttachmentDisplayName(cId.backAttachment)}`);
    }
    if (cId.armorFamily !== wId.armorFamily) {
        changes.push(`${armorFamilyDisplayName(wId.armorFamily)} -> ${armorFamilyDisplayName(cId.armorFamily)}`);
    }
    if (cId.progressionRank !== wId.progressionRank) {
        changes.push(`${progressionRankDisplayName(wId.progressionRank)} -> ${progressionRankDisplayName(cId.progressionRank)}`);
    }
    return changes.length === 0
        ? `SAME ${cId.primaryFormLabel} · TIER TINT UPDATE`
        : changes.join(" · ");
}
