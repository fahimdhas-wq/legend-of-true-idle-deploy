// StageModels.ts — TS port of Kotlin ui/stage/StageModels.kt.
// Battle-stage models, fx pool budgets, caches, equipment visual state, monster visual resolver.
import { TierColors, TierPalette } from "../TierStyling";
import { resolvePiece } from "../../core/EquipmentVisualIdentity";
import { nanoPaletteForTier, paletteForTier } from "../../core/EquipmentTierEvolution";
import { isArmorOrNode, resolveActiveWeaponSlot } from "../../core/ContentCatalog";
import { canonicalSlot, SLOT_RIFLE, SLOT_SIDEARM, SLOT_BLADE, SLOT_VISOR, SLOT_VEST, SLOT_GRIPS, SLOT_PANTS, SLOT_BOOTS, SLOT_DUSTER, SLOT_RIG, SLOT_NODE_I, SLOT_NODE_II, SLOT_NODE_III, } from "../../core/SlotRules";
import { size as tierCount } from "../../core/TierConfig";
export var HeroAnimMode;
(function (HeroAnimMode) {
    HeroAnimMode["RUN"] = "RUN";
    HeroAnimMode["IDLE"] = "IDLE";
    HeroAnimMode["WINDUP"] = "WINDUP";
    HeroAnimMode["SLASH"] = "SLASH";
    HeroAnimMode["HIT"] = "HIT";
    HeroAnimMode["RECOVER"] = "RECOVER";
})(HeroAnimMode || (HeroAnimMode = {}));
export var EnemyAnimMode;
(function (EnemyAnimMode) {
    EnemyAnimMode["SPAWN"] = "SPAWN";
    EnemyAnimMode["IDLE"] = "IDLE";
    EnemyAnimMode["WINDUP"] = "WINDUP";
    EnemyAnimMode["HIT"] = "HIT";
    EnemyAnimMode["STRIKE"] = "STRIKE";
    EnemyAnimMode["DEATH"] = "DEATH";
})(EnemyAnimMode || (EnemyAnimMode = {}));
export var MonsterArchetype;
(function (MonsterArchetype) {
    MonsterArchetype["PROWLER"] = "PROWLER";
    MonsterArchetype["GOLEM"] = "GOLEM";
    MonsterArchetype["SPIDER_MECH"] = "SPIDER_MECH";
    MonsterArchetype["WRAITH"] = "WRAITH";
    MonsterArchetype["CYBER_TITAN"] = "CYBER_TITAN";
    MonsterArchetype["SORCERER"] = "SORCERER";
    MonsterArchetype["CYBER_DRAKE"] = "CYBER_DRAKE";
    MonsterArchetype["SINGULARITY_CORE"] = "SINGULARITY_CORE";
    MonsterArchetype["UNKNOWN"] = "UNKNOWN";
})(MonsterArchetype || (MonsterArchetype = {}));
export var MonsterAuraKind;
(function (MonsterAuraKind) {
    MonsterAuraKind["NONE"] = "NONE";
    MonsterAuraKind["EMBER"] = "EMBER";
    MonsterAuraKind["VOID"] = "VOID";
    MonsterAuraKind["SOLAR"] = "SOLAR";
    MonsterAuraKind["BOSS_STANDARD"] = "BOSS_STANDARD";
})(MonsterAuraKind || (MonsterAuraKind = {}));
/** Single source of truth for battle-stage VFX pool capacities. */
export const StageFxBudget = {
    MAX_SLASHES: 16,
    MAX_BEAMS: 16,
    MAX_BOLTS: 36,
    MAX_SPARKS: 88,
    MAX_RINGS: 14,
    MAX_SKILL_FX: 12,
    MAX_POPUPS: 24,
    MAX_LOOT_DROPS: 24,
    MAX_DEATH_GHOSTS: 8,
    MAX_GROUND_DECALS: 10,
    POPUP_TEXT_CACHE_CAPACITY: 64,
    MIN_ENEMY_FLASH_BURST_INTERVAL_SEC: 0.25,
};
/** Access-ordered LRU cache (Map preserves insertion order; re-insert on get). */
export class LruTextLayoutCache {
    maxEntries;
    map = new Map();
    constructor(maxEntries = StageFxBudget.POPUP_TEXT_CACHE_CAPACITY) {
        this.maxEntries = maxEntries;
    }
    get size() { return this.map.size; }
    get(key) {
        const existing = this.map.get(key);
        if (existing !== undefined) {
            this.map.delete(key);
            this.map.set(key, existing);
        }
        return existing;
    }
    put(key, value) {
        if (this.map.has(key))
            this.map.delete(key);
        this.map.set(key, value);
        while (this.map.size > this.maxEntries) {
            const oldest = this.map.keys().next().value;
            if (oldest === undefined)
                break;
            this.map.delete(oldest);
        }
    }
    getOrPut(key, create) {
        const existing = this.get(key);
        if (existing !== undefined)
            return existing;
        const created = create();
        this.put(key, created);
        return created;
    }
    clear() { this.map.clear(); }
}
/** Stage gradient cache: caches CanvasGradient objects keyed by colors/quantized geometry. */
export class StageBrushCache {
    vignetteKey = "";
    vignetteGroundY = -1;
    vignetteGradient = null;
    radialPool = new Map();
    pillarPool = new Map();
    backdropVignette(ctx, groundY, baseColor, skyTint) {
        const key = `${baseColor}|${skyTint}`;
        if (this.vignetteGradient && key === this.vignetteKey && Math.abs(groundY - this.vignetteGroundY) < 1) {
            return this.vignetteGradient;
        }
        const g = ctx.createLinearGradient(0, 0, 0, Math.max(1, groundY));
        g.addColorStop(0, rgba(baseColor, 0.52));
        g.addColorStop(0.34, rgba(skyTint, 0.08));
        g.addColorStop(0.76, rgba(baseColor, 0));
        g.addColorStop(1, rgba(baseColor, 0.30));
        this.vignetteKey = key;
        this.vignetteGroundY = groundY;
        this.vignetteGradient = g;
        return g;
    }
    verticalFadePillar(ctx, topY, bottomY, coreColor, coreAlpha, tipColor, tipAlpha) {
        const qTop = Math.trunc(topY / 2);
        const qBottom = Math.trunc(bottomY / 2);
        const qCore = Math.trunc(clamp01(coreAlpha) * 20);
        const qTip = Math.trunc(clamp01(tipAlpha) * 20);
        const key = `${coreColor}|${tipColor}|${qTop}|${qBottom}|${qCore}|${qTip}`;
        const cached = this.pillarPool.get(key);
        if (cached)
            return cached;
        const g = ctx.createLinearGradient(0, topY, 0, bottomY);
        g.addColorStop(0, rgba(coreColor, 0));
        g.addColorStop(0.45, rgba(coreColor, qCore / 20));
        g.addColorStop(1, rgba(tipColor, qTip / 20));
        this.pillarPool.set(key, g);
        if (this.pillarPool.size > 16) {
            const first = this.pillarPool.keys().next().value;
            if (first !== undefined)
                this.pillarPool.delete(first);
        }
        return g;
    }
    centeredRadialGlow(ctx, coreColor, coreAlpha, edgeColor, edgeAlpha, radiusPx) {
        const qRadius = Math.max(1, Math.trunc(Math.max(4, radiusPx) / 4));
        const qCore = Math.trunc(clamp01(coreAlpha) * 20);
        const qEdge = Math.trunc(clamp01(edgeAlpha) * 20);
        const key = `${coreColor}|${edgeColor}|${qRadius}|${qCore}|${qEdge}`;
        const cached = this.radialPool.get(key);
        if (cached)
            return cached;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, qRadius * 4);
        g.addColorStop(0, rgba(coreColor, qCore / 20));
        g.addColorStop(0.55, rgba(edgeColor, qEdge / 20));
        g.addColorStop(1, rgba(edgeColor, 0));
        this.radialPool.set(key, g);
        if (this.radialPool.size > 32) {
            const first = this.radialPool.keys().next().value;
            if (first !== undefined)
                this.radialPool.delete(first);
        }
        return g;
    }
}
function clamp01(v) {
    return Math.max(0, Math.min(1, v));
}
export function rgba(hex, alpha) {
    if (!hex || hex.startsWith("rgb"))
        return hex || "rgba(0,0,0,0)";
    const h = hex.replace("#", "");
    if (h.length < 6)
        return hex;
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${clamp01(alpha).toFixed(3)})`;
}
export class HeroEquipmentVisualState {
    rifle = null;
    sidearm = null;
    blade = null;
    visor = null;
    vest = null;
    grips = null;
    pants = null;
    boots = null;
    duster = null;
    rig = null;
    nodeI = null;
    nodeII = null;
    nodeIII = null;
    activeWeaponSlot = null;
    constructor(init = {}) {
        Object.assign(this, init);
    }
    /** Accent of the highest-tier equipped piece (hero stage glow color). */
    richestAccent() {
        const pieces = Object.values(this.byCanonicalSlot).filter((p) => p != null);
        if (pieces.length === 0)
            return null;
        return pieces.reduce((best, p) => (p.tier > best.tier ? p : best), pieces[0]).accent;
    }
    get hasBlade() { return this.blade != null; }
    get hasRifle() { return this.rifle != null; }
    get hasSidearm() { return this.sidearm != null; }
    get hasAnyWeapon() { return this.rifle != null || this.sidearm != null || this.blade != null; }
    get nodes() { return [this.nodeI, this.nodeII, this.nodeIII].filter((n) => n != null); }
    get byCanonicalSlot() {
        return {
            [SLOT_RIFLE]: this.rifle, [SLOT_SIDEARM]: this.sidearm, [SLOT_BLADE]: this.blade,
            [SLOT_VISOR]: this.visor, [SLOT_VEST]: this.vest, [SLOT_GRIPS]: this.grips,
            [SLOT_PANTS]: this.pants, [SLOT_BOOTS]: this.boots, [SLOT_DUSTER]: this.duster,
            [SLOT_RIG]: this.rig, [SLOT_NODE_I]: this.nodeI, [SLOT_NODE_II]: this.nodeII, [SLOT_NODE_III]: this.nodeIII,
        };
    }
    get equippedCount() {
        return Object.values(this.byCanonicalSlot).filter((p) => p != null).length;
    }
    get activeWeaponPiece() {
        return this.activeWeaponSlot ? this.byCanonicalSlot[this.activeWeaponSlot] ?? null : null;
    }
    get nonNullArmorPieces() {
        return [this.visor, this.vest, this.grips, this.pants, this.boots, this.duster, this.rig]
            .filter((p) => p != null);
    }
    get hasAnyArmor() { return this.nonNullArmorPieces.length > 0; }
    get armorEquippedCount() { return this.nonNullArmorPieces.length; }
    get hasUniformArmorVariant() { return new Set(this.nonNullArmorPieces.map((p) => p.fedVariantCol)).size <= 1; }
    get hasUniformArmorIdentity() {
        const armor = this.nonNullArmorPieces;
        if (armor.length === 0)
            return false;
        const first = armor[0].armorFamily;
        return armor.every((p) => p.armorFamily === first) && this.hasUniformArmorVariant;
    }
    get unlockedFullSetFamily() {
        return this.nonNullArmorPieces.length === 7 && this.hasUniformArmorIdentity ? this.nonNullArmorPieces[0].armorFamily : null;
    }
    get unlockedFedVariantCol() {
        return this.unlockedFullSetFamily != null ? this.nonNullArmorPieces[0]?.fedVariantCol ?? null : null;
    }
    get unlockedSetDisplayName() {
        if (this.unlockedFullSetFamily == null)
            return null;
        return this.unlockedFullSetFamily + (this.unlockedFedVariantCol != null ? ` #${this.unlockedFedVariantCol}` : "");
    }
    get leadingSetKey() {
        const counts = new Map();
        for (const p of this.nonNullArmorPieces) {
            const k = `${p.armorFamily}|${p.fedVariantCol}`;
            const e = counts.get(k);
            if (e)
                e.count++;
            else
                counts.set(k, { family: p.armorFamily, fed: p.fedVariantCol, count: 1 });
        }
        let best = null;
        for (const e of counts.values())
            if (!best || e.count > best.count)
                best = e;
        return best ? { family: best.family, fed: best.fed } : null;
    }
    get leadingSetFamily() { return this.leadingSetKey?.family ?? null; }
    get matchingSetCount() {
        if (this.unlockedFullSetFamily != null)
            return 7;
        const lead = this.leadingSetKey;
        if (!lead)
            return 0;
        return this.nonNullArmorPieces.filter((p) => p.armorFamily === lead.family && p.fedVariantCol === lead.fed).length;
    }
    get unlockedSetTier() {
        if (this.unlockedFullSetFamily == null)
            return 0;
        return Math.max(1, Math.trunc((this.nonNullArmorPieces.reduce((s, p) => s + p.tier, 0) + 3) / 7));
    }
    get dominantArmorFamily() { return this.unlockedFullSetFamily ?? this.leadingSetFamily ?? "SCOUT"; }
    get highestProgressionRank() {
        const all = Object.values(this.byCanonicalSlot).filter((p) => p != null);
        if (all.length === 0)
            return "BASIC";
        return all.reduce((best, p) => (String(p.progressionRank) > String(best) ? p.progressionRank : best), all[0].progressionRank);
    }
    get primaryBackAttachmentPiece() {
        if (this.rig && this.rig.backAttachment !== "NONE")
            return this.rig;
        if (this.duster && this.duster.backAttachment !== "NONE")
            return this.duster;
        return null;
    }
    get primaryBackAttachment() { return this.primaryBackAttachmentPiece?.backAttachment ?? "NONE"; }
    get visualSignature() {
        let h = 0;
        const mix = (tag, p) => {
            h = (Math.imul(h, 31) + tag) | 0;
            if (p) {
                h = (Math.imul(h, 31) + p.tier + 1) | 0;
                h = (Math.imul(h, 31) + p.stage) | 0;
                h = (Math.imul(h, 31) + p.armorFamilyRowIndex) | 0;
                h = (Math.imul(h, 31) + (p.helmetRowIndex ?? -1)) | 0;
                h = (Math.imul(h, 31) + (p.weaponRowIndex ?? -1)) | 0;
                h = (Math.imul(h, 31) + (p.backAttachmentRowIndex ?? -1)) | 0;
                h = (Math.imul(h, 31) + (p.nodeSpriteIndex ?? -1)) | 0;
                h = (Math.imul(h, 31) + (p.fedVariantCol ?? -1)) | 0;
            }
        };
        mix(1, this.rifle);
        mix(2, this.sidearm);
        mix(3, this.blade);
        mix(4, this.visor);
        mix(5, this.vest);
        mix(6, this.grips);
        mix(7, this.pants);
        mix(8, this.boots);
        mix(9, this.duster);
        mix(10, this.rig);
        mix(11, this.nodeI);
        mix(12, this.nodeII);
        mix(13, this.nodeIII);
        return h;
    }
    static EMPTY = new HeroEquipmentVisualState();
    static from(state) {
        const equippedBySlot = new Map();
        for (const item of state.inventory) {
            if (item.isEquipped)
                equippedBySlot.set(canonicalSlot(item.slot, item.name), item);
        }
        const piece = (slot) => {
            const item = equippedBySlot.get(slot);
            if (!item)
                return null;
            const tv = TierPalette.visualForOrdinal(item.tier);
            const spec = isArmorOrNode(slot) ? nanoPaletteForTier(item.tier) : paletteForTier(item.tier);
            const alloyTint = mixCss(tv.base, TierColors.fromArgb(spec.alloyLight), 0.38);
            const identity = resolvePiece(slot, item.name, item.tier, item.stars);
            return {
                slot, name: item.name, tier: item.tier, stage: spec.stage,
                accent: tv.base, alloyTint,
                trimColor: TierColors.fromArgb(spec.trimMid),
                energyColor: TierColors.fromArgb(spec.energyMid),
                secondaryColor: TierColors.fromArgb(spec.secondaryMid),
                highlight: tv.highlight,
                armorFamily: String(identity.armorFamily),
                helmetSilhouette: identity.helmetSilhouette != null ? String(identity.helmetSilhouette) : null,
                weaponSilhouette: String(identity.weaponSilhouette),
                backAttachment: String(identity.backAttachment),
                progressionRank: String(identity.progressionRank),
                armorFamilyRowIndex: identity.armorFamilyRowIndex,
                helmetRowIndex: identity.helmetRowIndex,
                backAttachmentRowIndex: identity.backAttachmentRowIndex,
                weaponSheetKind: String(identity.weaponSheetKind),
                weaponRowIndex: identity.weaponRowIndex,
                nodeSpriteIndex: identity.nodeSpriteIndex,
                catalogVisualId: identity.catalogVisualId,
                weaponAnchor: identity.weaponAnchor,
                fedVariantCol: identity.fedVariantCol,
            };
        };
        return new HeroEquipmentVisualState({
            rifle: piece(SLOT_RIFLE), sidearm: piece(SLOT_SIDEARM), blade: piece(SLOT_BLADE),
            visor: piece(SLOT_VISOR), vest: piece(SLOT_VEST), grips: piece(SLOT_GRIPS),
            pants: piece(SLOT_PANTS), boots: piece(SLOT_BOOTS), duster: piece(SLOT_DUSTER),
            rig: piece(SLOT_RIG), nodeI: piece(SLOT_NODE_I), nodeII: piece(SLOT_NODE_II), nodeIII: piece(SLOT_NODE_III),
            activeWeaponSlot: resolveActiveWeaponSlot(state),
        });
    }
    static showcaseCache = null;
    static dragonfallShowcase() {
        if (HeroEquipmentVisualState.showcaseCache)
            return HeroEquipmentVisualState.showcaseCache;
        const bestTier = tierCount();
        const mk = (id, name, slot) => ({
            id, name, category: "Equipment", count: 1, tier: bestTier, slot, statDesc: "", sellValue: 0,
            isEquipped: true, atk: 0, def: 0, vit: 0, stars: 0,
        });
        const showcaseItems = [
            mk("show_rifle", "Infinite Oblivion Rifle", SLOT_RIFLE),
            mk("show_sidearm", "Infinite Celestial Sidearm", SLOT_SIDEARM),
            mk("show_visor", "Infinite Astral Visor", SLOT_VISOR),
            mk("show_vest", "Infinite Vest", SLOT_VEST),
            mk("show_pants", "Infinite Pants", SLOT_PANTS),
            mk("show_boots", "Infinite Boots", SLOT_BOOTS),
            mk("show_grips", "Infinite Grips", SLOT_GRIPS),
            mk("show_duster", "Infinite Astral Duster", SLOT_DUSTER),
            mk("show_rig", "Infinite Crown Rig", SLOT_RIG),
            mk("show_node1", "Infinite Astral Node I", SLOT_NODE_I),
            mk("show_node2", "Infinite Nexus Node II", SLOT_NODE_II),
            mk("show_node3", "Infinite Astra Node III", SLOT_NODE_III),
        ];
        const fakeState = {
            inventory: showcaseItems,
            player: { activeWeaponSlot: SLOT_RIFLE },
        };
        HeroEquipmentVisualState.showcaseCache = HeroEquipmentVisualState.from(fakeState);
        return HeroEquipmentVisualState.showcaseCache;
    }
    static dragonfallDioramaLoadout(state) {
        return state.meta?.hasCompletedBootSequence ? HeroEquipmentVisualState.from(state) : HeroEquipmentVisualState.dragonfallShowcase();
    }
}
function mixCss(a, b, t) {
    const parse = (c) => {
        if (c.startsWith("#")) {
            const h = c.slice(1);
            return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
        }
        const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [255, 255, 255];
    };
    const pa = parse(a);
    const pb = parse(b);
    const k = clamp01(t);
    const mix = (i) => Math.round(pa[i] + (pb[i] - pa[i]) * k);
    return `rgb(${mix(0)}, ${mix(1)}, ${mix(2)})`;
}
export const MonsterVisualResolver = {
    resolve(name, isBoss) {
        const norm = (name || "").trim().toLowerCase();
        const fixed = {
            "cave rat": [MonsterArchetype.PROWLER, 0.84, false, MonsterAuraKind.NONE],
            "goblin scout": [MonsterArchetype.GOLEM, 0.88, false, MonsterAuraKind.NONE],
            "crypt spider": [MonsterArchetype.SPIDER_MECH, 0.96, false, MonsterAuraKind.NONE],
            "skeletal raider": [MonsterArchetype.WRAITH, 0.96, true, MonsterAuraKind.NONE],
            "bandit marauder": [MonsterArchetype.PROWLER, 0.96, false, MonsterAuraKind.NONE],
            "dungeon ogre": [MonsterArchetype.CYBER_TITAN, 0.98, false, MonsterAuraKind.NONE],
            "shadow wraith": [MonsterArchetype.WRAITH, 1.02, true, MonsterAuraKind.VOID],
            "infernal hound": [MonsterArchetype.PROWLER, 1.06, false, MonsterAuraKind.EMBER],
            "stone golem": [MonsterArchetype.GOLEM, 1.08, false, MonsterAuraKind.NONE],
            "dark sorcerer": [MonsterArchetype.SORCERER, 1.04, true, MonsterAuraKind.VOID],
            "abyssal drake": [MonsterArchetype.CYBER_DRAKE, 1.12, true, MonsterAuraKind.VOID],
            "void fiend": [MonsterArchetype.WRAITH, 1.08, true, MonsterAuraKind.VOID],
            "broodmother spider": [MonsterArchetype.SPIDER_MECH, 1.24, false, MonsterAuraKind.BOSS_STANDARD],
            "goblin king gorm": [MonsterArchetype.GOLEM, 1.28, false, MonsterAuraKind.BOSS_STANDARD],
            "bone dragon malgok": [MonsterArchetype.CYBER_DRAKE, 1.32, true, MonsterAuraKind.BOSS_STANDARD],
            "overlord of embers": [MonsterArchetype.CYBER_TITAN, 1.34, false, MonsterAuraKind.EMBER],
            "arch-lich valok": [MonsterArchetype.SORCERER, 1.30, true, MonsterAuraKind.VOID],
            "hydra of the deeps": [MonsterArchetype.CYBER_DRAKE, 1.36, true, MonsterAuraKind.BOSS_STANDARD],
            "void reaver titan": [MonsterArchetype.CYBER_TITAN, 1.38, false, MonsterAuraKind.VOID],
            "grand patriarch xur": [MonsterArchetype.SORCERER, 1.34, true, MonsterAuraKind.SOLAR],
            "chronos singularity": [MonsterArchetype.SINGULARITY_CORE, 1.32, true, MonsterAuraKind.VOID],
            "omega prime sovereign": [MonsterArchetype.SINGULARITY_CORE, 1.40, true, MonsterAuraKind.SOLAR],
        };
        const hit = fixed[norm];
        if (hit)
            return { archetype: hit[0], scaleMultiplier: hit[1], hovers: hit[2], auraKind: hit[3] };
        let archetype = MonsterArchetype.UNKNOWN;
        if (norm.includes("spider") || norm.includes("brood"))
            archetype = MonsterArchetype.SPIDER_MECH;
        else if (norm.includes("rat") || norm.includes("hound") || norm.includes("marauder"))
            archetype = MonsterArchetype.PROWLER;
        else if (norm.includes("golem") || norm.includes("goblin"))
            archetype = MonsterArchetype.GOLEM;
        else if (norm.includes("ogre") || norm.includes("titan") || norm.includes("ember"))
            archetype = MonsterArchetype.CYBER_TITAN;
        else if (norm.includes("wraith") || norm.includes("skelet") || norm.includes("fiend"))
            archetype = MonsterArchetype.WRAITH;
        else if (norm.includes("sorcerer") || norm.includes("lich") || norm.includes("patriarch"))
            archetype = MonsterArchetype.SORCERER;
        else if (norm.includes("drake") || norm.includes("dragon") || norm.includes("hydra"))
            archetype = MonsterArchetype.CYBER_DRAKE;
        else if (norm.includes("singularity") || norm.includes("omega"))
            archetype = MonsterArchetype.SINGULARITY_CORE;
        const hovers = archetype === MonsterArchetype.WRAITH || archetype === MonsterArchetype.SORCERER ||
            archetype === MonsterArchetype.CYBER_DRAKE || archetype === MonsterArchetype.SINGULARITY_CORE ||
            archetype === MonsterArchetype.UNKNOWN;
        return {
            archetype,
            scaleMultiplier: isBoss ? 1.30 : 1.0,
            hovers,
            auraKind: isBoss ? MonsterAuraKind.BOSS_STANDARD : MonsterAuraKind.NONE,
        };
    },
};
export var SkillVfxKind;
(function (SkillVfxKind) {
    SkillVfxKind["BERSERK"] = "BERSERK";
    SkillVfxKind["NANITE_HEAL"] = "NANITE_HEAL";
    SkillVfxKind["SUPPORT_OVERCLOCK"] = "SUPPORT_OVERCLOCK";
    SkillVfxKind["MANA_RAMPAGE"] = "MANA_RAMPAGE";
    SkillVfxKind["AEGIS_BASTION"] = "AEGIS_BASTION";
    SkillVfxKind["ARCANE_ENCHANT"] = "ARCANE_ENCHANT";
    SkillVfxKind["PHOENIX_PROTOCOL"] = "PHOENIX_PROTOCOL";
    SkillVfxKind["VOID_PULSE"] = "VOID_PULSE";
})(SkillVfxKind || (SkillVfxKind = {}));
const TALENT_VFX = {
    berserk: SkillVfxKind.BERSERK,
    nanite_heal: SkillVfxKind.NANITE_HEAL,
    support_overclock: SkillVfxKind.SUPPORT_OVERCLOCK,
    mana_rampage: SkillVfxKind.MANA_RAMPAGE,
    aegis_bastion: SkillVfxKind.AEGIS_BASTION,
    arcane_enchant: SkillVfxKind.ARCANE_ENCHANT,
    phoenix_protocol: SkillVfxKind.PHOENIX_PROTOCOL,
    void_pulse: SkillVfxKind.VOID_PULSE,
};
export function skillVfxForTalent(talentId) {
    return TALENT_VFX[talentId] ?? null;
}
export class StageSkillFx {
    kind;
    anchorXNorm;
    anchorYNorm;
    targetXNorm;
    targetYNorm;
    primaryColor;
    secondaryColor;
    age = 0;
    duration = 0.72;
    constructor(kind, anchorXNorm, anchorYNorm, targetXNorm, targetYNorm, primaryColor, secondaryColor) {
        this.kind = kind;
        this.anchorXNorm = anchorXNorm;
        this.anchorYNorm = anchorYNorm;
        this.targetXNorm = targetXNorm;
        this.targetYNorm = targetYNorm;
        this.primaryColor = primaryColor;
        this.secondaryColor = secondaryColor;
    }
}
export class StageSlashFx {
    xNorm;
    yNorm;
    angleDeg;
    color;
    scale;
    age = 0;
    duration = 0.24;
    isFinisher = false;
    constructor(xNorm, yNorm, angleDeg, color, scale) {
        this.xNorm = xNorm;
        this.yNorm = yNorm;
        this.angleDeg = angleDeg;
        this.color = color;
        this.scale = scale;
    }
}
export class StageBeamFx {
    startXNorm;
    startYNorm;
    endXNorm;
    endYNorm;
    color;
    thicknessPx;
    age = 0;
    duration = 0.16;
    constructor(startXNorm, startYNorm, endXNorm, endYNorm, color, thicknessPx) {
        this.startXNorm = startXNorm;
        this.startYNorm = startYNorm;
        this.endXNorm = endXNorm;
        this.endYNorm = endYNorm;
        this.color = color;
        this.thicknessPx = thicknessPx;
    }
}
export class StageBoltFx {
    startXNorm;
    startYNorm;
    targetXNorm;
    targetYNorm;
    color;
    thicknessScale;
    isWarmCore;
    age = 0;
    duration = 0.16;
    constructor(startXNorm, startYNorm, targetXNorm, targetYNorm, color, thicknessScale = 1, isWarmCore = false) {
        this.startXNorm = startXNorm;
        this.startYNorm = startYNorm;
        this.targetXNorm = targetXNorm;
        this.targetYNorm = targetYNorm;
        this.color = color;
        this.thicknessScale = thicknessScale;
        this.isWarmCore = isWarmCore;
    }
}
export class StageSparkFx {
    x;
    y;
    vx;
    vy;
    sizePx;
    color;
    age = 0;
    duration = 0.42;
    constructor(x, y, vx, vy, sizePx, color) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.sizePx = sizePx;
        this.color = color;
    }
}
export class StageRingFx {
    xNorm;
    yNorm;
    maxRadiusPx;
    color;
    age = 0;
    duration = 0.34;
    constructor(xNorm, yNorm, maxRadiusPx, color) {
        this.xNorm = xNorm;
        this.yNorm = yNorm;
        this.maxRadiusPx = maxRadiusPx;
        this.color = color;
    }
}
export class StagePopupFx {
    text;
    xNorm;
    yNorm;
    vxNorm;
    vyNorm;
    color;
    scale;
    isCrit;
    isIncoming;
    age = 0;
    duration = 0.88;
    constructor(text, xNorm, yNorm, vxNorm, vyNorm, color, scale, isCrit = false, isIncoming = false) {
        this.text = text;
        this.xNorm = xNorm;
        this.yNorm = yNorm;
        this.vxNorm = vxNorm;
        this.vyNorm = vyNorm;
        this.color = color;
        this.scale = scale;
        this.isCrit = isCrit;
        this.isIncoming = isIncoming;
    }
}
export var LootDropKind;
(function (LootDropKind) {
    LootDropKind["CREDIT"] = "CREDIT";
    LootDropKind["XP"] = "XP";
    LootDropKind["SHARD"] = "SHARD";
})(LootDropKind || (LootDropKind = {}));
export class StageLootDropFx {
    kind;
    xNorm;
    yNorm;
    vxNorm;
    vyNorm;
    color;
    age = 0;
    duration = 1.05;
    magnetized = false;
    constructor(kind, xNorm, yNorm, vxNorm, vyNorm, color) {
        this.kind = kind;
        this.xNorm = xNorm;
        this.yNorm = yNorm;
        this.vxNorm = vxNorm;
        this.vyNorm = vyNorm;
        this.color = color;
    }
}
export class EnemyDeathGhost {
    archetype;
    isBoss;
    xNorm;
    scaleMultiplier;
    hovers;
    tintColor;
    age = 0;
    duration = 0.46;
    constructor(archetype, isBoss, xNorm, scaleMultiplier, hovers, tintColor) {
        this.archetype = archetype;
        this.isBoss = isBoss;
        this.xNorm = xNorm;
        this.scaleMultiplier = scaleMultiplier;
        this.hovers = hovers;
        this.tintColor = tintColor;
    }
}
export class StageGroundDecal {
    xNorm;
    color;
    isBoss;
    age = 0;
    duration = 2.8;
    constructor(xNorm, color, isBoss) {
        this.xNorm = xNorm;
        this.color = color;
        this.isBoss = isBoss;
    }
}
