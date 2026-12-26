// CraftCelebrationDialog.ts — HTML-string port of Kotlin
// ui/components/CraftCelebrationDialog.kt.
//
// Kotlin drives the five-second timer, entrance spring, glow and the
// EquipmentSprite bitmap. In the web port the host supplies `secondsLeft` and
// `progress`; the entrance/glow animations are CSS, and the 64px sprite is a
// tier-coloured SciFi icon placeholder because this project has no bitmap
// equipment atlas.

import { colors } from "../theme";
import { colorHex, forOrdinal } from "../../core/TierConfig";
import type { CraftCelebration } from "../../model/GameState";
import { escapeAttr, escapeHtml, themeVars } from "./render_utils";
import { scifiButtonHTML } from "./SciFiControls";
import { scifiVectorSVG, type SciFiVectorName } from "./SciFiIcons";
import "./components.css";

export const CRAFT_CELEBRATION_WRAP_CLASS = "craft-celebration-wrap sui-root";
export const CRAFT_CELEBRATION_CLASS = "craft-celebration";

export interface CraftCelebrationDialogProps {
  celebration: CraftCelebration;
  /** Seconds shown in "Auto-closing in Xs..."; defaults to 5. */
  secondsLeft?: number;
  /** 0..1 countdown bar fill; defaults to 1. */
  progress?: number;
  reducedMotion?: boolean;
  className?: string;
  testId?: string;
}

function spriteVectorForSlot(slot: string): SciFiVectorName {
  const s = slot.toLowerCase();
  if (s.includes("weapon") || s.includes("main") || s.includes("offhand")) return "Weapon";
  if (s.includes("shield")) return "Shield";
  if (s.includes("ring") || s.includes("amulet") || s.includes("neck")) return "Talents";
  return "Armour";
}

export function craftCelebrationDialogHTML(props: CraftCelebrationDialogProps): string {
  const { celebration } = props;
  const tier = forOrdinal(celebration.tier);
  const tierColor = colorHex(tier.id);
  const secondsLeft = props.secondsLeft ?? 5;
  const rawProgress = props.progress;
  const progress =
    typeof rawProgress === "number" && Number.isFinite(rawProgress)
      ? Math.max(0, Math.min(1, rawProgress))
      : 1;
  const className = props.className ? ` ${props.className}` : "";
  const stat =
    celebration.statDesc && celebration.statDesc.trim().length > 0
      ? `<div class="craft-celebration-stat">${escapeHtml(celebration.statDesc)}</div>`
      : "";
  const sprite = scifiVectorSVG(spriteVectorForSlot(celebration.slot), {
    size: 44,
    color: tierColor,
    title: null,
  });
  const confirm = scifiButtonHTML({
    label: "CONFIRM & EQUIP",
    color: colors.chrome,
    filled: true,
    soundEffect: "EQUIP_GEAR",
    dataAction: "craft-confirm",
    extraAttrs: { "craft-confirm": true },
    testId: "craft_confirm_btn",
  });
  return `
    <div class="${CRAFT_CELEBRATION_WRAP_CLASS}${className}" style="${themeVars()}"
         data-craft-celebration-scrim data-craft-dismiss data-dismiss-kind="backdrop"
         role="presentation">
      <section class="${CRAFT_CELEBRATION_CLASS}${props.reducedMotion ? " sui-reduced-motion" : ""}"
               style="--tier-color:${escapeAttr(tierColor)}"
               role="dialog" aria-modal="true" aria-labelledby="craft-celebration-hero"
               data-craft-celebration data-craft-dismiss data-dismiss-kind="dialog"
               data-testid="${escapeAttr(props.testId ?? "craft_celebration_dialog")}">
        <header class="craft-celebration-head">
          <span class="craft-celebration-kicker">◈ NEW SCHEMATIC CRAFTED!</span>
          <button type="button" class="craft-celebration-close" aria-label="Close celebration"
                  data-action="craft-dismiss" data-craft-dismiss data-dismiss-kind="button"
                  data-sound-effect="MODAL_DISMISS">✕</button>
        </header>
        <h2 class="craft-celebration-hero" id="craft-celebration-hero">CONGRATULATIONS!</h2>
        <div class="craft-celebration-sub">You forged a new piece of equipment for the first time.</div>
        <div class="craft-celebration-showcase">
          <div class="craft-celebration-sprite" role="img" aria-label="${escapeAttr(celebration.itemName)}">${sprite}</div>
          <div class="craft-celebration-name-row">
            <span class="craft-celebration-name">${escapeHtml(celebration.itemName.toUpperCase())}</span>
            <span class="craft-celebration-tier">${escapeHtml(tier.id)}</span>
          </div>
          <span class="craft-celebration-slot">SLOT: ${escapeHtml(celebration.slot.toUpperCase())}</span>
          ${stat}
        </div>
        ${confirm}
        <div class="craft-celebration-progress">
          <div class="craft-celebration-progress-track" role="progressbar" aria-label="Auto-close countdown"
               aria-valuemin="0" aria-valuemax="1" aria-valuenow="${progress.toFixed(3)}">
            <div class="craft-celebration-progress-fill" style="width:${(progress * 100).toFixed(2)}%"></div>
          </div>
          <div class="craft-celebration-timer">Auto-closing in ${secondsLeft}s...</div>
        </div>
      </section>
    </div>`;
}
