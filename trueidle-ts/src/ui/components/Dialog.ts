// Dialog.ts — minimal stub for SettingsScreen

export function dialogHTML(
  title: string,
  body: string,
  _className?: string
): string {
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

export function closeDialog(_element: HTMLElement): void {
  // no-op stub
}
