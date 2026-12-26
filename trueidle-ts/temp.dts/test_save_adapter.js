// Placeholder smoke test for the save adapter.
// The real TS validation lives in runtime usage; this import is kept
// minimal so `npx tsc --noEmit` catches any type drift.
import { encodeSave, decodeSave, crcOk, schemaOk } from "./save/adapter";
export function smokeRoundTrip(state) {
    const envelope = encodeSave(state);
    if (!crcOk(envelope) || !schemaOk(envelope))
        return null;
    return decodeSave(envelope);
}
