import { colors } from "../theme";
import { icons } from "../theme/icons";
import { panelHTML, PANEL_CLASS } from "../components/Panel";
import { fmtShort } from "../../core/format";
import { GameCaps } from "../../core/GameCaps";
export function classScreenBody(state) {
    const rowsHTML = disciplineRows(state);
    const itemCount = 7;
    return `
    <div class="class-shell">
      <div class="class-menu-row">
        <button class="class-menu-btn" data-class-menu-toggle>
          ${icons.skills}<span class="class-menu-label">CLASS</span>
        </button>
        <div class="class-current-badge">
          <span class="class-current-dot" style="background:${colors.chrome};"></span>
          <span class="class-current-label">OVERVIEW</span>
        </div>
      </div>
      <div class="class-index">
        <div class="class-index-banner">
          <span class="class-index-accent"></span>
          <div class="class-index-text">
            <div class="class-index-code">CLASS // DISCIPLINE INDEX</div>
            <div class="class-index-title">DISCIPLINES</div>
            <div class="class-index-meta">${itemCount} ROUTES · TAP TO DEPLOY</div>
          </div>
        </div>
        <div class="class-index-rows">
          ${rowsHTML}
        </div>
      </div>
      <div class="class-content">
        ${overviewPanel(state)}
      </div>
    </div>
  `;
}
function disciplineRows(state) {
    const items = [
        { key: "overview", label: "OVERVIEW", blurb: "COMMAND HUB · ALL SYSTEMS", color: colors.chrome },
        { key: "harvest", label: "HARVEST", blurb: "FARMING & MINING", color: colors.success },
        { key: "forgery", label: "FORGERY", blurb: "SMITHING & GEAR CRAFT", color: colors.credits },
        { key: "alchemy", label: "ALCHEMY", blurb: "HERBLORE & POTIONS", color: colors.success },
        { key: "genesis", label: "GENESIS", blurb: "BEASTS & REANIMATION", color: colors.mana },
        { key: "slayer", label: "SLAYER", blurb: "BOUNTY CONTRACTS", color: colors.hp },
        { key: "talents", label: "TALENTS", blurb: "ACTIVE POWERS & PASSIVES", color: colors.credits },
    ];
    let html = "";
    for (const item of items) {
        const key = item.key;
        const level = levelFor(state, item.key);
        const selected = item.key === "overview";
        html += `
      <div class="class-index-row ${selected ? "selected" : ""}" data-class-section="${item.key}">
        <span class="class-index-rail" style="background:${item.color};"></span>
        <span class="class-index-icon" style="border-color:${item.color};">
          ${icons.skills}
        </span>
        <div class="class-index-text-block">
          <div class="class-index-label" style="color:${selected ? item.color : colors.textPrimary};">${item.label}</div>
          <div class="class-index-blurb">${item.blurb}</div>
        </div>
        ${level ? `<span class="class-index-level" style="border-color:${item.color};color:${item.color};">${level}</span>` : ""}
        <span class="class-index-arrow">›</span>
      </div>
    `;
    }
    return html;
}
function levelFor(state, key) {
    if (key === "overview")
        return null;
    if (key === "harvest") {
        const lvl = Math.max(state.harvest.farmingLvl, state.harvest.miningLvl);
        return "LV " + lvl + "/" + GameCaps.TALENT_POINTS_MAX;
    }
    if (key === "forgery")
        return "LV " + state.armory.smithingLvl + "/" + GameCaps.TALENT_POINTS_MAX;
    if (key === "alchemy")
        return "LV " + state.armory.herbloreLvl + "/" + GameCaps.TALENT_POINTS_MAX;
    if (key === "genesis") {
        const lvl = Math.max(state.beasts.lvl, state.necro.lvl);
        return "LV " + lvl + "/" + GameCaps.TALENT_POINTS_MAX;
    }
    if (key === "slayer")
        return "LV " + state.slayer.lvl + "/" + GameCaps.TALENT_POINTS_MAX;
    if (key === "talents")
        return state.talent.talentPoints + " TP";
    return null;
}
function overviewPanel(state) {
    const d = derivedForOverview(state);
    const rows = [
        { label: "HERO DPS", value: fmtShort(d.physicalDamage), color: colors.hp },
        { label: "TOTAL DPS", value: fmtShort(d.totalDps), color: colors.chrome },
        { label: "BEAST DPS", value: fmtShort(d.beastDps), color: colors.success },
        { label: "LEGION DPS", value: fmtShort(d.armyDps), color: colors.mana },
        { label: "CRIT CHANCE", value: fmtShort(d.critChance * 100) + "%", color: colors.rank },
        { label: "DROP CHANCE", value: fmtShort(d.lootChance * 100) + "%", color: colors.rank },
        { label: "GEAR SCORE", value: String(d.gearScore), color: colors.credits },
        { label: "TALENT POINTS", value: String(state.talent.talentPoints), color: colors.diamonds },
    ];
    return panelHTML("OVERVIEW // ALL SYSTEMS", colors.chrome, "", `
      <div class="overview-grid">
        ${rows.map((r) => `
          <div class="overview-stat" style="border-color:${r.color};--accent:${r.color};">
            <div class="overview-stat-label">${r.label}</div>
            <div class="overview-stat-value">${r.value}</div>
          </div>
        `).join("")}
      </div>
    `, PANEL_CLASS);
}
function derivedForOverview(state) {
    const d = window.__derived ?? {};
    return {
        physicalDamage: d.physicalDamage ?? 0,
        totalDps: d.totalDps ?? 0,
        beastDps: d.beastDps ?? 0,
        armyDps: d.armyDps ?? 0,
        critChance: d.critChance ?? 0,
        lootChance: d.lootChance ?? 0,
        gearScore: d.gearScore ?? 0,
    };
}
export function classScreenHTML(props) {
    return classScreenBody(props.state);
}
