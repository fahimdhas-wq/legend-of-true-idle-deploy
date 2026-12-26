// BootLoginScreen.ts — TypeScript port of kotlin-reference/ui/screens/BootLoginScreen.kt
// and the boot overlays it renders from BootOverlays.kt / SplashChrome.kt.
//
// Flow: diagnostics (timed reveal, skippable) -> identity card. Pressing LOGIN (or Enter)
// validates and immediately reports the name through onBootComplete. Guest quick start
// reports the Kotlin fallback identity ("Hero"). Boot never finishes without a press.
//
// Self-contained visuals live in ./boot/boot.css; GameUI owns save/state mutation.

/// <reference types="vite/client" />
import "./boot/boot.css";
import { colors } from "../theme";
import { dragonSlayerSplashBackdropHTML } from "../components/DragonSlayerSplashBackdrop";

export interface BootLoginScreenProps {
  scanlinesEnabled: boolean;
  particlesEnabled: boolean;
  soundEnabled: boolean;
  hasCompletedBootSequence: boolean;
}

const MAX_PLAYER_NAME_LENGTH = 20;
const GUEST_PLAYER_NAME = "Hero";
const BOOT_LOG_STEP_MS = 240;
const BOOT_SETTLE_MS = 480;
const BOOT_PROGRESS_MS = 1080;
const NAME_FOCUS_DELAY_MS = 180;

interface BootLogLine {
  readonly message: string;
  readonly state: "TERMINATED" | "OK" | "STABLE" | "READY";
}

const BOOT_LOGS: readonly BootLogLine[] = [
  { message: "TARGET: APEX SIEGE-TITAN", state: "TERMINATED" },
  { message: "CORE THERMAL CONTAINMENT", state: "OK" },
  { message: "OPERATIVE RIG & DRONES", state: "STABLE" },
  { message: "SECTOR-01 UPLINK", state: "READY" },
];

type BootStage = "diagnostics" | "identify";

interface BootRuntimeState {
  stage: BootStage;
  playerName: string;
  error: string;
  revealedLogs: number;
  progress: number;
  completed: boolean;
}

const bootState: BootRuntimeState = {
  stage: "diagnostics",
  playerName: "",
  error: "",
  revealedLogs: 0,
  progress: 0,
  completed: false,
};

function resetBootState(): void {
  bootState.stage = "diagnostics";
  bootState.playerName = "";
  bootState.error = "";
  bootState.revealedLogs = 0;
  bootState.progress = 0;
  bootState.completed = false;
}

/** Mirrors Kotlin clipPlayerName: strip ISO control characters, trim, cap at 20 UTF-16 units. */
export function clipPlayerName(raw: string): string {
  let cleaned = "";
  for (const ch of raw) {
    const code = ch.codePointAt(0) ?? 0;
    const isIsoControl = code <= 0x1f || (code >= 0x7f && code <= 0x9f);
    if (!isIsoControl) cleaned += ch;
  }
  cleaned = cleaned.trim();
  let clipped = cleaned.slice(0, MAX_PLAYER_NAME_LENGTH);
  if (clipped.length > 0) {
    const last = clipped.charCodeAt(clipped.length - 1);
    // Do not leave a high surrogate without its pair at the cap.
    if (last >= 0xd800 && last <= 0xdbff) clipped = clipped.slice(0, -1);
  }
  return clipped;
}

function escapeHTML(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function bootLogsHTML(revealed: number): string {
  return BOOT_LOGS.map((log, index) => {
    const isRevealed = index < revealed;
    const isLatest = index === revealed - 1;
    return `
      <div class="boot-log${isLatest ? " is-highlight" : ""}" data-boot-log="${index}"${isRevealed ? "" : " hidden"}>
        <span class="boot-log-mark" aria-hidden="true"></span>
        <span class="boot-log-msg">${escapeHTML(log.message)}</span>
        <span class="boot-log-state">${escapeHTML(log.state)}</span>
      </div>`;
  }).join("");
}

function bootSegmentsHTML(): string {
  let cells = "";
  for (let i = 0; i < 24; i++) cells += `<span class="boot-seg" data-boot-seg="${i}"></span>`;
  return cells;
}

function bootParticlesHTML(): string {
  // Deterministic pixel flecks rising through the sector haze. Values are CSS custom
  // properties so the animation stays in the stylesheet.
  const particles: ReadonlyArray<readonly [number, number, number, number]> = [
    [6, 9, 0, 2], [15, 13, 3, 1], [23, 11, 6, 2], [31, 16, 1, 1],
    [42, 10, 7, 2], [51, 14, 4, 1], [60, 12, 9, 2], [69, 17, 2, 1],
    [78, 11, 5, 2], [86, 15, 8, 1], [93, 13, 3, 2], [37, 18, 10, 1],
  ];
  return particles.map(([x, duration, delay, size]) =>
    `<span class="boot-particle" style="--boot-x:${x}%;--boot-duration:${duration}s;--boot-delay:-${delay}s;--boot-size:${size}px"></span>`
  ).join("");
}

function tacticalHeaderHTML(
  sectorCode: string,
  title: string,
  statusLabel: string
): string {
  let wave = "";
  for (let i = 0; i < 8; i++) wave += `<i style="--boot-bar:${i}"></i>`;
  return `
    <div class="boot-tac-head">
      <div class="boot-tac-main">
        <span class="boot-tac-mark" aria-hidden="true"></span>
        <div class="boot-tac-copy">
          <span class="boot-tac-sector">${escapeHTML(sectorCode)}</span>
          <span class="boot-tac-title">${escapeHTML(title)}</span>
        </div>
      </div>
      <div class="boot-tac-side">
        <span class="boot-wave" aria-hidden="true">${wave}</span>
        <span class="boot-status-tag">${escapeHTML(statusLabel)}</span>
      </div>
    </div>
    <div class="boot-tac-rule" aria-hidden="true"></div>`;
}

export function bootLoginScreenHTML(props: BootLoginScreenProps): string {
  if (!props.hasCompletedBootSequence && bootState.completed) {
    resetBootState();
  }

  const stage = bootState.stage;
  const soundOn = props.soundEnabled;
  const identifyHidden = stage === "identify" ? "" : " hidden";
  const diagnosticsHidden = stage === "diagnostics" ? "" : " hidden";
  const errorMarkup = bootState.error
    ? `<div class="boot-name-error" data-boot-name-error role="alert">${escapeHTML(bootState.error)}</div>`
    : `<div class="boot-name-error" data-boot-name-error role="alert" hidden></div>`;

  return `
    <div
      class="boot-login${props.scanlinesEnabled ? " boot-scanlines" : ""}${props.particlesEnabled ? " boot-particles" : ""}"
      data-boot-root
      data-boot-stage="${stage}"
      data-boot-sound-enabled="${soundOn ? "true" : "false"}"
    >
      <div class="boot-backdrop" aria-hidden="true">
        <div class="boot-sky"></div>
        <div class="boot-horizon"></div>
        <div class="boot-grid"></div>
        ${props.particlesEnabled ? `<div class="boot-particle-field">${bootParticlesHTML()}</div>` : ""}
        <div class="boot-vignette"></div>
      </div>

      <div class="boot-frame">
        <header class="boot-top">
          <div class="boot-crest">
            <div class="boot-crest-emblem" aria-hidden="true">
              <span class="boot-crest-diamond"></span>
            </div>
            <div class="boot-crest-copy">
              <div class="boot-crest-tag">
                <span class="boot-dot" aria-hidden="true"></span>
                <span>SEC-01 // APEX PROTOCOL</span>
              </div>
              <div class="boot-crest-title">TRUE IDLE</div>
              <div class="boot-crest-subtitle">SPEC-OPS IDLE RPG</div>
            </div>
          </div>
          <div class="boot-top-actions">
            <button
              type="button"
              class="boot-sound${soundOn ? " is-on" : ""}"
              data-boot-sound
              data-boot-sound-enabled="${soundOn ? "true" : "false"}"
              aria-pressed="${soundOn ? "true" : "false"}"
              aria-label="Toggle sound effects"
              title="Toggle sound effects"
            >
              <span class="boot-eq" aria-hidden="true"><i></i><i></i><i></i></span>
              <span data-boot-sound-label>${soundOn ? "SFX" : "MUTE"}</span>
            </button>
            <div class="boot-uplink">
              <span class="boot-dot" aria-hidden="true"></span>
              <span>UPLINK LIVE</span>
            </div>
          </div>
        </header>

        <div class="boot-top-notch" aria-hidden="true"></div>

        <main class="boot-card">
          <div class="boot-card-rail" aria-hidden="true"></div>

          <section class="boot-panel boot-panel-diagnostics is-accent-neon" data-boot-panel="diagnostics"${diagnosticsHidden}>
            ${tacticalHeaderHTML("SEC-01 // SYSTEM BOOT", "SECTOR DIAGNOSTICS", "SYNC")}
            <div class="boot-logs" data-boot-logs>
              ${bootLogsHTML(bootState.revealedLogs)}
            </div>
            <div class="boot-progress-row">
              <div class="boot-caret-line">
                <span>CALIBRATING SECTOR-01</span>
                <span class="boot-caret" aria-hidden="true">▌</span>
              </div>
              <span class="boot-percent" data-boot-percent>${Math.round(bootState.progress * 100)}%</span>
            </div>
            <div class="boot-segbar" data-boot-segbar aria-hidden="true">${bootSegmentsHTML()}</div>
            <div class="boot-panel-actions">
              <button type="button" class="boot-skip" data-boot-skip>SKIP &gt;&gt;</button>
            </div>
          </section>

          <section class="boot-panel boot-panel-identify is-accent-gold" data-boot-panel="identify"${identifyHidden}>
            ${tacticalHeaderHTML("SEC-01 // OPERATIVE AUTH", "IDENTIFY YOURSELF", "AUTH")}
            <p class="boot-identify-desc">Enter the name your player will be known by in the sector.</p>
            <div class="boot-name-field">
              <span class="boot-prompt" aria-hidden="true">&gt;</span>
              <input
                class="boot-name-input"
                data-boot-name
                type="text"
                value="${escapeHTML(bootState.playerName)}"
                placeholder="${escapeHTML(GUEST_PLAYER_NAME.toUpperCase())}"
                maxlength="${MAX_PLAYER_NAME_LENGTH}"
                autocomplete="off"
                autocapitalize="characters"
                spellcheck="false"
                aria-label="Operative callsign"
                aria-describedby="bootNameCount"
              />
              <span class="boot-count" id="bootNameCount" data-boot-name-count>${bootState.playerName.length}/${MAX_PLAYER_NAME_LENGTH}</span>
            </div>
            ${errorMarkup}
            <div class="boot-meta-row">
              <span>NODE: LOCAL SAVE</span>
              <span class="boot-meta-neon">HANDSHAKE ENCRYPTED</span>
            </div>
            <button type="button" class="boot-button boot-button-primary" data-boot-enter>LOGIN</button>
            <div class="boot-or" aria-hidden="true">
              <span></span><em>OR</em><span></span>
            </div>
            <button type="button" class="boot-button boot-button-gold" data-boot-guest>GUEST QUICK START · ${GUEST_PLAYER_NAME.toUpperCase()}</button>
          </section>
        </main>

        <div class="boot-foot">
          <span>SEC-01 // APEX PROTOCOL</span>
          <span aria-hidden="true">TRUE IDLE</span>
        </div>
      </div>
    </div>`;
}

// --- live binding ---------------------------------------------------------

let bootProgressFrame: number | null = null;
let bootTimers: number[] = [];

function clearBootTimers(): void {
  for (const timer of bootTimers) window.clearTimeout(timer);
  bootTimers = [];
  if (bootProgressFrame !== null) {
    window.cancelAnimationFrame(bootProgressFrame);
    bootProgressFrame = null;
  }
}

function query<T extends HTMLElement>(root: HTMLElement, selector: string): T | null {
  return root.querySelector<T>(selector);
}

function syncLogs(root: HTMLElement): void {
  const rows = root.querySelectorAll<HTMLElement>("[data-boot-log]");
  rows.forEach((row) => {
    const index = Number(row.dataset.bootLog ?? "-1");
    row.hidden = index >= bootState.revealedLogs;
    row.classList.toggle("is-highlight", index === bootState.revealedLogs - 1);
  });
}

function syncProgressUI(root: HTMLElement): void {
  const segments = root.querySelectorAll<HTMLElement>("[data-boot-seg]");
  const filled = Math.round(Math.min(1, Math.max(0, bootState.progress)) * segments.length);
  segments.forEach((segment, index) => {
    segment.classList.toggle("is-on", index < filled);
    segment.classList.toggle("is-tip", index === filled - 1 && filled > 0 && filled < segments.length);
  });
  const percent = query<HTMLElement>(root, "[data-boot-percent]");
  if (percent) percent.textContent = `${Math.round(bootState.progress * 100)}%`;
}

function syncNameUI(root: HTMLElement): void {
  const input = query<HTMLInputElement>(root, "[data-boot-name]");
  const count = query<HTMLElement>(root, "[data-boot-name-count]");
  const error = query<HTMLElement>(root, "[data-boot-name-error]");
  if (input && input.value !== bootState.playerName) input.value = bootState.playerName;
  if (count) count.textContent = `${bootState.playerName.length}/${MAX_PLAYER_NAME_LENGTH}`;
  if (error) {
    error.textContent = bootState.error;
    error.hidden = bootState.error.length === 0;
  }
  const field = query<HTMLElement>(root, ".boot-name-field");
  if (field) field.classList.toggle("is-error", bootState.error.length > 0);
  if (input) input.setAttribute("aria-invalid", bootState.error.length > 0 ? "true" : "false");
}

function applyStage(root: HTMLElement, stage: BootStage): void {
  bootState.stage = stage;
  root.dataset.bootStage = stage;
  root.querySelectorAll<HTMLElement>("[data-boot-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.bootPanel !== stage;
  });
  syncLogs(root);
  syncProgressUI(root);
  syncNameUI(root);
}

function focusNameInput(root: HTMLElement): void {
  const input = query<HTMLInputElement>(root, "[data-boot-name]");
  if (input) input.focus();
}

function startProgressAnimation(root: HTMLElement): void {
  if (bootState.stage !== "diagnostics") return;
  const duration = prefersReducedMotion() ? 240 : BOOT_PROGRESS_MS;
  const startValue = Math.max(0, Math.min(1, bootState.progress));
  if (startValue >= 1) {
    syncProgressUI(root);
    return;
  }
  const startedAt = performance.now();
  const tick = (now: number): void => {
    if (!root.isConnected || bootState.stage !== "diagnostics") {
      bootProgressFrame = null;
      return;
    }
    const t = Math.min(1, (now - startedAt) / duration);
    bootState.progress = startValue + (1 - startValue) * t;
    syncProgressUI(root);
    if (t < 1) {
      bootProgressFrame = window.requestAnimationFrame(tick);
    } else {
      bootProgressFrame = null;
    }
  };
  bootProgressFrame = window.requestAnimationFrame(tick);
}

function startDiagnostics(root: HTMLElement): void {
  if (bootState.stage !== "diagnostics") return;
  startProgressAnimation(root);

  if (bootState.revealedLogs < 1) {
    bootState.revealedLogs = 1;
    syncLogs(root);
  }
  const nextIndex = bootState.revealedLogs;
  for (let index = nextIndex; index < BOOT_LOGS.length; index++) {
    bootTimers.push(window.setTimeout(() => {
      if (bootState.stage !== "diagnostics" || !root.isConnected) return;
      bootState.revealedLogs = index + 1;
      syncLogs(root);
    }, BOOT_LOG_STEP_MS * (index - nextIndex + 1)));
  }
  const remainingLogs = Math.max(0, BOOT_LOGS.length - nextIndex);
  const settle = BOOT_LOG_STEP_MS * remainingLogs + BOOT_SETTLE_MS;
  bootTimers.push(window.setTimeout(() => {
    if (bootState.stage !== "diagnostics" || !root.isConnected) return;
    bootState.progress = 1;
    applyStage(root, "identify");
    bootTimers.push(window.setTimeout(() => {
      if (bootState.stage === "identify" && root.isConnected) focusNameInput(root);
    }, prefersReducedMotion() ? 40 : NAME_FOCUS_DELAY_MS));
  }, settle));
}

export function bindBootLogin(
  container: HTMLElement | null,
  props: {
    scanlinesEnabled: boolean;
    particlesEnabled: boolean;
    soundEnabled: boolean;
    onToggleSound: () => void;
    onBootComplete: (name: string) => void;
  }
): void {
  if (!container) return;
  const root = container.querySelector<HTMLElement>("[data-boot-root]");
  if (!root) return;

  clearBootTimers();
  applyStage(root, bootState.stage);

  const soundButton = query<HTMLButtonElement>(root, "[data-boot-sound]");
  if (soundButton) {
    soundButton.onclick = () => {
      const next = soundButton.dataset.bootSoundEnabled !== "true";
      soundButton.dataset.bootSoundEnabled = next ? "true" : "false";
      soundButton.setAttribute("aria-pressed", next ? "true" : "false");
      soundButton.classList.toggle("is-on", next);
      const label = query<HTMLElement>(root, "[data-boot-sound-label]");
      if (label) label.textContent = next ? "SFX" : "MUTE";
      props.onToggleSound();
    };
  }

  const input = query<HTMLInputElement>(root, "[data-boot-name]");
  if (input) {
    input.value = bootState.playerName;
    input.oninput = () => {
      bootState.playerName = clipPlayerName(input.value);
      if (input.value !== bootState.playerName) input.value = bootState.playerName;
      bootState.error = "";
      syncNameUI(root);
    };
    input.onkeydown = (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      confirmName(root, props.onBootComplete);
    };
  }

  const skipButton = query<HTMLButtonElement>(root, "[data-boot-skip]");
  if (skipButton) {
    skipButton.onclick = () => {
      if (bootState.stage !== "diagnostics") return;
      clearBootTimers();
      bootState.progress = 1;
      applyStage(root, "identify");
      bootTimers.push(window.setTimeout(() => {
        if (bootState.stage === "identify" && root.isConnected) focusNameInput(root);
      }, prefersReducedMotion() ? 40 : NAME_FOCUS_DELAY_MS));
    };
  }

  const enterButton = query<HTMLButtonElement>(root, "[data-boot-enter]");
  if (enterButton) {
    enterButton.onclick = () => confirmName(root, props.onBootComplete);
  }

  const guestButton = query<HTMLButtonElement>(root, "[data-boot-guest]");
  if (guestButton) {
    guestButton.onclick = () => {
      if (bootState.completed) return;
      bootState.playerName = GUEST_PLAYER_NAME;
      bootState.error = "";
      bootState.completed = true;
      props.onBootComplete(GUEST_PLAYER_NAME);
    };
  }

  if (bootState.stage === "diagnostics") {
    startDiagnostics(root);
  } else {
    const active = document.activeElement;
    const inside = active instanceof HTMLElement && root.contains(active);
    if (!inside) {
      bootTimers.push(window.setTimeout(() => {
        if (bootState.stage === "identify" && root.isConnected) focusNameInput(root);
      }, 0));
    }
  }
}

function confirmName(root: HTMLElement, onBootComplete: (name: string) => void): void {
  if (bootState.completed) return;
  const input = query<HTMLInputElement>(root, "[data-boot-name]");
  const name = clipPlayerName(input ? input.value : bootState.playerName);
  if (name.length === 0) {
    bootState.error = "NAME REQUIRED";
    syncNameUI(root);
    if (input) input.focus();
    return;
  }
  bootState.playerName = name;
  bootState.error = "";
  syncNameUI(root);
  bootState.completed = true;
  onBootComplete(name);
}  ${dragonSlayerSplashBackdropHTML({width:1280,height:720})}
  `;
}otLoginScreen.ts — TypeScript port of kotlin-reference/ui/screens/BootLoginScreen.kt
// and the boot overlays it renders from BootOverlays.kt / SplashChrome.kt.
//
// Flow: diagnostics (timed reveal, skippable) -> identity card. Pressing LOGIN (or Enter)
// validates and immediately reports the name through onBootComplete. Guest quick start
// reports the Kotlin fallback identity ("Hero"). Boot never finishes without a press.
//
// Self-contained visuals live in ./boot/boot.css; GameUI owns save/state mutation.

/// <reference types="vite/client" />
import "./boot/boot.css";
import { colors } from "../theme";
import { dragonSlayerSplashBackdropHTML } from "../components/DragonSlayerSplashBackdrop";

export interface BootLoginScreenProps {
  scanlinesEnabled: boolean;
  particlesEnabled: boolean;
  soundEnabled: boolean;
  hasCompletedBootSequence: boolean;
}

const MAX_PLAYER_NAME_LENGTH = 20;
const GUEST_PLAYER_NAME = "Hero";
const BOOT_LOG_STEP_MS = 240;
const BOOT_SETTLE_MS = 480;
const BOOT_PROGRESS_MS = 1080;
const NAME_FOCUS_DELAY_MS = 180;

interface BootLogLine {
  readonly message: string;
  readonly state: "TERMINATED" | "OK" | "STABLE" | "READY";
}

const BOOT_LOGS: readonly BootLogLine[] = [
  { message: "TARGET: APEX SIEGE-TITAN", state: "TERMINATED" },
  { message: "CORE THERMAL CONTAINMENT", state: "OK" },
  { message: "OPERATIVE RIG & DRONES", state: "STABLE" },
  { message: "SECTOR-01 UPLINK", state: "READY" },
];

type BootStage = "diagnostics" | "identify";

interface BootRuntimeState {
  stage: BootStage;
  playerName: string;
  error: string;
  revealedLogs: number;
  progress: number;
  completed: boolean;
}

const bootState: BootRuntimeState = {
  stage: "diagnostics",
  playerName: "",
  error: "",
  revealedLogs: 0,
  progress: 0,
  completed: false,
};

function resetBootState(): void {
  bootState.stage = "diagnostics";
  bootState.playerName = "";
  bootState.error = "";
  bootState.revealedLogs = 0;
  bootState.progress = 0;
  bootState.completed = false;
}

/** Mirrors Kotlin clipPlayerName: strip ISO control characters, trim, cap at 20 UTF-16 units. */
export function clipPlayerName(raw: string): string {
  let cleaned = "";
  for (const ch of raw) {
    const code = ch.codePointAt(0) ?? 0;
    const isIsoControl = code <= 0x1f || (code >= 0x7f && code <= 0x9f);
    if (!isIsoControl) cleaned += ch;
  }
  cleaned = cleaned.trim();
  let clipped = cleaned.slice(0, MAX_PLAYER_NAME_LENGTH);
  if (clipped.length > 0) {
    const last = clipped.charCodeAt(clipped.length - 1);
    // Do not leave a high surrogate without its pair at the cap.
    if (last >= 0xd800 && last <= 0xdbff) clipped = clipped.slice(0, -1);
  }
  return clipped;
}

function escapeHTML(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function bootLogsHTML(revealed: number): string {
  return BOOT_LOGS.map((log, index) => {
    const isRevealed = index < revealed;
    const isLatest = index === revealed - 1;
    return `
      <div class="boot-log${isLatest ? " is-highlight" : ""}" data-boot-log="${index}"${isRevealed ? "" : " hidden"}>
        <span class="boot-log-mark" aria-hidden="true"></span>
        <span class="boot-log-msg">${escapeHTML(log.message)}</span>
        <span class="boot-log-state">${escapeHTML(log.state)}</span>
      </div>`;
  }).join("");
}

function bootSegmentsHTML(): string {
  let cells = "";
  for (let i = 0; i < 24; i++) cells += `<span class="boot-seg" data-boot-seg="${i}"></span>`;
  return cells;
}

function bootParticlesHTML(): string {
  // Deterministic pixel flecks rising through the sector haze. Values are CSS custom
  // properties so the animation stays in the stylesheet.
  const particles: ReadonlyArray<readonly [number, number, number, number]> = [
    [6, 9, 0, 2], [15, 13, 3, 1], [23, 11, 6, 2], [31, 16, 1, 1],
    [42, 10, 7, 2], [51, 14, 4, 1], [60, 12, 9, 2], [69, 17, 2, 1],
    [78, 11, 5, 2], [86, 15, 8, 1], [93, 13, 3, 2], [37, 18, 10, 1],
  ];
  return particles.map(([x, duration, delay, size]) =>
    `<span class="boot-particle" style="--boot-x:${x}%;--boot-duration:${duration}s;--boot-delay:-${delay}s;--boot-size:${size}px"></span>`
  ).join("");
}

function tacticalHeaderHTML(
  sectorCode: string,
  title: string,
  statusLabel: string
): string {
  let wave = "";
  for (let i = 0; i < 8; i++) wave += `<i style="--boot-bar:${i}"></i>`;
  return `
    <div class="boot-tac-head">
      <div class="boot-tac-main">
        <span class="boot-tac-mark" aria-hidden="true"></span>
        <div class="boot-tac-copy">
          <span class="boot-tac-sector">${escapeHTML(sectorCode)}</span>
          <span class="boot-tac-title">${escapeHTML(title)}</span>
        </div>
      </div>
      <div class="boot-tac-side">
        <span class="boot-wave" aria-hidden="true">${wave}</span>
        <span class="boot-status-tag">${escapeHTML(statusLabel)}</span>
      </div>
    </div>
    <div class="boot-tac-rule" aria-hidden="true"></div>`;
}

export function bootLoginScreenHTML(props: BootLoginScreenProps): string {
  if (!props.hasCompletedBootSequence && bootState.completed) {
    resetBootState();
  }

  const stage = bootState.stage;
  const soundOn = props.soundEnabled;
  const identifyHidden = stage === "identify" ? "" : " hidden";
  const diagnosticsHidden = stage === "diagnostics" ? "" : " hidden";
  const errorMarkup = bootState.error
    ? `<div class="boot-name-error" data-boot-name-error role="alert">${escapeHTML(bootState.error)}</div>`
    : `<div class="boot-name-error" data-boot-name-error role="alert" hidden></div>`;

  return `
    <div
      class="boot-login${props.scanlinesEnabled ? " boot-scanlines" : ""}${props.particlesEnabled ? " boot-particles" : ""}"
      data-boot-root
      data-boot-stage="${stage}"
      data-boot-sound-enabled="${soundOn ? "true" : "false"}"
    >
      <div class="boot-backdrop" aria-hidden="true">
        <div class="boot-sky"></div>
        <div class="boot-horizon"></div>
        <div class="boot-grid"></div>
        ${props.particlesEnabled ? `<div class="boot-particle-field">${bootParticlesHTML()}</div>` : ""}
        <div class="boot-vignette"></div>
      </div>

      <div class="boot-frame">
        <header class="boot-top">
          <div class="boot-crest">
            <div class="boot-crest-emblem" aria-hidden="true">
              <span class="boot-crest-diamond"></span>
            </div>
            <div class="boot-crest-copy">
              <div class="boot-crest-tag">
                <span class="boot-dot" aria-hidden="true"></span>
                <span>SEC-01 // APEX PROTOCOL</span>
              </div>
              <div class="boot-crest-title">TRUE IDLE</div>
              <div class="boot-crest-subtitle">SPEC-OPS IDLE RPG</div>
            </div>
          </div>
          <div class="boot-top-actions">
            <button
              type="button"
              class="boot-sound${soundOn ? " is-on" : ""}"
              data-boot-sound
              data-boot-sound-enabled="${soundOn ? "true" : "false"}"
              aria-pressed="${soundOn ? "true" : "false"}"
              aria-label="Toggle sound effects"
              title="Toggle sound effects"
            >
              <span class="boot-eq" aria-hidden="true"><i></i><i></i><i></i></span>
              <span data-boot-sound-label>${soundOn ? "SFX" : "MUTE"}</span>
            </button>
            <div class="boot-uplink">
              <span class="boot-dot" aria-hidden="true"></span>
              <span>UPLINK LIVE</span>
            </div>
          </div>
        </header>

        <div class="boot-top-notch" aria-hidden="true"></div>

        <main class="boot-card">
          <div class="boot-card-rail" aria-hidden="true"></div>

          <section class="boot-panel boot-panel-diagnostics is-accent-neon" data-boot-panel="diagnostics"${diagnosticsHidden}>
            ${tacticalHeaderHTML("SEC-01 // SYSTEM BOOT", "SECTOR DIAGNOSTICS", "SYNC")}
            <div class="boot-logs" data-boot-logs>
              ${bootLogsHTML(bootState.revealedLogs)}
            </div>
            <div class="boot-progress-row">
              <div class="boot-caret-line">
                <span>CALIBRATING SECTOR-01</span>
                <span class="boot-caret" aria-hidden="true">▌</span>
              </div>
              <span class="boot-percent" data-boot-percent>${Math.round(bootState.progress * 100)}%</span>
            </div>
            <div class="boot-segbar" data-boot-segbar aria-hidden="true">${bootSegmentsHTML()}</div>
            <div class="boot-panel-actions">
              <button type="button" class="boot-skip" data-boot-skip>SKIP &gt;&gt;</button>
            </div>
          </section>

          <section class="boot-panel boot-panel-identify is-accent-gold" data-boot-panel="identify"${identifyHidden}>
            ${tacticalHeaderHTML("SEC-01 // OPERATIVE AUTH", "IDENTIFY YOURSELF", "AUTH")}
            <p class="boot-identify-desc">Enter the name your player will be known by in the sector.</p>
            <div class="boot-name-field">
              <span class="boot-prompt" aria-hidden="true">&gt;</span>
              <input
                class="boot-name-input"
                data-boot-name
                type="text"
                value="${escapeHTML(bootState.playerName)}"
                placeholder="${escapeHTML(GUEST_PLAYER_NAME.toUpperCase())}"
                maxlength="${MAX_PLAYER_NAME_LENGTH}"
                autocomplete="off"
                autocapitalize="characters"
                spellcheck="false"
                aria-label="Operative callsign"
                aria-describedby="bootNameCount"
              />
              <span class="boot-count" id="bootNameCount" data-boot-name-count>${bootState.playerName.length}/${MAX_PLAYER_NAME_LENGTH}</span>
            </div>
            ${errorMarkup}
            <div class="boot-meta-row">
              <span>NODE: LOCAL SAVE</span>
              <span class="boot-meta-neon">HANDSHAKE ENCRYPTED</span>
            </div>
            <button type="button" class="boot-button boot-button-primary" data-boot-enter>LOGIN</button>
            <div class="boot-or" aria-hidden="true">
              <span></span><em>OR</em><span></span>
            </div>
            <button type="button" class="boot-button boot-button-gold" data-boot-guest>GUEST QUICK START · ${GUEST_PLAYER_NAME.toUpperCase()}</button>
          </section>
        </main>

        <div class="boot-foot">
          <span>SEC-01 // APEX PROTOCOL</span>
          <span aria-hidden="true">TRUE IDLE</span>
        </div>
      </div>
    </div>`;
}

// --- live binding ---------------------------------------------------------

let bootProgressFrame: number | null = null;
let bootTimers: number[] = [];

function clearBootTimers(): void {
  for (const timer of bootTimers) window.clearTimeout(timer);
  bootTimers = [];
  if (bootProgressFrame !== null) {
    window.cancelAnimationFrame(bootProgressFrame);
    bootProgressFrame = null;
  }
}

function query<T extends HTMLElement>(root: HTMLElement, selector: string): T | null {
  return root.querySelector<T>(selector);
}

function syncLogs(root: HTMLElement): void {
  const rows = root.querySelectorAll<HTMLElement>("[data-boot-log]");
  rows.forEach((row) => {
    const index = Number(row.dataset.bootLog ?? "-1");
    row.hidden = index >= bootState.revealedLogs;
    row.classList.toggle("is-highlight", index === bootState.revealedLogs - 1);
  });
}

function syncProgressUI(root: HTMLElement): void {
  const segments = root.querySelectorAll<HTMLElement>("[data-boot-seg]");
  const filled = Math.round(Math.min(1, Math.max(0, bootState.progress)) * segments.length);
  segments.forEach((segment, index) => {
    segment.classList.toggle("is-on", index < filled);
    segment.classList.toggle("is-tip", index === filled - 1 && filled > 0 && filled < segments.length);
  });
  const percent = query<HTMLElement>(root, "[data-boot-percent]");
  if (percent) percent.textContent = `${Math.round(bootState.progress * 100)}%`;
}

function syncNameUI(root: HTMLElement): void {
  const input = query<HTMLInputElement>(root, "[data-boot-name]");
  const count = query<HTMLElement>(root, "[data-boot-name-count]");
  const error = query<HTMLElement>(root, "[data-boot-name-error]");
  if (input && input.value !== bootState.playerName) input.value = bootState.playerName;
  if (count) count.textContent = `${bootState.playerName.length}/${MAX_PLAYER_NAME_LENGTH}`;
  if (error) {
    error.textContent = bootState.error;
    error.hidden = bootState.error.length === 0;
  }
  const field = query<HTMLElement>(root, ".boot-name-field");
  if (field) field.classList.toggle("is-error", bootState.error.length > 0);
  if (input) input.setAttribute("aria-invalid", bootState.error.length > 0 ? "true" : "false");
}

function applyStage(root: HTMLElement, stage: BootStage): void {
  bootState.stage = stage;
  root.dataset.bootStage = stage;
  root.querySelectorAll<HTMLElement>("[data-boot-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.bootPanel !== stage;
  });
  syncLogs(root);
  syncProgressUI(root);
  syncNameUI(root);
}

function focusNameInput(root: HTMLElement): void {
  const input = query<HTMLInputElement>(root, "[data-boot-name]");
  if (input) input.focus();
}

function startProgressAnimation(root: HTMLElement): void {
  if (bootState.stage !== "diagnostics") return;
  const duration = prefersReducedMotion() ? 240 : BOOT_PROGRESS_MS;
  const startValue = Math.max(0, Math.min(1, bootState.progress));
  if (startValue >= 1) {
    syncProgressUI(root);
    return;
  }
  const startedAt = performance.now();
  const tick = (now: number): void => {
    if (!root.isConnected || bootState.stage !== "diagnostics") {
      bootProgressFrame = null;
      return;
    }
    const t = Math.min(1, (now - startedAt) / duration);
    bootState.progress = startValue + (1 - startValue) * t;
    syncProgressUI(root);
    if (t < 1) {
      bootProgressFrame = window.requestAnimationFrame(tick);
    } else {
      bootProgressFrame = null;
    }
  };
  bootProgressFrame = window.requestAnimationFrame(tick);
}

function startDiagnostics(root: HTMLElement): void {
  if (bootState.stage !== "diagnostics") return;
  startProgressAnimation(root);

  if (bootState.revealedLogs < 1) {
    bootState.revealedLogs = 1;
    syncLogs(root);
  }
  const nextIndex = bootState.revealedLogs;
  for (let index = nextIndex; index < BOOT_LOGS.length; index++) {
    bootTimers.push(window.setTimeout(() => {
      if (bootState.stage !== "diagnostics" || !root.isConnected) return;
      bootState.revealedLogs = index + 1;
      syncLogs(root);
    }, BOOT_LOG_STEP_MS * (index - nextIndex + 1)));
  }
  const remainingLogs = Math.max(0, BOOT_LOGS.length - nextIndex);
  const settle = BOOT_LOG_STEP_MS * remainingLogs + BOOT_SETTLE_MS;
  bootTimers.push(window.setTimeout(() => {
    if (bootState.stage !== "diagnostics" || !root.isConnected) return;
    bootState.progress = 1;
    applyStage(root, "identify");
    bootTimers.push(window.setTimeout(() => {
      if (bootState.stage === "identify" && root.isConnected) focusNameInput(root);
    }, prefersReducedMotion() ? 40 : NAME_FOCUS_DELAY_MS));
  }, settle));
}

export function bindBootLogin(
  container: HTMLElement | null,
  props: {
    scanlinesEnabled: boolean;
    particlesEnabled: boolean;
    soundEnabled: boolean;
    onToggleSound: () => void;
    onBootComplete: (name: string) => void;
  }
): void {
  if (!container) return;
  const root = container.querySelector<HTMLElement>("[data-boot-root]");
  if (!root) return;

  clearBootTimers();
  applyStage(root, bootState.stage);

  const soundButton = query<HTMLButtonElement>(root, "[data-boot-sound]");
  if (soundButton) {
    soundButton.onclick = () => {
      const next = soundButton.dataset.bootSoundEnabled !== "true";
      soundButton.dataset.bootSoundEnabled = next ? "true" : "false";
      soundButton.setAttribute("aria-pressed", next ? "true" : "false");
      soundButton.classList.toggle("is-on", next);
      const label = query<HTMLElement>(root, "[data-boot-sound-label]");
      if (label) label.textContent = next ? "SFX" : "MUTE";
      props.onToggleSound();
    };
  }

  const input = query<HTMLInputElement>(root, "[data-boot-name]");
  if (input) {
    input.value = bootState.playerName;
    input.oninput = () => {
      bootState.playerName = clipPlayerName(input.value);
      if (input.value !== bootState.playerName) input.value = bootState.playerName;
      bootState.error = "";
      syncNameUI(root);
    };
    input.onkeydown = (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      confirmName(root, props.onBootComplete);
    };
  }

  const skipButton = query<HTMLButtonElement>(root, "[data-boot-skip]");
  if (skipButton) {
    skipButton.onclick = () => {
      if (bootState.stage !== "diagnostics") return;
      clearBootTimers();
      bootState.progress = 1;
      applyStage(root, "identify");
      bootTimers.push(window.setTimeout(() => {
        if (bootState.stage === "identify" && root.isConnected) focusNameInput(root);
      }, prefersReducedMotion() ? 40 : NAME_FOCUS_DELAY_MS));
    };
  }

  const enterButton = query<HTMLButtonElement>(root, "[data-boot-enter]");
  if (enterButton) {
    enterButton.onclick = () => confirmName(root, props.onBootComplete);
  }

  const guestButton = query<HTMLButtonElement>(root, "[data-boot-guest]");
  if (guestButton) {
    guestButton.onclick = () => {
      if (bootState.completed) return;
      bootState.playerName = GUEST_PLAYER_NAME;
      bootState.error = "";
      bootState.completed = true;
      props.onBootComplete(GUEST_PLAYER_NAME);
    };
  }

  if (bootState.stage === "diagnostics") {
    startDiagnostics(root);
  } else {
    const active = document.activeElement;
    const inside = active instanceof HTMLElement && root.contains(active);
    if (!inside) {
      bootTimers.push(window.setTimeout(() => {
        if (bootState.stage === "identify" && root.isConnected) focusNameInput(root);
      }, 0));
    }
  }
}

function confirmName(root: HTMLElement, onBootComplete: (name: string) => void): void {
  if (bootState.completed) return;
  const input = query<HTMLInputElement>(root, "[data-boot-name]");
  const name = clipPlayerName(input ? input.value : bootState.playerName);
  if (name.length === 0) {
    bootState.error = "NAME REQUIRED";
    syncNameUI(root);
    if (input) input.focus();
    return;
  }
  bootState.playerName = name;
  bootState.error = "";
  syncNameUI(root);
  bootState.completed = true;
  onBootComplete(name);
}
