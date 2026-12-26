export interface FloorControlsProps {
    currentFloor: number;
    maxFloor: number;
    autoAdvance: boolean;
    killsOnFloor: number;
    killsRequired: number;
}
/** Kotlin FloorControls. Emits data-floor-nav (-1/1) and data-floor-auto controls. */
export declare function floorControlsHTML(props: FloorControlsProps): string;
