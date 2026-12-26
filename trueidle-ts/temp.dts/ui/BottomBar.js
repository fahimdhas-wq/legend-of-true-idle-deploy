import { icons } from "./theme/icons";
export const BottomBar = {
    render(props) {
        const tabs = [
            { id: "combat", label: "COMBAT", icon: icons.combat },
            { id: "training", label: "TRAINING", icon: icons.training },
            { id: "class", label: "CLASS", icon: icons.skills },
            { id: "stats", label: "STATS", icon: icons.stats },
            { id: "inventory", label: "ARSENAL", icon: icons.armour },
            { id: "settings", label: "SYSTEM", icon: icons.settings },
        ];
        const tabButtons = tabs
            .map((tab) => `
        <button
          class="tab ${props.activeTab === tab.id ? "active" : ""}"
          data-tab="${tab.id}"
          title="${tab.label}"
        >
          ${tab.icon}<span>${tab.label}</span>
        </button>`)
            .join("");
        return `
      <div class="shell-bottom">
        <div class="tab-row">
          ${tabButtons}
        </div>
      </div>
    `;
    },
    bind(container, onSelectTab) {
        if (!container)
            return;
        container.querySelectorAll("[data-tab]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const tab = btn.dataset.tab ?? "combat";
                if (onSelectTab)
                    onSelectTab(tab);
            });
        });
    },
};
