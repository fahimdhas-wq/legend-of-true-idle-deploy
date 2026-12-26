// SettingsChrome.ts — Kotlin SettingsChrome.kt port (compact command header + chapter bar).
// Uses the existing settings tab contract: data-settings-tab="<SettingsSubTab name>".

import { SettingsSubTab, SettingsSubTabEntries } from "./SettingsSubTab";
import { actionAttrs, esc, settingsColors } from "./SettingsShared";

export interface CompactCommandHeaderProps {
  callsign: string;
  level: number;
  floor: number;
  sector: number;
  gearScore: number;
  tier: number;
  maxTier: number;
  tierName: string;
  versionName: string;
  dailyReady: boolean;
  questsReady: number;
  awardsReady: number;
  active: SettingsSubTab;
}

const TAB_LABELS: Record<SettingsSubTab, string> = {
  [SettingsSubTab.SYSTEM]: "SYSTEM",
  [SettingsSubTab.DAILY]: "DAILY",
  [SettingsSubTab.QUESTS]: "BOUNTIES",
  [SettingsSubTab.ACHIEVEMENTS]: "AWARDS",
};

const TAB_COLORS: Record<SettingsSubTab, string> = {
  [SettingsSubTab.SYSTEM]: settingsColors.primary,
  [SettingsSubTab.DAILY]: settingsColors.gold,
  [SettingsSubTab.QUESTS]: settingsColors.teal,
  [SettingsSubTab.ACHIEVEMENTS]: settingsColors.green,
};

export function chapterBarHTML(input: {
  active: SettingsSubTab;
  dailyReady: boolean;
  questsReady: number;
  awardsReady: number;
}): string {
  return `
    <div class="settings-chapter-bar" role="tablist" aria-label="Settings chapters">
      ${SettingsSubTabEntries.map((entry) => {
        const tab = entry.name as SettingsSubTab;
        const badge =
          tab === SettingsSubTab.SYSTEM ? 0
            : tab === SettingsSubTab.DAILY ? (input.dailyReady ? 1 : 0)
              : tab === SettingsSubTab.QUESTS ? input.questsReady
                : input.awardsReady;
        const selected = tab === input.active;
        const accent = TAB_COLORS[tab];
        return `
          <button
            class="settings-chapter-tab ${selected ? "selected" : ""}"
            role="tab"
            aria-selected="${selected ? "true" : "false"}"
            data-settings-tab="${esc(tab)}"
            style="--tab-accent:${accent};"
          >
            <span class="settings-chapter-tab-label">${esc(TAB_LABELS[tab])}</span>
            ${badge > 0 ? `<span class="settings-chapter-badge">${badge > 9 ? "9+" : badge}</span>` : ""}
          </button>
        `;
      }).join("")}
    </div>
  `;
}

export function compactCommandHeaderHTML(input: CompactCommandHeaderProps): string {
  const total =
    (input.dailyReady ? 1 : 0) + input.questsReady + input.awardsReady;
  const priority =
    input.dailyReady ? SettingsSubTab.DAILY
      : input.questsReady > 0 ? SettingsSubTab.QUESTS
        : input.awardsReady > 0 ? SettingsSubTab.ACHIEVEMENTS
          : null;
  const accent = total > 0 ? settingsColors.gold : settingsColors.rank;
  const priorityLabel = priority ? TAB_LABELS[priority] : "";

  return `
    <div class="settings-command-header" style="--header-accent:${accent};">
      <div class="settings-command-identity">
        <div class="settings-command-tier">T${esc(input.tier)}</div>
        <div class="settings-command-callsign">
          <div class="settings-command-name">${esc(input.callsign.toUpperCase())}</div>
          <div class="settings-command-meta">
            LV ${esc(input.level)} · FL ${esc(input.floor)}${input.sector > 0 ? ` · S${esc(input.sector)}` : ""} · GS ${esc(input.gearScore)}
          </div>
        </div>
        <div class="settings-command-build">
          <div>${esc(input.tierName.toUpperCase())} (${esc(input.tier)}/${esc(input.maxTier)})</div>
          <div>v${esc(input.versionName)}</div>
        </div>
      </div>
      <div class="settings-command-rule"></div>
      <button
        class="settings-payout-bar"
        ${ruleAttrs(priority)}
        ${priority ? "" : "disabled"}
        aria-label="${total > 0 ? `${total} payouts ready` : "all rewards collected"}"
      >
        <span class="settings-payout-status">
          <span class="settings-payout-dot ${total > 0 ? "ready" : ""}"></span>
          ${total > 0
            ? `${total} PAYOUTS READY TO CLAIM`
            : "ALL REWARDS COLLECTED"}
        </span>
        <span class="settings-payout-open">${priority ? `OPEN ${priorityLabel} \u203A` : "ALL CLEAR"}</span>
      </button>
    </div>
  `;
}

/** The payout bar opens the shortest-fuse board that still owes a reward. */
function ruleAttrs(priority: SettingsSubTab | null): string {
  return priority ? actionAttrs("open-priority-tab", priority) : 'data-settings-action="noop"';
}
