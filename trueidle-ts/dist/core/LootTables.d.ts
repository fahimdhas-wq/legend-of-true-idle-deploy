import type { InventoryItem } from "../model/GameState";
import { ENCOUNTERS_PER_FLOOR, TOTAL_ENCOUNTERS, floorOf, tierOf } from "./StageHierarchy";
export declare const EQUIPMENT_DROP_SHARE = 0.35;
/** Maps floor 1..100 across the canonical equipment tiers 1..size. */
export declare function baseEquipmentTierForFloor(floor: number): number;
/** Rolls an equipment tier for floor and stage tier: ENCOUNTER / ZONE_BOSS / SECTOR_GUARDIAN / FLOOR_GUARDIAN. */
export declare function rollEquipmentTier(floor: number, stageTier?: string, rng?: () => number): number;
/** Exact 0..19 band index mapping floors 1..100 (5 floors per band) onto the 20 ores/herbs. */
export declare function materialBandIndex(floor: number): number;
export declare function oreForFloor(floor: number, rng?: () => number): string;
export declare function herbForFloor(floor: number, rng?: () => number): string;
/** Bonus ore and herb count awarded on guardian defeats. */
export declare function bossBonusMaterialCount(stageTier: string): number;
/** Canonical stats, value and catalogue display name for a dropped or recovered equipment item. */
export declare function createEquipmentItem(id: string, slot: string, tier: number, count?: number): InventoryItem;
export { ENCOUNTERS_PER_FLOOR, TOTAL_ENCOUNTERS, floorOf, tierOf };
