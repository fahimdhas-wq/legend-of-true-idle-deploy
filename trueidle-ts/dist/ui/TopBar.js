import { icons } from "./theme/icons";
/**
 * Kotlin TrueIdleTopBar (ui/TrueIdleAppChrome.kt):
 * left = TRUE IDLE wordmark; right = credits badge, diamonds badge, 48dp settings button.
 * No player name, level/floor pills or sound/scan chips live in this bar.
 */
export const TopBar = {
    render(props) {
        const settingsShortcut = props.onOpenSettings
            ? `
        <button class="topbar-settings-shortcut" data-action="open-settings" title="Settings" aria-label="Settings">
          <span class="chrome-icon settings-icon" aria-hidden="true">${icons.settings}</span>
          ${props.dailyRewardReady ? `<span class="daily-reward-dot" aria-hidden="true"></span>` : ""}
        </button>
      `
            : "";
        return `
      <div class="shell-top">
        <div class="shell-brand">
          <span class="shell-logo">TRUE IDLE</span>
        </div>
        <div class="shell-top-right">
          <div class="shell-currency-row">
            <span class="currency-badge currency-badge--gold" aria-label="Credits">
              <span class="icon">CR</span>
              <span class="value">${props.gold}</span>
            </span>
            <span class="currency-badge currency-badge--diamond" aria-label="Diamonds">
              <span class="icon">DIA</span>
              <span class="value">${props.diamonds}</span>
            </span>
          </div>
          ${settingsShortcut}
        </div>
      </div>
    `;
    },
    bind(container, props) {
        if (!container)
            return;
        const settingsBtn = container.querySelector("[data-action='open-settings']");
        if (settingsBtn && props.onOpenSettings) {
            settingsBtn.addEventListener("click", props.onOpenSettings);
        }
    },
};
