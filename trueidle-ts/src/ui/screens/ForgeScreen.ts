// ForgeScreen.ts — TS port of Kotlin ui/screens/ForgeScreen.kt + forge sub-sections
// 3-section forge workstation: SMELTING, MERGING, EQUIPMENT (recipes).

import { GameState, DisciplineUpgrade, SmeltingBatch } from "../../model/GameState";
import { colors } from "../theme";
import { sectionBannerHTML } from "../components/SectionChrome";
import { fmtShort } from "../../core/format";
import { BRACKETS, familyOf, forOrdinal, size as tierSize } from "../../core/TierConfig";
import { markLabel } from "../../core/EquipmentTierEvolution";
import * as xpCurves from "../../core/XpCurves";
import { TierColors, TierPalette } from "../TierStyling";
import { ForgeTierPreset } from "../ForgeTierPreset";
import { xpProgressBarHTML } from "../components/XpProgressBar";
import { spriteHTML } from "./arsenal/Grid";
import "./forge.css";
import { SMELT_RECIPES, smeltSeconds, barsPerBatch, orePerBatch, coalPerBatch, furnaceBays, mergeCeiling, mergeRatio, mergeBatchOptions, mergesPerAutomationPass, mergeAutomationUnlocked, automationUnlocked, barName } from "../../core/ForgingCatalog";
import { RECIPES_BY_GROUP, GROUPS, isWeapon } from "../../core/ContentCatalog";

export type ForgeSection = "SMELTING" | "MERGING" | "EQUIPMENT";
export type ForgeCategory = "ALL" | "RIFLE" | "SIDEARM" | "BLADE" | "HEAD" | "BODY" | "ARMS" | "LEGS" | "SUPPORT";

export interface ForgeScreenProps {
  state: GameState;
  activeSection: ForgeSection;
  activeCategory: ForgeCategory;
  selectedBracket: string;
  selectedTierOrdinal: number;
  autoBarUsagePct: number;
  onSelectSection: (section: ForgeSection) => void;
  onSelectCategory: (category: ForgeCategory) => void;
  onSelectBracket: (bracket: string) => void;
  onSelectTierOrdinal: (ordinal: number) => void;
  onStartSmelting: (count: number) => void;
  onSelectSmeltOre: (ore: string) => void;
  onMergeBars: (tier: number, qty: number) => void;
  onBuyForgeUpgrade: (id: string) => void;
  onToggleAutoSmelt: () => void;
  onToggleAutoMerge: () => void;
  onToggleAutoCraft: () => void;
  onSetAutoCraftTier: (tier: number) => void;
  onSetAutoBarUsage: (pct: number) => void;
  onCraftEquipment: (slot: string, tier: number, bar: string, name: string, qty: number) => void;
  onUpgradeDiscipline: (cat: string, id: string) => void;
  onCraftHighest: () => void;
}

const SECTION_LABELS: Array<[ForgeSection, string]> = [
  ["SMELTING", "SMELTING"],
  ["MERGING", "BAR MERGING"],
  ["EQUIPMENT", "EQUIPMENT"],
];

export function tierBracketOf(name: string): { name: string; startOrdinal: number; endOrdinal: number } | null {
  return BRACKETS.find((bracket) => bracket.name === name) ?? null;
}

function canonicalSlot(category: ForgeCategory): string {
  const map: Record<ForgeCategory, string> = {
    "ALL": "Rifle", "RIFLE": "Rifle", "SIDEARM": "Sidearm", "BLADE": "Blade",
    "HEAD": "Visor", "BODY": "Vest", "ARMS": "Grips", "LEGS": "Pants", "SUPPORT": "Rig",
  };
  return map[category] ?? "Rifle";
}

function inventoryCounts(state: GameState): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of state.inventory) {
    counts[item.name] = (counts[item.name] ?? 0) + (item.count ?? 1);
  }
  return counts;
}

function recipeCount(state: GameState, category: ForgeCategory, bracket: string, ordinal: number): number {
  const groups = category === "ALL" ? GROUPS : [canonicalSlot(category)];
  const activeBracket = bracket ? tierBracketOf(bracket) : null;
  const [lo, hi] = ordinal > 0
    ? [ordinal, ordinal]
    : activeBracket ? [activeBracket.startOrdinal, activeBracket.endOrdinal]
    : [1, tierSize()];
  let count = 0;
  for (const group of groups) {
    const recipes = RECIPES_BY_GROUP[group] ?? [];
    for (const r of recipes) { if (r.tier >= lo && r.tier <= hi) count++; }
  }
  return count;
}

function readyCount(state: GameState, category: ForgeCategory, bracket: string, ordinal: number): number {
  const groups = category === "ALL" ? GROUPS : [canonicalSlot(category)];
  const activeBracket = bracket ? tierBracketOf(bracket) : null;
  const [lo, hi] = ordinal > 0
    ? [ordinal, ordinal]
    : activeBracket ? [activeBracket.startOrdinal, activeBracket.endOrdinal]
    : [1, tierSize()];
  const counts = inventoryCounts(state);
  let ready = 0;
  for (const group of groups) {
    const recipes = RECIPES_BY_GROUP[group] ?? [];
    for (const r of recipes) {
      if (r.tier >= lo && r.tier <= hi && (counts[r.reqBar] ?? 0) >= r.reqQty) ready++;
    }
  }
  return ready;
}

export function forgeScreenHTML(props: ForgeScreenProps): string {
  const {
    state, activeSection, activeCategory, selectedBracket, selectedTierOrdinal,
    autoBarUsagePct,
    onSelectSection, onSelectCategory, onSelectBracket, onSelectTierOrdinal,
    onStartSmelting, onSelectSmeltOre, onMergeBars, onBuyForgeUpgrade,
    onToggleAutoSmelt, onToggleAutoMerge, onToggleAutoCraft, onSetAutoCraftTier,
    onSetAutoBarUsage, onCraftEquipment, onUpgradeDiscipline, onCraftHighest,
  } = props;

  const sectionTabs = SECTION_LABELS.map(([key, label]) =>
    tabHTML(key, activeSection === key)
  ).join("");

  const content = activeSection === "SMELTING"
    ? smeltingContent(state, onSelectSmeltOre, onStartSmelting, onBuyForgeUpgrade, onToggleAutoSmelt, onToggleAutoMerge, onToggleAutoCraft, onSetAutoCraftTier, autoBarUsagePct, onSetAutoBarUsage)
    : activeSection === "MERGING"
      ? mergingContent(state, onMergeBars, onBuyForgeUpgrade, onToggleAutoMerge, autoBarUsagePct, onSetAutoBarUsage)
      : equipmentContent(state, activeCategory, selectedBracket, selectedTierOrdinal, onSelectCategory, onSelectBracket, onSelectTierOrdinal, onCraftEquipment, onUpgradeDiscipline, onCraftHighest);

  return `
    <div class="forge-shell">
      ${sectionBannerHTML({ code: "FORGERY // FABRICATION BAY", title: "WORKSTATION", subtitle: recipeCount(state, activeCategory, selectedBracket, selectedTierOrdinal) + " RECIPES ARMED · " + readyCount(state, activeCategory, selectedBracket, selectedTierOrdinal) + " READY TO PRESS · " + tierSize() + " TIER LADDER", accent: colors.credits, readout: "SMITH " + state.armory.smithingLvl })}
      <div class="forge-section-tabs">${sectionTabs}</div>
      <div class="forge-body">${content}</div>
    </div>
  `;
}

export function tabHTML(label: string, active: boolean): string {
  return `
    <div class="forge-section-tab ${active ? "active" : ""}" data-forge-section="${label}" style="--tab-color:${colors.credits};">
      <button class="forge-section-tab-btn" data-forge-section="${label}">${label}</button>
    </div>
  `;
}

// ---- SMELTING ----

export function smeltingContent(
  state: GameState,
  onSelectSmeltOre: (ore: string) => void,
  onStartSmelting: (count: number) => void,
  onBuyForgeUpgrade: (id: string) => void,
  onToggleAutoSmelt: () => void,
  onToggleAutoMerge: () => void,
  onToggleAutoCraft: () => void,
  onSetAutoCraftTier: (tier: number) => void,
  autoBarUsagePct: number,
  onSetAutoBarUsage: (pct: number) => void,
): string {
  const forge = state.forge;
  const upgrades = forge.smeltingUpgrades;
  const recipe = SMELT_RECIPES.find((r) => r.ore.toLowerCase() === (forge.selectedOre ?? "").toLowerCase()) ?? SMELT_RECIPES[0];
  const oreEach = orePerBatch(upgrades);
  const coalEach = coalPerBatch(upgrades);
  const seconds = smeltSeconds(upgrades);
  const barsEach = barsPerBatch(upgrades);
  const bays = furnaceBays(upgrades);
  const freeBays = Math.max(0, bays - forge.batches.length);
  const oreHave = (inventoryCounts(state)[recipe.ore] ?? 0);
  const coalHave = (inventoryCounts(state)["Coal"] ?? 0);
  const possible = Math.max(0, Math.min(Math.floor(oreHave / oreEach), Math.floor(coalHave / coalEach), freeBays));
  const smeltUnlocked = automationUnlocked(upgrades);

  const oreChips = SMELT_RECIPES.map((smelt) => {
    const selected = smelt.ore === recipe.ore;
    const owned = inventoryCounts(state)[smelt.ore] ?? 0;
    return `
      <div class="smelt-ore-chip ${selected ? "selected" : ""}" data-smelt-ore="${smelt.ore}" style="--chip-color:${colors.credits};">
        <button class="smelt-ore-btn" data-smelt-ore="${smelt.ore}">${smelt.ore.toUpperCase()} (${fmtShort(owned)})</button>
      </div>
    `;
  }).join("");

  const outputBar = recipe.bar;
  const batches = forge.batches.map((batch: SmeltingBatch, index: number) => {
    const total = Math.max(0.1, smeltSeconds(upgrades));
    const progress = Math.max(0, Math.min(1, 1 - batch.remainingSeconds / total));
    const batchBar = barName(batch.ore);
    return `
      <div class="smelt-bay" data-smelt-bay="${index}">
        <div class="smelt-bay-header">
          <span class="smelt-bay-label">
            <span class="ore-sprite">${oreSprite(batch.ore)}</span>
            <span class="smelt-arrow">-></span>
            <span class="bar-sprite">${barSprite(batchBar)}</span>
            BAY ${index + 1} · ${batchBar.toUpperCase()}
          </span>
          <span class="smelt-bay-time">${Math.floor(progress * 100)}% · ${Math.floor(batch.remainingSeconds)}s</span>
        </div>
        <div class="smelt-bay-track">
          <div class="smelt-bay-fill" style="width:${(progress * 100)}%;background:${colors.credits};"></div>
        </div>
      </div>
    `;
  }).join("") || `<div class="smelt-empty">NO BATCH LOADED. SELECT AN ORE AND PRESS SMELT.</div>`;

  const smeltingUpgrades = upgrades.map((upg) => forgeUpgradeRow(upg, state.player.gold, onBuyForgeUpgrade)).join("");

  return `
    <div class="smelting-section">
      <div class="section-banner" style="--accent:${colors.credits};">
        <div class="section-banner-accent"></div>
        <div class="section-banner-text">
          <div class="section-banner-code">FORGERY // SMELTING</div>
          <div class="section-banner-title">FURNACE BAY</div>
          <div class="section-banner-sub">${forge.batches.length}/${bays} BAYS RUNNING · ${fmtShort(oreEach)} ORE + ${fmtShort(coalEach)} COAL -> ${fmtShort(barsEach)} BAR · ${Math.floor(seconds)}s</div>
          <div class="section-banner-readout">${fmtShort(forge.barsSmelted)} BARS</div>
        </div>
      </div>
      <div class="sci-fi-panel" style="--panel-accent:${colors.credits};">
        <div class="sci-fi-panel-title">FURNACE FEED</div>
        <div class="sci-fi-panel-tag">${fmtShort(oreHave)} ORE</div>
        <div class="panel-body">
          <div class="panel-micro-text">SELECT THE ORE THIS FURNACE LOADS</div>
          <div class="smelt-ore-chips">${oreChips}</div>
        </div>
      </div>
      <div class="tech-card" style="--accent:${colors.credits};">
        <div class="tech-card-title">${recipe.ore.toUpperCase()}</div>
        <div class="tech-card-tag">OUTPUT: ${outputBar.toUpperCase()}</div>
        <div class="tech-card-body">
          <div class="recipe-row">
            <span class="ore-sprite">${oreSprite(recipe.ore)}</span>
            <span class="recipe-arrow" style="color:${colors.credits};">-></span>
            <span class="bar-sprite">${barSprite(outputBar)}</span>
            <span class="recipe-output">${outputBar.toUpperCase()}</span>
          </div>
          <div class="forge-readout ${oreHave >= oreEach ? "ok" : "bad"}"><span class="forge-readout-label">ORE PER BATCH</span><span class="forge-readout-value">${fmtShort(oreEach)}x ${recipe.ore}</span></div>
          <div class="forge-readout ${coalHave >= coalEach ? "ok" : "bad"}"><span class="forge-readout-label">COAL PER BATCH</span><span class="forge-readout-value">${fmtShort(coalEach)}x Coal</span></div>
          <div class="forge-readout ok"><span class="forge-readout-label">BARS PER BATCH</span><span class="forge-readout-value">${fmtShort(barsEach)}x ${outputBar}</span></div>
          <div class="forge-readout ok"><span class="forge-readout-label">PRODUCTION TIME</span><span class="forge-readout-value">${seconds.toFixed(1)}s</span></div>
          <div class="forge-readout ${freeBays > 0 ? "ok" : "bad"}"><span class="forge-readout-label">FURNACE CAPACITY</span><span class="forge-readout-value">${forge.batches.length}/${bays} BAYS</span></div>
        </div>
      </div>
      <div class="sci-fi-panel" style="--panel-accent:${colors.chrome};">
        <div class="sci-fi-panel-title">FURNACE BAYS</div>
        <div class="sci-fi-panel-tag">${freeBays} FREE</div>
        <div class="panel-body">${batches}</div>
      </div>
      <div class="smelt-actions">
        <button class="forgery-btn ${possible > 0 ? "primary" : "default"}" data-start-smelt="1" ${possible > 0 ? "" : "disabled"}>SMELT 1 BATCH</button>
        <button class="forgery-btn ${possible > 0 && freeBays > 0 ? "primary" : "default"}" data-start-smelt="${freeBays}" ${possible > 0 && freeBays > 0 ? "" : "disabled"}>FILL ${freeBays} BAYS</button>
      </div>
      <div class="sci-fi-panel forge-automation-panel" style="--panel-accent:${colors.chrome};">
        <div class="sci-fi-panel-title">FORGE AUTOMATION</div>
        <div class="sci-fi-panel-tag">${autoBarUsagePct}% BAR USAGE</div>
        <div class="panel-body">
          <div class="automation-toggle ${smeltUnlocked ? "" : "locked"}">
            <span class="automation-label">AUTOMATED SMELTING</span>
            <span class="automation-hint">${smeltUnlocked ? `Refills free bays with ${recipe.ore}.` : "Research Automated Smelting to unlock."}</span>
            <button class="automation-switch ${forge.autoSmelt ? "on" : ""}" data-auto-smelt="${forge.autoSmelt ? "off" : "on"}" ${smeltUnlocked ? "" : "disabled"}>${forge.autoSmelt ? "ON" : "OFF"}</button>
          </div>
          <div class="automation-toggle ${mergeAutomationUnlocked(forge.mergeUpgrades) ? "" : "locked"}">
            <span class="automation-label">MERGE AUTOMATION</span>
            <span class="automation-hint">${mergeAutomationUnlocked(forge.mergeUpgrades) ? "Merges eligible bars every pass." : "Research Merge Automation to unlock."}</span>
            <button class="automation-switch ${forge.autoMerge ? "on" : ""}" data-auto-merge="${forge.autoMerge ? "off" : "on"}" ${mergeAutomationUnlocked(forge.mergeUpgrades) ? "" : "disabled"}>${forge.autoMerge ? "ON" : "OFF"}</button>
          </div>
          <div class="automation-toggle">
            <span class="automation-label">EQUIPMENT AUTOMATION</span>
            <span class="automation-hint">Forges tier ${forge.autoCraftTier} sets from the bar stock.</span>
            <button class="automation-switch ${forge.autoCraft ? "on" : ""}" data-auto-craft="${forge.autoCraft ? "off" : "on"}">${forge.autoCraft ? "ON" : "OFF"}</button>
          </div>
          <div class="auto-craft-tier-row">
            <span class="auto-craft-label">AUTO-FORGE TIER</span>
            <button class="auto-craft-btn" data-set-auto-craft-tier="${forge.autoCraftTier - 1}">-</button>
            <span class="auto-craft-value" style="color:${colors.credits};">T${forge.autoCraftTier}</span>
            <button class="auto-craft-btn" data-set-auto-craft-tier="${forge.autoCraftTier + 1}">+</button>
          </div>
          <div class="auto-bar-usage-row">
            <span class="auto-bar-label">SHARE OF EACH STACK AUTOMATION MAY SPEND</span>
            ${usageChips(autoBarUsagePct, "auto_bar_usage", onSetAutoBarUsage)}
          </div>
        </div>
      </div>
      ${smeltingUpgrades}
    </div>
  `;
}

// ---- MERGING ----

export function mergingContent(
  state: GameState,
  onMergeBars: (tier: number, qty: number) => void,
  onBuyForgeUpgrade: (id: string) => void,
  onToggleAutoMerge: () => void,
  autoBarUsagePct: number,
  onSetAutoBarUsage: (pct: number) => void,
): string {
  const forge = state.forge;
  const upgrades = forge.mergeUpgrades;
  const ceiling = mergeCeiling(upgrades);
  const counts = inventoryCounts(state);
  const batchOptions = mergeBatchOptions(upgrades);
  const automationUnlockedFlag = mergeAutomationUnlocked(upgrades);
  const mergesPerPass = mergesPerAutomationPass(upgrades);

  const tiers: string[] = [];
  for (let tier = 1; tier < 20; tier++) {
    const fromBar = barAtTier(tier);
    const toBar = barAtTier(tier + 1);
    if (!fromBar || !toBar) continue;
    const ratio = mergeRatio(tier, upgrades);
    const have = counts[fromBar] ?? 0;
    const merges = Math.floor(have / ratio);
    const locked = tier + 1 > ceiling;
    const output = counts[toBar] ?? 0;

    const buttons = batchOptions.map((option) => {
      const label = option === 1000000 ? "MAX" : "x" + option;
      return `
        <button class="merge-btn ${option === 1000000 ? "primary" : "default"}" data-merge-tier="${tier}" data-merge-qty="${option}" ${locked || merges === 0 ? "disabled" : ""}>
          ${label}
        </button>
      `;
    }).join("");

    tiers.push(`
      <div class="merge-tier-row ${locked ? "locked" : merges > 0 ? "ready" : ""}" data-merge-tier="${tier}" style="--merge-color:${colors.chrome};">
        <div class="merge-tier-header">
          <div class="merge-tier-bars">
            ${barSprite(fromBar)}
            <span class="merge-arrow" style="color:${locked ? colors.textDisabled : colors.credits};">-></span>
            ${barSprite(toBar)}
          </div>
          <div class="merge-tier-info">
            <div class="merge-tier-name" style="color:${locked ? colors.textDisabled : colors.textPrimary};">${fromBar} -> ${toBar}</div>
            <div class="merge-tier-meta" style="color:${locked ? colors.hp : colors.textDisabled};">${locked ? "TIER UNLOCK RESEARCH REQUIRED" : `RATIO ${ratio}:1 · AVAILABLE ${merges}`}</div>
          </div>
          <div class="merge-tier-counts">
            <div class="merge-tier-have" style="color:${merges > 0 ? colors.success : colors.hp};">${fmtShort(have)} HELD</div>
            <div class="merge-tier-output">${fmtShort(output)} ${toBar}</div>
          </div>
        </div>
        <div class="merge-tier-buttons">${buttons}</div>
        ${merges > 0 && !locked ? `<div class="merge-preview" style="color:${colors.credits};">PREVIEW: ${fmtShort(ratio * merges)}x ${fromBar} -> ${fmtShort(merges)}x ${toBar}</div>` : ""}
      </div>
    `);
  }

  return `
    <div class="merging-section">
      <div class="section-banner" style="--accent:${colors.chrome};">
        <div class="section-banner-accent"></div>
        <div class="section-banner-text">
          <div class="section-banner-code">FORGERY // BAR MERGING</div>
          <div class="section-banner-title">TIER LADDER</div>
          <div class="section-banner-sub">ADJACENT-TIER CONVERSION · CEILING TIER ${ceiling} · ${fmtShort(forge.mergesDone)} MERGES</div>
          <div class="section-banner-readout">MAX TIER ${ceiling}</div>
        </div>
      </div>
      <div class="sci-fi-panel" style="--panel-accent:${colors.credits};">
        <div class="sci-fi-panel-title">MERGE AUTOMATION</div>
        <div class="sci-fi-panel-tag">${automationUnlockedFlag ? `${mergesPerPass} MERGES / PASS` : "LOCKED"}</div>
        <div class="panel-body">
          <div class="automation-toggle ${automationUnlockedFlag ? "" : "locked"}">
            <span class="automation-label">AUTOMATIC MERGING</span>
            <span class="automation-hint">${automationUnlockedFlag ? "Runs from the lowest eligible tier upward." : "Research Merge Automation to unlock."}</span>
            <button class="automation-switch ${forge.autoMerge ? "on" : ""}" data-auto-merge="${forge.autoMerge ? "off" : "on"}" ${automationUnlockedFlag ? "" : "disabled"}>${forge.autoMerge ? "ON" : "OFF"}</button>
          </div>
          <div class="auto-bar-usage-row">
            <span class="auto-bar-label">SHARE OF EACH STACK AUTOMATION MAY SPEND</span>
            ${usageChips(autoBarUsagePct, "merge_bar_usage", onSetAutoBarUsage)}
          </div>
        </div>
      </div>
      <div class="merge-tiers">${tiers.join("")}</div>
      ${forge.mergeUpgrades.map((upg) => forgeUpgradeRow(upg, state.player.gold, onBuyForgeUpgrade)).join("")}
    </div>
  `;
}

// ---- EQUIPMENT ----

export function equipmentContent(
  state: GameState,
  activeCategory: ForgeCategory,
  selectedBracket: string,
  selectedTierOrdinal: number,
  onSelectCategory: (category: ForgeCategory) => void,
  onSelectBracket: (bracket: string) => void,
  onSelectTierOrdinal: (ordinal: number) => void,
  onCraftEquipment: (slot: string, tier: number, bar: string, name: string, qty: number) => void,
  onUpgradeDiscipline: (cat: string, id: string) => void,
  onCraftHighest: () => void,
): string {
  const smithingUpgrades = smithingUpgradeList(state, onUpgradeDiscipline);

  const categories: Array<[ForgeCategory, string]> = [
    ["ALL", "ALL"],
    ["RIFLE", "RIFLE"],
    ["SIDEARM", "SIDE"],
    ["BLADE", "BLADE"],
    ["HEAD", "HEAD"],
    ["BODY", "BODY"],
    ["ARMS", "ARMS"],
    ["LEGS", "LEGS"],
    ["SUPPORT", "SUPPORT"],
  ];

  const categoryTabs = categories.map(([key, label]) =>
    categoryTabHTML(key, label, activeCategory === key)
  ).join("");

  const activeBracket = selectedBracket ? tierBracketOf(selectedBracket) : null;

  const allTiersChip = `
    <div class="bracket-chip ${!selectedBracket ? "selected" : ""}" data-bracket="">
      <button class="bracket-chip-btn" data-bracket="">ALL TIERS</button>
    </div>`;

  const bracketChips = BRACKETS.map((b) => {
    const selected = selectedBracket === b.name;
    const color = ForgeTierPreset.colorFor(b.startOrdinal);
    const emphasis = ForgeTierPreset.emphasis(b.startOrdinal);
    const cue = ForgeTierPreset.bracketCue(b.name);
    const label = `${b.name}${cue ? ` · ${cue}` : ""}`;
    const borderAlpha = Math.round((0.25 + 0.55 * emphasis) * 100);
    const textAlpha = Math.round((0.55 + 0.4 * emphasis) * 100);
    return `
      <div class="bracket-chip ${selected ? "selected" : ""}" data-bracket="${b.name}"
           style="--chip-color:${color};--chip-border:color-mix(in srgb, ${color} ${borderAlpha}%, transparent);--chip-text:color-mix(in srgb, ${color} ${textAlpha}%, transparent);font-size:${(10 + emphasis).toFixed(2)}px;letter-spacing:${(0.2 + 0.5 * emphasis).toFixed(2)}px;">
        <button class="bracket-chip-btn" data-bracket="${b.name}">${label}</button>
      </div>
    `;
  }).join("");

  const subTierChips = activeBracket
    ? `<div class="forge-subtier-chips">
        <div class="subtier-chip ${selectedTierOrdinal === 0 ? "selected" : ""}" data-tier-ordinal="0">
          <button class="subtier-chip-btn" data-tier-ordinal="0">ALL ${activeBracket.name}</button>
        </div>
        ${Array.from({ length: activeBracket.endOrdinal - activeBracket.startOrdinal + 1 }, (_, index) => {
          const ordinal = activeBracket.startOrdinal + index;
          const info = forOrdinal(ordinal);
          const color = ForgeTierPreset.colorFor(ordinal);
          const emphasis = ForgeTierPreset.emphasis(ordinal);
          const selected = selectedTierOrdinal === ordinal;
          const borderAlpha = Math.round((0.25 + 0.6 * emphasis) * 100);
          const textAlpha = Math.round((0.5 + 0.45 * emphasis) * 100);
          return `
            <div class="subtier-chip ${selected ? "selected" : ""}" data-tier-ordinal="${ordinal}"
                 style="--chip-color:${color};--chip-border:color-mix(in srgb, ${color} ${borderAlpha}%, transparent);--chip-text:color-mix(in srgb, ${color} ${textAlpha}%, transparent);font-size:${(10 + emphasis).toFixed(2)}px;letter-spacing:${(0.2 + 0.5 * emphasis).toFixed(2)}px;">
              <button class="subtier-chip-btn" data-tier-ordinal="${ordinal}">${info.id}</button>
            </div>
          `;
        }).join("")}
      </div>`
    : "";

  const tierSpectrum = tierSpectrumHTML(selectedBracket, selectedTierOrdinal, onSelectTierOrdinal);
  const targetTierOrdinal = selectedTierOrdinal > 0 ? selectedTierOrdinal : (activeBracket?.startOrdinal ?? 1);
  const targetTierInfo = forOrdinal(targetTierOrdinal);
  const targetTierColor = ForgeTierPreset.colorFor(targetTierOrdinal);

  const resultsSummary = {
    total: recipeCount(state, activeCategory, selectedBracket, selectedTierOrdinal),
    ready: readyCount(state, activeCategory, selectedBracket, selectedTierOrdinal),
  };

  const recipeCards = filteredRecipes(state, activeCategory, selectedBracket, selectedTierOrdinal)
    .map((recipe) => recipeCardHTML(recipe, state, onCraftEquipment))
    .join("") || `<div class="forge-empty">NO RECIPES FOUND MATCHING FILTER SELECTION</div>`;

  return `
    <div class="equipment-section">
      ${smithingUpgrades}
      <div class="forge-category-tabs">${categoryTabs}</div>
      <div class="forge-bracket-selector">
        <div class="forge-bracket-chips">${allTiersChip}${bracketChips}</div>
        ${subTierChips}
      </div>
      <div class="forge-tier-spectrum">${tierSpectrum}</div>
      <div class="tech-card forge-mastery-card" style="--accent:${colors.credits};">
        <div class="tech-card-title">FORGE &amp; SMITHING</div>
        <div class="tech-card-tag">SMITHING LV ${state.armory.smithingLvl}</div>
        <div class="tech-card-body">
          ${xpProgressBarHTML({
            className: "SMITHING FORGE",
            level: state.armory.smithingLvl,
            currentXp: state.armory.smithingXp,
            requiredXp: xpCurves.skill(state.armory.smithingLvl),
            barColor: colors.success,
          })}
        </div>
      </div>
      <div class="forge-fast-craft">
        <div class="forge-fast-craft-label" style="color:${colors.credits};">FAST FABRICATION PROTOCOLS</div>
        <div class="forge-fast-craft-buttons">
          <button class="forgery-btn default" data-auto-forge-tier="${targetTierOrdinal}" style="--btn-color:${targetTierColor};">AUTO-FORGE ${targetTierInfo.id} SET</button>
          <button class="forgery-btn default" data-craft-highest style="--btn-color:${colors.chrome};">HIGHEST POSSIBLE GEAR</button>
        </div>
      </div>
      <div class="forge-results-summary">
        <span class="forge-results-total">${resultsSummary.total} FORGE RECIPES</span>
        ${resultsSummary.ready > 0 ? `<span class="forge-results-ready" style="color:${colors.success};">${resultsSummary.ready} CRAFTABLE</span>` : ""}
      </div>
      <div class="forge-recipe-list">${recipeCards}</div>
    </div>
  `;
}

function smithingUpgradeList(state: GameState, onUpgradeDiscipline: (cat: string, id: string) => void): string {
  const upgrades = state.armory.upgrades.filter((u) =>
    ["forge_quality", "resource_saving", "nano_reinforce"].includes(u.id)
  );
  if (upgrades.length === 0) return "";
  return `
    <div class="sci-fi-panel" style="--panel-accent:${colors.credits};">
      <div class="sci-fi-panel-title">SMITHING ENHANCEMENT PROTOCOLS</div>
      <div class="sci-fi-panel-tag">${fmtShort(state.player.gold)} CR</div>
      <div class="panel-body">
        ${upgrades.map((upg) => smithingUpgradeCard(upg, state.player.gold, onUpgradeDiscipline)).join("")}
      </div>
    </div>
  `;
}

function smithingUpgradeCard(upg: DisciplineUpgrade, gold: number, onUpgradeDiscipline: (cat: string, id: string) => void): string {
  const cost = nextRank(upg.baseCost, upg.rank, upg.costMultiplier);
  const canAfford = gold >= cost;
  const isMax = upg.rank >= upg.maxRank;
  return `
    <div class="smithing-upg-card" data-upg-id="${upg.id}" style="--accent:${colors.credits};">
      <div class="upg-card-left">
        <div class="upg-name">${upg.name.toUpperCase()}</div>
        <div class="upg-desc" style="color:${colors.credits};">${upg.description}</div>
        <div class="upg-rank-badge" style="color:${isMax ? colors.credits : colors.chrome};">${isMax ? `[MAX RANK: ${upg.rank}/${upg.maxRank}]` : `[RANK ${upg.rank}/${upg.maxRank}]`}</div>
      </div>
      <button class="forgery-btn ${canAfford && !isMax ? "primary" : "default"}" data-upgrade-discipline="${upg.id}" ${canAfford && !isMax ? "" : "disabled"}>
        ${isMax ? "MAX RANK" : `ENHANCE ${fmtShort(cost)}`}
      </button>
    </div>
  `;
}

export function categoryTabHTML(key: ForgeCategory, label: string, active: boolean): string {
  return `
    <div class="forge-category-tab ${active ? "active" : ""}" data-forge-category="${key}" style="--tab-color:${colors.credits};">
      <button class="forge-category-tab-btn" data-forge-category="${key}">${label}</button>
    </div>
  `;
}

export function tierSpectrumHTML(selectedBracket: string, selectedOrdinal: number, onSelectTierOrdinal: (ordinal: number) => void): string {
  const activeBracket = selectedBracket ? tierBracketOf(selectedBracket) : null;
  const count = tierSize();
  const decimals = Math.max(1, count - 1);
  const tiers: string[] = [];
  for (let ordinal = 1; ordinal <= count; ordinal++) {
    const info = forOrdinal(ordinal);
    const visual = TierPalette.visualForOrdinal(ordinal);
    const selected = selectedOrdinal === ordinal;
    const position = Math.max(0, Math.min(1, (ordinal - 1) / decimals));
    const curve = position * position * (3 - 2 * position);
    const height = 12 + 26 * curve;
    tiers.push(`
      <div class="tier-spectrum-cell ${selected ? "selected" : ""}" data-tier-ordinal="${ordinal}"
           style="height:${height.toFixed(2)}px;background:linear-gradient(to bottom, ${visual.highlight}, ${visual.base}, ${visual.shadow});"
           title="${info.id} · ${activeBracket && ordinal >= activeBracket.startOrdinal && ordinal <= activeBracket.endOrdinal ? activeBracket.name : ""}">
        <button class="tier-spectrum-btn" data-tier-ordinal="${ordinal}" aria-label="${info.id}"></button>
      </div>
    `);
  }
  const legend = BRACKETS.map((bracket) =>
    `<span class="tier-spectrum-legend-item" style="color:${TierColors.colorForOrdinal(bracket.startOrdinal)};">${bracket.name}</span>`
  ).join("");
  return `
    <div class="tier-spectrum">
      <div class="tier-spectrum-head">
        <span class="tier-spectrum-title" style="color:${colors.credits};">RARITY SPECTRUM</span>
        <span class="tier-spectrum-range">${activeBracket ? `${activeBracket.name} · TIERS ${activeBracket.startOrdinal}-${activeBracket.endOrdinal}` : `ALL ${count} TIERS`}</span>
      </div>
      <div class="tier-spectrum-bars">${tiers.join("")}</div>
      <div class="tier-spectrum-selected" style="color:${selectedOrdinal > 0 ? colors.credits : colors.textDisabled};">
        ${selectedOrdinal > 0
          ? `SELECTED ${forOrdinal(selectedOrdinal).id} · STEP ${selectedOrdinal} OF ${count}`
          : `${count} STEPS · TAP A COLUMN TO SELECT ONE TIER`}
      </div>
      <div class="tier-spectrum-legend">${legend}</div>
    </div>
  `;
}

function filteredRecipes(state: GameState, category: ForgeCategory, bracket: string, ordinal: number): any[] {
  const groups = category === "ALL" ? GROUPS : [canonicalSlot(category)];
  const activeBracket = bracket ? tierBracketOf(bracket) : null;
  const [lo, hi] = ordinal > 0
    ? [ordinal, ordinal]
    : activeBracket ? [activeBracket.startOrdinal, activeBracket.endOrdinal]
    : [1, tierSize()];
  const results: any[] = [];
  for (const group of groups) {
    const recipes = RECIPES_BY_GROUP[group] ?? [];
    for (const r of recipes) { if (r.tier >= lo && r.tier <= hi) results.push(r); }
  }
  return results;
}

export function recipeCardHTML(recipe: any, state: GameState, onCraftEquipment: (slot: string, tier: number, bar: string, name: string, qty: number) => void): string {
  const counts = inventoryCounts(state);
  const have = counts[recipe.reqBar] ?? 0;
  const canCraft = have >= recipe.reqQty;
  const tierInfo = forOrdinal(recipe.tier);
  const visual = TierPalette.visualForOrdinal(recipe.tier);
  const isWep = isWeapon(recipe.slot);
  // Kotlin ForgeScreen passes the tier id to bracketCue despite the helper
  // taking a bracket name. Keep that exact call so the card matches the clone.
  const tierCue = ForgeTierPreset.bracketCue(tierInfo.id);
  const family = familyOf(recipe.tier);
  const mark = markLabel(recipe.tier);
  const familyLine = [
    family ? `${family} FAMILY` : "",
    mark,
    tierCue ?? "",
  ].filter(Boolean).join(" · ");

  return `
    <div class="forge-recipe-card ${canCraft ? "ready" : ""}" data-recipe-slot="${recipe.slot}" data-recipe-tier="${recipe.tier}" style="--accent:${visual.base};--tier-glow:${visual.glowAlpha};">
      <div class="recipe-tier-bar" style="height:${(3 + 2 * visual.emphasis).toFixed(2)}px;background:linear-gradient(90deg, ${visual.highlight}, ${visual.base}, ${visual.shadow});"></div>
      <div class="recipe-card-body">
        <div class="recipe-head">
          <div class="recipe-name-row">
            <span class="recipe-sprite">${spriteHTML(recipe.slot, recipe.name, recipe.tier, 0)}</span>
            <span class="recipe-name">${recipe.name.toUpperCase()}</span>
          </div>
          <span class="tier-badge" style="--tier-color:${visual.base};">${tierInfo.id}</span>
        </div>
        <div class="recipe-stat-row">
          <span class="recipe-stat-label">COMBAT ATTRIBUTE BOOST</span>
          <span class="recipe-stat" style="color:${isWep ? colors.hp : colors.credits};">${recipe.statPreview}</span>
        </div>
        <div class="recipe-family" style="color:${visual.highlight};">${familyLine}</div>
        <div class="recipe-cost-row">
          <div class="recipe-cost-left">
            <span class="bar-sprite recipe-bar-sprite">${barSprite(recipe.reqBar)}</span>
            <div class="recipe-cost-text">
              <span class="recipe-cost">COST: ${fmtShort(recipe.reqQty)}x ${recipe.reqBar}</span>
              <span class="recipe-inventory" style="color:${canCraft ? colors.success : colors.hp};">INVENTORY: ${fmtShort(have)} / ${fmtShort(recipe.reqQty)}</span>
            </div>
          </div>
          <button class="forgery-btn ${canCraft ? "primary" : "default"}" data-craft-equipment="${recipe.slot}|${recipe.tier}|${recipe.reqBar}|${recipe.name}|${recipe.reqQty}" ${canCraft ? "" : "disabled"} style="--btn-color:${visual.base};">
            FORGE
          </button>
        </div>
      </div>
    </div>
  `;
}

function barAtTier(tier: number): string | null {
  const found = SMELT_RECIPES.find((r) => r.barTier === tier);
  return found ? found.bar : null;
}

function forgeUpgradeRow(upg: DisciplineUpgrade, gold: number, onBuy: (id: string) => void): string {
  const cost = nextRank(upg.baseCost, upg.rank, upg.costMultiplier);
  const canAfford = gold >= cost;
  const isMax = upg.rank >= upg.maxRank;
  return `
    <div class="forge-upg-row" data-upg-id="${upg.id}" style="--accent:${colors.credits};">
      <div class="upg-row-left">
        <div class="upg-name">${upg.name.toUpperCase()}</div>
        <div class="upg-desc" style="color:${colors.credits};">${upg.description}</div>
        <div class="upg-rank-badge" style="color:${isMax ? colors.credits : colors.chrome};">${isMax ? `[MAX RANK: ${upg.rank}/${upg.maxRank}]` : `[RANK ${upg.rank}/${upg.maxRank}]`}</div>
      </div>
      <button class="forgery-btn ${canAfford && !isMax ? "primary" : "default"}" data-buy-forge-upgrade="${upg.id}" ${canAfford && !isMax ? "" : "disabled"}>
        ${isMax ? "MAX RANK" : `ENHANCE ${fmtShort(cost)}`}
      </button>
    </div>
  `;
}

function nextRank(baseCost: number, rank: number, costMultiplier: number): number {
  return Math.floor(baseCost * Math.pow(costMultiplier, Math.max(0, rank)));
}

function usageChips(current: number, tagPrefix: string, onSelect: (pct: number) => void): string {
  const options = [100, 75, 50, 25];
  return `
    <div class="usage-chips">
      ${options.map((pct) => `
        <button class="usage-chip ${current === pct ? "active" : ""}" data-${tagPrefix}="${pct}">${pct}%</button>
      `).join("")}
    </div>
  `;
}

function oreSprite(ore: string): string {
  return `<span class="ore-icon">${ORE_ICON_MAP[ore] ?? ORE_ICON_MAP["Stone"]}</span>`;
}

function barSprite(bar: string): string {
  return `<span class="bar-icon">${BAR_ICON_MAP[bar] ?? BAR_ICON_MAP["Stone Bar"]}</span>`;
}

const ORE_ICON_MAP: Record<string, string> = {
  "Stone": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14 9L22 10L18 16L12 14L6 16L2 10L10 9Z"/></svg>`,
  "Coal": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L4 12L8 18L16 18L20 12L12 3Z"/></svg>`,
  "Copper Ore": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3h14v18H5V3zm2 2v14h10V7H7zm3 3h4v4H10V10zm0 6h4v2H10v-2z"/></svg>`,
  "Iron Ore": `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="3"/></svg>`,
  "Tin Ore": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v3H3v-3zm1-4h16v2H4V14zm2-4h12v2H6V10zm2-4h8v2H8V6z"/></svg>`,
  "Silver Ore": `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>`,
  "Gold Ore": `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2"/></svg>`,
  "Quartz": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 22h20L12 2zm0 4l6 12H6l6-12z"/></svg>`,
  "Diamond": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L3 13l9 7 9-7-9-11z"/></svg>`,
  "Emerald": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 12h16L12 2zm0 4l5 9h-10l5-9z"/></svg>`,
  "Ruby": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10v10l8-5 8 5V10L12 2zm0 4v10l6-3 6 3V6l-6 3-6-3z"/></svg>`,
  "Sapphire": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 11h16L12 2zm0 4l4 8h-8l4-8z"/></svg>`,
  "Lapis Lazuli": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 14h8v6h8v-6h8L12 2zm0 4l4 6h-4v4h-4V10z"/></svg>`,
  "Redstone": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l8 8H8z"/></svg>`,
  "Obsidian": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 3l16 18H4z"/></svg>`,
  "Platinum Ore": `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3"/></svg>`,
  "Titanium Ore": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10v10l8-5 8 5V10L12 2zm0 4v10l6-3 6 3V10l-6 3-6-3z"/></svg>`,
  "Cobalt Ore": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10h16L12 2zm0 4l3 7h-6l3-7z"/></svg>`,
  "Uranium Ore": `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9"/><path d="M12 7v8M9 11h6"/></svg>`,
  "Mithril Ore": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10h16L12 2zm0 4l5 9h-10l5-9z"/><circle cx="12" cy="13" r="3"/></svg>`,
};

const BAR_ICON_MAP: Record<string, string> = {
  "Stone Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 5h14v4H5V5zm2 2v10h10V9H7zm2 2h6v6H9V9z"/></svg>`,
  "Copper Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3h14v18H5V3zm2 2v14h10V7H7zm3 3h4v4H10V10zm0 6h4v2H10v-2z"/></svg>`,
  "Iron Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 3h8v18H8V3zm2 2v14h6V7h-6zm2 2h2v10h-2V9z"/></svg>`,
  "Coal Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L4 12L8 18L16 18L20 12L12 3Z"/></svg>`,
  "Tin Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v3H3v-3zm1-4h16v2H4V14zm2-4h12v2H6V10zm2-4h8v2H8V6z"/></svg>`,
  "Silver Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
  "Gold Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="8" width="12" height="8" rx="2"/></svg>`,
  "Quartz Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 22h20L12 2zm0 4l6 12H6l6-12z"/></svg>`,
  "Diamond Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L3 13l9 7 9-7-9-11z"/></svg>`,
  "Emerald Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 12h16L12 2zm0 4l5 9h-10l5-9z"/></svg>`,
  "Ruby Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10v10l8-5 8 5V10L12 2zm0 4v10l6-3 6 3V6l-6 3-6-3z"/></svg>`,
  "Sapphire Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 11h16L12 2zm0 4l4 8h-8l4-8z"/></svg>`,
  "Lapis Lazuli Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 14h8v6h8v-6h8L12 2zm0 4l4 6h-4v4h-4V10z"/></svg>`,
  "Redstone Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l8 8H8z"/></svg>`,
  "Obsidian Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 3l16 18H4z"/></svg>`,
  "Platinum Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3"/></svg>`,
  "Titanium Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10v10l8-5 8 5V10L12 2zm0 4v10l6-3 6 3V10l-6 3-6-3z"/></svg>`,
  "Cobalt Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10h16L12 2zm0 4l3 7h-6l3-7z"/></svg>`,
  "Uranium Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9"/><path d="M12 7v8M9 11h6"/></svg>`,
  "Mithril Bar": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10h16L12 2zm0 4l5 9h-10l5-9z"/><circle cx="12" cy="13" r="3"/></svg>`,
};
