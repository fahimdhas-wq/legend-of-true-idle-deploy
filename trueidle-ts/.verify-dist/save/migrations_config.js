"use strict";
// ─── Save migrations/config (TypeScript) ───
// Mirrors the Rust save-contract schema gate intent so both sides agree
// on what a valid envelope looks like.
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_SUPPORTED_VERSION = exports.MIN_SUPPORTED_VERSION = exports.CURRENT_SAVE_VERSION = exports.CURRENT_SCHEMA = exports.SAVE_FORMAT = void 0;
exports.legacySchema = legacySchema;
exports.schemaOk = schemaOk;
exports.encoderVersionMatches = encoderVersionMatches;
exports.SAVE_FORMAT = "true-idle";
exports.CURRENT_SCHEMA = 1;
exports.CURRENT_SAVE_VERSION = 1;
exports.MIN_SUPPORTED_VERSION = 1;
exports.MAX_SUPPORTED_VERSION = 1;
function legacySchema() {
    return exports.CURRENT_SCHEMA;
}
function schemaOk(envelope) {
    if (!envelope || typeof envelope !== "object")
        return false;
    const e = envelope;
    return (e.format === exports.SAVE_FORMAT &&
        typeof e.schema === "number" &&
        e.schema === exports.CURRENT_SCHEMA);
}
function encoderVersionMatches(envelope) {
    if (!envelope || typeof envelope !== "object")
        return false;
    const e = envelope;
    return e.schema === exports.CURRENT_SCHEMA;
}
