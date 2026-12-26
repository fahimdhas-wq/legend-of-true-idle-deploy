// SettingsSandboxModule.ts — Kotlin SettingsSandboxModule.kt port.
// Dialog visibility is a prop because the HTML renderer is stateless; the host re-renders
// after a data-settings-action="sandbox-open-dialog" click.

import {
  actionAttrs,
  consoleModuleHTML,
  esc,
  settingsColors,
} from "./SettingsShared";

export type SandboxDialog = "" | "create" | "exit" | "copy" | "delete";
export type SandboxStart = "COPY_SAVE" | "BOOSTED";

export interface SandboxModuleProps {
  active: boolean;
  exists: boolean;
  summary: string;
  expanded?: boolean;
  dialog?: SandboxDialog;
}

export function sandboxModuleHTML(props: SandboxModuleProps): string {
  const { active, exists, summary, expanded = false, dialog = "" } = props;
  const accent = active ? settingsColors.warn : settingsColors.teal;
  const tag = active ? "ACTIVE · SEPARATE SAVE" : exists ? "SAVE READY" : "SEPARATE SAVE";
  const copy = active
    ? "Sandbox is active. Progress, rewards, achievements and quests in this slot are separate from your normal save. Exit to return to your normal save exactly where you left it."
    : exists
      ? "A sandbox save is ready. Resume it to keep testing, or delete it to start a fresh sandbox later. Your normal save is never touched."
      : "Open a separate test save with the old developer controls. Your normal save, rewards, achievements and quests stay untouched. Tap the gold DEV button inside the sandbox for cheats.";

  let body = `<div class="settings-sandbox-copy">${esc(copy)}</div>`;
  if (summary.trim()) {
    body += `<div class="settings-sandbox-summary">${esc(summary)}</div>`;
  }
  if (active) {
    body += `
      <div class="settings-sandbox-active">SANDBOX MODE · DEV CONTROLS ENABLED</div>
      <button class="forgery-btn" ${actionAttrs("sandbox-save-now")}>SAVE SANDBOX NOW</button>
      <button class="forgery-btn" ${actionAttrs("sandbox-open-dialog", "exit")} style="--btn-accent:${settingsColors.warn};">EXIT SANDBOX · BACK TO NORMAL SAVE</button>
    `;
  } else if (exists) {
    body += `
      <button class="forgery-btn primary" ${actionAttrs("sandbox-enter", "COPY_SAVE")}>RESUME SANDBOX</button>
      <button class="forgery-btn" ${actionAttrs("sandbox-open-dialog", "copy")} style="--btn-accent:${settingsColors.gold};">COPY NORMAL SAVE INTO SANDBOX</button>
      <button class="forgery-btn" ${actionAttrs("sandbox-open-dialog", "delete")} style="--btn-accent:${settingsColors.red};">DELETE SANDBOX SAVE</button>
    `;
  } else {
    body += `
      <button class="forgery-btn" ${actionAttrs("sandbox-open-dialog", "create")} style="--btn-accent:${settingsColors.teal};">ENTER SANDBOX</button>
    `;
  }

  return `
    ${consoleModuleHTML({
      index: "07",
      code: "SANDBOX",
      title: "SANDBOX SLOT",
      accent,
      tag,
      expanded,
      toggleKey: "sandbox",
      content: body,
    })}
    ${sandboxDialogHTML(dialog, active, exists)}
  `;
}

function sandboxDialogHTML(dialog: SandboxDialog, active: boolean, exists: boolean): string {
  if (!dialog) return "";
  if (dialog === "create" && !active && !exists) {
    return `
      <div class="settings-dialog" role="dialog" aria-modal="true" aria-label="Start sandbox?">
        <div class="settings-dialog-title" style="color:${settingsColors.teal};">START SANDBOX?</div>
        <div class="settings-dialog-body">Choose how the new sandbox save starts. The normal save is written first, so nothing here can change it.</div>
        <button class="forgery-btn primary" ${actionAttrs("sandbox-enter", "COPY_SAVE")}>COPY MY SAVE</button>
        <button class="forgery-btn" ${actionAttrs("sandbox-enter", "BOOSTED")} style="--btn-accent:${settingsColors.gold};">BOOSTED START</button>
        <div class="settings-dialog-note">BOOSTED START unlocks content and sets levels and currencies high. You can change anything with the DEV panel once inside.</div>
        <button class="forgery-btn" ${actionAttrs("sandbox-dismiss")}>CANCEL</button>
      </div>
    `;
  }
  if (dialog === "exit" && active) {
    return `
      <div class="settings-dialog" role="dialog" aria-modal="true" aria-label="Leave sandbox?">
        <div class="settings-dialog-title" style="color:${settingsColors.warn};">LEAVE SANDBOX?</div>
        <div class="settings-dialog-body">The sandbox is saved first. Your normal save then loads exactly where you left it. You can resume the sandbox later from this card.</div>
        <button class="forgery-btn" ${actionAttrs("sandbox-exit")} style="--btn-accent:${settingsColors.warn};">EXIT</button>
        <button class="forgery-btn" ${actionAttrs("sandbox-dismiss")}>CANCEL</button>
      </div>
    `;
  }
  if (dialog === "copy" && exists) {
    return `
      <div class="settings-dialog" role="dialog" aria-modal="true" aria-label="Copy normal save?">
        <div class="settings-dialog-title" style="color:${settingsColors.gold};">COPY NORMAL SAVE?</div>
        <div class="settings-dialog-body">This replaces the sandbox save with your current normal save. The normal save is not changed. Use this to test your latest progress in the sandbox.</div>
        <button class="forgery-btn" ${actionAttrs("sandbox-copy-normal")} style="--btn-accent:${settingsColors.gold};">COPY</button>
        <button class="forgery-btn" ${actionAttrs("sandbox-dismiss")}>CANCEL</button>
      </div>
    `;
  }
  if (dialog === "delete" && exists) {
    return `
      <div class="settings-dialog" role="dialog" aria-modal="true" aria-label="Delete sandbox save?">
        <div class="settings-dialog-title" style="color:${settingsColors.red};">DELETE SANDBOX SAVE?</div>
        <div class="settings-dialog-body">This removes the sandbox save and its backup. The normal save is not touched. This cannot be undone.</div>
        <button class="forgery-btn" ${actionAttrs("sandbox-delete")} style="--btn-accent:${settingsColors.red};">DELETE</button>
        <button class="forgery-btn" ${actionAttrs("sandbox-dismiss")}>CANCEL</button>
      </div>
    `;
  }
  return "";
}
