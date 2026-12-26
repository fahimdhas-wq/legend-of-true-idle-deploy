// ─── Save migrations/config (TypeScript) ───
// Mirrors the Rust save-contract schema gate intent so both sides agree
// on what a valid envelope looks like.
export const SAVE_FORMAT = "true-idle";
export const CURRENT_SCHEMA = 1;
export const CURRENT_SAVE_VERSION = 1;
export const MIN_SUPPORTED_VERSION = 1;
export const MAX_SUPPORTED_VERSION = 1;
export function legacySchema() {
    return CURRENT_SCHEMA;
}
export function schemaOk(envelope) {
    if (!envelope || typeof envelope !== "object")
        return false;
    const e = envelope;
    return (e.format === SAVE_FORMAT &&
        typeof e.schema === "number" &&
        e.schema === CURRENT_SCHEMA);
}
export function encoderVersionMatches(envelope) {
    if (!envelope || typeof envelope !== "object")
        return false;
    const e = envelope;
    return e.schema === CURRENT_SCHEMA;
}
