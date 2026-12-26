// TrueIdleApp.ts — parity module for Kotlin ui/TrueIdleApp.kt (root app shell).
// The live shell composition is Shell.ts; GameUI.ts drives state and events.
export {
  shellHTML,
  shellHTML as trueIdleAppHTML,
  gameFrameHTML,
  bootFrameHTML,
  bindShell,
  SHELL_CLASS,
  SHELL_TOP_CLASS,
  SHELL_MAIN_CLASS,
  SHELL_BOTTOM_CLASS,
} from "./Shell";
export type { ShellProps } from "./Shell";
