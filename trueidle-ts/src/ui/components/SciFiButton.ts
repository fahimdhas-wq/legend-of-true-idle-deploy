import { colors, sizing, spacing, shapes } from "../theme";

export type ButtonVariant = "primary" | "danger" | "secondary" | "default";

export function buttonHTML(
  label: string,
  variant: ButtonVariant = "default",
  disabled: boolean = false,
  minHeight: string = sizing.buttonM,
  className: string = "btn",
  dataAction?: string
): string {
  const variantClass = variant === "primary"
    ? "primary"
    : variant === "danger"
      ? "danger"
      : variant === "secondary"
        ? "secondary"
        : "";
  return `
    <button
      class="${className} ${variantClass}"
      ${disabled ? "disabled" : ""}
      ${dataAction ? `data-action="${dataAction}"` : ""}
      style="${minHeight ? `min-height:${minHeight};` : ""}"
    >
      ${label}
    </button>
  `;
}

export const BUTTON_CLASS = "btn";
export const BUTTON_PRIMARY_CLASS = "btn primary";
export const BUTTON_DANGER_CLASS = "btn danger";
export const BUTTON_SECONDARY_CLASS = "btn secondary";
export const BUTTON_SMALL_CLASS = "btn small";
