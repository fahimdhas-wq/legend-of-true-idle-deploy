export declare enum HeroWeaponStance {
    DAGGER = "DAGGER",
    UNARMED = "UNARMED",
    RIFLE = "RIFLE",
    MINIGUN = "MINIGUN"
}
export declare class SpriteClipSpec {
    readonly frameIndices: readonly number[];
    readonly fps: number;
    readonly loop: boolean;
    readonly hitFrame: number;
    constructor(frameIndices: readonly number[], fps: number, loop?: boolean, hitFrame?: number);
    get frameCount(): number;
    /** Kotlin SpriteClipSpec.frameAt(stepIndex). */
    frameAt(stepIndex: number): number;
    /** Frame for elapsed seconds (continuous clip time). */
    frameAtTime(seconds: number): number;
}
export declare class HeroStanceClipTable {
    readonly run: SpriteClipSpec;
    readonly idle: SpriteClipSpec;
    readonly windup: SpriteClipSpec;
    readonly attack: SpriteClipSpec;
    readonly recover: SpriteClipSpec;
    readonly hit: SpriteClipSpec;
    constructor(run: SpriteClipSpec, idle: SpriteClipSpec, windup: SpriteClipSpec, attack: SpriteClipSpec, recover: SpriteClipSpec, hit: SpriteClipSpec);
    get allClips(): SpriteClipSpec[];
}
export declare const HeroStanceClips: {
    readonly GRID_COLS: 18;
    readonly GRID_ROWS: 1;
    readonly GRID_FRAME_COUNT: 18;
    readonly forStance: (stance: HeroWeaponStance) => HeroStanceClipTable;
};
