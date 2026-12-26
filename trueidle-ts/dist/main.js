// ─── TrueIdle Wegame — web entry point ───
import "./style.css";
import { Engine } from "./engine/Engine";
import { GameUI } from "./ui/GameUI";
import "./ui/port-fixes.css";
import "./ui/screens/port-screens.css";
import "./ui/kotlin-mobile.css";
import { loadActiveOutcome, saveActiveState } from "./save/adapter";
import { reconcileDefaults } from "./engine/Defaults";
import { sanitizeState } from "./core/StateSanitizer";
import { playSound } from "./ui/audio/AudioEngine";
import { tapHaptic } from "./ui/motion/TapHaptics";
import { resolveMotionEnvironment } from "./ui/motion/MotionEnvironment";
const engine = new Engine();
function applySaveOutcome() {
    const outcome = loadActiveOutcome();
    if (outcome.kind === "ok" || outcome.kind === "recovered") {
        outcome.state = sanitizeState(outcome.state);
        reconcileDefaults(outcome.state);
        engine.loadState(outcome.state);
        engine.resume();
    }
    else if (outcome.kind === "failed") {
        console.warn("Save load failed:", outcome.reason);
    }
}
applySaveOutcome();
const ui = new GameUI(engine);
engine.start();
// Kotlin AudioEngine: play procedural SFX for UI taps and navigation.
// The saved mix is read from the live state on every tap, so settings apply at once.
function soundForClick(target) {
    const tab = target.closest("[data-tab]")?.getAttribute("data-tab");
    if (tab) {
        const nav = {
            combat: "NAV_COMBAT",
            training: "NAV_TRAINING",
            class: "NAV_CLASS",
            stats: "NAV_STATS",
            inventory: "NAV_ARSENAL",
            settings: "NAV_SETTINGS",
        };
        return nav[tab] ?? "UI_TAP";
    }
    if (target.closest("[data-boot-enter], [data-boot-guest]"))
        return "BOOT_LOGIN";
    const navDir = target.closest("[data-combat-nav]")?.getAttribute("data-combat-nav");
    if (navDir === "1")
        return "FLOOR_STEP_NEXT";
    if (navDir === "-1")
        return "FLOOR_STEP_BACK";
    if (target.closest("[data-combat-auto]"))
        return "AUTO_ENGAGE";
    const action = target.closest("[data-action]")?.getAttribute("data-action") ?? "";
    if (action.startsWith("toggle-") || action.startsWith("set-") || action === "apply-power-profile") {
        return "SETTING_TOGGLE";
    }
    if (action.includes("claim"))
        return "REWARD_CLAIM";
    return "UI_TAP";
}
document.addEventListener("click", (ev) => {
    const clickTarget = ev.target instanceof Element ? ev.target : null;
    const el = clickTarget?.closest("button, [data-tab], [role='button']");
    if (!el)
        return;
    const state = engine.getState();
    const auto = state.automation;
    // Kotlin hapticClickable: gated by the haptics setting, reduced motion and battery saver.
    const motionEnv = resolveMotionEnvironment({
        reducedMotion: auto.reducedMotion,
        animationScale: Math.max(0.25, auto.animationSpeedPct / 100),
        screenShakeEnabled: auto.screenShakeEnabled,
        hapticsEnabled: auto.hapticsEnabled,
        batterySaver: auto.batterySaverEnabled,
    });
    tapHaptic(motionEnv.hapticsEnabled && !motionEnv.reducedMotion);
    const effect = soundForClick(el);
    playSound({
        enabled: auto.soundEnabled,
        masterPct: auto.masterVolumePct,
        sfxPct: auto.sfxVolumePct,
        celebrations: auto.celebrationSoundsEnabled,
    }, effect, true, effect === "CELEBRATION");
});
function autosaveIntervalMs() {
    const s = engine.getState();
    let sec = Math.max(10, Math.min(300, s.automation.autosaveIntervalSec || 30));
    if (s.automation.batterySaverEnabled)
        sec *= 2;
    return sec * 1000;
}
function saveNow() {
    try {
        saveActiveState(engine.snapshotForSave());
    }
    catch (e) {
        void e;
    }
}
// Kotlin GameViewModel.runLoop: fixed 250 ms simulation steps, at most 8 per frame.
const STEP_MS = 250;
const MAX_STEPS = 8;
let lastFrame = performance.now();
let accumulated = 0;
let lastRender = 0;
let lastSave = Date.now();
// The UI is rebuilt with innerHTML on every render. If the DOM is replaced
// between mouse-down and mouse-up, the browser drops the click. Pause periodic
// renders while a pointer is down and briefly after it is released.
let pointerIsDown = false;
let pointerReleaseAt = 0;
let lastReducedMotion = false;
document.addEventListener("pointerdown", () => { pointerIsDown = true; }, true);
const endPointer = () => { pointerIsDown = false; pointerReleaseAt = performance.now(); };
document.addEventListener("pointerup", endPointer, true);
document.addEventListener("pointercancel", endPointer, true);
window.addEventListener("blur", endPointer);
function loop(now) {
    const delta = Math.max(0, now - lastFrame);
    lastFrame = now;
    accumulated += Math.min(delta, STEP_MS * MAX_STEPS);
    const state = engine.getState();
    // Apply the player's reduced-motion setting to CSS transitions and animations.
    const motionEnv = resolveMotionEnvironment({
        reducedMotion: state.automation.reducedMotion,
        animationScale: Math.max(0.25, state.automation.animationSpeedPct / 100),
        screenShakeEnabled: state.automation.screenShakeEnabled,
        hapticsEnabled: state.automation.hapticsEnabled,
        batterySaver: state.automation.batterySaverEnabled,
    });
    if (motionEnv.reducedMotion !== lastReducedMotion) {
        lastReducedMotion = motionEnv.reducedMotion;
        document.documentElement.classList.toggle("reduced-motion", motionEnv.reducedMotion);
    }
    // Match Kotlin: do not simulate on the login screen, and suspend ticks while
    // an offline report is waiting to be claimed.
    if (!state.meta.hasCompletedBootSequence || state.pendingOfflineLoot) {
        accumulated = 0;
    }
    else {
        let executed = 0;
        while (accumulated >= STEP_MS && executed < MAX_STEPS) {
            engine.tick(STEP_MS / 1000);
            accumulated -= STEP_MS;
            executed++;
        }
        if (executed >= MAX_STEPS)
            accumulated = 0;
    }
    if (now - lastSave >= autosaveIntervalMs()) {
        lastSave = now;
        saveNow();
    }
    // Never tear down the boot/login screen while the player is interacting
    // with it. Every completed boot re-renders through GameUI's own callbacks.
    if (!state.meta.hasCompletedBootSequence) {
        requestAnimationFrame(loop);
        return;
    }
    // Keep the offline report DOM stable until the player claims it. Its contents
    // do not change while waiting, and a stable DOM makes the claim button reliable.
    const lootDialogOpen = !!state.pendingOfflineLoot
        && !!document.querySelector("[data-offline-loot-dialog]");
    const pointerBusy = pointerIsDown || (performance.now() - pointerReleaseAt) < 250;
    const active = document.activeElement;
    const isTyping = active instanceof HTMLInputElement
        || active instanceof HTMLTextAreaElement
        || active instanceof HTMLSelectElement;
    if (!lootDialogOpen && !pointerBusy && !isTyping && now - lastRender >= 50) {
        lastRender = now;
        ui.render(state);
    }
    requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
// Save on close/hide and re-anchor the clock on return (Kotlin resume).
window.addEventListener("pagehide", saveNow);
document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
        saveNow();
    }
    else {
        engine.resume();
        lastFrame = performance.now();
        accumulated = 0;
    }
});
