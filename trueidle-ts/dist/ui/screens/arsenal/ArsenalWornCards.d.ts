import { GameState } from "../../../model/GameState";
export declare const RIG_LEFT_SLOTS: readonly ["Rifle", "Sidearm", "Blade", "Rig"];
export declare const RIG_RIGHT_SLOTS: readonly ["Visor", "Vest", "Grips", "Pants"];
export declare const RIG_SLOTS: readonly string[];
export declare function arsenalWornCardsHTML(state: GameState): string;
/** Held weapon stance strip (DAGGER / RIFLE / MINIGUN equivalents). */
export declare function heldWeaponStripHTML(state: GameState): string;
