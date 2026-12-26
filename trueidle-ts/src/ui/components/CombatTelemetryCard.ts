// CombatTelemetryCard.ts — HTML-string port of Kotlin ui/components/CombatTelemetryCard.kt
//
// Kotlin reads `CombatMath.dpsBreakdown(state, d)`; the TS CombatMath module exposes
// the individual branches but not the breakdown helper, so this file owns the small
// adapter (`combatTelemetryFromState`) and keeps the renderer usable with plain data.

import { colors } from "../theme";
import { short } from "../../core/BigNumberFormatter";
import {
  armyDps,
  beastDpsTaming,
  heroDps,
  supportMultiplier,
  type Derived,
} from "../../core/CombatMath";
import type { GameState } from "../../model/GameState";
import { dataAttrs, escapeAttr, escapeHtml, formatFixed, themeVars } from "./render_utils";
import "./components.css";

export const COMBAT_TELEMETRY_CARD_CLASS = "combat-telemetry sui-root";
export const COMBAT_TELEMETRY_TITLE_CLASS = "combat-telemetry-title";
export const COMBAT_TELEMETRY_TAG_CLASS = "combat-telemetry-tag";
export const COMBAT_TELEMETRY_GRID_CLASS = "combat-telemetry-grid";
export const COMBAT_TELEMETRY_CELL_CLASS = "combat-telemetry-cell";

export interface CombatTelemetryData {
  hero: number;
  beasts: number;
  legion: number;
  /** Attack speed multiplier, rendered as e.g. `1.65x`. */
  speed: number;
}

export interface CombatTelemetryCardProps {
  telemetry: CombatTelemetryData;
  className?: string;
  testId?: string;
}

interface TelemetryCellDef {
  label: string;
  value: string;
  accent: string;
  unit: string | null;
}

function cellHTML(cell: TelemetryCellDef): string {
  const suffix = cell.unit ? `<span class="combat-telemetry-cell-unit">${escapeHtml(cell.unit)}</span>` : "";
  return `
    <div class="${COMBAT_TELEMETRY_CELL_CLASS}" style="--cell-accent:${escapeAttr(cell.accent)}">
      <span class="combat-telemetry-cell-label">${escapeHtml(cell.label)}</span>
      <span class="combat-telemetry-cell-value" style="color:${escapeAttr(cell.accent)}">${escapeHtml(cell.value)}${suffix}</span>
    </div>`;
}

/**
 * Port of Kotlin `CombatMath.dpsBreakdown` + the `SPEED` reading:
 * hero damage, beast branch, legion branch (both multiplied by Support Overclock),
 * and the derived attack speed.
 */
export function combatTelemetryFromState(state: GameState, derived: Derived): CombatTelemetryData {
  const minionMultiplier = supportMultiplier(state);
  return {
    hero: heroDps(derived),
    beasts: beastDpsTaming(state.beasts) * minionMultiplier,
    legion: armyDps(state.necro) * minionMultiplier,
    speed: derived.atkSpeed,
  };
}

/**
 * CombatTelemetryCard: header with total chip, then HERO/BEASTS/LEGION/SPEED cells.
 * Header copy and colour roles are taken verbatim from the Kotlin card.
 */
export function combatTelemetryCardHTML(props: CombatTelemetryCardProps): string {
  const data = props.telemetry;
  const total = data.hero + data.beasts + data.legion;
  const className = props.className ? ` ${props.className}` : "";
  const cells: TelemetryCellDef[] = [
    { label: "HERO", value: short(data.hero), accent: colors.credits, unit: "DPS" },
    { label: "BEASTS", value: short(data.beasts), accent: colors.success, unit: "DPS" },
    { label: "LEGION", value: short(data.legion), accent: colors.mana, unit: "DPS" },
    { label: "SPEED", value: `${formatFixed(data.speed, 2)}x`, accent: colors.textPrimary, unit: null },
  ];
  return `
    <section class="${COMBAT_TELEMETRY_CARD_CLASS}${className}"
             style="${themeVars()}"${dataAttrs({ testid: props.testId ?? "combat_telemetry_card" })}
             aria-label="Combat DPS breakdown">
      <div class="combat-telemetry-header">
        <span class="combat-telemetry-title sui-tag">COMBAT DPS BREAKDOWN</span>
        <span class="combat-telemetry-tag" data-combat-total="${total}">TOTAL: ${escapeHtml(short(total))} DPS</span>
      </div>
      <div class="${COMBAT_TELEMETRY_GRID_CLASS}">
        ${cells.map(cellHTML).join("")}
      </div>
    </section>`;
}
