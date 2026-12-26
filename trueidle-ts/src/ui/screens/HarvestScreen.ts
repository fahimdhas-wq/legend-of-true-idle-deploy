// HarvestScreen.ts — TS port of Kotlin ui/screens/HarvestScreen.kt + harvest sub-sections.
// Two decks: FARMING and MINING, with auto-collect and per-plot/per-vein auto-queue.

import { GameState } from "../../model/GameState";
import { colors } from "../theme";
import { fmtShort } from "../../core/format";

export type HarvestActivity = "FARMING" | "MINING";

interface HarvestScreenProps {
  state: GameState;
  activeActivity: HarvestActivity;
  onSelectActivity: (activity: HarvestActivity) => void;
  onHarvestPlot: (index: number) => void;
  onMineVein: (index: number) => void;
  onTogglePlotAutoQueue: (index: number) => void;
  onToggleVeinAutoQueue: (index: number) => void;
  onToggleAutoCollect: () => void;
  onUpgradeDiscipline: (cat: string, id: string) => void;
}

export function harvestScreenHTML(props: HarvestScreenProps): string {
  const {
    state,
    activeActivity,
    onSelectActivity,
    onHarvestPlot,
    onMineVein,
    onTogglePlotAutoQueue,
    onToggleVeinAutoQueue,
    onToggleAutoCollect,
    onUpgradeDiscipline,
  } = props;

  const harvest = state.harvest;
  const automationUnlocked =
    harvest.farmingLvl >= 10 || harvest.miningLvl >= 10;

  const readyCount =
    activeActivity === "FARMING"
      ? harvest.plots.filter((p) => p.isReady).length
      : harvest.veins.filter((v) => v.isReady).length;

  const sectionBanner =
    activeActivity === "FARMING"
      ? farmingSectionBanner(state)
      : miningSectionBanner(state);

  const activitySelector = activitySelectorHTML(
    activeActivity,
    readyCount,
    onSelectActivity,
  );

  const automationCard =
    automationCardHTML(
      state,
      automationUnlocked,
      onToggleAutoCollect,
    );

  const body =
    activeActivity === "FARMING"
      ? farmingBody(state, onHarvestPlot, onTogglePlotAutoQueue, onUpgradeDiscipline)
      : miningBody(state, onMineVein, onToggleVeinAutoQueue, onUpgradeDiscipline);

  return `
    <div class="harvest-shell">
      ${sectionBanner}
      <div class="harvest-activity-selector">${activitySelector}</div>
      ${automationCard}
      ${body}
    </div>
  `;
}

export function farmingSectionBanner(state: GameState): string {
  const harvest = state.harvest;
  return `
    <div class="section-banner" style="--accent:${colors.success};">
      <div class="section-banner-accent"></div>
      <div class="section-banner-text">
        <div class="section-banner-code">HARVEST // AGRI-DOME</div>
        <div class="section-banner-title">BIO-EXTRACTION</div>
        <div class="section-banner-sub">FARMING LV ${harvest.farmingLvl} · MINING LV ${harvest.miningLvl}</div>
        <div class="section-banner-readout">${harvest.plots.filter((p) => p.isReady).length}/${harvest.plots.length} PLOTS READY</div>
      </div>
    </div>
  `;
}

export function miningSectionBanner(state: GameState): string {
  const harvest = state.harvest;
  return `
    <div class="section-banner" style="--accent:${colors.credits};">
      <div class="section-banner-accent"></div>
      <div class="section-banner-text">
        <div class="section-banner-code">HARVEST // MINING DECK</div>
        <div class="section-banner-title">BIO-EXTRACTION</div>
        <div class="section-banner-sub">FARMING LV ${harvest.farmingLvl} · MINING LV ${harvest.miningLvl}</div>
        <div class="section-banner-readout">${harvest.veins.filter((v) => v.isReady).length}/${harvest.veins.length} VEINS READY</div>
      </div>
    </div>
  `;
}

export function activitySelectorHTML(
  active: HarvestActivity,
  readyCount: number,
  onSelectActivity: (activity: HarvestActivity) => void,
): string {
  const farmingSelected = active === "FARMING";
  const miningSelected = active === "MINING";
  return `
    <div class="harvest-activity-selector">
      <div class="harvest-activity-card ${farmingSelected ? "active" : ""}" style="--card-color:${colors.success};">
        <button class="harvest-activity-btn" data-harvest-activity="FARMING">
          <span class="harvest-activity-label">FARMING</span>
          ${readyCount > 0 ? `<span class="harvest-ready-badge">${readyCount}</span>` : ""}
        </button>
      </div>
      <div class="harvest-activity-card ${miningSelected ? "active" : ""}" style="--card-color:${colors.credits};">
        <button class="harvest-activity-btn" data-harvest-activity="MINING">
          <span class="harvest-activity-label">MINING</span>
          ${readyCount > 0 ? `<span class="harvest-ready-badge">${readyCount}</span>` : ""}
        </button>
      </div>
    </div>
  `;
}

function automationCardHTML(
  state: GameState,
  unlocked: boolean,
  onToggleAutoCollect: () => void,
): string {
  const harvest = state.harvest;
  const on = unlocked && harvest.autoCollectEnabled;
  return `
    <div class="harvest-automation-card" style="--accent:${on ? colors.success : colors.border};">
      <div class="harvest-auto-row">
        <div class="harvest-auto-info">
          <div class="harvest-auto-title">AUTO-HARVEST ALL</div>
          <div class="harvest-auto-desc">
            ${!unlocked
              ? `Unlocks at Farming or Mining level 10.`
              : on
                ? `Every plot and vein collects itself. Per-plot AUTO is not needed while this is on.`
                : `Turn on to collect every plot and vein. Leave off to automate only queued rows.`}
          </div>
        </div>
        <button
          class="harvest-auto-switch ${on ? "on" : ""}"
          data-harvest-auto-collect="${on ? "off" : "on"}"
          ${unlocked ? "" : "disabled"}
        >
          ${unlocked ? (on ? "ON" : "OFF") : "LVL 10"}
        </button>
      </div>
    </div>
  `;
}

export function farmingBody(
  state: GameState,
  onHarvestPlot: (index: number) => void,
  onTogglePlotAutoQueue: (index: number) => void,
  onUpgradeDiscipline: (cat: string, id: string) => void,
): string {
  const harvest = state.harvest;
  const speedRank = (harvest.upgrades.find((u) => u.id === "harvest_speed")?.rank ?? 0);
  const yieldRank = (harvest.upgrades.find((u) => u.id === "harvest_yield")?.rank ?? 0);
  const herbYieldRank =
    (state.armory.upgrades.find((u) => u.id === "herb_yield")?.rank ?? 0);
  const extraYield = yieldRank + herbYieldRank;
  const farmMult = Math.max(
    0.2,
    Math.pow(0.97, harvest.farmingLvl - 1) * Math.pow(0.92, speedRank),
  );
  const capacity = 1 + Math.floor(harvest.farmingLvl / 10);
  const activeQueues = harvest.plots.filter((p) => p.autoQueue).length;

  const plotRows = harvest.plots.map((plot, index) =>
    farmingPlotRow(
      plot,
      index,
      extraYield,
      farmMult,
      capacity,
      activeQueues,
      onHarvestPlot,
      onTogglePlotAutoQueue,
    ),
  );

  const upgradeRows = harvestUpgrades(state, HarvestCategory.FARM, onUpgradeDiscipline);

  return `
    <div class="harvest-body">
      <div class="section-banner" style="--accent:${colors.success};">
        <div class="section-banner-accent"></div>
        <div class="section-banner-text">
          <div class="section-banner-code">FARMING // BIO-FARMS</div>
          <div class="section-banner-title">BIO-FARMING</div>
          <div class="section-banner-sub">LV ${harvest.farmingLvl} · FRACTAL ${farmMult.toFixed(2)} · +${extraYield} YIELD · ${capacity} QUEUES · ${activeQueues} ACTIVE</div>
        </div>
      </div>
      <div class="plots-panel">
        <div class="panel-title">PLOTS</div>
        <div class="plots-list">${plotRows.join("")}</div>
      </div>
      ${upgradeRows ? `<div class="harvest-upgrades">${upgradeRows}</div>` : ""}
    </div>
  `;
}

export function farmingPlotRow(
  plot: any,
  index: number,
  extraYield: number,
  farmMult: number,
  capacity: number,
  activeQueues: number,
  onHarvestPlot: (index: number) => void,
  onTogglePlotAutoQueue: (index: number) => void,
): string {
  const ready = plot.isReady;
  const queued = plot.autoQueue;
  const progress = Math.max(0, Math.min(1, plot.growthProgress));
  return `
    <div class="plot-row ${ready ? "ready" : ""}">
      <div class="plot-info">
        <div class="plot-name">${plot.herbName.toUpperCase()}</div>
        <div class="plot-meta">LV ${plot.reqLvl} · ${plot.durationSeconds.toFixed(1)}s · ${capacity} QUEUE</div>
        <div class="plot-progress">
          <div class="plot-progress-track">
            <div class="plot-progress-fill" style="width:${(progress * 100).toFixed(0)}%;background:${ready ? colors.success : colors.mana};"></div>
          </div>
          <div class="plot-progress-label">${(progress * 100).toFixed(0)}%</div>
        </div>
        <div class="plot-yield">+${extraYield} YIELD</div>
      </div>
      <div class="plot-actions">
        <button
          class="forgery-btn ${ready ? "primary" : "default"}"
          data-harvest-plot="${index}"
          ${ready ? "" : "disabled"}
        >
          ${ready ? "HARVEST" : "GROWING"}
        </button>
        <button
          class="forgery-btn default"
          data-harvest-plot-queue="${index}"
          ${queued ? "active" : ""}
        >
          ${queued ? "AUTO ON" : "AUTO"}
        </button>
      </div>
    </div>
  `;
}

export function miningBody(
  state: GameState,
  onMineVein: (index: number) => void,
  onToggleVeinAutoQueue: (index: number) => void,
  onUpgradeDiscipline: (cat: string, id: string) => void,
): string {
  const harvest = state.harvest;
  const speedRank = (harvest.upgrades.find((u) => u.id === "mining_speed")?.rank ?? 0);
  const yieldRank = (harvest.upgrades.find((u) => u.id === "mining_yield")?.rank ?? 0);
  const extraOreYield = yieldRank;
  const mineMult = Math.max(
    0.2,
    Math.pow(0.97, harvest.miningLvl - 1) * Math.pow(0.92, speedRank),
  );
  const capacity = 1 + Math.floor(harvest.miningLvl / 10);
  const activeQueues = harvest.veins.filter((v) => v.autoQueue).length;

  const veinRows = harvest.veins.map((vein, index) =>
    miningVeinRow(
      vein,
      index,
      extraOreYield,
      mineMult,
      capacity,
      activeQueues,
      onMineVein,
      onToggleVeinAutoQueue,
    ),
  );

  const upgradeRows = harvestUpgrades(state, HarvestCategory.MINE, onUpgradeDiscipline);

  return `
    <div class="harvest-body">
      <div class="section-banner" style="--accent:${colors.credits};">
        <div class="section-banner-accent"></div>
        <div class="section-banner-text">
          <div class="section-banner-code">MINING // ORE DRILLS</div>
          <div class="section-banner-title">PLASMA EXCAVATION</div>
          <div class="section-banner-sub">LV ${harvest.miningLvl} · FRACTAL ${mineMult.toFixed(2)} · +${extraOreYield} ORE · ${capacity} QUEUES · ${activeQueues} ACTIVE</div>
        </div>
      </div>
      <div class="plots-panel">
        <div class="panel-title">VEINS</div>
        <div class="plots-list">${veinRows.join("")}</div>
      </div>
      ${upgradeRows ? `<div class="harvest-upgrades">${upgradeRows}</div>` : ""}
    </div>
  `;
}

export function miningVeinRow(
  vein: any,
  index: number,
  extraOreYield: number,
  mineMult: number,
  capacity: number,
  activeQueues: number,
  onMineVein: (index: number) => void,
  onToggleVeinAutoQueue: (index: number) => void,
): string {
  const ready = vein.isReady;
  const queued = vein.autoQueue;
  const progress = Math.max(0, Math.min(1, vein.miningProgress));
  return `
    <div class="plot-row ${ready ? "ready" : ""}">
      <div class="plot-info">
        <div class="plot-name">${vein.oreName.toUpperCase()}</div>
        <div class="plot-meta">LV ${vein.reqLvl} · ${vein.durationSeconds.toFixed(1)}s · ${capacity} QUEUE</div>
        <div class="plot-progress">
          <div class="plot-progress-track">
            <div class="plot-progress-fill" style="width:${(progress * 100).toFixed(0)}%;background:${ready ? colors.credits : colors.chrome};"></div>
          </div>
          <div class="plot-progress-label">${(progress * 100).toFixed(0)}%</div>
        </div>
        <div class="plot-yield">+${extraOreYield} ORE</div>
      </div>
      <div class="plot-actions">
        <button
          class="forgery-btn ${ready ? "primary" : "default"}"
          data-mine-vein="${index}"
          ${ready ? "" : "disabled"}
        >
          ${ready ? "MINE" : "DRILLING"}
        </button>
        <button
          class="forgery-btn default"
          data-mine-vein-queue="${index}"
          ${queued ? "active" : ""}
        >
          ${queued ? "AUTO ON" : "AUTO"}
        </button>
      </div>
    </div>
  `;
}

export function harvestUpgrades(
  state: GameState,
  category: HarvestCategory,
  onUpgradeDiscipline: (cat: string, id: string) => void,
): string {
  const harvest = state.harvest;
  const upgrades = harvest.upgrades.filter(
    (u) =>
      (category === HarvestCategory.FARM && u.id.startsWith("harvest_")) ||
      (category === HarvestCategory.MINE && u.id.startsWith("mining_")),
  );
  if (upgrades.length === 0) return "";
  return `
    <div class="harvest-upgrades-card">
      <div class="panel-title">${category === HarvestCategory.FARM ? "FARMING UPGRADES" : "MINING UPGRADES"}</div>
      <div class="upgrades-list">
        ${upgrades
          .map(
            (u) =>
              `<div class="harvest-upgrade-row">
                <div class="upg-name">${u.name.toUpperCase()}</div>
                <div class="upg-rank">[${u.rank}/${u.maxRank}]</div>
                <button
                  class="forgery-btn ${u.rank < u.maxRank ? "primary" : "default"}"
                  data-upgrade-discipline="${u.id}"
                  ${u.rank >= u.maxRank ? "disabled" : ""}
                >
                  ${u.rank >= u.maxRank ? "MAX" : `ENHANCE ${fmtShort(u.baseCost)}`}
                </button>
              </div>`,
          )
          .join("")}
      </div>
    </div>
  `;
}

export enum HarvestCategory {
  FARM = "FARM",
  MINE = "MINE",
}
