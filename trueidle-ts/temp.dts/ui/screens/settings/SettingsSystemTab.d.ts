import { GameState } from "../../../model/GameState";
import { type BatterySnapshot } from "./SettingsControlsSection";
import { type SandboxDialog } from "./SettingsSandboxModule";
export type SystemModuleKey = "automation" | "performance" | "power" | "audio" | "theme" | "data" | "sandbox";
export interface SystemTabProps {
    state: GameState;
    gearScore?: number;
    battery?: BatterySnapshot;
    sandbox?: {
        active: boolean;
        exists: boolean;
        summary: string;
        dialog?: SandboxDialog;
    };
    expanded?: Partial<Record<SystemModuleKey, boolean>>;
}
export declare function systemTabHTML(props: SystemTabProps): string;
