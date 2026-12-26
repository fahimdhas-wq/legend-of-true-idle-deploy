import { GameState } from "../model/GameState";
export interface ShellProps {
    state: Readonly<GameState>;
    activeTab: string;
    onSelectTab: (tab: string) => void;
    children: string;
}
export declare function shellHTML(props: ShellProps): string;
export declare function gameFrameHTML(props: ShellProps): string;
export declare function bootFrameHTML(props: ShellProps): string;
export declare function bindShell(container: HTMLElement | null, onSelectTab: (tab: string) => void, onOpenSettings: (() => void) | undefined, onToggleSound: (() => void) | undefined, onToggleScanline: (() => void) | undefined): void;
export declare const SHELL_CLASS = "shell";
export declare const SHELL_TOP_CLASS = "shell-top";
export declare const SHELL_MAIN_CLASS = "shell-main";
export declare const SHELL_BOTTOM_CLASS = "shell-bottom";
