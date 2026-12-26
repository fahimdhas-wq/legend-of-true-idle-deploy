/** Mirrors `DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss")` in the device time zone. */
export declare function backupFileName(savedWallMs: number): string;
/** Mirrors `SaveTransfer.formatSize`: UTF-8 bytes, rounding KB upward. */
export declare function formatSize(code: string): string;
/** Mirrors `SaveTransfer.formatSavedAt`, local time, 24-hour clock. */
export declare function formatSavedAt(savedWallMs: number): string;
