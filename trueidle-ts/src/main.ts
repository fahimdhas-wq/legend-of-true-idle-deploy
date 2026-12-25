// ─── TrueIdle Wegame — web entry point ───

import { Engine } from "./engine/Engine";
import { GameUI } from "./ui/GameUI";
import { loadOutcome, saveSave } from "./save/adapter";
import { reconcileDefaults } from "./engine/Defaults";
import { sanitizeState } from "./core/StateSanitizer";

const engine = new Engine();

function applySaveOutcome(): void {
  const outcome = loadOutcome();
  if (outcome.kind === "ok" || outcome.kind === "recovered") {
    outcome.state = sanitizeState(outcome.state);
    reconcileDefaults(outcome.state);
    engine.loadState(outcome.state);
    engine.resume();
  } else if (outcome.kind === "failed") {
    console.warn("Save load failed:", outcome.reason);
  }
}
applySaveOutcome();

const ui = new GameUI(engine);
engine.start();

function autosaveIntervalMs(): number {
  const s = engine.getState();
  let sec = Math.max(10, Math.min(300, s.automation.autosaveIntervalSec || 30));
  if (s.automation.batterySaverEnabled) sec *= 2;
  return sec * 1000;
}

function saveNow(): void {
  try {
    saveSave(engine.getState());
  } catch (e) {
    void e;
  }
}

let lastFrame = performance.now();
let lastRender = 0;
let lastSave = Date.now();

function loop(now: number): void {
  const dt = Math.min(1000, Math.max(0, now - lastFrame));
  lastFrame = now;
  engine.tick(dt);
  if (now - lastSave >= autosaveIntervalMs()) {
    lastSave = now;
    saveNow();
  }
  if (now - lastRender >= 50) {
    lastRender = now;
    ui.render(engine.getState());
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Save on close/hide and re-anchor the clock on return (Kotlin resume).
window.addEventListener("pagehide", saveNow);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    saveNow();
  } else {
    engine.resume();
    lastFrame = performance.now();
  }
});
