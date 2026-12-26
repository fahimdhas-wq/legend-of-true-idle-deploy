import { GameState } from "../../model/GameState";
export declare enum HeroAnimMode {
    RUN = "RUN",
    IDLE = "IDLE",
    WINDUP = "WINDUP",
    SLASH = "SLASH",
    HIT = "HIT",
    RECOVER = "RECOVER"
}
export declare enum EnemyAnimMode {
    SPAWN = "SPAWN",
    IDLE = "IDLE",
    WINDUP = "WINDUP",
    HIT = "HIT",
    STRIKE = "STRIKE",
    DEATH = "DEATH"
}
export declare enum MonsterArchetype {
    PROWLER = "PROWLER",
    GOLEM = "GOLEM",
    SPIDER_MECH = "SPIDER_MECH",
    WRAITH = "WRAITH",
    CYBER_TITAN = "CYBER_TITAN",
    SORCERER = "SORCERER",
    CYBER_DRAKE = "CYBER_DRAKE",
    SINGULARITY_CORE = "SINGULARITY_CORE",
    UNKNOWN = "UNKNOWN"
}
export declare enum MonsterAuraKind {
    NONE = "NONE",
    EMBER = "EMBER",
    VOID = "VOID",
    SOLAR = "SOLAR",
    BOSS_STANDARD = "BOSS_STANDARD"
}
/** Single source of truth for battle-stage VFX pool capacities. */
export declare const StageFxBudget: {
    readonly MAX_SLASHES: 16;
    readonly MAX_BEAMS: 16;
    readonly MAX_BOLTS: 36;
    readonly MAX_SPARKS: 88;
    readonly MAX_RINGS: 14;
    readonly MAX_SKILL_FX: 12;
    readonly MAX_POPUPS: 24;
    readonly MAX_LOOT_DROPS: 24;
    readonly MAX_DEATH_GHOSTS: 8;
    readonly MAX_GROUND_DECALS: 10;
    readonly POPUP_TEXT_CACHE_CAPACITY: 64;
    readonly MIN_ENEMY_FLASH_BURST_INTERVAL_SEC: 0.25;
};
/** Access-ordered LRU cache (Map preserves insertion order; re-insert on get). */
export declare class LruTextLayoutCache<T = unknown> {
    private readonly maxEntries;
    private readonly map;
    constructor(maxEntries?: number);
    get size(): number;
    get(key: string): T | undefined;
    put(key: string, value: T): void;
    getOrPut(key: string, create: () => T): T;
    clear(): void;
}
/** Stage gradient cache: caches CanvasGradient objects keyed by colors/quantized geometry. */
export declare class StageBrushCache {
    private vignetteKey;
    private vignetteGroundY;
    private vignetteGradient;
    private radialPool;
    private pillarPool;
    backdropVignette(ctx: CanvasRenderingContext2D, groundY: number, baseColor: string, skyTint: string): CanvasGradient;
    verticalFadePillar(ctx: CanvasRenderingContext2D, topY: number, bottomY: number, coreColor: string, coreAlpha: number, tipColor: string, tipAlpha: number): CanvasGradient;
    centeredRadialGlow(ctx: CanvasRenderingContext2D, coreColor: string, coreAlpha: number, edgeColor: string, edgeAlpha: number, radiusPx: number): CanvasGradient;
}
export declare function rgba(hex: string, alpha: number): string;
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
export declare class HeroEquipmentVisualState {
    rifle: EquippedPieceVisual | null;
    sidearm: EquippedPieceVisual | null;
    blade: EquippedPieceVisual | null;
    visor: EquippedPieceVisual | null;
    vest: EquippedPieceVisual | null;
    grips: EquippedPieceVisual | null;
    pants: EquippedPieceVisual | null;
    boots: EquippedPieceVisual | null;
    duster: EquippedPieceVisual | null;
    rig: EquippedPieceVisual | null;
    nodeI: EquippedPieceVisual | null;
    nodeII: EquippedPieceVisual | null;
    nodeIII: EquippedPieceVisual | null;
    activeWeaponSlot: string | null;
    constructor(init?: Partial<HeroEquipmentVisualState>);
    /** Accent of the highest-tier equipped piece (hero stage glow color). */
    richestAccent(): string | null;
    get hasBlade(): boolean;
    get hasRifle(): boolean;
    get hasSidearm(): boolean;
    get hasAnyWeapon(): boolean;
    get nodes(): EquippedPieceVisual[];
    get byCanonicalSlot(): Record<string, EquippedPieceVisual | null>;
    get equippedCount(): number;
    get activeWeaponPiece(): EquippedPieceVisual | null;
    private get nonNullArmorPieces();
    get hasAnyArmor(): boolean;
    get armorEquippedCount(): number;
    get hasUniformArmorVariant(): boolean;
    private get hasUniformArmorIdentity();
    get unlockedFullSetFamily(): string | null;
    get unlockedFedVariantCol(): number | null;
    get unlockedSetDisplayName(): string | null;
    private get leadingSetKey();
    get leadingSetFamily(): string | null;
    get matchingSetCount(): number;
    get unlockedSetTier(): number;
    get dominantArmorFamily(): string;
    get highestProgressionRank(): string;
    get primaryBackAttachmentPiece(): EquippedPieceVisual | null;
    get primaryBackAttachment(): string;
    get visualSignature(): number;
    static readonly EMPTY: HeroEquipmentVisualState;
    static from(state: GameState): HeroEquipmentVisualState;
    private static showcaseCache;
    static dragonfallShowcase(): HeroEquipmentVisualState;
    static dragonfallDioramaLoadout(state: GameState): HeroEquipmentVisualState;
}
export interface MonsterVisualSpec {
    archetype: MonsterArchetype;
    scaleMultiplier: number;
    hovers: boolean;
    auraKind: MonsterAuraKind;
}
export declare const MonsterVisualResolver: {
    resolve(name: string, isBoss: boolean): MonsterVisualSpec;
};
export interface EquippedDroneConfig {
    slot: string;
    name: string;
    tier: number;
    accent: string;
    isMeleeBlade: boolean;
}
export declare enum SkillVfxKind {
    BERSERK = "BERSERK",
    NANITE_HEAL = "NANITE_HEAL",
    SUPPORT_OVERCLOCK = "SUPPORT_OVERCLOCK",
    MANA_RAMPAGE = "MANA_RAMPAGE",
    AEGIS_BASTION = "AEGIS_BASTION",
    ARCANE_ENCHANT = "ARCANE_ENCHANT",
    PHOENIX_PROTOCOL = "PHOENIX_PROTOCOL",
    VOID_PULSE = "VOID_PULSE"
}
export declare function skillVfxForTalent(talentId: string): SkillVfxKind | null;
export declare class StageSkillFx {
    kind: SkillVfxKind;
    anchorXNorm: number;
    anchorYNorm: number;
    targetXNorm: number;
    targetYNorm: number;
    primaryColor: string;
    secondaryColor: string;
    age: number;
    duration: number;
    constructor(kind: SkillVfxKind, anchorXNorm: number, anchorYNorm: number, targetXNorm: number, targetYNorm: number, primaryColor: string, secondaryColor: string);
}
export declare class StageSlashFx {
    xNorm: number;
    yNorm: number;
    angleDeg: number;
    color: string;
    scale: number;
    age: number;
    duration: number;
    isFinisher: boolean;
    constructor(xNorm: number, yNorm: number, angleDeg: number, color: string, scale: number);
}
export declare class StageBeamFx {
    startXNorm: number;
    startYNorm: number;
    endXNorm: number;
    endYNorm: number;
    color: string;
    thicknessPx: number;
    age: number;
    duration: number;
    constructor(startXNorm: number, startYNorm: number, endXNorm: number, endYNorm: number, color: string, thicknessPx: number);
}
export declare class StageBoltFx {
    startXNorm: number;
    startYNorm: number;
    targetXNorm: number;
    targetYNorm: number;
    color: string;
    thicknessScale: number;
    isWarmCore: boolean;
    age: number;
    duration: number;
    constructor(startXNorm: number, startYNorm: number, targetXNorm: number, targetYNorm: number, color: string, thicknessScale?: number, isWarmCore?: boolean);
}
export declare class StageSparkFx {
    x: number;
    y: number;
    vx: number;
    vy: number;
    sizePx: number;
    color: string;
    age: number;
    duration: number;
    constructor(x: number, y: number, vx: number, vy: number, sizePx: number, color: string);
}
export declare class StageRingFx {
    xNorm: number;
    yNorm: number;
    maxRadiusPx: number;
    color: string;
    age: number;
    duration: number;
    constructor(xNorm: number, yNorm: number, maxRadiusPx: number, color: string);
}
export declare class StagePopupFx {
    text: string;
    xNorm: number;
    yNorm: number;
    vxNorm: number;
    vyNorm: number;
    color: string;
    scale: number;
    isCrit: boolean;
    isIncoming: boolean;
    age: number;
    duration: number;
    constructor(text: string, xNorm: number, yNorm: number, vxNorm: number, vyNorm: number, color: string, scale: number, isCrit?: boolean, isIncoming?: boolean);
}
export declare enum LootDropKind {
    CREDIT = "CREDIT",
    XP = "XP",
    SHARD = "SHARD"
}
export declare class StageLootDropFx {
    kind: LootDropKind;
    xNorm: number;
    yNorm: number;
    vxNorm: number;
    vyNorm: number;
    color: string;
    age: number;
    duration: number;
    magnetized: boolean;
    constructor(kind: LootDropKind, xNorm: number, yNorm: number, vxNorm: number, vyNorm: number, color: string);
}
export declare class EnemyDeathGhost {
    archetype: MonsterArchetype;
    isBoss: boolean;
    xNorm: number;
    scaleMultiplier: number;
    hovers: boolean;
    tintColor: string;
    age: number;
    duration: number;
    constructor(archetype: MonsterArchetype, isBoss: boolean, xNorm: number, scaleMultiplier: number, hovers: boolean, tintColor: string);
}
export declare class StageGroundDecal {
    xNorm: number;
    color: string;
    isBoss: boolean;
    age: number;
    duration: number;
    constructor(xNorm: number, color: string, isBoss: boolean);
}
