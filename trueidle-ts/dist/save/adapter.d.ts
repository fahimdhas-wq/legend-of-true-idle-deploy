import { GameState } from "../model/GameState";
export interface SaveEnvelope {
    format: string;
    schema: number;
    savedWallMs: number;
    crc32: string;
    payload: string;
}
export interface SaveSlot {
    id: number;
    name: string;
    lastPlayedMs: number;
    playerName: string;
}
export type LoadOutcome = {
    kind: "empty";
} | {
    kind: "ok";
    state: GameState;
} | {
    kind: "recovered";
    state: GameState;
    from: string;
} | {
    kind: "failed";
    reason: string;
    raw: string | null;
};
export declare const FORMAT = "true-idle";
export declare const SLOT = "slot";
export declare const PREV = "slot.prev";
export declare const QUARANTINE = "slot.quarantine";
export declare const SANDBOX_SLOT = "slot.sandbox";
export declare const SANDBOX_PREV = "slot.sandbox.prev";
export declare const SANDBOX_QUARANTINE = "slot.sandbox.quarantine";
export declare function slotsKey(slotId: number): string;
export declare function crcHex(text: string): string;
/** Kotlin SaveRepository.crc: CRC32 of UTF-8 bytes as 8 lowercase hex digits. */
export declare function crc(text: string): string;
export declare function encodeSave(state: GameState): SaveEnvelope;
export declare function exportText(state: GameState): string;
/** Decode raw save text: envelope (format "true-idle") or bare legacy GameState (schema 0). */
export declare function decodeRaw(raw: string | null | undefined): GameState | null;
/** Encode, self-verify, then rotate the old valid main slot into prev. */
export declare function saveSave(state: GameState): boolean;
export declare function loadOutcome(): LoadOutcome;
export declare function loadSave(): GameState | null;
/** Encode, self-verify, then rotate the old valid sandbox slot into its prev. */
export declare function saveSandboxSave(state: GameState): boolean;
export declare function loadSandboxOutcome(): LoadOutcome;
export declare function loadSandboxSave(): GameState | null;
/** Mirrors Kotlin `sandboxRepo.exists()`: true even when the file is unreadable. */
export declare function sandboxSaveExists(): boolean;
export declare function deleteSandboxSave(): boolean;
/** Kotlin profileStore.isSandbox(): remembers which slot was active across reloads. */
export declare function isSandboxActive(): boolean;
export declare function setSandboxActive(active: boolean): void;
/** Autosave/pagehide target: sandbox while active, normal slot otherwise. */
export declare function saveActiveState(state: GameState): boolean;
/**
 * Boot loader: resumes the sandbox if it was active, otherwise the normal slot.
 * A sandbox that cannot be read falls back to the normal save instead of
 * trapping the player in a broken slot (Kotlin loadBootState).
 */
export declare function loadActiveOutcome(): LoadOutcome;
export declare function loadSlots(): SaveSlot[];
export declare function importSave(json: string): GameState | null;
/** Export the live engine state (not the stored slot), matching Kotlin exportText(state). */
export declare function exportSave(state?: GameState): string | null;
export declare function clearSave(): boolean;
export declare function ensureEnvelope(parsed: unknown): SaveEnvelope | null;
export declare function isValidEnvelope(envelope: SaveEnvelope): boolean;
export declare function crcOk(envelope: SaveEnvelope): boolean;
export declare function crc32OfUtf8(text: string): number;
export declare function schemaOk(envelope: SaveEnvelope): boolean;
export declare function decodeSave(envelope: SaveEnvelope): GameState | null;
export declare const SAVE_MIGRATION_NOTE = "schema 1 envelope; bare legacy payloads migrate old block keys (schema 0 -> 1 partial)";
