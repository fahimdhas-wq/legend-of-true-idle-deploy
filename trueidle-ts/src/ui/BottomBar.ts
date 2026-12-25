import { colors, spacing, type } from "./theme";
import { icons } from "./theme/icons";

export interface BottomBarProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
}

export const BottomBar = {
  render(props: BottomBarProps): string {
    const tabs = [
      { id: "combat", label: "COMBAT", icon: icons.combat },
      { id: "training", label: "TRAINING", icon: icons.training },
      { id: "class", label: "CLASS", icon: icons.skills },
      { id: "stats", label: "STATS", icon: icons.stats },
      { id: "inventory", label: "ARSENAL", icon: icons.armour },
      { id: "settings", label: "SYSTEM", icon: icons.settings },
    ] as const;

    const tabButtons = tabs
      .map(
        (tab) => `
        <button
          class="tab ${props.activeTab === tab.id ? "active" : ""}"
          data-tab="${tab.id}"
          title="${tab.label}"
        >
          ${icons[tab.icon as keyof typeof icons]}<span>${tab.label}</span>
        </button>`
      )
      .join("");

    return `
      <div class="shell-bottom">
        <div class="tab-row">
          ${tabButtons}
        </div>
        <div class="tab-content" id="tabContent"></div>
      </div>
    `;
  },

  bind(container: HTMLElement | null, onSelectTab: (tab: string) => void): void {
    if (!container) return;
    container.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.tab ?? "combat";
        if (onSelectTab) onSelectTab(tab);
      });
    });
  },
};
