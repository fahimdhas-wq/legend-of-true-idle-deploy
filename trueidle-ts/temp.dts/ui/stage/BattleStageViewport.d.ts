export interface StageViewport {
    width: number;
    height: number;
    /** Ground line where actors stand. */
    groundY: number;
    heroX: number;
    enemyX: number;
    /** Pixel unit for pixel-art snapping. */
    pixelUnit: number;
    /** Vertical scale applied to actor heights. */
    actorHeight: number;
}
export declare const STAGE_LOGICAL_WIDTH = 480;
export declare const STAGE_LOGICAL_HEIGHT = 200;
export declare function computeStageViewport(width: number, height: number): StageViewport;
/** Normalized (0..1 across stage width/height) -> pixel coordinates. */
export declare function normToStage(v: StageViewport, xNorm: number, yNorm: number): {
    x: number;
    y: number;
};
/** Pixel -> normalized stage coordinates. */
export declare function stageToNorm(v: StageViewport, x: number, y: number): {
    xNorm: number;
    yNorm: number;
};
/** Hit-test whether a click point lands on the enemy side of the stage. */
export declare function isEnemySideHit(v: StageViewport, x: number): boolean;
