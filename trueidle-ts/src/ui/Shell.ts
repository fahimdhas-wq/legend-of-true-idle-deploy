import { TopBar } from "./TopBar";
import { BottomBar } from "./BottomBar";
import { GameState } from "../model/GameState";
import { bootLoginScreenHTML, bindBootLogin } from "./screens/BootLoginScreen";
import { fmtShort } from "../core/format";
import { floorOf } from "../core/StageHierarchy";

function dailyRewardReadyFromState(state: GameState): boolean {
  return state.dailyLogin != null && typeof state.dailyLogin === "object" && "pendingClaimCount" in state.dailyLogin && (state.dailyLogin as any).pendingClaimCount > 0;
}

export interface ShellProps {
  state: Readonly<GameState>;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  children: string;
}

export function shellHTML(props: ShellProps): string {
  const { state, activeTab, children } = props;
  if (!state.meta.hasCompletedBootSequence) {
    return bootFrameHTML(props);
  }
  return gameFrameHTML(props);
}

export function gameFrameHTML(props: ShellProps): string {
  const { state, activeTab, children } = props;
  const gold = fmtShort(state.player.gold);
  const diamonds = fmtShort(state.player.diamonds);
  const level = String(state.player.lvl);
  const floor = String(floorOf(state.player.stageIndex));
  const dailyReady = dailyRewardReadyFromState(state);

  return `
    <div class="shell">
      ${TopBar.render({
        playerName: state.meta.playerName ?? undefined,
        gold,
        diamonds,
        level,
        floor,
        hasBootCompleted: state.meta.hasCompletedBootSequence,
        dailyRewardReady: dailyReady,
        soundEnabled: state.automation.soundEnabled,
        scanlinesEnabled: state.automation.scanlineEffectsEnabled,
        onOpenSettings: () => {},
        onToggleSound: () => {},
        onToggleScanline: () => {},
      })}
      <div class="shell-main">
        ${children}
      </div>
      ${BottomBar.render({ activeTab, onSelectTab: props.onSelectTab })}
    </div>
  `;
}

export function bootFrameHTML(props: ShellProps): string {
  const { state, onSelectTab, children } = props;
  return `
    <div class="shell boot-frame">
      ${bootLoginScreenHTML({
        scanlinesEnabled: state.automation.scanlineEffectsEnabled,
        particlesEnabled: state.automation.particleEffectsEnabled,
        soundEnabled: state.automation.soundEnabled,
        hasCompletedBootSequence: state.meta.hasCompletedBootSequence,
      })}
      <div class="shell-main">
        ${children}
      </div>
    </div>
  `;
}

export function bindShell(container: HTMLElement | null, onSelectTab: (tab: string) => void, onOpenSettings: (() => void) | undefined, onToggleSound: (() => void) | undefined, onToggleScanline: (() => void) | undefined): void {
  if (!container) return;
  BottomBar.bind(container, onSelectTab);
  bindBootLogin(container, {
    scanlinesEnabled: true,
    particlesEnabled: true,
    soundEnabled: true,
    onToggleSound: () => {},
    onBootComplete: (name: string) => {},
  });
  TopBar.bind(container, {
    onOpenSettings: onOpenSettings ?? (() => {}),
    onToggleSound: onToggleSound ?? (() => {}),
    onToggleScanline: onToggleScanline ?? (() => {}),
  });
}

export const SHELL_CLASS = "shell";
export const SHELL_TOP_CLASS = "shell-top";
export const SHELL_MAIN_CLASS = "shell-main";
export const SHELL_BOTTOM_CLASS = "shell-bottom";
