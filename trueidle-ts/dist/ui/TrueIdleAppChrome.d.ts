export { TopBar } from "./TopBar";
export type { TopBarProps } from "./TopBar";
export { BottomBar } from "./BottomBar";
export type { BottomBarProps } from "./BottomBar";
import { type TopBarProps } from "./TopBar";
import { type BottomBarProps } from "./BottomBar";
/** Top chrome HTML (thin wrapper over TopBar.render). */
export declare function trueIdleTopBarHTML(props: TopBarProps): string;
/** Bottom navigation HTML (thin wrapper over BottomBar.render). */
export declare function trueIdleBottomBarHTML(props: BottomBarProps): string;
