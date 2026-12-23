// Placeholder smoke test for the save adapter.
// The real TS validation lives in runtime usage; this import is kept
// minimal so `npx tsc --noEmit` catches any type drift.
import { encodeSave, decodeSave, crcOk, schemaOk, SaveEnvelope } from "./save/adapter";
import { GameState } from "./model/GameState";

export function smokeRoundTrip(state: GameState): GameState | null {
  const envelope = encodeSave(state) as SaveEnvelope;
  if (!crcOk(envelope) || !schemaOk(envelope)) return null;
  return decodeSave(envelope);
}
