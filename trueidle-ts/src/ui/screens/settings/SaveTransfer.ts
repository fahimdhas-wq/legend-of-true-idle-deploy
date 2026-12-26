// SaveTransfer.ts — pure Kotlin SaveTransfer.kt helpers for browser wiring.
// File I/O, share sheets and clipboard access stay for the host platform adapter.

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** Mirrors `DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss")` in the device time zone. */
export function backupFileName(savedWallMs: number): string {
  if (!Number.isFinite(savedWallMs) || savedWallMs <= 0) {
    return "true-idle-save-backup.json";
  }
  const d = new Date(savedWallMs);
  const stamp =
    `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}` +
    `-${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`;
  return `true-idle-save-${stamp}.json`;
}

/** Mirrors `SaveTransfer.formatSize`: UTF-8 bytes, rounding KB upward. */
export function formatSize(code: string): string {
  const bytes = new TextEncoder().encode(code).length;
  return bytes < 1024 ? `${bytes} B` : `${Math.ceil(bytes / 1024)} KB`;
}

/** Mirrors `SaveTransfer.formatSavedAt`, local time, 24-hour clock. */
export function formatSavedAt(savedWallMs: number): string {
  if (!Number.isFinite(savedWallMs) || savedWallMs <= 0) return "unknown time";
  const d = new Date(savedWallMs);
  return (
    `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ` +
    `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  );
}
