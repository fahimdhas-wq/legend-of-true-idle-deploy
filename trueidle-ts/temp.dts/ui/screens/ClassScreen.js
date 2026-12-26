// ClassScreen.ts — TS port of Kotlin ui/screens/ClassScreen.kt + ClassOverviewPage.kt
// 7-discipline drawer (OVERVIEW, HARVEST, FORGERY, ALCHEMY, GENESIS, SLAYER, TALENTS)
// + overview content panel showing all discipline cards.
import { colors } from "../theme";
import { icons } from "../theme/icons";
import { fmtShort } from "../../core/format";
import { classXp, farmingClassXp, miningClassXp } from "../../core/XpCurves";
import { GameCaps } from "../../core/GameCaps";
import { armyDps } from "../../core/CombatMath";
import { derivedStats } from "../../core/DerivedStats";
const SECTION_LABELS = [
    ["OVERVIEW", "OVERVIEW", "COMMAND HUB · ALL SYSTEMS", colors.chrome],
    ["HARVEST", "HARVEST", "FARMING & MINING", colors.success],
    ["FORGERY", "FORGERY", "SMITHING & GEAR CRAFT", colors.credits],
    ["ALCHEMY", "ALCHEMY", "HERBLORE & POTIONS", colors.success],
    ["GENESIS", "GENESIS", "BEASTS & REANIMATION", colors.mana],
    ["SLAYER", "SLAYER", "BOUNTY CONTRACTS", colors.hp],
    ["TALENTS", "TALENTS", "ACTIVE POWERS & PASSIVES", colors.credits],
];
export function classScreenHTML(props) {
    const { state, activeSection, onSelectSection } = props;
    const rowsHTML = disciplineDrawerRows(state, activeSection, onSelectSection);
    const sectionPanels = {
        HARVEST: props.harvestHTML,
        FORGERY: props.forgeHTML,
        ALCHEMY: props.alchemyHTML,
        GENESIS: props.genesisHTML,
        SLAYER: props.slayerHTML,
        TALENTS: props.talentHTML,
    };
    const contentHTML = activeSection === "OVERVIEW"
        ? overviewPanel(state, onSelectSection)
        : sectionPanels[activeSection] ?? emptySectionPanel(activeSection);
    const sectionColor = sectionColorFor(activeSection);
    return `
    <div class="class-shell">
      <div class="class-menu-row">
        <button class="class-menu-btn" data-class-menu-toggle>
          ${icons.skills}<span class="class-menu-label">${activeSection === "OVERVIEW" ? "✕ CLASS" : "☰ CLASS"}</span>
        </button>
        <div class="class-current-badge">
          <span class="class-current-dot" style="background:${sectionColor};"></span>
          <span class="class-current-label" style="color:${sectionColor};">${activeSection}</span>
        </div>
      </div>
      <div class="class-index">
        <div class="class-index-banner">
          <span class="class-index-accent" style="background:${colors.chrome};"></span>
          <div class="class-index-text">
            <div class="class-index-code">CLASS // DISCIPLINE INDEX</div>
            <div class="class-index-title">DISCIPLINES</div>
            <div class="class-index-meta">${SECTION_LABELS.length} ROUTES · TAP TO DEPLOY</div>
          </div>
        </div>
        <div class="class-index-rows">
          ${rowsHTML}
        </div>
      </div>
      <div class="class-content">
        ${contentHTML}
      </div>
    </div>
  `;
}
function disciplineDrawerRows(state, activeSection, onSelectSection) {
    let html = "";
    for (const [key, label, blurb, color] of SECTION_LABELS) {
        const level = levelFor(state, key);
        const selected = activeSection === key;
        html += `
      <div class="class-index-row ${selected ? "selected" : ""}" data-class-section="${key}">
        <span class="class-index-rail" style="background:${color};"></span>
        <span class="class-index-icon" style="border-color:${color};">
          ${icons.skills}
        </span>
        <div class="class-index-text-block">
          <div class="class-index-label" style="color:${selected ? color : colors.textPrimary};">${label}</div>
          <div class="class-index-blurb">${blurb}</div>
        </div>
        ${level ? `<span class="class-index-level" style="border-color:${color};color:${color};">${level}</span>` : ""}
        <span class="class-index-arrow" style="color:${selected ? color : colors.textDisabled};">›</span>
      </div>
    `;
    }
    return html;
}
function levelFor(state, key) {
    if (key === "OVERVIEW")
        return null;
    if (key === "HARVEST") {
        const lvl = Math.max(state.harvest.farmingLvl, state.harvest.miningLvl);
        return "LV " + lvl + "/" + GameCaps.MAX_LEVEL;
    }
    if (key === "FORGERY")
        return "LV " + state.armory.smithingLvl + "/" + GameCaps.MAX_LEVEL;
    if (key === "ALCHEMY")
        return "LV " + state.armory.herbloreLvl + "/" + GameCaps.MAX_LEVEL;
    if (key === "GENESIS") {
        const lvl = Math.max(state.beasts.lvl, state.necro.lvl);
        return "LV " + lvl + "/" + GameCaps.MAX_LEVEL;
    }
    if (key === "SLAYER")
        return "LV " + state.slayer.lvl + "/" + GameCaps.MAX_LEVEL;
    if (key === "TALENTS")
        return state.talent.talentPoints + " TP";
    return null;
}
function sectionColorFor(section) {
    for (const [key, , , color] of SECTION_LABELS) {
        if (key === section)
            return color;
    }
    return colors.chrome;
}
function overviewPanel(state, onSelectSection) {
    const d = derivedStats(state);
    const totalLevel = state.player.lvl + state.harvest.farmingLvl + state.harvest.miningLvl +
        state.armory.smithingLvl + state.armory.herbloreLvl + state.beasts.lvl + state.necro.lvl +
        state.training.lvl + state.slayer.lvl;
    const activeCount = [
        state.harvest.plots.length > 0 || state.harvest.veins.length > 0,
        state.armory.smithingLvl > 1,
        state.armory.herbloreLvl > 1,
        state.beasts.beasts.length > 0 || state.necro.army.length > 0,
        state.slayer.tasks.length > 0,
        state.talent.activeTalents.length > 0,
    ].filter(Boolean).length;
    const beastDpsVal = beastDpsTaming(state.beasts);
    const armyDpsVal = armyDps(state.necro);
    const potions = state.inventory.filter((i) => i.category === "Potion").reduce((acc, i) => acc + i.count, 0);
    const trainingLevels = state.training.nodes.reduce((acc, n) => acc + (n.totalLevel ?? n.level), 0);
    const plotsNotReady = state.harvest.plots.filter((p) => !p.isReady).length;
    const veinsNotReady = state.harvest.veins.filter((v) => !v.isReady).length;
    const cards = [
        categoryCardHTML("01 · COMBAT", icons.combat, colors.chrome, `FLOOR ${state.player.stageIndex} · SECTOR 01 · ${state.lifetime.totalKills} ELIMINATIONS`, null, null, state.player.lvl, state.player.xp, classXp(state.player.lvl), "COMBAT PROTOCOL", xpBarHTML("COMBAT LEVEL", state.player.lvl, state.player.xp, classXp(state.player.lvl), colors.success, true)),
        categoryCardHTML("02 · HARVEST", icons.training, colors.success, `${plotsNotReady} PLOTS · ${veinsNotReady} VEINS ACTIVE`, "OPEN", () => onSelectSection("HARVEST"), Math.max(state.harvest.farmingLvl, state.harvest.miningLvl), Math.max(state.harvest.farmingXp, state.harvest.miningXp), Math.max(farmingClassXp(state.harvest.farmingLvl), miningClassXp(state.harvest.miningLvl)), "GATHERING", xpBarHTML("FARMING", state.harvest.farmingLvl, state.harvest.farmingXp, farmingClassXp(state.harvest.farmingLvl), colors.success, state.harvest.farmingLvl >= GameCaps.MAX_LEVEL) +
            xpBarHTML("MINING", state.harvest.miningLvl, state.harvest.miningXp, miningClassXp(state.harvest.miningLvl), colors.success, state.harvest.miningLvl >= GameCaps.MAX_LEVEL)),
        categoryCardHTML("03 · FORGERY", icons.armour, colors.credits, "8 EQUIPMENT GROUPS · 109 TIERS", "OPEN", () => onSelectSection("FORGERY"), state.armory.smithingLvl, state.armory.smithingXp, classXp(state.armory.smithingLvl), "FABRICATION", xpBarHTML("SMITHING FORGE", state.armory.smithingLvl, state.armory.smithingXp, classXp(state.armory.smithingLvl), colors.success, false)),
        categoryCardHTML("04 · ALCHEMY", icons.essence, colors.success, `20 POTION TYPES · ${fmtShort(potions)} IN STOCK`, "OPEN", () => onSelectSection("ALCHEMY"), state.armory.herbloreLvl, state.armory.herbloreXp, classXp(state.armory.herbloreLvl), "BOTANICAL SYNTHESIS", xpBarHTML("HERBLORE SYNTHESIS", state.armory.herbloreLvl, state.armory.herbloreXp, classXp(state.armory.herbloreLvl), colors.success, false)),
        categoryCardHTML("05 · GENESIS", icons.skills, colors.mana, `${state.beasts.beasts.length}/${GameCaps.BEAST} BEASTS · ${fmtShort(state.necro.boneEssence)} BONE ESSENCE · ${fmtShort(beastDpsVal + armyDpsVal)} TOTAL DPS`, "OPEN", () => onSelectSection("GENESIS"), Math.max(state.beasts.lvl, state.necro.lvl), Math.max(state.beasts.xp, state.necro.xp), classXp(Math.max(state.beasts.lvl, state.necro.lvl)), "COMPANIONS", xpBarHTML("BEAST TAMING", state.beasts.lvl, state.beasts.xp, classXp(state.beasts.lvl), colors.success, false) +
            xpBarHTML("REANIMATION CORPS", state.necro.lvl, state.necro.xp, classXp(state.necro.lvl), colors.success, false)),
        categoryCardHTML("06 · SLAYER", icons.skull, colors.hp, `TARGET: ${state.slayer.currentTask.targetName.toUpperCase()} (${state.slayer.currentTask.currentKills}/${state.slayer.currentTask.requiredKills}) · ${fmtShort(state.slayer.slayerPoints)} PTS`, "OPEN", () => onSelectSection("SLAYER"), state.slayer.lvl, state.slayer.xp, classXp(state.slayer.lvl), "SLAYER CONTRACT", xpBarHTML("SLAYER MASTERY", state.slayer.lvl, state.slayer.xp, classXp(state.slayer.lvl), colors.success, false)),
        categoryCardHTML("07 · TALENTS & PASSIVES", icons.diamond, colors.credits, `${state.talent.talentPoints} TP AVAILABLE · ${fmtShort(state.talent.struggleDamageTaken)} DMG ENDURRED`, "OPEN", () => onSelectSection("TALENTS"), state.talent.activeTalents.reduce((acc, t) => acc + t.rank, 0), state.talent.struggleDamageTaken, classXp(Math.max(1, state.talent.activeTalents.reduce((acc, t) => acc + t.rank, 0))), state.training.nodes.every((n) => n.maxed) ? "PASSIVES ONLINE" : "PASSIVES LOCKED", ""),
    ].join("");
    return `
    <div class="overview-panel">
      <div class="section-banner" style="--accent:${colors.chrome};">
        <div class="section-banner-accent"></div>
        <div class="section-banner-text">
          <div class="section-banner-code">CLASS // COMMAND HUB</div>
          <div class="section-banner-title">DISCIPLINE MATRIX</div>
          <div class="section-banner-sub">${activeCount}/${6} DISCIPLINES ACTIVE · TOTAL LEVEL ${totalLevel} · ${trainingLevels} TRAINING LEVELS</div>
          <div class="section-banner-readout">FLOOR ${String(state.player.stageIndex).padStart(2, "0")} · SECTOR 01</div>
        </div>
      </div>
      <div class="overview-telemetry">
        <div class="metric-tile" style="--tile-color:${colors.chrome};">
          <div class="metric-label">DISCIPLINES</div>
          <div class="metric-value">${activeCount}/${6} ACTIVE</div>
        </div>
        <div class="metric-tile" style="--tile-color:${colors.credits};">
          <div class="metric-label">TOTAL LEVEL</div>
          <div class="metric-value">${totalLevel}</div>
        </div>
      </div>
      ${cards}
    </div>
  `;
}
function categoryCardHTML(title, icon, accentColor, quickSummary, actionLabel, onAction, level, xp, requiredXp, status, xpBarContent) {
    const xpPct = requiredXp > 0 ? Math.min(1, xp / requiredXp) : 0;
    const navSection = title.match(/·\s*(HARVEST|FORGERY|ALCHEMY|GENESIS|SLAYER|TALENTS)\b/)?.[1] ?? "";
    return `
    <div class="category-card" style="--accent:${accentColor};">
      <div class="category-card-header">
        <div class="category-card-icon" style="border-color:${accentColor};">
          ${icon}
        </div>
        <div class="category-card-title">${title}</div>
        <div class="category-card-status" style="--status-color:${accentColor};">
          <span class="status-dot"></span>
          <span class="status-label">${status}</span>
        </div>
      </div>
      <div class="category-card-summary">${quickSummary}</div>
      <div class="category-card-xp">
        ${xpBarContent ? `
          <div class="xp-bar-track">
            <div class="xp-bar-fill" style="width:${xpPct * 100}%;background:${accentColor};"></div>
          </div>
          <div class="xp-bar-label">${title.split("·")[0].trim()} ${level} · ${fmtShort(xp)} / ${fmtShort(requiredXp)}</div>
        ` : ""}
      </div>
      ${xpBarContent}
      ${actionLabel ? `
        <button class="category-card-action" data-class-nav="${navSection}" style="--btn-color:${accentColor};">
          OPEN ${actionLabel}
        </button>
      ` : ""}
    </div>
  `;
}
function xpBarHTML(label, level, currentXp, requiredXp, barColor, isMaxLevel) {
    if (isMaxLevel)
        return "";
    const pct = requiredXp > 0 ? Math.min(1, currentXp / requiredXp) : 0;
    return `
    <div class="xp-bar">
      <div class="xp-bar-label">${label}</div>
      <div class="xp-bar-track">
        <div class="xp-bar-fill" style="width:${pct * 100}%;background:${barColor};"></div>
      </div>
      <div class="xp-bar-text">${fmtShort(currentXp)} / ${fmtShort(requiredXp)}</div>
    </div>
  `;
}
function emptySectionPanel(activeSection) {
    const color = sectionColorFor(activeSection);
    return `
    <div class="section-banner" style="--accent:${color};">
      <div class="section-banner-accent"></div>
      <div class="section-banner-text">
        <div class="section-banner-code">CLASS // ${activeSection}</div>
        <div class="section-banner-title">${activeSection} SECTION</div>
        <div class="section-banner-sub">DISCIPLINE ROUTE · TAP A SECTION TO DEPLOY</div>
      </div>
    </div>
    <div class="section-empty" style="color:${color};">
      ${activeSection} — open this section from the class index.
    </div>
  `;
}
function beastDpsTaming(beasts) {
    const ferocityRank = beasts.upgrades.find((u) => u.id === "beast_ferocity")?.rank ?? 0;
    const ferocity = 1.0 + 0.15 * ferocityRank;
    return beasts.beasts.reduce((acc, b) => acc + b.dps * b.rank * (1.0 + (b.stars - 1) * 0.25), 0) * ferocity;
}
