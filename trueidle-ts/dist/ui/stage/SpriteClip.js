// SpriteClip.ts — TS port of Kotlin ui/stage/SpriteClip.kt.
// Data-driven sprite-sheet clip specs for the 18-column hero paper-doll grid.
export var HeroWeaponStance;
(function (HeroWeaponStance) {
    HeroWeaponStance["DAGGER"] = "DAGGER";
    HeroWeaponStance["UNARMED"] = "UNARMED";
    HeroWeaponStance["RIFLE"] = "RIFLE";
    HeroWeaponStance["MINIGUN"] = "MINIGUN";
})(HeroWeaponStance || (HeroWeaponStance = {}));
export class SpriteClipSpec {
    frameIndices;
    fps;
    loop;
    hitFrame;
    constructor(frameIndices, fps, loop = true, hitFrame = 0) {
        this.frameIndices = frameIndices;
        this.fps = fps;
        this.loop = loop;
        this.hitFrame = hitFrame;
    }
    get frameCount() {
        return this.frameIndices.length;
    }
    /** Kotlin SpriteClipSpec.frameAt(stepIndex). */
    frameAt(stepIndex) {
        const n = this.frameIndices.length;
        if (n === 0)
            return 0;
        const idx = this.loop
            ? ((stepIndex % n) + n) % n
            : Math.max(0, Math.min(n - 1, stepIndex));
        return this.frameIndices[idx];
    }
    /** Frame for elapsed seconds (continuous clip time). */
    frameAtTime(seconds) {
        return this.frameAt(Math.floor(Math.max(0, seconds) * Math.max(0.001, this.fps)));
    }
}
export class HeroStanceClipTable {
    run;
    idle;
    windup;
    attack;
    recover;
    hit;
    constructor(run, idle, windup, attack, recover, hit) {
        this.run = run;
        this.idle = idle;
        this.windup = windup;
        this.attack = attack;
        this.recover = recover;
        this.hit = hit;
    }
    get allClips() {
        return [this.run, this.idle, this.windup, this.attack, this.recover, this.hit];
    }
}
export const HeroStanceClips = {
    GRID_COLS: 18,
    GRID_ROWS: 1,
    GRID_FRAME_COUNT: 18,
    forStance(stance) {
        const sharedRun = new SpriteClipSpec([0, 1, 2, 3], 11, true, 0);
        const sharedIdle = new SpriteClipSpec([4, 16, 4, 17], 4, true, 0);
        const sharedRecover = new SpriteClipSpec([7], 4, false, 0);
        const sharedHit = new SpriteClipSpec([8], 12, false, 0);
        const melee = new HeroStanceClipTable(sharedRun, sharedIdle, new SpriteClipSpec([5], 10, false, 0), new SpriteClipSpec([6, 12], 16, false, 0), sharedRecover, sharedHit);
        switch (stance) {
            case HeroWeaponStance.RIFLE:
                return new HeroStanceClipTable(sharedRun, sharedIdle, new SpriteClipSpec([9, 15], 10, false, 0), new SpriteClipSpec([10, 11], 18, false, 0), sharedRecover, sharedHit);
            case HeroWeaponStance.MINIGUN:
                return new HeroStanceClipTable(sharedRun, sharedIdle, new SpriteClipSpec([12, 13], 14, false, 0), new SpriteClipSpec([14, 13, 14], 22, true, 0), sharedRecover, sharedHit);
            case HeroWeaponStance.UNARMED:
            case HeroWeaponStance.DAGGER:
            default:
                return melee;
        }
    },
};
