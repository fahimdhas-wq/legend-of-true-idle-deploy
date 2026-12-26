// DevPanel.ts — additive HTML-string port of Kotlin `ui/components/DevPanel.kt`.
//
// This module is intentionally NOT wired into GameUI / CombatScreen / Shell yet.
// It renders the same nine boards as the Kotlin panel and emits delegated
// events through `data-dev-action` (see README.md beside this file).
//
// The renderer is stateless. `open`, `selectedTab`, `devQty`, `commandLine` and
// `confirmReset` are props so the host can re-render after each event.

import type { GameState } from "../../../model/GameState";
import { themeVars } from "../../components/render_utils";
import {
  devAccents,
  devActionButtonHTML,
  devActionGridHTML,
  devChoiceRowHTML,
  devReadoutHTML,
  devSectionTitleHTML,
  devToggleGridHTML,
} from "./DevPanelChrome";
import { devOverviewTabHTML, devResourcesTabHTML } from "./DevPanelOverviewTabs";
import { devGearTabHTML, devQuestsTabHTML } from "./DevPanelGearQuestsTabs";
import { devBeastsTabHTML, devProgressionTabHTML, devSlayerTabHTML } from "./DevPanelRosterTabs";
import "./dev.css";

export type DevPanelTab =
  | "OVERVIEW"
  | "BEASTS"
  | "GEAR"
  | "PROGRESSION"
  | "SLAYER"
  | "QUESTS"
  | "RESOURCES"
  | "CHEATS"
  | "CONSOLE";

export interface DevPanelTabDef {
  id: DevPanelTab;
  label: string;
}

/** Kotlin `DevTab` enum order and labels. */
export const DEV_PANEL_TABS: readonly DevPanelTabDef[] = [
  { id: "OVERVIEW", label: "STATE" },
  { id: "BEASTS", label: "BEASTS" },
  { id: "GEAR", label: "GEAR" },
  { id: "PROGRESSION", label: "LEVELS" },
  { id: "SLAYER", label: "SLAYER" },
  { id: "QUESTS", label: "QUESTS" },
  { id: "RESOURCES", label: "CURRENCY" },
  { id: "CHEATS", label: "CHEATS" },
  { id: "CONSOLE", label: "CONSOLE" },
];

export interface DevPanelProps {
  state: GameState;
  /** Mirrors Kotlin local `open`; default false. */
  open?: boolean;
  /** Mirrors Kotlin `selectedTab`; default OVERVIEW (label STATE). */
  selectedTab?: DevPanelTab;
  /** Mirrors Kotlin `devQty`; default 1. Applies to beast, minion and gear spawns. */
  devQty?: number;
  /** Mirrors Kotlin `commandLine` for the CONSOLE input. */
  commandLine?: string;
  /** Two-step hard-reset confirmation state. */
  confirmReset?: boolean;
}

export function devPanelHTML(props: DevPanelProps): string {
  const {
    state,
    open = false,
    selectedTab = "OVERVIEW",
    devQty = 1,
    commandLine = "",
    confirmReset = false,
  } = props;

  const trigger = `
    <button type="button" class="dev-trigger" aria-label="Toggle developer console"
      aria-expanded="${open ? "true" : "false"}"
      ${devActionAttrsRaw("panel-toggle", { "dev-open": open })}
      data-dev-tag="dev_panel_toggle">
      <span class="dev-trigger-glyph">&gt;_</span>
      <span class="dev-trigger-label">DEV</span>
    </button>`;

  if (!open) {
    return `<div class="dev-panel-root" style="${themeVars()};">
      ${trigger}
    </div>`;
  }

  const tabs = devChoiceRowHTML(
    DEV_PANEL_TABS.map(tab => ({
      label: tab.label,
      active: tab.id === selectedTab,
      action: "select-tab",
      params: { "dev-tab": tab.id },
    })),
    { variant: "tabs" },
  );

  const qty = devChoiceRowHTML(
    [1, 10, 100].map(value => ({
      label: `×${value}`,
      active: devQty === value,
      action: "set-qty",
      params: { "dev-qty": value },
      tag: `dev_qty_${value}`,
    })),
    { columns: 3 },
  );

  let body: string;
  switch (selectedTab) {
    case "BEASTS":
      body = devBeastsTabHTML(state, devQty);
      break;
    case "GEAR":
      body = devGearTabHTML(state, devQty);
      break;
    case "PROGRESSION":
      body = devProgressionTabHTML(state);
      break;
    case "SLAYER":
      body = devSlayerTabHTML(state);
      break;
    case "QUESTS":
      body = devQuestsTabHTML(state);
      break;
    case "RESOURCES":
      body = devResourcesTabHTML(state);
      break;
    case "CHEATS":
      body = devCheatsTabHTML(state, confirmReset);
      break;
    case "CONSOLE":
      body = devConsoleTabHTML(state, commandLine);
      break;
    case "OVERVIEW":
    default:
      body = devOverviewTabHTML(state);
      break;
  }

  return `<div class="dev-panel-root" style="${themeVars()};">
    ${trigger}
    <button type="button" class="dev-scrim" aria-label="Close developer console"
      ${devActionAttrsRaw("panel-close")}
      data-dev-tag="dev_panel_scrim"></button>
    <section class="dev-overlay" role="dialog" aria-modal="true" aria-label="Developer console"
      data-dev-tag="dev_panel_overlay">
      <header class="dev-header">
        <div>
          <div class="dev-title">DEV CONSOLE · OPERATIONAL OVERRIDE</div>
          <div class="dev-subtitle">ACTIVE DEBUG AGENT · 6 SUB-SYSTEMS</div>
        </div>
        <button type="button" class="dev-close" aria-label="Close developer console"
          ${devActionAttrsRaw("panel-close")}
          data-dev-tag="dev_panel_close">✕</button>
      </header>

      <nav class="dev-tab-nav" aria-label="Developer console boards">${tabs}</nav>

      <div class="dev-body" data-dev-tag="dev_panel_body">
        ${devSectionTitleHTML("SPAWN MULTIPLIER (BEASTS · MINIONS · GEAR)")}
        ${qty}
        ${body}
      </div>
    </section>
  </div>`;
}

// Kept local so DevPanel.ts does not depend on the panel-specific Chrome import
// for just the delegated attribute builder.
function devActionAttrsRaw(action: string, params: Record<string, string | number | boolean> = {}): string {
  const attrs = [`data-dev-action="${action}"`];
  for (const [key, value] of Object.entries(params)) {
    attrs.push(`data-${key}="${value}"`);
  }
  return attrs.join(" ");
}

// ---------------------------------------------------------------------------
// CHEATS board (Kotlin DevPanel.kt direct branch)
// ---------------------------------------------------------------------------

function devCheatsTabHTML(state: GameState, confirmReset: boolean): string {
  const speedRow = devChoiceRowHTML(
    [1, 5, 10, 50, 100].map(speed => ({
      label: `${speed}X`,
      active: state.dev.gameSpeed === speed,
      action: "set-game-speed",
      params: { "dev-speed": speed },
      tag: `dev_speed_${speed}`,
    })),
    { columns: 5 },
  );

  return `
    ${devSectionTitleHTML("GAME SPEED")}
    ${speedRow}

    ${devSectionTitleHTML("CHEAT TOGGLES")}
    ${devToggleGridHTML([
      { label: "GOD MODE", active: state.dev.invulnerable, action: "toggle-god-mode" },
      { label: "ONE-SHOT MODE", active: state.dev.oneShot, action: "toggle-one-shot" },
      { label: "INFINITE MANA", active: state.dev.infiniteMana, action: "toggle-infinite-mana" },
      { label: "AUTO-ADVANCE", active: state.player.autoAdvance, action: "toggle-auto-advance" },
      { label: "AUTO-COLLECT", active: state.harvest.autoCollectEnabled, action: "toggle-auto-collect" },
      { label: "AUTO-EQUIP BEST", active: state.automation.autoEquipBestGear, action: "toggle-auto-equip" },
      { label: "AUTO-MERGE BEASTS", active: state.automation.autoMergeBeasts, action: "toggle-auto-merge" },
      { label: "ESSENCE AEGIS", active: state.essence.aegisActive, action: "toggle-aegis" },
    ])}

    ${devSectionTitleHTML("TIME SIMULATION")}
    ${devActionGridHTML([
      { label: "+60 SECONDS", action: "fast-forward", params: { "dev-seconds": 60 } },
      { label: "+5 MINUTES", action: "fast-forward", params: { "dev-seconds": 300 } },
      { label: "SIMULATE NEXT DAY", action: "simulate-next-day" },
      { label: "CLAIM DAILY SPRINT", action: "claim-daily", params: { "dev-sprint": "true" } },
      { label: "CLAIM DAILY CALENDAR", action: "claim-daily", params: { "dev-sprint": "false" } },
    ], { accent: devAccents.teal })}

    ${devSectionTitleHTML("SYSTEM UTILITIES")}
    ${devActionGridHTML([
      { label: "CLEAR LOGS", action: "clear-logs" },
      { label: "CYCLE NOTATION", action: "cycle-notation" },
      { label: "COPY SAVE JSON", action: "copy-save-json" },
      { label: "HP AUTO-POTION 50%", action: "set-hp-threshold", params: { "dev-pct": 50 } },
      { label: "MP AUTO-POTION 50%", action: "set-mp-threshold", params: { "dev-pct": 50 } },
    ], { accent: devAccents.blue })}

    ${devSectionTitleHTML("PRESENTATION OVERRIDES")}
    ${devToggleGridHTML([
      { label: "SOUND", active: state.automation.soundEnabled, action: "toggle-sound" },
      { label: "REDUCED MOTION", active: state.automation.reducedMotion, action: "toggle-reduced-motion" },
      { label: "BATTERY SAVER", active: state.automation.batterySaverEnabled, action: "toggle-battery-saver" },
    ])}
    ${devActionGridHTML([
      { label: "PROFILE: ECO", action: "apply-power-profile", params: { "dev-profile": "ECO" } },
      { label: "PROFILE: BALANCED", action: "apply-power-profile", params: { "dev-profile": "BALANCED" } },
      { label: "PROFILE: PERFORMANCE", action: "apply-power-profile", params: { "dev-profile": "PERFORMANCE" } },
    ], { accent: devAccents.teal })}

    ${devSectionTitleHTML("SANDBOX")}
    ${devActionGridHTML([
      { label: "SAVE SANDBOX NOW", action: "save-sandbox-now" },
      { label: "EXIT TO NORMAL SAVE", action: "exit-sandbox" },
    ], { accent: devAccents.gold })}

    ${devSectionTitleHTML("DANGER ZONE")}
    ${devActionButtonHTML({
      label: confirmReset ? "CONFIRM HARD RESET (WIPES SAVE)" : "HARD RESET GAME",
      action: "hard-reset",
      params: { "dev-confirm": confirmReset ? "true" : "false" },
      accent: devAccents.red,
      tag: "dev_hard_reset",
    })}
  `;
}

// ---------------------------------------------------------------------------
// CONSOLE board (Kotlin DevPanel.kt direct branch)
// ---------------------------------------------------------------------------

function devConsoleTabHTML(state: GameState, commandLine: string): string {
  const quickCommands = ["gold 1t", "diamonds 1b", "hero 500", "slayer.level 100", "gear.max", "beasts.max", "help"];
  const quickChips = quickCommands.map(quick => devActionButtonHTML({
    label: quick,
    action: "run-command",
    params: { "dev-command": quick },
    accent: devAccents.blue,
    tag: `dev_quick_${quick.replace(/ /g, "_")}`,
  })).join("");

  return `
    ${devSectionTitleHTML("COMMAND CONSOLE")}
    <p class="dev-note">Anything the buttons can do, the console can do in one line. Amounts accept
      k / m / b / t suffixes. Type help for the full grammar.</p>
    <div class="dev-quick-commands">${quickChips}</div>

    <label class="dev-command-field">
      <span class="dev-command-label">command</span>
      <input class="dev-command-input" type="text" name="command" autocomplete="off" spellcheck="false"
        value="${escapeForAttr(commandLine)}"
        data-dev-input="command-line"
        data-dev-tag="dev_command_input" />
    </label>

    <div class="dev-three-col">
      ${devActionButtonHTML({ label: "RUN", action: "run-command", accent: devAccents.green, tag: "dev_command_run" })}
      ${devActionButtonHTML({
        label: "HELP", action: "run-command", params: { "dev-command": "help" },
        accent: devAccents.blue, tag: "dev_command_help",
      })}
      ${devActionButtonHTML({ label: "CLEAR LINE", action: "clear-command", accent: devAccents.muted, tag: "dev_command_clear" })}
    </div>

    ${devSectionTitleHTML("OUTPUT")}
    ${devReadoutHTML("LAST COMMAND", state.dev.lastCommand || "—")}
    <pre class="dev-command-output" data-dev-tag="dev_command_output">${escapeForText(state.dev.lastCommandResult || "NO COMMAND HAS RUN YET")}</pre>

    ${devSectionTitleHTML("EXACT VALUE WRITES")}
    ${devActionGridHTML([
      { label: "GOLD = 0", action: "set-currency-exact", params: { "dev-kind": "GOLD", "dev-amount": 0 } },
      { label: "DIAMONDS = 0", action: "set-currency-exact", params: { "dev-kind": "DIAMONDS", "dev-amount": 0 } },
      { label: "GOLD = 1T", action: "set-currency-exact", params: { "dev-kind": "GOLD", "dev-amount": 1_000_000_000_000 } },
      { label: "HERO LEVEL = 1", action: "set-hero-level", params: { "dev-level": 1 } },
    ], { accent: devAccents.red })}
  `;
}

function escapeForText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeForAttr(value: string): string {
  return escapeForText(value).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
