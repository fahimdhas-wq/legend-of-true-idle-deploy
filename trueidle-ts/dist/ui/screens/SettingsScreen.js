// SettingsScreen.ts — TS port of Kotlin ui/screens/SettingsScreen.kt.
// Uses the full chapter chrome and the Kotlin-derived SYSTEM / DAILY / BOUNTIES / AWARDS sections.
// The callbacks in SettingsScreenProps are retained for the existing host API; live controls use
// data-settings-action events handled by GameUI.
import * as dailyLogin from "../../core/DailyLogin";
import { SettingsSubTab } from "./settings/SettingsSubTab";
import { chapterBarHTML } from "./settings/SettingsChrome";
import { dailySectionHTML } from "./settings/SettingsDailySection";
import { questsSectionHTML } from "./settings/SettingsQuestsSection";
import { achievementsSectionHTML } from "./settings/SettingsAchievementsSection";
import { systemTabHTML, } from "./settings/SettingsSystemTab";
import "./settings/settings.css";
export function settingsScreenHTML(props) {
    const { state, activeSubTab } = props;
    const nowMs = props.dailyNowMs ?? Date.now();
    const dailyReady = dailyLogin.canClaimSprint(state.dailyLogin, nowMs) ||
        dailyLogin.canClaimCalendar(state.dailyLogin, nowMs);
    const allQuestEntries = [
        ...state.quests.daily.quests,
        ...state.quests.weekly.quests,
        ...state.quests.monthly.quests,
        ...state.quests.repeated,
    ];
    const questsReady = allQuestEntries.filter((q) => q.isMet && !q.isClaimed).length;
    const awardsReady = state.achievements.filter((a) => a.isUnlocked && !a.isClaimed).length;
    const body = activeSubTab === SettingsSubTab.SYSTEM
        ? systemTabHTML({
            state,
            expanded: props.systemExpanded,
            battery: props.battery,
            sandbox: props.sandbox,
        })
        : activeSubTab === SettingsSubTab.DAILY
            ? dailySectionHTML({
                state,
                selectedTrack: props.dailySelectedTrack,
                inspectedDay: props.dailyInspectedDay,
                nowMs,
                allowSimulateNextDay: props.dailyAllowSimulateNextDay,
            })
            : activeSubTab === SettingsSubTab.QUESTS
                ? questsSectionHTML({
                    state,
                    selectedPeriod: props.questSelectedPeriod,
                    statusFilter: props.questStatusFilter,
                    nowMs,
                })
                : achievementsSectionHTML({
                    state,
                    categoryFilter: props.achievementCategoryFilter,
                    statusFilter: props.achievementStatusFilter,
                });
    return `
    <div class="settings-shell">
      ${chapterBarHTML({ active: activeSubTab, dailyReady, questsReady, awardsReady })}
      <div class="settings-body">${body}</div>
    </div>
  `;
}
