export type SandboxDialog = "" | "create" | "exit" | "copy" | "delete";
export type SandboxStart = "COPY_SAVE" | "BOOSTED";
export interface SandboxModuleProps {
    active: boolean;
    exists: boolean;
    summary: string;
    expanded?: boolean;
    dialog?: SandboxDialog;
}
export declare function sandboxModuleHTML(props: SandboxModuleProps): string;
