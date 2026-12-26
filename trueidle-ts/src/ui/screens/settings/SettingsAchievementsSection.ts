// SettingsAchievementsSection.ts — Kotlin SettingsAchievementsSection.kt port.
// Adds category rail, status filter, next-up trophy radar and completion summary on top of
// the existing simplified AchievementsBoard.

import { Achievement, GameState } from "../../../model/GameState";
import { fmtShort } from "../../../core/format";
import { actionAttrs, consoleCardHTML, consoleChipHTML, consoleHeadlineHTML, esc, filterStripHTML, nextUpRadarHTML, sectionBannerHTML, segmentedMeterHTML, settingsColors, statusChipHTML, type NextUpTarget } from "./SettingsShared";
import type { RewardFilter } from "./SettingsQuestsSection";

export interface AchievementsSectionProps {
  state: GameState;
  categoryFilter?: string;
  statusFilter?: RewardFilter;
}

const GOLD = settingsColors.gold;

export function categoryColor(category: string): string {
  switch (category) {
    case "COMBAT": return settingsColors.red;
    case "EXPLORATION": return settingsColors.primary;
    case "GENESIS": return settingsColors.green;
    case "NECROMANCY": return settingsColors.purple;
    case "MINING": return GOLD;
    case "FORGING": return GOLD;
    case "ASCENSION": return settingsColors.teal;
    case "SLAYER": return settingsColors.red;
    case "AUTOMATION": return settingsColors.teal;
    case "TRAINING": return settingsColors.green;
    case "ALCHEMY": return settingsColors.purple;
    case "DEDICATION": return settingsColors.primary;
    default: return GOLD;
  }
}

export function achievementsSectionHTML(props: AchievementsSectionProps): string {
  const achievements: Achievement[] = props.state.achievements;
  const statusFilter = props.statusFilter ?? "ALL";
  const categories = ["ALL", ...Array.from(new Set(achievements.map((ach) => ach.category)))];
  const selectedCategory =
    props.categoryFilter && categories.includes(props.categoryFilter)
      ? props.categoryFilter
      : "ALL";

  const categoryFiltered = selectedCategory === "ALL"
    ? achievements
    : achievements.filter((ach) => ach.category === selectedCategory);
  const claimedCount = achievements.filter((ach) => ach.isClaimed).length;
  const unlockedCount = achievements.filter((ach) => ach.isUnlocked).length;
  const readyCount = achievements.filter((ach) => ach.isUnlocked && !ach.isClaimed).length;
  const openCount = achievements.filter((ach) => !ach.isUnlocked && !ach.isClaimed).length;

  const nextUpTargets: NextUpTarget[] = categoryFiltered
    .filter((ach) => !ach.isUnlocked && !ach.isClaimed)
    .map((ach) => ({
      ach,
      fraction: ach.target <= 0 ? 0 : Math.max(0, Math.min(1, ach.progress / ach.target)),
    }))
    .sort((a, b) =>
      b.fraction - a.fraction ||
      Math.max(0, a.ach.target - a.ach.progress) - Math.max(0, b.ach.target - b.ach.progress))
    .slice(0, 2)
    .map(({ ach, fraction }) => ({
      id: ach.id,
      title: ach.title.toUpperCase(),
      progressText: `${fmtShort(ach.progress)}/${fmtShort(ach.target)}`,
      rewardText:
        `+${fmtShort(ach.rewardGold)} CR` +
        (ach.rewardDiamonds > 0 ? ` · +${fmtShort(ach.rewardDiamonds)} DIA` : ""),
      fraction,
    }));

  const displayed = categoryFiltered
    .filter((ach) => {
      switch (statusFilter) {
        case "ALL": return true;
        case "READY": return ach.isUnlocked && !ach.isClaimed;
        case "OPEN": return !ach.isUnlocked && !ach.isClaimed;
        case "DONE": return ach.isClaimed;
      }
    })
    .sort((a, b) => {
      const bucket = (ach: Achievement) =>
        ach.isUnlocked && !ach.isClaimed ? 0 : !ach.isClaimed ? 1 : 2;
      const ratio = (ach: Achievement) =>
        !ach.isUnlocked && !ach.isClaimed && ach.target > 0 ? ach.progress / ach.target : 0;
      return bucket(a) - bucket(b) || ratio(b) - ratio(a);
    });

  return `
    <div class="settings-achievements-view">
      ${sectionBannerHTML({
        code: "AWARDS // SERVICE RECORD",
        title: "ACHIEVEMENTS",
        subtitle: `${claimedCount} of ${achievements.length} claimed · ${unlockedCount} unlocked`,
        accent: GOLD,
        readout: readyCount > 0 ? `${readyCount} READY` : "TALLYING",
      })}

      ${consoleCardHTML(
        GOLD,
        readyCount > 0,
        `
          ${consoleHeadlineHTML(
            "OVERALL COMPLETION",
            achievements.length === 0 ? "0%" : `${Math.floor(claimedCount * 100 / achievements.length)}%`,
            GOLD,
          )}
          ${segmentedMeterHTML(
            achievements.length === 0 ? 0 : claimedCount / achievements.length,
            GOLD,
            20,
            6,
          )}
          <button
            class="forgery-btn ${readyCount > 0 ? "primary" : ""}"
            ${actionAttrs("claim-all-achievements")}
            ${readyCount > 0 ? "" : "disabled"}
          >${readyCount > 0 ? `CLAIM ALL ${readyCount} READY` : "NOTHING TO CLAIM"}</button>
          ${filterStripHTML({
            selected: statusFilter,
            counts: {
              all: categoryFiltered.length,
              ready: categoryFiltered.filter((ach) => ach.isUnlocked && !ach.isClaimed).length,
              open: categoryFiltered.filter((ach) => !ach.isUnlocked && !ach.isClaimed).length,
              done: categoryFiltered.filter((ach) => ach.isClaimed).length,
            },
            accent: GOLD,
            action: "set-achievement-filter",
            doneLabel: "CLAIMED",
          })}
          <div class="settings-chip-row">
            ${categories.map((category) => consoleChipHTML({
              label: category,
              selected: selectedCategory === category,
              accent: GOLD,
              action: "select-achievement-category",
              value: category,
            })).join("")}
          </div>
        `,
      )}

      ${nextUpRadarHTML({
        heading: "NEXT UP TROPHY RADAR",
        targets: nextUpTargets,
        accent: GOLD,
        action: "set-achievement-filter",
      })}

      ${displayed.length === 0
        ? consoleCardHTML(
            GOLD,
            false,
            `<div class="settings-empty-note">NO ACHIEVEMENTS MATCH ${esc(statusFilter.toUpperCase())} IN ${esc(selectedCategory.toUpperCase())}</div>`,
          )
        : displayed.map((ach) => achievementCardHTML(ach)).join("")}
    </div>
  `;
}

function achievementCardHTML(ach: Achievement): string {
  const canClaim = ach.isUnlocked && !ach.isClaimed;
  const progressPct = ach.target <= 0 ? 1 : Math.max(0, Math.min(1, ach.progress / ach.target));
  const catColor = categoryColor(ach.category);
  return `
    <div class="settings-achievement-wrap">
      ${consoleCardHTML(
        ach.isClaimed ? settingsColors.green : GOLD,
        canClaim,
        `
          <div class="settings-achievement-head">
            <div>
              <div class="settings-achievement-category" style="color:${catColor};">${esc(ach.category)}</div>
              <div class="settings-achievement-title" style="color:${ach.isClaimed ? settingsColors.green : settingsColors.text};">${esc(ach.title.toUpperCase())}</div>
            </div>
            ${ach.isClaimed
              ? statusChipHTML("CLAIMED", settingsColors.green)
              : canClaim
                ? `<button class="forgery-btn primary" ${actionAttrs("claim-achievement", ach.id)}>CLAIM</button>`
                : statusChipHTML(`${fmtShort(ach.progress)} / ${fmtShort(ach.target)}`, settingsColors.muted)}
          </div>
          <div class="settings-achievement-desc">${esc(ach.desc)}</div>
          ${segmentedMeterHTML(progressPct, ach.isClaimed ? settingsColors.green : canClaim ? GOLD : catColor, 20, 5)}
          <div class="settings-achievement-footer">
            <span>${esc(fmtShort(ach.progress))} / ${esc(fmtShort(ach.target))} · ${Math.floor(progressPct * 100)}%</span>
            <span style="color:${GOLD};">+${esc(fmtShort(ach.rewardGold))} CR${ach.rewardDiamonds > 0 ? ` · +${esc(fmtShort(ach.rewardDiamonds))} DIA` : ""}</span>
          </div>
        `,
      )}
    </div>
  `;
}

/** Standalone filter helpers for hosts that only have the achievement array. */
export function achievementFilterCounts(achievements: Achievement[], category = "ALL"): {
  all: number;
  ready: number;
  open: number;
  done: number;
} {
  const inCategory = category === "ALL"
    ? achievements
    : achievements.filter((ach) => ach.category === category);
  return {
    all: inCategory.length,
    ready: inCategory.filter((ach) => ach.isUnlocked && !ach.isClaimed).length,
    open: inCategory.filter((ach) => !ach.isUnlocked && !ach.isClaimed).length,
    done: inCategory.filter((ach) => ach.isClaimed).length,
  };
}
