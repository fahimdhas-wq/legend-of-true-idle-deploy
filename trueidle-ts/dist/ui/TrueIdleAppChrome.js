// TrueIdleAppChrome.ts — parity module for Kotlin ui/TrueIdleAppChrome.kt.
// Top bar + bottom navigation chrome used by the live shell.
export { TopBar } from "./TopBar";
export { BottomBar } from "./BottomBar";
import { TopBar } from "./TopBar";
import { BottomBar } from "./BottomBar";
/** Top chrome HTML (thin wrapper over TopBar.render). */
export function trueIdleTopBarHTML(props) {
    return TopBar.render(props);
}
/** Bottom navigation HTML (thin wrapper over BottomBar.render). */
export function trueIdleBottomBarHTML(props) {
    return BottomBar.render(props);
}
