// TalentScreen.ts — TS port of Kotlin ui/screens/TalentScreen.kt.
//
// Region order matches the Kotlin screen exactly:
//   1. SectionBanner (TALENTS // PASSIVE MATRIX / SURVIVAL DOCTRINE)
//   2. HERO TALENTS ladder card
//   3. AUTO COMBAT TALENTS ladder card with the 4-wide dial matrix
//   4. SURVIVAL PASSIVES ladder card + proficiency cards
//   5. ACTIVE COMBAT TALENTS ladder card + trigger/upgrade cards
//
// ACTION CONTRACT (GameUI delegates clicks after inserting talentScreenBody(state)):
//   [data-talent-activate="<talentId>"] -> Engine.activateTalent(talentId)
//   [data-talent-upgrade="<talentId>"]  -> Engine.upgradeTalent(talentId)
// Both are <button type="button"> elements. A `disabled` attribute is authoritative:
// activate is disabled while cooling; upgrade is disabled when maxed or unaffordable.
// Read-only hooks: [data-talent-screen], [data-talent-dial="<talentId>"],
// [data-talent-survival-locked], [data-talent-card="active|passive:<talentId>"].

import "./talent.css";

import type { GameState, Talent } from "../../../model/GameState";
import type { Derived } from "../../../core/DerivedStats";
import { derivedStats } from "../../../core/DerivedStats";
import {
  cooldownSeconds,
  durationSeconds,
  proficiencyRemaining,
  proficiencyRequirement,
  rankScale,
  strugglePowerMultiplier,
  upgradeCost,
} from "../../../core/TalentMath";
import { ALL_NODE_IDS, maxedNodeCount } from "../../../core/TrainingCaps";
import { fmtShort } from "../../../core/format";
import { talentAccentVar, talentCode } from "./TalentVisuals";
import { talentDialHTML } from "./TalentDial";

const ACCENT_GOLD = "var(--talent-gold)";
const ACCENT_NEON = "var(--talent-neon)";
const ACCENT_GREEN = "var(--talent-green)";
const ACCENT_RED = "var(--talent-red)";
const ACCENT_WARN = "var(--talent-gold)";

export interface TalentScreenProps {
  state: GameState;
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function trunc(value: number): number {
  return Math.trunc(Number.isFinite(value) ? value : 0);
}

function bannerHTML(state: GameState): string {
  const talent = state.talent;
  const online = talent.activeTalents.filter((t) => t.rank > 0).length;
  const subtitle = `${online}/${talent.activeTalents.length} POWERS ONLINE · ` +
    `${talent.struggleTalents.length} SURVIVAL PASSIVES`;

  return `
    <header class="talent-banner" style="--talent-accent:${ACCENT_GOLD};">
      <span class="talent-banner-bar" aria-hidden="true"></span>
      <div class="talent-banner-copy">
        <span class="talent-banner-code">TALENTS // PASSIVE MATRIX</span>
        <h2 class="talent-banner-title">SURVIVAL DOCTRINE</h2>
        <span class="talent-banner-sub">${esc(subtitle)}</span>
      </div>
      <span class="talent-banner-readout">${esc(`${talent.talentPoints} TP`)}</span>
    </header>`;
}

function ladderCardHTML(title: string, accent: string, tag: string | null, body: string): string {
  return `
    <section class="talent-card">
      <header class="talent-card-head">
        <div class="talent-card-titles">
          <h3 class="talent-card-title">${esc(title)}</h3>
          ${tag !== null ? `<span class="talent-card-tag" style="color:${accent};">${esc(tag)}</span>` : ""}
        </div>
        <span class="talent-card-rail" style="background:${accent};" aria-hidden="true"></span>
      </header>
      <div class="talent-card-rule" style="background:${accent};opacity:.3;" aria-hidden="true"></div>
      <div class="talent-card-body">${body}</div>
    </section>`;
}

function heroTalentsCardHTML(state: GameState): string {
  const talent = state.talent;
  const body = `
    <p class="talent-body-text talent-body-text--muted">
      Earn Talent Points (TP) by leveling up and defeating dungeon bosses. Invest TP to augment
      active combat powers and survival passives.
    </p>`;
  return ladderCardHTML(
    "HERO TALENTS",
    ACCENT_NEON,
    `${talent.talentPoints} TP AVAILABLE`,
    body,
  );
}

function autoCombatCardHTML(state: GameState): string {
  const talent = state.talent;
  const online = talent.activeTalents.filter((t) => t.rank > 0).length;
  const unlocked = talent.activeTalents.filter((t) => t.rank > 0);

  const rows: string[] = [];
  for (let index = 0; index < unlocked.length; index += 4) {
    const row = unlocked.slice(index, index + 4);
    const cells = row.map((act) => talentDialHTML(act)).join("");
    const fillers = Array.from(
      { length: Math.max(0, 4 - row.length) },
      () => `<span class="talent-dial-filler" aria-hidden="true"></span>`,
    ).join("");
    rows.push(`<div class="talent-dial-row">${cells}${fillers}</div>`);
  }

  const body = `
    <p class="talent-meta-text">
      Unlocked powers fire on their own timers, so several can be active at once.
    </p>
    <div class="talent-dial-matrix">${rows.join("")}</div>`;

  return ladderCardHTML(
    "AUTO COMBAT TALENTS",
    ACCENT_GREEN,
    `${online}/${talent.activeTalents.length} POWERS ONLINE`,
    body,
  );
}

interface StruggleView {
  threshold: number;
  bonusText: string;
  currentBonus: string;
}

function struggleView(
  st: Talent,
  state: GameState,
  derived: Derived,
  survivalUnlocked: boolean,
): StruggleView {
  const talent = state.talent;
  const damage = talent.struggleDamageTaken;
  const power = strugglePowerMultiplier(st.rank);
  const steps = (threshold: number) => damage / Math.max(1, threshold);

  switch (st.id) {
    case "struggle_hp": {
      const rawThreshold = talent.struggleHpThreshold;
      return {
        threshold: Math.max(1, rawThreshold),
        bonusText: `+${fmtShort(5.0 * power)} HP per ${rawThreshold} DMG`,
        currentBonus: survivalUnlocked
          ? `+${fmtShort(derived.struggleHpBonus)} MAX HP`
          : `LOCKED (POTENTIAL +${fmtShort(steps(rawThreshold) * 5.0 * power)})`,
      };
    }
    case "struggle_def": {
      const rawThreshold = talent.struggleArmorThreshold;
      return {
        threshold: Math.max(1, rawThreshold),
        bonusText: `+${fmtShort(1.0 * power)} DEF per ${rawThreshold} DMG`,
        currentBonus: survivalUnlocked
          ? `+${fmtShort(derived.struggleDefBonus)} DEF`
          : `LOCKED (POTENTIAL +${fmtShort(steps(rawThreshold) * 1.0 * power)})`,
      };
    }
    case "struggle_mana": {
      const rawThreshold = talent.struggleManaThreshold;
      return {
        threshold: Math.max(1, rawThreshold),
        bonusText: `+${fmtShort(3.0 * power)} MANA per ${rawThreshold} DMG`,
        currentBonus: survivalUnlocked
          ? `+${fmtShort(derived.struggleManaBonus)} MAX MANA`
          : `LOCKED (POTENTIAL +${fmtShort(steps(rawThreshold) * 3.0 * power)})`,
      };
    }
    case "struggle_atk": {
      const rawThreshold = talent.struggleAtkThreshold;
      return {
        threshold: Math.max(1, rawThreshold),
        bonusText: `+${fmtShort(2.0 * power)} ATK per ${rawThreshold} DMG`,
        currentBonus: survivalUnlocked
          ? `+${fmtShort(derived.struggleAtkBonus)} ATK`
          : `LOCKED (POTENTIAL +${fmtShort(steps(rawThreshold) * 2.0 * power)})`,
      };
    }
    case "struggle_shield": {
      const rawThreshold = talent.struggleShieldThreshold;
      return {
        threshold: Math.max(1, rawThreshold),
        bonusText: `+${fmtShort(2.0 * power)} SHIELD per ${rawThreshold} DMG`,
        currentBonus: survivalUnlocked
          ? `+${fmtShort(derived.struggleShieldBonus)} SHIELD`
          : `LOCKED (POTENTIAL +${fmtShort(steps(rawThreshold) * 2.0 * power)})`,
      };
    }
    default:
      return { threshold: 100, bonusText: "", currentBonus: "" };
  }
}

function struggleCardHTML(
  st: Talent,
  state: GameState,
  derived: Derived,
  survivalUnlocked: boolean,
): string {
  const talent = state.talent;
  const accent = talentAccentVar(st.id);
  const power = strugglePowerMultiplier(st.rank);
  const nextPower = strugglePowerMultiplier(Math.min(st.rank + 1, st.maxRank));
  const view = struggleView(st, state, derived, survivalUnlocked);
  const atMax = st.rank >= st.maxRank;
  const reqProfXp = proficiencyRequirement(st.rank);
  const profRatio = atMax
    ? 1
    : Math.max(0, Math.min(1, st.proficiencyXp / Math.max(1, reqProfXp)));
  const profPct = (profRatio * 100).toFixed(2);

  const rankLine = atMax
    ? `[MAX RANK: ${st.rank}/${st.maxRank}] · POWER ×${fmtShort(power)}`
    : `[RANK ${st.rank}/${st.maxRank}] · POWER ×${fmtShort(power)} → ×${fmtShort(nextPower)}`;
  const profValue = atMax
    ? "MAX LEVEL REACHED"
    : `${fmtShort(st.proficiencyXp)} / ${fmtShort(reqProfXp)} XP`;
  const footer = atMax
    ? "Auto-levels from battle combat experience. Damage threshold: " +
      `${fmtShort(talent.struggleDamageTaken % view.threshold)} / ${view.threshold} DMG`
    : "Auto-levels from battle combat experience · " +
      `${fmtShort(proficiencyRemaining(st.rank, st.proficiencyXp))} XP to next rank · ` +
      `Damage threshold: ${fmtShort(talent.struggleDamageTaken % view.threshold)} / ${view.threshold} DMG`;

  return `
    <article class="talent-passive-card" data-talent-card="passive:${esc(st.id)}"
      style="--talent-accent:${accent};">
      <div class="talent-talent-head">
        <span class="talent-emblem" aria-hidden="true">
          <span class="talent-emblem-code">${esc(talentCode(st.id))}</span>
        </span>
        <div class="talent-talent-copy">
          <div class="talent-talent-title-row">
            <h4 class="talent-talent-name">${esc(st.name)}</h4>
            <span class="talent-talent-bonus" style="color:${survivalUnlocked ? accent : ACCENT_WARN};">
              ${esc(view.currentBonus)}
            </span>
          </div>
          <p class="talent-meta-text">${esc(st.description)} · ${esc(view.bonusText)}</p>
        </div>
      </div>

      <div class="talent-rank-line" style="color:${atMax ? ACCENT_GOLD : accent};">
        ${esc(rankLine)}
      </div>

      <div class="talent-prof-head">
        <span class="talent-prof-label" style="color:${accent};">BATTLE PROFICIENCY · +50% XP PER LEVEL</span>
        <span class="talent-prof-value">${esc(profValue)}</span>
      </div>
      <div class="talent-progress">
        <span class="talent-progress-fill" style="width:${profPct}%;background:${accent};"></span>
      </div>

      <p class="talent-meta-text">${esc(footer)}</p>
    </article>`;
}

function survivalCardHTML(state: GameState): string {
  const talent = state.talent;
  const derived = derivedStats(state);
  const maxedNodes = maxedNodeCount(state.training);
  const totalTrainingNodes = ALL_NODE_IDS.length;
  const survivalUnlocked = maxedNodes >= totalTrainingNodes;
  const accent = survivalUnlocked ? ACCENT_RED : ACCENT_WARN;
  const tag = survivalUnlocked
    ? `ONLINE · DMG: ${fmtShort(talent.struggleDamageTaken)}`
    : `LOCKED · TRAINING ${maxedNodes}/${totalTrainingNodes}`;

  const intro = survivalUnlocked
    ? `<p class="talent-body-text">
         Every point of combat damage taken permanently augments your attributes, even while shields absorb damage.
       </p>`
    : `<div class="talent-locked" data-talent-survival-locked>
         <span>
           LOCKED: Max out every Training tab stat (${maxedNodes}/${totalTrainingNodes} maxed) to activate
           Survival Passives. Damage endured (${esc(fmtShort(talent.struggleDamageTaken))}) and battle
           proficiency still accumulate meanwhile.
         </span>
       </div>`;

  const cards = talent.struggleTalents
    .map((st) => struggleCardHTML(st, state, derived, survivalUnlocked))
    .join("");

  const body = `
    ${intro}
    <div class="talent-passive-list">${cards}</div>`;

  return ladderCardHTML("SURVIVAL PASSIVES", accent, tag, body);
}

function activeTalentCardHTML(act: Talent, talentPoints: number): string {
  const accent = talentAccentVar(act.id);
  const isOnCd = act.cooldownRemaining > 0;
  const isActive = act.isActive;
  const cost = upgradeCost(act.rank);
  const canUpgrade = talentPoints >= cost && act.rank < act.maxRank;

  const curCd = cooldownSeconds(act, act.rank);
  const nextCd = act.rank < act.maxRank ? cooldownSeconds(act, act.rank + 1) : curCd;
  const cdSavings = curCd - nextCd;
  const curScale = rankScale(act.rank);
  const nextScale = rankScale(act.rank + 1);
  const curDur = durationSeconds(act, act.rank);
  const nextDur = durationSeconds(act, act.rank + 1);

  const statusClass = isActive ? "is-active" : isOnCd ? "is-cooling" : "is-ready";
  const statusText = isActive
    ? `ACTIVE (${trunc(act.durationRemaining)}s)`
    : isOnCd
      ? `CD: ${trunc(act.cooldownRemaining)}s`
      : "READY";

  const powerText = act.rank < act.maxRank
    ? `Power: ${trunc(curScale * 100)}% → ${trunc(nextScale * 100)}% (+10%)`
    : `Power: ${trunc(curScale * 100)}% [MAX]`;
  const durationText = act.durationSeconds > 0.0
    ? act.rank < act.maxRank
      ? `Duration: ${trunc(curDur)}s → ${trunc(nextDur)}s`
      : `Duration: ${trunc(curDur)}s`
    : "";
  const cdText = act.rank < act.maxRank && cdSavings > 0.05
    ? `Cooldown: ${curCd.toFixed(1)}s → ${nextCd.toFixed(1)}s (saves ${cdSavings.toFixed(1)}s)`
    : `Cooldown: ${curCd.toFixed(1)}s`;

  const activateLabel = isOnCd ? "COOLDOWN..." : "TRIGGER NOW";
  const upgradeLabel = act.rank >= act.maxRank ? "MAX" : `UPGRADE (${cost} TP)`;

  return `
    <article class="talent-active-card ${statusClass}" data-talent-card="active:${esc(act.id)}"
      style="--talent-accent:${accent};">
      <div class="talent-talent-head">
        <span class="talent-emblem ${isOnCd && !isActive ? "is-cooling" : ""}" aria-hidden="true">
          <span class="talent-emblem-code">${esc(talentCode(act.id))}</span>
        </span>
        <div class="talent-talent-copy">
          <div class="talent-talent-title-row">
            <h4 class="talent-talent-name">${esc(act.name)}</h4>
            <span class="talent-status ${statusClass}">${esc(statusText)}</span>
          </div>
          <p class="talent-talent-desc">${esc(act.description)}</p>
        </div>
      </div>

      <div class="talent-rank-line" style="color:${accent};">
        ${act.rank >= act.maxRank
          ? `[MAX RANK: ${act.rank}/${act.maxRank}]`
          : `[RANK ${act.rank}/${act.maxRank}]`}
      </div>

      <div class="talent-stat-row">
        <span class="talent-power">${esc(powerText)}</span>
        ${durationText ? `<span class="talent-duration">${esc(durationText)}</span>` : ""}
      </div>
      <div class="talent-cooldown">${esc(cdText)}</div>

      <div class="talent-actions">
        <button type="button" class="talent-button ${isOnCd ? "" : "is-filled"}"
          data-talent-activate="${esc(act.id)}" ${isOnCd ? "disabled" : ""}
          style="--talent-button:${accent};">${esc(activateLabel)}</button>
        <button type="button" class="talent-button"
          data-talent-upgrade="${esc(act.id)}" ${canUpgrade ? "" : "disabled"}
          style="--talent-button:${ACCENT_NEON};">${esc(upgradeLabel)}</button>
      </div>
    </article>`;
}

function activeTalentsCardHTML(state: GameState): string {
  const talent = state.talent;
  const cards = talent.activeTalents
    .map((act) => activeTalentCardHTML(act, talent.talentPoints))
    .join("");

  const body = `<div class="talent-active-list">${cards}</div>`;
  return ladderCardHTML("ACTIVE COMBAT TALENTS", ACCENT_GOLD, "AUTOMATIC POWERS", body);
}

export function talentScreenBody(props: TalentScreenProps): string {
  const { state } = props;
  return `
    <div class="talent-screen" data-talent-screen>
      ${bannerHTML(state)}
      ${heroTalentsCardHTML(state)}
      ${autoCombatCardHTML(state)}
      ${survivalCardHTML(state)}
      ${activeTalentsCardHTML(state)}
    </div>`;
}
