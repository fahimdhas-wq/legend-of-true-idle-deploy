// render_utils.ts — shared helpers for the HTML-string component ports.
// Plain functions only: no framework, no global state.
import { colors } from "../theme";
/** Escape text for safe interpolation into HTML text nodes and attribute values. */
export function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
/** Escape helper with a more explicit name for attribute values. */
export function escapeAttr(value) {
    return escapeHtml(value);
}
/** Reduce a ratio to 0..1; NaN, +/-Infinity and missing values read as 0. */
export function clampRatio(value) {
    if (!Number.isFinite(value))
        return 0;
    if (value <= 0)
        return 0;
    if (value >= 1)
        return 1;
    return value;
}
/**
 * Emit `data-*` attributes. Keys are given without the `data-` prefix.
 * `undefined`, `null` and `false` are skipped; `true` renders an empty attribute.
 */
export function dataAttrs(attrs) {
    if (!attrs)
        return "";
    let out = "";
    for (const [key, value] of Object.entries(attrs)) {
        if (value === undefined || value === null || value === false)
            continue;
        if (value === true) {
            out += ` data-${escapeAttr(key)}`;
        }
        else {
            out += ` data-${escapeAttr(key)}="${escapeAttr(value)}"`;
        }
    }
    return out;
}
/**
 * Theme custom properties for a component root. The stylesheet consumes these
 * (`var(--sui-...)`) so the palette stays owned by `ui/theme/colors.ts`.
 */
export function themeVars() {
    return [
        `--sui-base:${colors.base}`,
        `--sui-raised:${colors.raised}`,
        `--sui-card:${colors.card}`,
        `--sui-overlay:${colors.overlay}`,
        `--sui-border:${colors.border}`,
        `--sui-text-primary:${colors.textPrimary}`,
        `--sui-text-secondary:${colors.textSecondary}`,
        `--sui-text-disabled:${colors.textDisabled}`,
        `--sui-chrome:${colors.chrome}`,
        `--sui-hp:${colors.hp}`,
        `--sui-shield:${colors.shield}`,
        `--sui-mana:${colors.mana}`,
        `--sui-credits:${colors.credits}`,
        `--sui-rank:${colors.rank}`,
        `--sui-diamonds:${colors.diamonds}`,
        `--sui-faith:${colors.faith}`,
        `--sui-bone:${colors.bone}`,
        `--sui-enemy-hp:${colors.enemyHp}`,
        `--sui-success:${colors.success}`,
        `--sui-warn:${colors.warn}`,
        `--sui-danger:${colors.danger}`,
        // `colors.scrim` is an ARGB int in the Kotlin palette; the web palette exposes
        // it as a colour string. Fall back to the documented dark scrim when absent.
        `--sui-scrim:${colors.scrim ?? "rgba(0,0,0,0.75)"}`,
    ].join(";");
}
function hexToRgb(hex) {
    const m = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(hex.trim());
    if (!m)
        return null;
    let body = m[1];
    if (body.length === 3)
        body = body[0] + body[0] + body[1] + body[1] + body[2] + body[2];
    const n = parseInt(body, 16);
    return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}
function rgbToHsl(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === rn)
            h = (gn - bn) / d + (gn < bn ? 6 : 0);
        else if (max === gn)
            h = (bn - rn) / d + 2;
        else
            h = (rn - gn) / d + 4;
        h /= 6;
    }
    return [h, s, l];
}
function hueToChannel(p, q, t) {
    let tn = t;
    if (tn < 0)
        tn += 1;
    if (tn > 1)
        tn -= 1;
    if (tn < 1 / 6)
        return p + (q - p) * 6 * tn;
    if (tn < 1 / 2)
        return q;
    if (tn < 2 / 3)
        return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
}
function hslToHex(h, s, l) {
    let r;
    let g;
    let b;
    if (s === 0) {
        r = g = b = l;
    }
    else {
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hueToChannel(p, q, h + 1 / 3);
        g = hueToChannel(p, q, h);
        b = hueToChannel(p, q, h - 1 / 3);
    }
    const to = (v) => Math.round(v * 255).toString(16).padStart(2, "0");
    return `#${to(r)}${to(g)}${to(b)}`;
}
/**
 * Port of Kotlin `PaletteMath.boostedSaturation`: multiply saturation while
 * keeping hue and lightness (lower-health bars read more urgent).
 * Non-hex inputs are returned unchanged so callers can pass rgba() too.
 */
export function boostedSaturation(hex, factor) {
    const rgb = hexToRgb(hex);
    if (!rgb)
        return hex;
    const [h, s, l] = rgbToHsl(rgb[0], rgb[1], rgb[2]);
    return hslToHex(h, Math.max(0, Math.min(1, s * factor)), l);
}
/** Kotlin `NumberFormatter.percent` — whole percent, e.g. 0.35 -> "35%". */
export function formatPercent(ratio) {
    if (!Number.isFinite(ratio))
        return "—";
    return `${Math.round(ratio * 100)}%`;
}
/** Kotlin `NumberFormatter.duration` — compact and zero-padded (e.g. "2h 05m"). */
export function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0)
        return "0s";
    const total = Math.floor(seconds);
    const d = Math.floor(total / 86400);
    const h = Math.floor((total % 86400) / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (d > 0)
        return `${d}d ${String(h).padStart(2, "0")}h`;
    if (h > 0)
        return `${h}h ${String(m).padStart(2, "0")}m`;
    if (m > 0)
        return `${m}m ${String(s).padStart(2, "0")}s`;
    return `${s}s`;
}
/** Fixed-decimal helper; non-finite values become "—". */
export function formatFixed(value, decimals) {
    if (!Number.isFinite(value))
        return "—";
    return value.toFixed(decimals);
}
