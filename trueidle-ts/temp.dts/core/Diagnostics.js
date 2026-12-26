// Diagnostics.ts — TS port of Kotlin core/Diagnostics.kt.
// Bounded in-memory diagnostics ring + uncaught error capture for telemetry export.
const CAPACITY = 200;
const entries = [];
let crash = null;
let installed = false;
function renderCrash(source, error) {
    if (error instanceof Error) {
        return `[${source}] ${error.name}: ${error.message}\n${error.stack ?? ""}`;
    }
    return `[${source}] ${String(error)}`;
}
export const Diagnostics = {
    /** Record a log line into the bounded ring. */
    record(tag, message, error) {
        let line = `${tag}: ${message}`;
        if (error !== undefined && error !== null) {
            const name = error instanceof Error ? error.name : typeof error;
            line += ` [${name}]`;
        }
        entries.push(line);
        while (entries.length > CAPACITY)
            entries.shift();
    },
    /** Install a window error handler once (previous handler is preserved by the browser). */
    installUncaughtHandler() {
        if (installed)
            return;
        installed = true;
        if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
            window.addEventListener("error", (event) => {
                crash = renderCrash("window.error", event.error ?? event.message);
            });
            window.addEventListener("unhandledrejection", (event) => {
                crash = renderCrash("unhandledrejection", event.reason);
            });
        }
    },
    /** The captured crash, if any. */
    lastCrash() {
        return crash;
    },
    /** Text block for the diagnostics export. Empty when nothing was ever recorded. */
    dump() {
        if (entries.length === 0 && crash == null)
            return "";
        const lines = ["DEVICE DIAGNOSTICS (" + entries.length + " RECENT LINES):"];
        for (const e of entries)
            lines.push("- " + e);
        if (crash != null) {
            lines.push("LAST UNCAUGHT:");
            lines.push(crash);
        }
        return lines.join("\n") + "\n";
    },
    /** Clear the buffer and captured crash (test seam). */
    reset() {
        entries.length = 0;
        crash = null;
    },
    get size() {
        return entries.length;
    },
};
export function record(tag, message, error) {
    Diagnostics.record(tag, message, error);
}
export function installUncaughtHandler() {
    Diagnostics.installUncaughtHandler();
}
export function lastCrash() {
    return Diagnostics.lastCrash();
}
export function dump() {
    return Diagnostics.dump();
}
export function reset() {
    Diagnostics.reset();
}
