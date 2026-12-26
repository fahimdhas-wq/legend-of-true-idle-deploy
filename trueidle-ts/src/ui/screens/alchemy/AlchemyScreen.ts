// AlchemyScreen.ts — TS port of Kotlin ui/screens/AlchemyScreen.kt.
// Self-contained region order: banner, mastery card, protocol upgrades, workbench list,
// bulk selector and the catalytic synthesis column. GameUI handles the data attributes.

/// <reference types="vite/client" />
import "./alchemy.css";

import { GameState, DisciplineUpgrade } from "../../../model/GameState";
import { POTIONS, PotionDef } from "../../../core/ItemCatalog";
import { fmtShort } from "../../../core/format";
import { classXp } from "../../../core/XpCurves";
import { nextRank } from "../../../core/UpgradeCosts";
import { GameCaps } from "../../../core/GameCaps";
import { colors } from "../../theme";
import {
  ALCHEMY_QTY_MODES,
  ALCHEMY_BREW_BATCH_LIMIT,
  AlchemyQtyMode,
  alchemyQtyModeLabel,
  alchemyUpgrades,
  effectiveAlchemyQty,
  escapeHtml,
  herbTier,
  potionShortEffectBadge,
  potionSlug,
  tierColor,
} from "./alchemyCatalog";

export type { AlchemyQtyMode } from "./alchemyCatalog";

export interface AlchemyUiState {
  selectedQtyMode: "1" | "10" | "100" | "1000" | "MAX";
  lastBrewedPotion: string | null;
}

export const initialAlchemyUiState: AlchemyUiState = {
  selectedQtyMode: "1",
  lastBrewedPotion: null,
};

const GREEN = colors.success;

function inventoryCounts(state: GameState): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of state.inventory) {
    counts.set(item.name, (counts.get(item.name) ?? 0) + (item.count ?? 0));
  }
  return counts;
}

function labFlaskSVG(): string {
  return `<svg class="alchemy-lab-svg" viewBox="0 0 200 90" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M79 18h42M84 18v15l-21 35a14 14 0 0 0 12 21h50a14 14 0 0 0 12-21l-21-35V18"/>
      <path d="M69 55h62"/>
      <circle cx="83" cy="69" r="3"/><circle cx="100" cy="62" r="2"/><circle cx="116" cy="72" r="2.6"/>
      <path d="M83 66v8M97 59v8M113 68v8" opacity=".45"/>
    </g>
  </svg>`;
}

function protocolIconSVG(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/>
    <path d="M7.5 15h9"/>
    <circle cx="12" cy="18" r="1" fill="currentColor" stroke="none"/>
  </svg>`;
}

function potionArtSVG(): string {
  return `<svg viewBox="0 0 32 40" fill="none" stroke="currentColor" stroke-width="1.5"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path d="M12 3h8M14 3v9L6.5 28a4 4 0 0 0 3.5 6h12a4 4 0 0 0 3.5-6L18 12V3"/>
    <path d="M9.5 27h13" opacity=".65"/>
    <circle cx="13" cy="31" r="1.4" fill="currentColor" stroke="none" opacity=".8"/>
    <circle cx="18" cy="29" r="1" fill="currentColor" stroke="none" opacity=".6"/>
    <circle cx="20" cy="33" r="1.2" fill="currentColor" stroke="none" opacity=".7"/>
  </svg>`;
}

function bannerHTML(state: GameState, protocols: number): string {
  const lvl = state.armory.herbloreLvl;
  return `
    <header class="alchemy-banner" style="--alchemy-accent:${GREEN};" data-testid="alchemy_banner">
      <span class="alchemy-banner-rail" aria-hidden="true"></span>
      <div class="alchemy-banner-copy">
        <div class="alchemy-banner-code">ALCHEMY // SYNTHESIS LAB</div>
        <h1 class="alchemy-banner-title">POTION WORKBENCH</h1>
        <div class="alchemy-banner-sub">HERBLORE LV ${lvl} · ${protocols} CRAFT PROTOCOLS · HERB STOCK READY</div>
      </div>
      <div class="alchemy-banner-readout">${escapeHtml(fmtShort(state.player.gold))} CR</div>
    </header>`;
}

function xpBarHTML(level: number, currentXp: number, requiredXp: number): string {
  const atMax = level >= GameCaps.MAX_LEVEL;
  const pct = atMax ? 100 : requiredXp > 0
    ? Math.max(0, Math.min(100, (currentXp / requiredXp) * 100))
    : 0;
  return `
    <div class="alchemy-xp" data-testid="alchemy_xp_bar">
      <div class="alchemy-xp-head">
        <span class="alchemy-xp-label">◈ HERBLORE SYNTHESIS</span>
        <span class="alchemy-xp-level">LVL ${level}</span>
        <span class="alchemy-xp-value">${escapeHtml(fmtShort(currentXp))} / ${escapeHtml(fmtShort(requiredXp))} · ${Math.floor(pct)}%</span>
      </div>
      <div class="alchemy-xp-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.floor(pct)}" aria-label="Herblore synthesis progress">
        <div class="alchemy-xp-fill" style="width:${pct.toFixed(2)}%;"></div>
      </div>
    </div>`;
}

function synthesisColumnHTML(level: number): string {
  // Kotlin AlchemySynthesisColumn: fillRatio = (0.38 + herbloreLvl.coerceAtMost(50) / 100).
  const fillRatio = Math.max(0.38, Math.min(0.85, 0.38 + Math.min(50, Math.max(0, level)) / 100));
  const bubbles = Array.from({ length: 7 }, (_, i) =>
    `<span class="alchemy-bubble" style="--alchemy-bubble-index:${i};"></span>`,
  ).join("");
  return `
    <div class="alchemy-reactor" data-testid="alchemy_synthesis_column">
      <div class="alchemy-reactor-fluid" style="width:${(fillRatio * 100).toFixed(1)}%;">
        ${bubbles}
      </div>
      <span class="alchemy-reactor-label">CATALYTIC REACTION CHAMBER · ACTIVE</span>
    </div>`;
}

function masteryCardHTML(state: GameState): string {
  const armory = state.armory;
  return `
    <section class="alchemy-card alchemy-card-growth alchemy-mastery" style="--alchemy-accent:${GREEN};" data-testid="alchemy_mastery_card">
      <header class="alchemy-card-head">
        <div class="alchemy-card-heading">
          <span class="alchemy-card-mark" aria-hidden="true"></span>
          <h2 class="alchemy-card-title">BOTANICAL ALCHEMY LAB</h2>
        </div>
        <span class="alchemy-card-tag">HERBLORE LV ${armory.herbloreLvl}</span>
      </header>
      <div class="alchemy-card-body">
        <div class="alchemy-lab" role="img" aria-label="Botanical Alchemy Synthesis Workbench">
          <div class="alchemy-lab-glow" aria-hidden="true"></div>
          ${labFlaskSVG()}
          <div class="alchemy-lab-foot">
            <span class="alchemy-lab-online">DISTILLATION RIG // ONLINE</span>
            <span class="alchemy-lab-formulas">${POTIONS.length} FORMULAS</span>
          </div>
        </div>
        ${xpBarHTML(armory.herbloreLvl, armory.herbloreXp, classXp(armory.herbloreLvl))}
        ${synthesisColumnHTML(armory.herbloreLvl)}
      </div>
    </section>`;
}

function upgradeCardHTML(upgrade: DisciplineUpgrade, gold: number): string {
  const cost = nextRank(upgrade.baseCost, upgrade.rank, upgrade.costMultiplier);
  const canAfford = gold >= cost;
  const isMax = upgrade.rank >= upgrade.maxRank;
  const enabled = canAfford && !isMax;
  return `
    <div class="alchemy-upgrade-card${enabled ? " alchemy-upgrade-ready" : ""}"
      style="--alchemy-accent:${GREEN};"
      data-testid="alchemy_upg_${escapeHtml(upgrade.id)}"
      data-alchemy-upgrade-card="${escapeHtml(upgrade.id)}">
      <span class="alchemy-protocol-icon${upgrade.rank > 0 ? " alchemy-protocol-icon-lit" : ""}" aria-hidden="true">${protocolIconSVG()}</span>
      <div class="alchemy-upgrade-info">
        <div class="alchemy-upgrade-name">${escapeHtml(upgrade.name.toUpperCase())}</div>
        <div class="alchemy-upgrade-desc">${escapeHtml(upgrade.description)}</div>
        <div class="alchemy-upgrade-rank${isMax ? " alchemy-upgrade-rank-max" : ""}">${isMax
          ? `[MAX RANK: ${upgrade.rank}/${upgrade.maxRank}]`
          : `[RANK ${upgrade.rank}/${upgrade.maxRank}]`}</div>
      </div>
      <button
        class="alchemy-btn alchemy-btn-upgrade${enabled ? " alchemy-btn-filled" : ""}"
        type="button"
        data-alchemy-upgrade="${escapeHtml(upgrade.id)}"
        data-testid="enhance_btn_${escapeHtml(upgrade.id)}"
        ${enabled ? "" : "disabled"}>
        ${isMax ? "MAX RANK" : `ENHANCE ${escapeHtml(fmtShort(cost))}`}
      </button>
    </div>`;
}

function protocolsHTML(state: GameState, upgrades: DisciplineUpgrade[]): string {
  return `
    <section class="alchemy-card alchemy-card-growth" style="--alchemy-accent:${GREEN};" data-testid="alchemy_protocols_card">
      <header class="alchemy-card-head">
        <div class="alchemy-card-heading">
          <span class="alchemy-card-mark" aria-hidden="true"></span>
          <h2 class="alchemy-card-title">HERB CRAFTING PROTOCOLS</h2>
        </div>
        <span class="alchemy-card-tag">CREDIT: ${escapeHtml(fmtShort(state.player.gold))} CR</span>
      </header>
      <div class="alchemy-card-body alchemy-upgrade-list">
        ${upgrades.map((upgrade) => upgradeCardHTML(upgrade, state.player.gold)).join("")}
      </div>
    </section>`;
}

function qtySelectorHTML(selected: AlchemyQtyMode): string {
  const buttons = ALCHEMY_QTY_MODES.map((mode) => {
    const active = mode === selected;
    return `<button
        class="alchemy-btn alchemy-qty-btn${active ? " alchemy-btn-filled" : ""}"
        type="button"
        data-alchemy-qty="${mode}"
        data-testid="brew_mode_${mode}"
        aria-pressed="${active ? "true" : "false"}">
        ${alchemyQtyModeLabel(mode)}
      </button>`;
  }).join("");
  return `
    <section class="alchemy-card alchemy-card-growth alchemy-bulk-card" style="--alchemy-accent:${GREEN};" data-testid="alchemy_bulk_card">
      <header class="alchemy-card-head">
        <div class="alchemy-card-heading">
          <span class="alchemy-card-mark" aria-hidden="true"></span>
          <h2 class="alchemy-card-title">BULK SYNTHESIS</h2>
        </div>
        <span class="alchemy-card-tag">${alchemyQtyModeLabel(selected)} BATCH</span>
      </header>
      <div class="alchemy-card-body">
        <div class="alchemy-qty-row" role="group" aria-label="Brew quantity">
          ${buttons}
        </div>
      </div>
    </section>`;
}

function potionCardHTML(
  potion: PotionDef,
  mode: AlchemyQtyMode,
  haveHerb: number,
): string {
  const tier = herbTier(potion.herb);
  const accent = tierColor(tier);
  const maxCraftable = Math.max(0, Math.floor(haveHerb / potion.herbCost));
  const qty = effectiveAlchemyQty(mode, maxCraftable);
  const totalReq = potion.herbCost * qty;
  const canBrew = haveHerb >= totalReq && qty > 0;
  const badge = potionShortEffectBadge(potion);
  const slug = potionSlug(potion.name);
  return `
    <article class="alchemy-potion-card${canBrew ? " alchemy-ready" : ""}"
      style="--alchemy-tier:${accent};"
      data-testid="potion_card_${escapeHtml(slug)}"
      data-alchemy-potion="${escapeHtml(potion.name)}"
      data-alchemy-herb="${escapeHtml(potion.herb)}"
      data-alchemy-potion-tier="${tier}">
      <span class="alchemy-potion-art" aria-hidden="true">${potionArtSVG()}</span>
      <div class="alchemy-potion-info">
        <div class="alchemy-potion-name-row">
          <span class="alchemy-tier-chip">T${tier}</span>
          <h3 class="alchemy-potion-name">${escapeHtml(potion.name)}</h3>
        </div>
        ${badge ? `<div class="alchemy-potion-effect">${escapeHtml(badge)}</div>` : ""}
        <p class="alchemy-potion-desc">${escapeHtml(potion.effectDesc)}</p>
        <div class="alchemy-potion-req-row">
          <span class="alchemy-potion-req ${canBrew ? "alchemy-req-ok" : "alchemy-req-missing"}">Req: ${escapeHtml(fmtShort(totalReq))}x T${tier} ${escapeHtml(potion.herb)}</span>
          <span class="alchemy-potion-have">(Have: ${escapeHtml(fmtShort(haveHerb))})</span>
        </div>
      </div>
      <button
        class="alchemy-btn alchemy-btn-brew${canBrew ? " alchemy-btn-filled" : ""}"
        type="button"
        data-alchemy-brew="${escapeHtml(potion.name)}|${escapeHtml(potion.herb)}"
        data-alchemy-herb-cost="${potion.herbCost}"
        data-alchemy-brew-qty="${qty}"
        data-alchemy-qty-mode="${mode}"
        data-testid="brew_btn_${escapeHtml(slug)}"
        ${canBrew ? "" : "disabled"}>
        ${qty > 1 ? `BREW ×${escapeHtml(fmtShort(qty))}` : "BREW"}
      </button>
    </article>`;
}

export function alchemyScreenBody(props: {
  state: GameState;
  ui: AlchemyUiState;
}): string {
  const { state, ui } = props;
  const upgrades = alchemyUpgrades(state.armory.upgrades);
  const counts = inventoryCounts(state);

  const potionHeader = `
    <div class="alchemy-list-head" data-testid="alchemy_list_head">
      <h2 class="alchemy-list-title">POTION SYNTHESIS LAB</h2>
      ${ui.lastBrewedPotion
        ? `<span class="alchemy-last-brewed">✓ SYNTHESIZED ${escapeHtml(ui.lastBrewedPotion)}</span>`
        : ""}
    </div>`;

  const potions = POTIONS.map((potion) =>
    potionCardHTML(potion, ui.selectedQtyMode, counts.get(potion.herb) ?? 0),
  ).join("");

  return `
    <div class="alchemy-screen" data-testid="alchemy_screen">
      ${bannerHTML(state, upgrades.length)}
      ${masteryCardHTML(state)}
      ${protocolsHTML(state, upgrades)}
      ${potionHeader}
      ${qtySelectorHTML(ui.selectedQtyMode)}
      <div class="alchemy-potion-list" data-testid="alchemy_potion_list">
        ${potions}
      </div>
    </div>`;
}

/** Exported for tests / future GameUI wiring: mirrors the Kotlin brew batch limit. */
export { ALCHEMY_BREW_BATCH_LIMIT };
