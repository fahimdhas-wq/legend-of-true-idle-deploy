// Arsenal vitals header (TS) — port of Kotlin ui/screens/arsenal/ArsenalVitalsHeader.kt.

import { colors } from "../../../ui/theme";
import { gaugeHTML } from "../../../ui/components/Gauge";
import { fmt, fmtShort } from "../../../core/format";
import { derivedStats } from "../../../core/DerivedStats";
import * as combatMath from "../../../core/CombatMath";
import { GameState } from "../../../model/GameState";

export function arsenalVitalsHeaderHTML(state: GameState): string {
  const d = derivedStats(state);
  const dps = typeof (combatMath as any).totalDps === "function" ? (combatMath as any).totalDps(state, d) : 0;
  return `
    <div class="arsenal-vitals-header" style="display:flex;flex-direction:column;gap:3px;">
      ${gaugeHTML("HP", fmt(state.player.hp) + " / " + fmt(d.maxHp), state.player.hp / Math.max(1, d.maxHp), colors.hp)}
      ${gaugeHTML("SHIELD", fmt(state.player.shield) + " / " + fmt(d.maxShield), state.player.shield / Math.max(1, d.maxShield), colors.shield)}
      ${gaugeHTML("MANA", fmt(state.player.mana) + " / " + fmt(d.maxMana), state.player.mana / Math.max(1, d.maxMana), colors.mana)}
      <div class="arsenal-vitals-dps" style="font-size:11px;color:${colors.chrome};">TRUE DPS: ${fmtShort(dps)}</div>
      <div class="arsenal-vitals-gear" style="font-size:11px;color:${colors.credits};">GEAR SCORE: ${fmt(d.gearScore)}</div>
    </div>
  `;
}
