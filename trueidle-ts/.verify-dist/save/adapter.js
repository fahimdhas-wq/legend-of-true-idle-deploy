"use strict";
// Browser save adapter (TypeScript) — Kotlin data/SaveRepository.kt truth.
// Envelope shape: { format: "true-idle", schema, savedWallMs, crc32: 8 hex digits, payload }
// Slots: "slot", "slot.prev", "slot.quarantine" in localStorage.
Object.defineProperty(exports, "__esModule", { value: true });
exports.SAVE_MIGRATION_NOTE = exports.SANDBOX_QUARANTINE = exports.SANDBOX_PREV = exports.SANDBOX_SLOT = exports.QUARANTINE = exports.PREV = exports.SLOT = exports.FORMAT = void 0;
exports.slotsKey = slotsKey;
exports.crcHex = crcHex;
exports.crc = crc;
exports.encodeSave = encodeSave;
exports.exportText = exportText;
exports.decodeRaw = decodeRaw;
exports.saveSave = saveSave;
exports.loadOutcome = loadOutcome;
exports.loadSave = loadSave;
exports.saveSandboxSave = saveSandboxSave;
exports.loadSandboxOutcome = loadSandboxOutcome;
exports.loadSandboxSave = loadSandboxSave;
exports.sandboxSaveExists = sandboxSaveExists;
exports.deleteSandboxSave = deleteSandboxSave;
exports.isSandboxActive = isSandboxActive;
exports.setSandboxActive = setSandboxActive;
exports.saveActiveState = saveActiveState;
exports.loadActiveOutcome = loadActiveOutcome;
exports.loadSlots = loadSlots;
exports.importSave = importSave;
exports.exportSave = exportSave;
exports.clearSave = clearSave;
exports.ensureEnvelope = ensureEnvelope;
exports.isValidEnvelope = isValidEnvelope;
exports.crcOk = crcOk;
exports.crc32OfUtf8 = crc32OfUtf8;
exports.schemaOk = schemaOk;
exports.decodeSave = decodeSave;
const migrations_config_1 = require("./migrations_config");
const migrations_1 = require("./migrations");
exports.FORMAT = migrations_config_1.SAVE_FORMAT;
exports.SLOT = "slot";
exports.PREV = "slot.prev";
exports.QUARANTINE = "slot.quarantine";
exports.SANDBOX_SLOT = "slot.sandbox";
exports.SANDBOX_PREV = "slot.sandbox.prev";
exports.SANDBOX_QUARANTINE = "slot.sandbox.quarantine";
const SLOTS_KEY = "trueidle_save_slots_v1";
const SANDBOX_ACTIVE_KEY = "trueidle_sandbox_active_v1";
function storage() {
    try {
        return typeof localStorage !== "undefined" ? localStorage : null;
    }
    catch {
        return null;
    }
}
function slotsKey(slotId) {
    return `trueidle_save_slot_${slotId}_v1`;
}
function crcHex(text) {
    return crc32OfUtf8(text).toString(16).padStart(8, "0");
}
/** Kotlin SaveRepository.crc: CRC32 of UTF-8 bytes as 8 lowercase hex digits. */
function crc(text) {
    return crcHex(text);
}
function encodeSave(state) {
    const payload = JSON.stringify(state);
    return {
        format: exports.FORMAT,
        schema: migrations_config_1.CURRENT_SCHEMA,
        savedWallMs: state.meta.savedWallMs ?? 0,
        crc32: crcHex(payload),
        payload,
    };
}
function exportText(state) {
    return JSON.stringify(encodeSave(state));
}
function hasFutureSchema(raw) {
    try {
        const root = JSON.parse(raw);
        if (!root || root.format !== exports.FORMAT)
            return false;
        if (typeof root.schema !== "number" || root.schema <= migrations_config_1.CURRENT_SCHEMA)
            return false;
        if (typeof root.payload !== "string" || typeof root.crc32 !== "string")
            return false;
        return root.crc32 === crcHex(root.payload);
    }
    catch {
        return false;
    }
}
function looksLikeGameState(root) {
    return "player" in root || "meta" in root || "lifetime" in root;
}
/** Decode raw save text: envelope (format "true-idle") or bare legacy GameState (schema 0). */
function decodeRaw(raw) {
    if (raw == null)
        return null;
    try {
        const root = JSON.parse(raw);
        if (!root || typeof root !== "object" || Array.isArray(root))
            return null;
        if (root.format === exports.FORMAT) {
            const env = root;
            if (typeof env.schema !== "number" || env.schema > migrations_config_1.CURRENT_SCHEMA)
                return null;
            if (typeof env.payload !== "string" || env.crc32 !== crcHex(env.payload))
                return null;
            const payload = JSON.parse(env.payload);
            if (!payload || typeof payload !== "object" || Array.isArray(payload))
                return null;
            return (0, migrations_1.applyMigrations)(payload, env.schema);
        }
        if (!looksLikeGameState(root))
            return null;
        return (0, migrations_1.applyMigrations)(root, 0);
    }
    catch {
        return null;
    }
}
function writeSlot(key, value) {
    storage()?.setItem(key, value);
}
function readSlot(key) {
    try {
        return storage()?.getItem(key) ?? null;
    }
    catch {
        return null;
    }
}
/** Encode, self-verify, then rotate the old valid main slot into prev. */
function saveSave(state) {
    try {
        const raw = exportText(state);
        if (decodeRaw(raw) == null)
            return false;
        const old = readSlot(exports.SLOT);
        if (old != null && decodeRaw(old) != null)
            writeSlot(exports.PREV, old);
        writeSlot(exports.SLOT, raw);
        const slots = loadSlots();
        const id = state.meta.bootCount;
        const slot = { id, name: state.meta.playerName, lastPlayedMs: Date.now(), playerName: state.meta.playerName };
        const existing = slots.findIndex((s) => s.id === id);
        if (existing >= 0)
            slots[existing] = slot;
        else
            slots.push(slot);
        writeSlot(SLOTS_KEY, JSON.stringify(slots));
        return true;
    }
    catch {
        return false;
    }
}
function loadOutcome() {
    const main = readSlot(exports.SLOT);
    if (main != null && hasFutureSchema(main)) {
        try {
            writeSlot(exports.QUARANTINE, main);
        }
        catch {
            return { kind: "failed", reason: "SAVE_NEWER_VERSION_BACKUP_FAILED", raw: main };
        }
        return { kind: "failed", reason: "SAVE_NEWER_VERSION", raw: main };
    }
    const mainState = decodeRaw(main);
    if (mainState)
        return { kind: "ok", state: mainState };
    const prev = readSlot(exports.PREV);
    const prevState = decodeRaw(prev);
    if (prevState)
        return { kind: "recovered", state: prevState, from: exports.PREV };
    if (main == null && prev == null)
        return { kind: "empty" };
    const raw = main ?? prev;
    try {
        if (raw != null)
            writeSlot(exports.QUARANTINE, raw);
    }
    catch { /* keep the original */ }
    return { kind: "failed", reason: "SAVE_UNREADABLE", raw };
}
function loadSave() {
    const outcome = loadOutcome();
    return outcome.kind === "ok" || outcome.kind === "recovered" ? outcome.state : null;
}
// ─── Sandbox save slot (Kotlin SandboxSwitch.kt / SaveRepository) ───
// The sandbox is a completely separate slot. The normal slot is never written
// while the sandbox is active, and the sandbox slot is never written while it
// is inactive (except when the player explicitly copies the normal save).
/** Encode, self-verify, then rotate the old valid sandbox slot into its prev. */
function saveSandboxSave(state) {
    try {
        const raw = exportText(state);
        if (decodeRaw(raw) == null)
            return false;
        const old = readSlot(exports.SANDBOX_SLOT);
        if (old != null && decodeRaw(old) != null)
            writeSlot(exports.SANDBOX_PREV, old);
        writeSlot(exports.SANDBOX_SLOT, raw);
        return true;
    }
    catch {
        return false;
    }
}
function loadSandboxOutcome() {
    const main = readSlot(exports.SANDBOX_SLOT);
    if (main != null && hasFutureSchema(main)) {
        try {
            writeSlot(exports.SANDBOX_QUARANTINE, main);
        }
        catch {
            return { kind: "failed", reason: "SAVE_NEWER_VERSION_BACKUP_FAILED", raw: main };
        }
        return { kind: "failed", reason: "SAVE_NEWER_VERSION", raw: main };
    }
    const mainState = decodeRaw(main);
    if (mainState)
        return { kind: "ok", state: mainState };
    const prev = readSlot(exports.SANDBOX_PREV);
    const prevState = decodeRaw(prev);
    if (prevState)
        return { kind: "recovered", state: prevState, from: exports.SANDBOX_PREV };
    if (main == null && prev == null)
        return { kind: "empty" };
    const raw = main ?? prev;
    try {
        if (raw != null)
            writeSlot(exports.SANDBOX_QUARANTINE, raw);
    }
    catch { /* keep the original */ }
    return { kind: "failed", reason: "SAVE_UNREADABLE", raw };
}
function loadSandboxSave() {
    const outcome = loadSandboxOutcome();
    return outcome.kind === "ok" || outcome.kind === "recovered" ? outcome.state : null;
}
/** Mirrors Kotlin `sandboxRepo.exists()`: true even when the file is unreadable. */
function sandboxSaveExists() {
    return readSlot(exports.SANDBOX_SLOT) != null
        || readSlot(exports.SANDBOX_PREV) != null
        || readSlot(exports.SANDBOX_QUARANTINE) != null;
}
function deleteSandboxSave() {
    try {
        const s = storage();
        if (!s)
            return false;
        for (const key of [exports.SANDBOX_SLOT, exports.SANDBOX_PREV, exports.SANDBOX_QUARANTINE])
            s.removeItem(key);
        return true;
    }
    catch {
        return false;
    }
}
/** Kotlin profileStore.isSandbox(): remembers which slot was active across reloads. */
function isSandboxActive() {
    return readSlot(SANDBOX_ACTIVE_KEY) === "1";
}
function setSandboxActive(active) {
    try {
        const s = storage();
        if (!s)
            return;
        if (active)
            s.setItem(SANDBOX_ACTIVE_KEY, "1");
        else
            s.removeItem(SANDBOX_ACTIVE_KEY);
    }
    catch {
        // Storage may be unavailable in a private or restricted context.
    }
}
/** Autosave/pagehide target: sandbox while active, normal slot otherwise. */
function saveActiveState(state) {
    return isSandboxActive() ? saveSandboxSave(state) : saveSave(state);
}
/**
 * Boot loader: resumes the sandbox if it was active, otherwise the normal slot.
 * A sandbox that cannot be read falls back to the normal save instead of
 * trapping the player in a broken slot (Kotlin loadBootState).
 */
function loadActiveOutcome() {
    if (isSandboxActive()) {
        const outcome = loadSandboxOutcome();
        if (outcome.kind === "ok" || outcome.kind === "recovered")
            return outcome;
        setSandboxActive(false);
    }
    return loadOutcome();
}
function loadSlots() {
    try {
        const raw = readSlot(SLOTS_KEY);
        return raw ? JSON.parse(raw) : [];
    }
    catch {
        return [];
    }
}
function importSave(json) {
    const state = decodeRaw(json);
    if (!state)
        return null;
    state.meta.bootCount = (state.meta.bootCount ?? 0) + 1;
    const slots = loadSlots();
    slots.push({ id: state.meta.bootCount, name: state.meta.playerName, lastPlayedMs: Date.now(), playerName: state.meta.playerName });
    writeSlot(SLOTS_KEY, JSON.stringify(slots));
    return state;
}
/** Export the live engine state (not the stored slot), matching Kotlin exportText(state). */
function exportSave(state) {
    try {
        const live = state ?? loadSave();
        if (!live)
            return null;
        return exportText(live);
    }
    catch {
        return null;
    }
}
function clearSave() {
    try {
        const s = storage();
        if (!s)
            return false;
        for (const key of [exports.SLOT, exports.PREV, exports.QUARANTINE, SLOTS_KEY])
            s.removeItem(key);
        return true;
    }
    catch {
        return false;
    }
}
function ensureEnvelope(parsed) {
    if (!parsed || typeof parsed !== "object")
        return null;
    const p = parsed;
    if (p.format === exports.FORMAT && typeof p.payload === "string" && typeof p.crc32 === "string") {
        return p;
    }
    if (p.format === exports.FORMAT && typeof p.payload_json === "string") {
        // Accept the earlier TS/Rust dev envelope shape and normalize it.
        return {
            format: exports.FORMAT,
            schema: Number(p.schema ?? migrations_config_1.CURRENT_SCHEMA),
            savedWallMs: Number(p.saved_wall_ms ?? 0),
            crc32: crcHex(p.payload_json),
            payload: p.payload_json,
        };
    }
    if (typeof p.state !== "object" || p.state == null)
        return null;
    const payload = JSON.stringify(p.state);
    return { format: exports.FORMAT, schema: migrations_config_1.CURRENT_SCHEMA, savedWallMs: 0, crc32: crcHex(payload), payload };
}
function isValidEnvelope(envelope) {
    return crcOk(envelope) && schemaOk(envelope) && envelope.format === exports.FORMAT;
}
function crcOk(envelope) {
    return envelope.crc32 === crcHex(envelope.payload);
}
// IEEE CRC-32 over UTF-8 bytes, matching Kotlin java.util.zip.CRC32 and the Rust codec.
function crc32OfUtf8(text) {
    const bytes = new TextEncoder().encode(text);
    let crc = 0xffffffff >>> 0;
    for (let i = 0; i < bytes.length; i++) {
        crc ^= bytes[i];
        for (let j = 0; j < 8; j++) {
            if ((crc & 1) !== 0) {
                crc = (crc >>> 1) ^ 0xedb88320;
            }
            else {
                crc = crc >>> 1;
            }
        }
    }
    return (crc ^ 0xffffffff) >>> 0;
}
function schemaOk(envelope) {
    return envelope.schema === migrations_config_1.CURRENT_SCHEMA;
}
function decodeSave(envelope) {
    if (!crcOk(envelope) || !schemaOk(envelope) || envelope.format !== exports.FORMAT)
        return null;
    try {
        return JSON.parse(envelope.payload);
    }
    catch {
        return null;
    }
}
exports.SAVE_MIGRATION_NOTE = "schema 1 envelope; bare legacy payloads migrate old block keys (schema 0 -> 1 partial)";
