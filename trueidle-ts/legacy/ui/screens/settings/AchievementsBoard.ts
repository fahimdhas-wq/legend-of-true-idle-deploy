// AchievementsBoard.ts — ACHIEVEMENTS board with Kotlin-matched achievement claim handlers.

import { GameState, Achievement } from "../../../model/GameState";
import { colors } from "../../theme";
import { fmtShort as formatShort } from "../../../core/format";

interface AchievementsBoardProps {
  state: GameState;
  onClaimAchievement: (id: string) => void;
  onClaimAllAchievements: () => void;
}

export function achievementsBoardHTML(props: AchievementsBoardProps): string {
  const { state, onClaimAchievement, onClaimAllAchievements } = props;
  const achievements = state.achievements;
  const claimedCount = achievements.filter((a: Achievement) => a.isClaimed).length;
  const unlockedCount = achievements.filter((a: Achievement) => a.isUnlocked).length;
  const readyList = achievements.filter((a: Achievement) => a.isUnlocked && !a.isClaimed);
  const readyCount = readyList.length;
  const total = achievements.length;

  return `
    <div class="achievements-board">
      <div class="section-banner" style="--accent:${colors.credits};">
        <div class="section-banner-accent"></div>
        <div class="section-banner-text">
          <div class="section-banner-code">AWARDS // SERVICE RECORD</div>
          <div class="section-banner-title">ACHIEVEMENTS</div>
          <div class="section-banner-sub">${claimedCount} OF ${total} CLAIMED</div>
          <div class="section-banner-readout">${readyCount > 0 ? `${readyCount} READY` : "TALLYING"}</div>
        </div>
      </div>
      <div class="achievements-summary">
        <div class="achievements-stat">${total > 0 ? `${(claimedCount * 100) / total}% COMPLETE` : "0% COMPLETE"}</div>
        <div class="achievements-stat">${unlockedCount} UNLOCKED</div>
      </div>
      <div class="achievements-list">
        ${achievements
          .filter((a) => !a.isClaimed)
          .sort((a2: Achievement, b2: Achievement) => (b2.isUnlocked ? 1 : 0) - (a2.isUnlocked ? 1 : 0))
          .map((a) => achievementRowHTML(a, onClaimAchievement))
          .join("")}
      </div>
      <div class="achievements-bottom">
        <button class="forgery-btn ${readyCount > 0 ? "primary" : "default"}" data-claim-all-achievements ${readyCount > 0 ? "" : "disabled"}>
          ${readyCount > 0 ? `CLAIM ALL ${readyCount} READY` : "NOTHING TO CLAIM"}
        </button>
      </div>
    </div>
  `;
}

function achievementRowHTML(a: Achievement, onClaim: (id: string) => void): string {
  const a2 = a;
  const canClaim = a.isUnlocked && !a.isClaimed;
  const pct = a.target > 0 ? Math.min(1, a.progress / a.target) : 0;
  const categoryColor = categoryColorOf(a.category);
  return `
    <div class="achievement-row ${canClaim ? "ready" : ""}">
      <div class="achievement-info">
        <div class="achievement-category" style="color:${categoryColor};">${a.category}</div>
        <div class="achievement-title">${a.title.toUpperCase()}</div>
        <div class="achievement-desc">${a.desc}</div>
        <div class="achievement-progress">
          <div class="achievement-progress-track">
            <div class="achievement-progress-fill" style="width:${(pct * 100).toFixed(0)}%;background:${canClaim ? colors.success : categoryColor};"></div>
          </div>
          <div class="achievement-progress-label">${a.progress} / ${a.target}</div>
        </div>
      </div>
      <div class="achievement-reward">
        <div class="achievement-reward-currency">+${formatShort(a.rewardGold)} CR</div>
        ${a.rewardDiamonds > 0 ? `<div class="achievement-reward-currency">+${formatShort(a.rewardDiamonds)} DIA</div>` : ""}
      </div>
      <div class="achievement-action">
        <button
          class="forgery-btn ${canClaim ? "primary" : "default"}"
          data-claim-achievement="${a.id}"
          ${canClaim ? "" : "disabled"}
        >
          ${a.isClaimed ? "CLAIMED" : canClaim ? "CLAIM" : `${a.progress}/${a.target}`}
        </button>
      </div>
    </div>
  `;
}

function categoryColorOf(category: string): string {
  const _c = category;
  return (
    ({
      COMBAT: "#E14B5A",
      EXPLORATION: "#38BDF8",
      GENESIS: "#34D399",
      NECROMANCY: "#D6C7A1",
      MINING: "#F5C542",
      FORGING: "#F5C542",
      ASCENSION: "#38BDF8",
      SLAYER: "#E14B5A",
      AUTOMATION: "#38BDF8",
      TRAINING: "#34D399",
      ALCHEMY: "#D6C7A1",
      DEDICATION: "#38BDF8",
    } as Record<string, string>)[category] ?? "#F5C542"
  );
}

