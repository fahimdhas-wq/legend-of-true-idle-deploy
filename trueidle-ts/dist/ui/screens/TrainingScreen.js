import { colors } from "../theme";
import { sciFiUpgradeCardHTML } from "../components/SciFiUpgradeCard";
import * as xpCurves from "../../core/XpCurves";
import { panelHTML, PANEL_CLASS } from "../components/Panel";
import { gaugeHTML } from "../components/Gauge";
import { fmt, fmtShort } from "../../core/format";
import * as TrainingCaps from "../../core/TrainingCaps";
export function trainingScreenBody(state) {
    const training = state.training;
    const gold = state.player.gold;
    const maxedCount = TrainingCaps.maxedNodeCount(training);
    const totalNodes = TrainingCaps.ALL_NODE_IDS.length;
    const headerPanel = panelHTML("TRAINING // DOJO DECK", colors.chrome, maxedCount + "/" + totalNodes + " MAXED · MASTERY LV " + training.lvl, `
      <div class="training-header-body">
        <div class="training-purse-row">
          <span class="stat-pill" style="background:${colors.card};border-color:${colors.credits};">
            CR ${fmtShort(gold)}
          </span>
        </div>
        <div class="training-mastery-row">
          ${xpGauge("TRAINING MASTERY", training.lvl, training.xp, xpCurves.skill(training.lvl), colors.success)}
        </div>
      </div>
    `, PANEL_CLASS);
    const basicNodes = training.nodes.filter((n) => ["str_bonus", "vit_bonus", "int_bonus", "luck_bonus"].includes(n.id));
    const advancedNodes = training.nodes.filter((n) => !["str_bonus", "vit_bonus", "int_bonus", "luck_bonus"].includes(n.id));
    return `
    ${headerPanel}
    <div class="training-dojo">
      ${basicNodes.map((n) => trainingNodeHTML(n, gold, true)).join("")}
      ${advancedNodes.map((n) => trainingNodeHTML(n, gold, false)).join("")}
    </div>
  ${sciFiUpgradeCardHTML({ name: "UPGRADE", description: "DESC", rank: 1, maxRank: 5, costLabel: "10", affordable: true, maxed: false, accent: colors.chrome })}
  `;
}
export function trainingNodeHTML(node, gold, isBasic) {
    const perRank = node.id === "luck_bonus" ? 100 : 1000000;
    const totalLevel = node.rank * perRank + node.level;
    const maxLevel = node.maxLevel > 0 ? node.maxLevel : TrainingCaps.maxLevel(node.id);
    const progress = maxLevel > 0 ? totalLevel / maxLevel : 1;
    const maxed = node.maxed || totalLevel >= maxTotalLevel(node);
    const pct = Math.max(0, Math.min(1, progress));
    const barColor = maxed ? "#ffaa00" : "#00f0ff";
    const cost = fmt(node.costGold);
    return `
    <div class="training-card">
      <div class="training-card-head">
        <div class="training-card-title">
          <span class="training-card-name">${node.name}</span>
          <span class="training-card-stat">${node.stat}</span>
        </div>
        <div class="training-card-level">
          <span class="lvl-label">LEVEL ${totalLevel}</span>
          <div class="progress-bar small">
            <div class="progress-fill" style="width:${pct * 100}%;background:${barColor};"></div>
          </div>
          <span class="lvl-cost">${cost} CR / level</span>
        </div>
      </div>
      <button
        class="btn primary train-btn"
        data-node="${node.id}"
        ${maxed ? "disabled" : ""}
      >
        ${maxed ? "MAXED" : `+1 (${cost} CR)`}
      </button>
    </div>
  `;
}
export function xpGauge(label, level, current, required, accentColor) {
    const ratio = required > 0 ? current / required : 0;
    return gaugeHTML(label.toUpperCase(), "LV " + level + " · " + fmtShort(current) + " / " + fmtShort(required), ratio, accentColor);
}
export function maxTotalLevel(node) {
    if (node.id === "str_bonus" || node.id === "vit_bonus" || node.id === "int_bonus") {
        return TrainingCaps.STAT_LEVELS_PER_RANK * TrainingCaps.TIER_NAMES.length;
    }
    if (node.id === "luck_bonus") {
        return TrainingCaps.LUCK_MAX_LEVEL;
    }
    return node.maxLevel;
}
