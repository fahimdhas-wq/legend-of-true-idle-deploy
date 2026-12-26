// CombatTalentDeck.ts — TS port of Kotlin ui/screens/combat/CombatTalentDeck.kt
// and ui/screens/combat/CombatTalentSlot.kt (+ SkillVisuals maps).
// Pure HTML-string renderer: no engine calls, no state mutation.
import { colors } from "../../theme";
import { panelHTML, PANEL_CLASS } from "../../components/Panel";
import { escapeHtml, clampRatio } from "../../components/render_utils";
import * as TalentMath from "../../../core/TalentMath";
import { skillAccentFor, skillCodeFor, skillDrawableFor, skillSpriteHTML, } from "../../assets/SkillVisuals";
import "./combat-talent-deck.css";
export { skillAccentFor, skillCodeFor } from "../../assets/SkillVisuals";
const SHORT_TITLES = {
    berserk: "BERSERK",
    nanite_heal: "NANITE REPAIR",
    support_overclock: "OVERCLOCK",
    mana_rampage: "MANA TEMPEST",
    aegis_bastion: "AEGIS BASTION",
    arcane_enchant: "ENCHANT MATRIX",
    phoenix_protocol: "PHOENIX",
    void_pulse: "VOID PULSE",
};
const ROLE_LABELS = {
    berserk: "DMG",
    nanite_heal: "HEAL",
    support_overclock: "ALLY",
    mana_rampage: "BURST",
    aegis_bastion: "SHD",
    arcane_enchant: "CRIT",
    phoenix_protocol: "REV",
    void_pulse: "VOID",
};
/** Kotlin CombatTalentDeck.talentIsReady. */
export function talentIsReady(talent, mana, recovering) {
    return talent.cooldownRemaining <= 0.05 && !recovering && mana >= TalentMath.manaCost(talent.id);
}
/** Kotlin CombatTalentDeck.talentRoleLabel. */
export function talentRoleLabel(talentId) {
    return ROLE_LABELS[talentId.trim().toLowerCase()] ?? "SKILL";
}
/** Kotlin CombatTalentDeck.talentShortTitle. */
export function talentShortTitle(talent) {
    const key = talent.id.trim().toLowerCase();
    const known = SHORT_TITLES[key];
    if (known)
        return known;
    const fallback = talent.name.trim().length > 0 ? talent.name : skillCodeFor(talent.id);
    return fallback.toUpperCase();
}
function withAlpha(hex, alpha) {
    const h = hex.replace("#", "");
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${clampRatio(alpha).toFixed(2)})`;
}
/** Kotlin CombatStageTalentCard — live tactical ability deck for the combat tab. */
export function combatTalentCardHTML(props) {
    const { talents, mana, recovering } = props;
    const maxMana = props.maxMana ?? 100;
    const activeCount = talents.filter((t) => t.isActive).length;
    const readyCount = talents.filter((t) => talentIsReady(t, mana, recovering)).length;
    const cdCount = talents.filter((t) => !t.isActive && t.cooldownRemaining > 0.05).length;
    const headerTag = talents.length === 0
        ? "NONE LEARNED"
        : activeCount > 0
            ? `${activeCount} ACTIVE · ${readyCount} READY`
            : `${readyCount} / ${talents.length} READY`;
    const accent = activeCount > 0 ? colors.credits : colors.chrome;
    const body = talents.length === 0
        ? `<div class="talent-deck-empty">LEARN ACTIVE TALENTS TO DEPLOY THEM HERE.</div>`
        : `${manaReactorHTML(talents, mana, maxMana, recovering, cdCount)}${talentGridHTML(talents, mana, maxMana, recovering)}`;
    return panelHTML("TALENT ACTIVATION", accent, headerTag, body, PANEL_CLASS).replace(`<div class="panel ${PANEL_CLASS}">`, `<div class="panel ${PANEL_CLASS} talent-deck-card" data-combat-talent-card>`);
}
function manaReactorHTML(talents, mana, maxMana, recovering, cdCount) {
    const effectiveMaxMana = Math.max(maxMana, mana, 1);
    const manaRatio = clampRatio(mana / effectiveMaxMana);
    const nextCastCost = talents
        .filter((t) => !t.isActive && t.cooldownRemaining <= 0.05)
        .map((t) => TalentMath.manaCost(t.id))
        .reduce((min, cost) => (min === null || cost < min ? cost : min), null);
    const lowEnergy = !recovering && nextCastCost !== null && mana < nextCastCost;
    const statusColor = recovering
        ? colors.warn
        : lowEnergy
            ? colors.danger
            : cdCount > 0
                ? colors.textSecondary
                : colors.success;
    const statusText = recovering
        ? "STASIS"
        : lowEnergy
            ? "LOW MP"
            : cdCount > 0
                ? `${cdCount} CD`
                : "NOMINAL";
    const thresholdRatio = nextCastCost === null
        ? null
        : Math.min(0.98, Math.max(0.02, nextCastCost / Math.max(maxMana, 1)));
    const mountColor = lowEnergy ? colors.danger : colors.mana;
    const fillGradient = lowEnergy
        ? `linear-gradient(90deg, ${withAlpha(colors.danger, 0.75)}, ${colors.warn})`
        : `linear-gradient(90deg, ${colors.shield}, ${colors.mana}, ${colors.chrome})`;
    const dividers = Array.from({ length: 9 }, (_, i) => `<span class="mana-track-divider" style="left:${(((i + 1) / 10) * 100).toFixed(1)}%"></span>`).join("");
    const thresholdMarker = thresholdRatio !== null && thresholdRatio < 0.99
        ? `<span class="mana-track-threshold" style="left:${(thresholdRatio * 100).toFixed(2)}%"></span>`
        : "";
    return `
    <div class="mana-reactor" style="--reactor-status:${statusColor};--reactor-mount:${mountColor};">
      <div class="mana-reactor-head">
        <div class="mana-reactor-label">
          <span class="mana-reactor-dot" style="background:${mountColor};"></span>
          <span>ENERGY CELL</span>
        </div>
        <div class="mana-reactor-readout">
          <span class="mana-value" style="color:${lowEnergy ? colors.danger : recovering ? colors.warn : colors.mana};">${Math.trunc(mana)}</span>
          <span class="mana-max">/ ${Math.trunc(maxMana)} MP</span>
          <span class="mana-status" style="color:${statusColor};border-color:${withAlpha(statusColor, 0.6)};background:${withAlpha(statusColor, 0.14)};">${statusText}</span>
        </div>
      </div>
      <div class="mana-track">
        <div class="mana-track-fill" style="width:${(manaRatio * 100).toFixed(2)}%;background:${fillGradient};">
          <span class="mana-track-sheen"></span>
          <span class="mana-track-tip"></span>
        </div>
        ${dividers}
        ${thresholdMarker}
      </div>
    </div>
  `;
}
function talentGridHTML(talents, mana, maxMana, recovering) {
    const effectiveMaxMana = Math.max(maxMana, mana, 1);
    const slots = talents.map((talent) => {
        const manaCost = TalentMath.manaCost(talent.id);
        const slotState = talent.isActive
            ? "ACTIVE"
            : talent.cooldownRemaining > 0.05
                ? "COOLDOWN"
                : recovering
                    ? "STASIS"
                    : mana < manaCost
                        ? "LOW_MANA"
                        : "READY";
        const sweepRatio = talent.isActive && talent.durationSeconds > 0
            ? clampRatio(talent.durationRemaining / talent.durationSeconds)
            : talent.cooldownRemaining > 0.05 && talent.cooldownSeconds > 0
                ? clampRatio(1 - talent.cooldownRemaining / talent.cooldownSeconds)
                : slotState === "READY"
                    ? 1
                    : 0;
        const cooldownFraction = slotState === "COOLDOWN" && talent.cooldownSeconds > 0
            ? clampRatio(talent.cooldownRemaining / talent.cooldownSeconds)
            : 0;
        return talentSlotHTML(talent, manaCost, slotState, sweepRatio, cooldownFraction, effectiveMaxMana);
    }).join("");
    const columns = talents.length === 1 ? 1 : talents.length >= 4 ? 4 : talents.length >= 3 ? 3 : 2;
    return `<div class="talent-deck-grid" style="--talent-cols:${columns};">${slots}</div>`;
}
function talentSlotHTML(talent, manaCost, slotState, sweepRatio, cooldownFraction, _effectiveMaxMana) {
    const skillAccent = skillAccentFor(talent.id);
    const enabled = slotState === "READY";
    const isLive = slotState === "ACTIVE" || slotState === "READY";
    const accent = slotState === "ACTIVE"
        ? colors.credits
        : slotState === "READY"
            ? skillAccent
            : slotState === "STASIS"
                ? colors.warn
                : slotState === "LOW_MANA"
                    ? colors.danger
                    : colors.textSecondary;
    const statusBadge = slotState === "ACTIVE"
        ? `ON ${Math.trunc(talent.durationRemaining)}S`
        : slotState === "COOLDOWN"
            ? "CD"
            : slotState === "STASIS"
                ? "STASIS"
                : slotState === "LOW_MANA"
                    ? "NO MP"
                    : "READY";
    const surfaceBg = slotState === "ACTIVE"
        ? withAlpha(colors.credits, 0.14)
        : slotState === "READY"
            ? withAlpha(skillAccent, 0.09)
            : colors.raised;
    const borderColor = slotState === "ACTIVE"
        ? withAlpha(colors.credits, 0.6)
        : slotState === "READY"
            ? withAlpha(skillAccent, 0.85)
            : colors.border;
    const iconAlpha = slotState === "ACTIVE" || slotState === "READY"
        ? 1
        : slotState === "COOLDOWN"
            ? 0.55
            : 0.42;
    const titleText = escapeHtml(talentShortTitle(talent));
    const roleLabel = talentRoleLabel(talent.id);
    const code = escapeHtml(skillCodeFor(talent.id));
    const hasSprite = skillDrawableFor(talent.id) !== null;
    const iconContent = hasSprite
        ? `<span class="talent-icon-sprite" style="opacity:${iconAlpha};">${skillSpriteHTML(talent.id, 36, "skill-sprite")}</span>`
        : `<span class="talent-icon-code" style="color:${accent};opacity:${iconAlpha};">${code}</span>`;
    const activeOverlay = slotState === "ACTIVE"
        ? `<span class="talent-icon-live" style="background:${withAlpha(colors.credits, 0.16)};"></span>`
        : "";
    const cooldownOverlay = slotState === "COOLDOWN"
        ? `
      <span class="talent-cd-shade" style="height:${(cooldownFraction * 100).toFixed(1)}%;background:${withAlpha(colors.base, 0.72)};"></span>
      <span class="talent-cd-text" style="background:${withAlpha(colors.base, 0.82)};">${Math.trunc(talent.cooldownRemaining)}S</span>
    `
        : "";
    const sweepColor = slotState === "ACTIVE"
        ? colors.credits
        : slotState === "READY"
            ? skillAccent
            : slotState === "COOLDOWN"
                ? withAlpha(skillAccent, 0.6)
                : slotState === "STASIS"
                    ? withAlpha(colors.warn, 0.55)
                    : withAlpha(colors.danger, 0.35);
    const sweepTip = (slotState === "ACTIVE" || slotState === "COOLDOWN")
        ? `<span class="talent-sweep-tip"></span>`
        : "";
    const sweepRail = sweepRatio > 0
        ? `<span class="talent-sweep-rail"><span class="talent-sweep-fill" style="width:${(sweepRatio * 100).toFixed(2)}%;background:${sweepColor};">${sweepTip}</span></span>`
        : `<span class="talent-sweep-rail"></span>`;
    const costColor = slotState === "LOW_MANA"
        ? colors.danger
        : slotState === "READY"
            ? colors.mana
            : colors.textSecondary;
    return `
    <button class="talent-slot state-${slotState.toLowerCase()}" data-combat-talent="${escapeHtml(talent.id)}" data-slot-state="${slotState}"
      style="--slot-accent:${accent};--skill-accent:${skillAccent};--slot-surface:${surfaceBg};--slot-border:${borderColor};--icon-alpha:${iconAlpha};"
      ${enabled ? "" : "disabled"} aria-label="${titleText} · ${statusBadge}">
      <span class="talent-slot-rail" style="background:${slotState === "ACTIVE" ? withAlpha(colors.credits, 0.85) : slotState === "READY" ? skillAccent : borderColor};"></span>
      <span class="talent-slot-main">
        <span class="talent-slot-top">
          <span class="talent-icon-bay" style="border-color:${borderColor};">
            ${iconContent}
            ${activeOverlay}
            ${cooldownOverlay}
          </span>
          <span class="talent-slot-badges">
            <span class="talent-status-badge" style="color:${accent};background:${isLive ? withAlpha(accent, 0.18) : colors.base};border-color:${isLive ? withAlpha(accent, 0.75) : colors.border};">${statusBadge}</span>
            <span class="talent-role-badge" style="color:${isLive ? skillAccent : colors.textSecondary};background:${withAlpha(isLive ? skillAccent : colors.border, 0.14)};">${roleLabel}</span>
          </span>
        </span>
        <span class="talent-slot-title" style="color:${isLive ? colors.textPrimary : colors.textSecondary};">${titleText}</span>
        <span class="talent-slot-meta">
          <span class="talent-cost" style="color:${costColor};">${Math.trunc(manaCost)} MP</span>
          <span class="talent-rank">RK ${talent.rank}</span>
        </span>
      </span>
      ${sweepRail}
    </button>
  `;
}
