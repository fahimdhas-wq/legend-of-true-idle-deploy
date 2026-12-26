// TrueIdleAppChrome.ts — parity module for Kotlin ui/TrueIdleAppChrome.kt.
// Top bar + bottom navigation chrome used by the live shell.
export { TopBar } from "./TopBar";
export type { TopBarProps } from "./TopBar";
export { BottomBar } from "./BottomBar";
export type { BottomBarProps } from "./BottomBar";

import { TopBar, type TopBarProps } from "./TopBar";
import { BottomBar, type BottomBarProps } from "./BottomBar";

/** Top chrome HTML (thin wrapper over TopBar.render). */
export function trueIdleTopBarHTML(props: TopBarProps): string {
  return TopBar.render(props);
}

/** Bottom navigation HTML (thin wrapper over BottomBar.render). */
export function trueIdleBottomBarHTML(props: BottomBarProps): string {
  return BottomBar.render(props);
}
