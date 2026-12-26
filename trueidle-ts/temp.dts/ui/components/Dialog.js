// Dialog.ts — minimal stub for SettingsScreen
// TODO: full dialog component when UI work continues.
export function dialogHTML(title, body, _className) {
    return `
    <div class="modal">
      <div class="modal-overlay"></div>
      <div class="modal-dialog">
        <div class="modal-title">${title}</div>
        <div class="modal-body">${body}</div>
      </div>
    </div>
  `;
}
export function closeDialog(_element) {
    // no-op stub
}
