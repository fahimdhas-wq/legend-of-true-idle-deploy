// genesis/GenesisNecromancyTab.ts — TS port of Kotlin genesis/GenesisNecromancy.kt
// Undead roster + batch summon rituals.

import { NecromancyState, Minion } from "../../../model/GameState";
import { fmtShort } from "../../../core/format";

const MINION_CAP = 500;

export interface GenesisNecromancyTabProps {
  necro: NecromancyState;
  aggregatedArmy: Minion[];
  minionTypes: Array<readonly [string, number, string]>;
  totalMinions: number;
  roomRemaining: number;
  onSummonMinion: (type: string) => void;
  onBatchSummonMinion: (type: string, qty: number) => void;
}

export function genesisNecromancyTabHTML(props: GenesisNecromancyTabProps): string {
  const { necro, aggregatedArmy, minionTypes, totalMinions, roomRemaining, onSummonMinion, onBatchSummonMinion } = props;

  const header = `
    <div class="necro-roster-header">
      <div class="necro-title">UNDEAD REANIMATION CORPS</div>
      <div class="necro-readouts">
        <div class="necro-readout">${totalMinions}/${MINION_CAP} MINIONS ACTIVE</div>
        <div class="necro-readout">${fmtShort(necro.boneEssence)} BONE ESSENCE</div>
      </div>
    </div>
  `;

  const roster = aggregatedArmy.length === 0
    ? `
      <div class="necro-roster-empty">
        <div class="necro-empty-card">
          <div class="necro-empty-text">NO UNDEAD MINIONS ACTIVE · PERFORM REANIMATION RITUALS BELOW</div>
        </div>
      </div>
    `
    : aggregatedArmy.map((minion) => necroMinionCardHTML(minion)).join("");

  const rituals = `
    <div class="necro-rituals-panel">
      <div class="sci-fi-panel-title">REANIMATION RITUALS (BATCH SPAWN)</div>
      <div class="sci-fi-panel-tag">Bone Essence: ${fmtShort(necro.boneEssence)}</div>
      <div class="necro-rituals-list">
        ${minionTypes.map(([type, cost, desc]) => necroMinionRitualHTML(type, cost, desc, necro.boneEssence, roomRemaining, onSummonMinion, onBatchSummonMinion)).join("")}
      </div>
    </div>
  `;

  return `
    <div class="necro-tab">
      ${header}
      ${roster}
      ${rituals}
    </div>
  `;
}

function necroMinionCardHTML(minion: Minion): string {
  const lvlMult = 1.0 + Math.max(0, minion.lvl - 1) * 0.2;
  const dpsTotal = minion.dps * minion.count * lvlMult;
  return `
    <div class="necro-minion-card">
      <div class="necro-minion-left">
        <div class="necro-minion-name">${minion.type.toUpperCase()} (x${minion.count})</div>
        <div class="necro-minion-meta">LVL ${minion.lvl} · Absorption: +${fmtShort(minion.soak * minion.count)} DEF</div>
      </div>
      <div class="necro-minion-dps">+${fmtShort(dpsTotal)} DPS</div>
    </div>
  `;
}

function necroMinionRitualHTML(
  type: string,
  cost: number,
  desc: string,
  boneEssence: number,
  roomRemaining: number,
  onSummonMinion: (type: string) => void,
  onBatchSummonMinion: (type: string, qty: number) => void,
): string {
  const maxAffordable = cost > 0 ? Math.min(Math.floor(boneEssence / cost), roomRemaining) : 0;

  const batchButtons = [1, 10, 50].map((qty) => {
    const canAfford = boneEssence >= cost * qty && roomRemaining >= qty;
    return `
      <button class="btn-necro-summon" data-type="${type}" data-qty="${qty}" ${canAfford ? "" : "disabled"}>
        +${qty}
      </button>
    `;
  }).join("");

  const canMax = maxAffordable > 0;
  const maxLabel = canMax ? `MAX (${maxAffordable})` : "MAX";

  return `
    <div class="necro-minion-ritual">
      <div class="necro-ritual-card">
        <div class="necro-ritual-header">
          <div class="necro-ritual-left">
            <div class="necro-ritual-name">${type.toUpperCase()}</div>
            <div class="necro-ritual-desc">${desc}</div>
          </div>
          <div class="necro-ritual-cost">${fmtShort(cost)} ea</div>
        </div>
        <div class="necro-batch-buttons">
          ${batchButtons}
          <button class="btn-necro-max" data-type="${type}" data-qty="${maxAffordable}" ${canMax ? "" : "disabled"}>
            ${maxLabel}
          </button>
        </div>
      </div>
    </div>
  `;
}
