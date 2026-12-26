import { GameState } from "../model/GameState";
export declare const CURRENT_SCHEMA = 1;
export declare const RESERVED_ID_FLOOR = 100;
type Json = Record<string, unknown>;
/** schema 0 -> 1: discipline renames + recomputed crafted-equipment stats + ids + identity. */
export declare function migrateV0ToV1(input: Json): Json;
/** Training node progress was called `rank`; renames rank -> level, maxRank -> maxLevel. */
export declare function migrateTrainingNodeKeys(input: Json): Json;
/** Folds the old split Slayer automation models into one configuration. */
export declare function migrateSlayerAutomation(input: Json): Json;
/** Seeds the furnace's selected ore on saves written before the forge existed. */
export declare function migrateForging(input: Json): Json;
/** Folds pre-hierarchy floor/kill progression into the single encounter coordinate. */
export declare function migrateStageHierarchy(input: Json): Json;
/** A save that already holds a player identity has been through the boot gate. */
export declare function repairBootIdentity(input: Json): Json;
/** Kotlin Migrations.apply: stepwise reshape before decode. */
export declare function applyMigrations(root: Json, schema: number): GameState;
export {};
