// SettingsScreen.ts — TS port of Kotlin ui/screens/SettingsScreen.kt.
// Uses the full chapter chrome and the Kotlin-derived SYSTEM / DAILY / BOUNTIES / AWARDS sections.
// The callbacks in SettingsScreenProps are retained for the existing host API; live controls use
// data-settings-action events handled by GameUI.

import { GameState } from "../../model/GameState";
import * as dailyLogin from "../../core/DailyLogin";
import type { QuestPeriod } from "../../core/QuestCatalog";
import { SettingsSubTab } from "./settings/SettingsSubTab";
import { chapterBarHTML } from "./settings/SettingsChrome";
import { dailySectionHTML, type DailyTrack } from "./settings/SettingsDailySection";
import { questsSectionHTML, type RewardFilter } from "./settings/SettingsQuestsSection";
import { achievementsSectionHTML } from "./settings/SettingsAchievementsSection";
import {
  systemTabHTML,
  type SystemModuleKey,
  type SystemTabProps,
} from "./settings/SettingsSystemTab";
import type { BatterySnapshot } from "./settings/SettingsControlsSection";
import "./settings/settings.css";

export interface SettingsScreenProps {
  state: GameState;
  activeSubTab: SettingsSubTab;
  onSelectSubTab: (tab: SettingsSubTab) => void;
  onExportSave: () => void;
  onImportSave: () => void;
  onResetGame: () => void;
  onClaimDailyLogin: (isSprint: boolean) => void;
  onClaimAllDailyLogin: () => void;
  onSimulateNextDay: () => void;
  onClaimQuest: (id: string) => void;
  onClaimAllQuests: (period: string) => void;
  onClaimAchievement: (id: string) => void;
  onClaimAllAchievements: () => void;
  onToggleAutoEquip: () => void;
  onToggleRunInBackground: () => void;
  onToggleSound: () => void;
  onToggleReducedMotion: () => void;
  onToggleHaptics: () => void;
  onToggleAdaptiveQuality: () => void;
  onSetCraftUsage: (pct: number) => void;
  onSetMasterVolume: (pct: number) => void;
  onSetSfxVolume: (pct: number) => void;
  onToggleCelebrationSounds: () => void;
  onToggleScreenShake: () => void;
  onToggleParticleEffects: () => void;
  onToggleScanlineEffects: () => void;
  onSetAnimationSpeed: (pct: number) => void;
  onToggleBatterySaver: () => void;
  onToggleBatterySaverAuto: () => void;
  onSetBatteryThreshold: (pct: number) => void;
  onApplyPowerProfile: (profile: string) => void;
  onSetAutosaveInterval: (seconds: number) => void;
  // Host-owned selection and snapshot state for the richer Kotlin sections.
  systemExpanded?: Partial<Record<SystemModuleKey, boolean>>;
  dailySelectedTrack?: DailyTrack;
  dailyInspectedDay?: number;
  dailyAllowSimulateNextDay?: boolean;
  dailyNowMs?: number;
  questSelectedPeriod?: QuestPeriod;
  questStatusFilter?: RewardFilter;
  achievementCategoryFilter?: string;
  achievementStatusFilter?: RewardFilter;
  battery?: BatterySnapshot;
  sandbox?: SystemTabProps["sandbox"];
}

export function settingsScreenHTML(props: SettingsScreenProps): string {
  const { state, activeSubTab } = props;
  const nowMs = props.dailyNowMs ?? Date.now();

  const dailyReady =
    dailyLogin.canClaimSprint(state.dailyLogin, nowMs) ||
    dailyLogin.canClaimCalendar(state.dailyLogin, nowMs);
  const allQuestEntries = [
    ...state.quests.daily.quests,
    ...state.quests.weekly.quests,
    ...state.quests.monthly.quests,
    ...state.quests.repeated,
  ];
  const questsReady = allQuestEntries.filter((q) => q.isMet && !q.isClaimed).length;
  const awardsReady = state.achievements.filter((a) => a.isUnlocked && !a.isClaimed).length;

  const body =
    activeSubTab === SettingsSubTab.SYSTEM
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
