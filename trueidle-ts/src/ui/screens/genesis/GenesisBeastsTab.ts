// genesis/GenesisBeastsTab.ts — TS port of Kotlin genesis/GenesisBeasts.kt
// Beast roster tab: header, rank filter chips, sort chips, auto-fuse, beast cards, salvage/merge actions.

import { Beast, BeastTamingState } from "../../../model/GameState";
import { colors } from "../../../ui/theme";
import { fmtShort } from "../../../core/format";
import { beastDps } from "../../../core/CombatMath";
import { label as beastRankLabel, colorFor as beastRankColor, MAX_RANK } from "../../../core/BeastRankConfig";
import { bones, gold, totalBones } from "../../../core/BeastSalvage";
import { beastStarRowHTML } from "../../../ui/components/TierStars";
import { BeastSortKey, BeastSortState } from "../../../ui/screens/BeastSortHelper";

const BEAST_CAP = 100;

export interface GenesisBeastsTabProps {
  beasts: BeastTamingState;
  filteredBeasts: Beast[];
  totalBeastDps: number;
  selectedRankFilter: number;
  beastSort: BeastSortState;
  selectedBeast1: string | null;
  selectedBeast2: string | null;
  salvageMode: boolean;
  salvageIds: Set<string>;
  salvageTargets: Beast[];
  onSelectRankFilter: (rank: number) => void;
  onSetBeastSort: (sort: BeastSortState) => void;
  onSelectBeast: (id: string) => void;
  onToggleSalvageMode: () => void;
  onSelectAllSalvage: () => void;
  onConfirmSalvage: () => void;
  onMergeBeasts: (id1: string, id2: string) => void;
  onAutoFuseBeasts: () => void;
}

export function genesisBeastsTabHTML(props: GenesisBeastsTabProps): string {
  const {
    beasts, filteredBeasts, totalBeastDps, selectedRankFilter, beastSort,
    selectedBeast1, selectedBeast2, salvageMode, salvageIds, salvageTargets,
    onSelectRankFilter, onSetBeastSort, onSelectBeast, onToggleSalvageMode,
    onSelectAllSalvage, onConfirmSalvage, onMergeBeasts, onAutoFuseBeasts,
  } = props;

  const rankFilterChips = buildRankFilterChips(selectedRankFilter, onSelectRankFilter);
  const sortChips = buildSortChips(beastSort, onSetBeastSort);

  const cards: string = filteredBeasts.length === 0
    ? emptyBeastHTML(beasts.beasts.length === 0)
    : filteredBeasts.map((beast) => beastCardHTML(beast, salvageMode, salvageIds, selectedBeast1, selectedBeast2)).join("");

  const actions = beastActionsHTML({
    beasts: beasts.beasts,
    salvageMode, salvageIds, salvageTargets,
    selectedBeast1, selectedBeast2,
    onToggleSalvageMode, onSelectAllSalvage, onConfirmSalvage,
    onMergeBeasts, onAutoFuseBeasts,
  });

  return `
    <div class="beasts-tab">
      <div class="beasts-header-info">
        <div class="beasts-header-row">
          <div class="beasts-header-title">COMPANION BEAST ROSTER</div>
          <div class="beasts-header-sub">${beasts.beasts.length}/${BEAST_CAP} ACTIVE · ${fmtShort(totalBeastDps)} DPS</div>
        </div>
        <div class="beasts-rank-filters">
          ${rankFilterChips}
        </div>
        <div class="beasts-sort-row">
          <div class="beasts-sort-chips">
            ${sortChips}
          </div>
          <button class="btn-auto-fuse" data-action="auto-fuse">FUSE DUPLICATES</button>
        </div>
      </div>
      ${cards}
      ${actions}
    </div>
  `;
}

function buildRankFilterChips(selectedRank: number, onSelectRankFilter: (rank: number) => void): string {
  const chips: Array<[string, number, string]> = [["ALL", 0, colors.success]];
  for (let rank = 1; rank <= MAX_RANK; rank++) {
    chips.push([beastRankLabel(rank).toUpperCase(), rank, beastRankColor(rank)]);
  }
  return chips.map(([label, filterIdx, chipColor]) => {
    const isSel = selectedRank === filterIdx;
    return `
      <div class="rank-filter-chip ${isSel ? "active" : ""}" data-rank-filter="${filterIdx}" style="--chip-color:${chipColor}">
        <button class="rank-filter-btn" data-rank-filter="${filterIdx}">${label}</button>
      </div>
    `;
  }).join("");
}

function buildSortChips(sort: BeastSortState, onSetBeastSort: (sort: BeastSortState) => void): string {
  const keys: BeastSortKey[] = [BeastSortKey.DPS, BeastSortKey.RANK, BeastSortKey.STARS, BeastSortKey.LEVEL, BeastSortKey.HP, BeastSortKey.NAME];
  const directionChips: Array<[boolean, string]> = [
    [true, "▲"],
    [false, "▼"],
  ];
  return keys.map((key) => sortChipHTML(key, sort.key === key, () => onSetBeastSort({ ...sort, key }))).join("") +
    directionChips.map(([ascending, label]) => sortChipHTML(label, sort.ascending === ascending, () => onSetBeastSort({ ...sort, ascending }))).join("");
}

function sortChipHTML(label: string, selected: boolean, onClick: () => void): string {
  return `
    <div class="sort-chip ${selected ? "active" : ""}" data-sort-chip="${label}">
      <button class="sort-chip-btn" data-sort-chip="${label}">${label}</button>
    </div>
  `;
}

function emptyBeastHTML(emptyTamed: boolean): string {
  return `
    <div class="beasts-empty">
      <div class="beasts-empty-text">${emptyTamed ? "NO BEASTS MATCH CURRENT FILTER." : "NO COMPANIONS TAMED YET. ENGAGE HIGHER SECTORS TO TAME MONSTERS."}</div>
    </div>
  `;
}

function beastCardHTML(
  beast: Beast,
  salvageMode: boolean,
  salvageIds: Set<string>,
  selectedBeast1: string | null,
  selectedBeast2: string | null,
): string {
  const isSalvageSel = salvageMode && salvageIds.has(beast.id);
  const isSel1 = !salvageMode && selectedBeast1 === beast.id;
  const isSel2 = !salvageMode && selectedBeast2 === beast.id;
  const dpsVal = beastDps(beast);
  const rankColor = beastRankColor(beast.rank);
  const rankLabel = beastRankLabel(beast.rank);
  const isFiveStar = beast.stars >= 5;
  const isApex = isFiveStar && beast.rank >= 7;
  const isAscensionReady = isFiveStar && beast.rank < 7;

  const borderColor = isSalvageSel ? colors.danger : isSel1 || isSel2 ? colors.success : rankColor;
  const borderGlow = isSel1 || isSel2 || isSalvageSel;
  const cardBg = isSalvageSel ? hexWithAlpha(colors.danger, 0.15) : isSel1 || isSel2 ? hexWithAlpha(colors.success, 0.15) : colors.card;
  const topAccent = isFiveStar ? rankColor : hexWithAlpha(rankColor, 0.55);

  const starRowHTML = isFiveStar
    ? fiveStarTierCueHTML(beast, rankColor, isApex)
    : beastStarRowHTML(beast.rank, beast.stars);

  const ascensionCue = isAscensionReady ? nextEvolutionCueHTML(beast.rank, rankColor) : "";

  return `
    <div class="beast-card ${borderGlow ? "glow-border" : ""}" data-beast-id="${beast.id}" style="--border-color:${borderColor};--card-bg:${cardBg};--top-accent:${topAccent};--rank-color:${rankColor}">
      <div class="beast-card-top-accent"></div>
      <div class="beast-card-body">
        <div class="beast-card-left">
          <div class="beast-card-name-row">
            <div class="beast-name">${beast.name.toUpperCase()}</div>
            <div class="beast-rank-badge" style="--rank-color:${rankColor}">${rankLabel}</div>
            <div class="beast-level-badge">LVL ${beast.lvl}</div>
          </div>
          <div class="beast-trait-row" style="--rank-color:${rankColor}">${beast.trait.toUpperCase()} · ${beast.element.toUpperCase()}</div>
          <div class="beast-stars-row">
            ${starRowHTML}
            <div class="beast-xp-text">XP: ${fmtShort(beast.xp)}/${fmtShort(xpForLevel(beast.lvl))}</div>
          </div>
          ${ascensionCue}
        </div>
        <div class="beast-card-right">
          <div class="beast-dps" style="color:${isFiveStar ? rankColor : colors.success}">${fmtShort(dpsVal)} DPS</div>
          <div class="beast-hp">HP ${fmtShort(beast.hp)}/${fmtShort(beast.maxHp)}</div>
          ${salvageMode ? `
            <div class="beast-salvage-value" style="color:${isSalvageSel ? colors.danger : colors.textDisabled}">
              +${fmtShort(bones(beast))} BONE · +${fmtShort(gold(beast))} CR
            </div>
          ` : ""}
        </div>
      </div>
    </div>
  `;
}

function fiveStarTierCueHTML(beast: Beast, rankColor: string, isApex: boolean): string {
  const cue = isApex ? beastRankLabel(beast.rank) : "5★ TIER REACHED";
  const bgColor = isApex ? hexWithAlpha(rankColor, 0.22) : hexWithAlpha(colors.rank, 0.2);
  const borderColor = isApex ? rankColor : colors.rank;
  return `
    <div class="five-star-cue" style="--cue-bg:${bgColor};--cue-border:${borderColor};--cue-color:${isApex ? rankColor : colors.rank}">
      ${cue}
    </div>
  `;
}


function nextEvolutionCueHTML(rank: number, rankColor: string): string {
  const nextWord = beastRankLabel(Math.max(1, rank + 1));
  return `
    <div class="ascension-cue" style="color:${rankColor}">ASCEND TO ${nextWord.toUpperCase()}</div>
  `;
}

function beastActionsHTML(
  props: {
    beasts: Beast[];
    salvageMode: boolean;
    salvageIds: Set<string>;
    salvageTargets: Beast[];
    selectedBeast1: string | null;
    selectedBeast2: string | null;
    onToggleSalvageMode: () => void;
    onSelectAllSalvage: () => void;
    onConfirmSalvage: () => void;
    onMergeBeasts: (id1: string, id2: string) => void;
    onAutoFuseBeasts: () => void;
  },
): string {
  const {
    beasts, salvageMode, salvageIds, salvageTargets,
    selectedBeast1, selectedBeast2,
    onToggleSalvageMode, onSelectAllSalvage, onConfirmSalvage,
    onMergeBeasts, onAutoFuseBeasts,
  } = props;
  const b1 = beasts.find((b) => b.id === selectedBeast1);
  const b2 = beasts.find((b) => b.id === selectedBeast2);
  const canMerge = !salvageMode && b1 != null && b2 != null &&
    b1.name === b2.name && b1.rank === b2.rank && b1.stars === b2.stars &&
    !(b1.rank >= 7 && b1.stars >= 5);
  const canSalvage = salvageTargets.length > 0;
  const salvageAllCount = salvageIds.size === beasts.length ? "CLEAR" : "SELECT ALL";

  return `
    <div class="beast-actions">
      <button class="btn-salvage-mode" data-action="toggle-salvage">${salvageMode ? "CANCEL SALVAGE MODE" : "SALVAGE BEASTS"}</button>
      ${salvageMode ? `
        <div class="salvage-mode-actions">
          <button class="btn-salvage-select-all" data-action="select-all-salvage">${salvageAllCount}</button>
          <button class="btn-salvage-confirm" data-action="confirm-salvage" ${canSalvage ? "" : "disabled"}>
            ${canSalvage ? `SALVAGE ${salvageTargets.length} (+${fmtShort(totalBones(salvageTargets))} BONE)` : "SELECT BEASTS TO SALVAGE"}
          </button>
        </div>
      ` : ""}
      <button class="btn-merge-beasts" data-action="merge-beasts" ${canMerge ? "" : "disabled"}>
        ${canMerge ? (b1.stars >= 5 ? `MERGING (EVOLVES TO ${beastRankLabel(b1.rank + 1).toUpperCase()}!)` : "MERGING (+★)") : "MERGING"}
      </button>
    </div>
  `;
}

function xpForLevel(lvl: number): number {
  return Math.floor(50 * Math.pow(1.25, lvl - 1));
}

function hexWithAlpha(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
