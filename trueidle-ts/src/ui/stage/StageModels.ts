// StageModels.ts — TS port of Kotlin ui/stage/StageModels.kt.
// Battle-stage models, fx pool budgets, caches, equipment visual state, monster visual resolver.

import { GameState, InventoryItem } from "../../model/GameState";
import { TierColors, TierPalette } from "../TierStyling";
import { resolvePiece } from "../../core/EquipmentVisualIdentity";
import { nanoPaletteForTier, paletteForTier } from "../../core/EquipmentTierEvolution";
import { isArmorOrNode, resolveActiveWeaponSlot } from "../../core/ContentCatalog";
import {
  canonicalSlot,
  SLOT_RIFLE, SLOT_SIDEARM, SLOT_BLADE, SLOT_VISOR, SLOT_VEST, SLOT_GRIPS, SLOT_PANTS,
  SLOT_BOOTS, SLOT_DUSTER, SLOT_RIG, SLOT_NODE_I, SLOT_NODE_II, SLOT_NODE_III,
} from "../../core/SlotRules";
import { size as tierCount } from "../../core/TierConfig";

export enum HeroAnimMode { RUN = "RUN", IDLE = "IDLE", WINDUP = "WINDUP", SLASH = "SLASH", HIT = "HIT", RECOVER = "RECOVER" }
export enum EnemyAnimMode { SPAWN = "SPAWN", IDLE = "IDLE", WINDUP = "WINDUP", HIT = "HIT", STRIKE = "STRIKE", DEATH = "DEATH" }

export enum MonsterArchetype {
  PROWLER = "PROWLER",
  GOLEM = "GOLEM",
  SPIDER_MECH = "SPIDER_MECH",
  WRAITH = "WRAITH",
  CYBER_TITAN = "CYBER_TITAN",
  SORCERER = "SORCERER",
  CYBER_DRAKE = "CYBER_DRAKE",
  SINGULARITY_CORE = "SINGULARITY_CORE",
  UNKNOWN = "UNKNOWN",
}

export enum MonsterAuraKind { NONE = "NONE", EMBER = "EMBER", VOID = "VOID", SOLAR = "SOLAR", BOSS_STANDARD = "BOSS_STANDARD" }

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
} as const;

/** Access-ordered LRU cache (Map preserves insertion order; re-insert on get). */
export class LruTextLayoutCache<T = unknown> {
  private readonly map = new Map<string, T>();
  constructor(private readonly maxEntries: number = StageFxBudget.POPUP_TEXT_CACHE_CAPACITY) {}
  get size(): number { return this.map.size; }
  get(key: string): T | undefined {
    const existing = this.map.get(key);
    if (existing !== undefined) {
      this.map.delete(key);
      this.map.set(key, existing);
    }
    return existing;
  }
  put(key: string, value: T): void {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, value);
    while (this.map.size > this.maxEntries) {
      const oldest = this.map.keys().next().value;
      if (oldest === undefined) break;
      this.map.delete(oldest);
    }
  }
  getOrPut(key: string, create: () => T): T {
    const existing = this.get(key);
    if (existing !== undefined) return existing;
    const created = create();
    this.put(key, created);
    return created;
  }
  clear(): void { this.map.clear(); }
}

/** Stage gradient cache: caches CanvasGradient objects keyed by colors/quantized geometry. */
export class StageBrushCache {
  private vignetteKey = "";
  private vignetteGroundY = -1;
  private vignetteGradient: CanvasGradient | null = null;
  private radialPool = new Map<string, CanvasGradient>();
  private pillarPool = new Map<string, CanvasGradient>();

  backdropVignette(ctx: CanvasRenderingContext2D, groundY: number, baseColor: string, skyTint: string): CanvasGradient {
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

  verticalFadePillar(
    ctx: CanvasRenderingContext2D, topY: number, bottomY: number,
    coreColor: string, coreAlpha: number, tipColor: string, tipAlpha: number,
  ): CanvasGradient {
    const qTop = Math.trunc(topY / 2);
    const qBottom = Math.trunc(bottomY / 2);
    const qCore = Math.trunc(clamp01(coreAlpha) * 20);
    const qTip = Math.trunc(clamp01(tipAlpha) * 20);
    const key = `${coreColor}|${tipColor}|${qTop}|${qBottom}|${qCore}|${qTip}`;
    const cached = this.pillarPool.get(key);
    if (cached) return cached;
    const g = ctx.createLinearGradient(0, topY, 0, bottomY);
    g.addColorStop(0, rgba(coreColor, 0));
    g.addColorStop(0.45, rgba(coreColor, qCore / 20));
    g.addColorStop(1, rgba(tipColor, qTip / 20));
    this.pillarPool.set(key, g);
    if (this.pillarPool.size > 16) {
      const first = this.pillarPool.keys().next().value;
      if (first !== undefined) this.pillarPool.delete(first);
    }
    return g;
  }

  centeredRadialGlow(
    ctx: CanvasRenderingContext2D, coreColor: string, coreAlpha: number,
    edgeColor: string, edgeAlpha: number, radiusPx: number,
  ): CanvasGradient {
    const qRadius = Math.max(1, Math.trunc(Math.max(4, radiusPx) / 4));
    const qCore = Math.trunc(clamp01(coreAlpha) * 20);
    const qEdge = Math.trunc(clamp01(edgeAlpha) * 20);
    const key = `${coreColor}|${edgeColor}|${qRadius}|${qCore}|${qEdge}`;
    const cached = this.radialPool.get(key);
    if (cached) return cached;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, qRadius * 4);
    g.addColorStop(0, rgba(coreColor, qCore / 20));
    g.addColorStop(0.55, rgba(edgeColor, qEdge / 20));
    g.addColorStop(1, rgba(edgeColor, 0));
    this.radialPool.set(key, g);
    if (this.radialPool.size > 32) {
      const first = this.radialPool.keys().next().value;
      if (first !== undefined) this.radialPool.delete(first);
    }
    return g;
  }
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function rgba(hex: string, alpha: number): string {
  if (!hex || hex.startsWith("rgb")) return hex || "rgba(0,0,0,0)";
  const h = hex.replace("#", "");
  if (h.length < 6) return hex;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${clamp01(alpha).toFixed(3)})`;
}

export interface EquippedPieceVisual {
  slot: string;
  name: string;
  tier: number;
  stage: number;
  accent: string;
  alloyTint: string;
  trimColor: string;
  energyColor: string;
  secondaryColor: string;
  highlight: string;
  armorFamily: string;
  helmetSilhouette: string | null;
  weaponSilhouette: string;
  backAttachment: string;
  progressionRank: string;
  armorFamilyRowIndex: number;
  helmetRowIndex: number | null;
  backAttachmentRowIndex: number | null;
  weaponSheetKind: string;
  weaponRowIndex: number | null;
  nodeSpriteIndex: number | null;
  catalogVisualId: string;
  weaponAnchor: unknown;
  fedVariantCol: number | null;
}

export class HeroEquipmentVisualState {
  rifle: EquippedPieceVisual | null = null;
  sidearm: EquippedPieceVisual | null = null;
  blade: EquippedPieceVisual | null = null;
  visor: EquippedPieceVisual | null = null;
  vest: EquippedPieceVisual | null = null;
  grips: EquippedPieceVisual | null = null;
  pants: EquippedPieceVisual | null = null;
  boots: EquippedPieceVisual | null = null;
  duster: EquippedPieceVisual | null = null;
  rig: EquippedPieceVisual | null = null;
  nodeI: EquippedPieceVisual | null = null;
  nodeII: EquippedPieceVisual | null = null;
  nodeIII: EquippedPieceVisual | null = null;
  activeWeaponSlot: string | null = null;

  constructor(init: Partial<HeroEquipmentVisualState> = {}) {
    Object.assign(this, init);
  }

  /** Accent of the highest-tier equipped piece (hero stage glow color). */
  richestAccent(): string | null {
    const pieces = Object.values(this.byCanonicalSlot).filter((p): p is EquippedPieceVisual => p != null);
    if (pieces.length === 0) return null;
    return pieces.reduce((best, p) => (p.tier > best.tier ? p : best), pieces[0]).accent;
  }

  get hasBlade(): boolean { return this.blade != null; }
  get hasRifle(): boolean { return this.rifle != null; }
  get hasSidearm(): boolean { return this.sidearm != null; }
  get hasAnyWeapon(): boolean { return this.rifle != null || this.sidearm != null || this.blade != null; }
  get nodes(): EquippedPieceVisual[] { return [this.nodeI, this.nodeII, this.nodeIII].filter((n): n is EquippedPieceVisual => n != null); }

  get byCanonicalSlot(): Record<string, EquippedPieceVisual | null> {
    return {
      [SLOT_RIFLE]: this.rifle, [SLOT_SIDEARM]: this.sidearm, [SLOT_BLADE]: this.blade,
      [SLOT_VISOR]: this.visor, [SLOT_VEST]: this.vest, [SLOT_GRIPS]: this.grips,
      [SLOT_PANTS]: this.pants, [SLOT_BOOTS]: this.boots, [SLOT_DUSTER]: this.duster,
      [SLOT_RIG]: this.rig, [SLOT_NODE_I]: this.nodeI, [SLOT_NODE_II]: this.nodeII, [SLOT_NODE_III]: this.nodeIII,
    };
  }

  get equippedCount(): number {
    return Object.values(this.byCanonicalSlot).filter((p) => p != null).length;
  }

  get activeWeaponPiece(): EquippedPieceVisual | null {
    return this.activeWeaponSlot ? this.byCanonicalSlot[this.activeWeaponSlot] ?? null : null;
  }

  private get nonNullArmorPieces(): EquippedPieceVisual[] {
    return [this.visor, this.vest, this.grips, this.pants, this.boots, this.duster, this.rig]
      .filter((p): p is EquippedPieceVisual => p != null);
  }

  get hasAnyArmor(): boolean { return this.nonNullArmorPieces.length > 0; }
  get armorEquippedCount(): number { return this.nonNullArmorPieces.length; }
  get hasUniformArmorVariant(): boolean { return new Set(this.nonNullArmorPieces.map((p) => p.fedVariantCol)).size <= 1; }

  private get hasUniformArmorIdentity(): boolean {
    const armor = this.nonNullArmorPieces;
    if (armor.length === 0) return false;
    const first = armor[0].armorFamily;
    return armor.every((p) => p.armorFamily === first) && this.hasUniformArmorVariant;
  }

  get unlockedFullSetFamily(): string | null {
    return this.nonNullArmorPieces.length === 7 && this.hasUniformArmorIdentity ? this.nonNullArmorPieces[0].armorFamily : null;
  }

  get unlockedFedVariantCol(): number | null {
    return this.unlockedFullSetFamily != null ? this.nonNullArmorPieces[0]?.fedVariantCol ?? null : null;
  }

  get unlockedSetDisplayName(): string | null {
    if (this.unlockedFullSetFamily == null) return null;
    return this.unlockedFullSetFamily + (this.unlockedFedVariantCol != null ? ` #${this.unlockedFedVariantCol}` : "");
  }

  private get leadingSetKey(): { family: string; fed: number | null } | null {
    const counts = new Map<string, { family: string; fed: number | null; count: number }>();
    for (const p of this.nonNullArmorPieces) {
      const k = `${p.armorFamily}|${p.fedVariantCol}`;
      const e = counts.get(k);
      if (e) e.count++;
      else counts.set(k, { family: p.armorFamily, fed: p.fedVariantCol, count: 1 });
    }
    let best: { family: string; fed: number | null; count: number } | null = null;
    for (const e of counts.values()) if (!best || e.count > best.count) best = e;
    return best ? { family: best.family, fed: best.fed } : null;
  }

  get leadingSetFamily(): string | null { return this.leadingSetKey?.family ?? null; }

  get matchingSetCount(): number {
    if (this.unlockedFullSetFamily != null) return 7;
    const lead = this.leadingSetKey;
    if (!lead) return 0;
    return this.nonNullArmorPieces.filter((p) => p.armorFamily === lead.family && p.fedVariantCol === lead.fed).length;
  }

  get unlockedSetTier(): number {
    if (this.unlockedFullSetFamily == null) return 0;
    return Math.max(1, Math.trunc((this.nonNullArmorPieces.reduce((s, p) => s + p.tier, 0) + 3) / 7));
  }

  get dominantArmorFamily(): string { return this.unlockedFullSetFamily ?? this.leadingSetFamily ?? "SCOUT"; }

  get highestProgressionRank(): string {
    const all = Object.values(this.byCanonicalSlot).filter((p): p is EquippedPieceVisual => p != null);
    if (all.length === 0) return "BASIC";
    return all.reduce((best, p) => (String(p.progressionRank) > String(best) ? p.progressionRank : best), all[0].progressionRank);
  }

  get primaryBackAttachmentPiece(): EquippedPieceVisual | null {
    if (this.rig && this.rig.backAttachment !== "NONE") return this.rig;
    if (this.duster && this.duster.backAttachment !== "NONE") return this.duster;
    return null;
  }

  get primaryBackAttachment(): string { return this.primaryBackAttachmentPiece?.backAttachment ?? "NONE"; }

  get visualSignature(): number {
    let h = 0;
    const mix = (tag: number, p: EquippedPieceVisual | null) => {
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
    mix(1, this.rifle); mix(2, this.sidearm); mix(3, this.blade);
    mix(4, this.visor); mix(5, this.vest); mix(6, this.grips); mix(7, this.pants);
    mix(8, this.boots); mix(9, this.duster); mix(10, this.rig);
    mix(11, this.nodeI); mix(12, this.nodeII); mix(13, this.nodeIII);
    return h;
  }

  static readonly EMPTY = new HeroEquipmentVisualState();

  static from(state: GameState): HeroEquipmentVisualState {
    const equippedBySlot = new Map<string, InventoryItem>();
    for (const item of state.inventory) {
      if (item.isEquipped) equippedBySlot.set(canonicalSlot(item.slot, item.name), item);
    }
    const piece = (slot: string): EquippedPieceVisual | null => {
      const item = equippedBySlot.get(slot);
      if (!item) return null;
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

  private static showcaseCache: HeroEquipmentVisualState | null = null;

  static dragonfallShowcase(): HeroEquipmentVisualState {
    if (HeroEquipmentVisualState.showcaseCache) return HeroEquipmentVisualState.showcaseCache;
    const bestTier = tierCount();
    const mk = (id: string, name: string, slot: string): InventoryItem => ({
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
    } as unknown as GameState;
    HeroEquipmentVisualState.showcaseCache = HeroEquipmentVisualState.from(fakeState);
    return HeroEquipmentVisualState.showcaseCache;
  }

  static dragonfallDioramaLoadout(state: GameState): HeroEquipmentVisualState {
    return state.meta?.hasCompletedBootSequence ? HeroEquipmentVisualState.from(state) : HeroEquipmentVisualState.dragonfallShowcase();
  }
}

function mixCss(a: string, b: string, t: number): string {
  const parse = (c: string): [number, number, number] => {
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
  const mix = (i: number) => Math.round(pa[i] + (pb[i] - pa[i]) * k);
  return `rgb(${mix(0)}, ${mix(1)}, ${mix(2)})`;
}

export interface MonsterVisualSpec {
  archetype: MonsterArchetype;
  scaleMultiplier: number;
  hovers: boolean;
  auraKind: MonsterAuraKind;
}

export const MonsterVisualResolver = {
  resolve(name: string, isBoss: boolean): MonsterVisualSpec {
    const norm = (name || "").trim().toLowerCase();
    const fixed: Record<string, [MonsterArchetype, number, boolean, MonsterAuraKind]> = {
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
    if (hit) return { archetype: hit[0], scaleMultiplier: hit[1], hovers: hit[2], auraKind: hit[3] };
    let archetype = MonsterArchetype.UNKNOWN;
    if (norm.includes("spider") || norm.includes("brood")) archetype = MonsterArchetype.SPIDER_MECH;
    else if (norm.includes("rat") || norm.includes("hound") || norm.includes("marauder")) archetype = MonsterArchetype.PROWLER;
    else if (norm.includes("golem") || norm.includes("goblin")) archetype = MonsterArchetype.GOLEM;
    else if (norm.includes("ogre") || norm.includes("titan") || norm.includes("ember")) archetype = MonsterArchetype.CYBER_TITAN;
    else if (norm.includes("wraith") || norm.includes("skelet") || norm.includes("fiend")) archetype = MonsterArchetype.WRAITH;
    else if (norm.includes("sorcerer") || norm.includes("lich") || norm.includes("patriarch")) archetype = MonsterArchetype.SORCERER;
    else if (norm.includes("drake") || norm.includes("dragon") || norm.includes("hydra")) archetype = MonsterArchetype.CYBER_DRAKE;
    else if (norm.includes("singularity") || norm.includes("omega")) archetype = MonsterArchetype.SINGULARITY_CORE;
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

export interface EquippedDroneConfig {
  slot: string;
  name: string;
  tier: number;
  accent: string;
  isMeleeBlade: boolean;
}

export enum SkillVfxKind {
  BERSERK = "BERSERK",
  NANITE_HEAL = "NANITE_HEAL",
  SUPPORT_OVERCLOCK = "SUPPORT_OVERCLOCK",
  MANA_RAMPAGE = "MANA_RAMPAGE",
  AEGIS_BASTION = "AEGIS_BASTION",
  ARCANE_ENCHANT = "ARCANE_ENCHANT",
  PHOENIX_PROTOCOL = "PHOENIX_PROTOCOL",
  VOID_PULSE = "VOID_PULSE",
}

const TALENT_VFX: Record<string, SkillVfxKind> = {
  berserk: SkillVfxKind.BERSERK,
  nanite_heal: SkillVfxKind.NANITE_HEAL,
  support_overclock: SkillVfxKind.SUPPORT_OVERCLOCK,
  mana_rampage: SkillVfxKind.MANA_RAMPAGE,
  aegis_bastion: SkillVfxKind.AEGIS_BASTION,
  arcane_enchant: SkillVfxKind.ARCANE_ENCHANT,
  phoenix_protocol: SkillVfxKind.PHOENIX_PROTOCOL,
  void_pulse: SkillVfxKind.VOID_PULSE,
};

export function skillVfxForTalent(talentId: string): SkillVfxKind | null {
  return TALENT_VFX[talentId] ?? null;
}

export class StageSkillFx {
  age = 0;
  duration = 0.72;
  constructor(
    public kind: SkillVfxKind,
    public anchorXNorm: number, public anchorYNorm: number,
    public targetXNorm: number, public targetYNorm: number,
    public primaryColor: string, public secondaryColor: string,
  ) {}
}

export class StageSlashFx {
  age = 0;
  duration = 0.24;
  isFinisher = false;
  constructor(
    public xNorm: number, public yNorm: number, public angleDeg: number,
    public color: string, public scale: number,
  ) {}
}

export class StageBeamFx {
  age = 0;
  duration = 0.16;
  constructor(
    public startXNorm: number, public startYNorm: number,
    public endXNorm: number, public endYNorm: number,
    public color: string, public thicknessPx: number,
  ) {}
}

export class StageBoltFx {
  age = 0;
  duration = 0.16;
  constructor(
    public startXNorm: number, public startYNorm: number,
    public targetXNorm: number, public targetYNorm: number,
    public color: string,
    public thicknessScale = 1,
    public isWarmCore = false,
  ) {}
}

export class StageSparkFx {
  age = 0;
  duration = 0.42;
  constructor(
    public x: number, public y: number, public vx: number, public vy: number,
    public sizePx: number, public color: string,
  ) {}
}

export class StageRingFx {
  age = 0;
  duration = 0.34;
  constructor(
    public xNorm: number, public yNorm: number, public maxRadiusPx: number, public color: string,
  ) {}
}

export class StagePopupFx {
  age = 0;
  duration = 0.88;
  constructor(
    public text: string, public xNorm: number, public yNorm: number,
    public vxNorm: number, public vyNorm: number, public color: string,
    public scale: number, public isCrit = false, public isIncoming = false,
  ) {}
}

export enum LootDropKind { CREDIT = "CREDIT", XP = "XP", SHARD = "SHARD" }

export class StageLootDropFx {
  age = 0;
  duration = 1.05;
  magnetized = false;
  constructor(
    public kind: LootDropKind, public xNorm: number, public yNorm: number,
    public vxNorm: number, public vyNorm: number, public color: string,
  ) {}
}

export class EnemyDeathGhost {
  age = 0;
  duration = 0.46;
  constructor(
    public archetype: MonsterArchetype, public isBoss: boolean,
    public xNorm: number, public scaleMultiplier: number, public hovers: boolean,
    public tintColor: string,
  ) {}
}

export class StageGroundDecal {
  age = 0;
  duration = 2.8;
  constructor(public xNorm: number, public color: string, public isBoss: boolean) {}
}
