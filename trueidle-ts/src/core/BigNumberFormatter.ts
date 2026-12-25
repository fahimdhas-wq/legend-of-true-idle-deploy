// BigNumberFormatter.ts — large-number notation engine

export type Mode = "ALPHABETIC" | "COMPACT" | "GROUPED" | "SCIENTIFIC";
export type Rounding = "HALF_UP" | "DOWN" | "UP" | "HALF_EVEN";

export interface Config {
  mode: Mode;
  firstSuffixExponent: number;
  exponentStep: number;
  suffixAlphabet: string;
  compactLetters: string;
  compactFirstExponent: number;
  decimals: number;
  rounding: Rounding;
  useGrouping: boolean;
  groupSeparator: string;
  groupSize: number;
  scientificDigits: number;
  carryThresholdMantissa: number | null;
}

const DEFAULT_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const DEFAULT_CONFIG: Config = {
  mode: "ALPHABETIC",
  firstSuffixExponent: 12,
  exponentStep: 3,
  suffixAlphabet: DEFAULT_ALPHABET,
  compactLetters: "KMBT",
  compactFirstExponent: 3,
  decimals: 2,
  rounding: "HALF_UP",
  useGrouping: true,
  groupSeparator: ",",
  groupSize: 3,
  scientificDigits: 2,
  carryThresholdMantissa: null,
};

const NOT_AVAILABLE = "—";

let liveConfig = { ...DEFAULT_CONFIG };
let epoch = 0;
const CACHE_CAPACITY = 2048;
const cache = new Array<{ key: number; epoch: number; kind: number; text: string } | null>(CACHE_CAPACITY);
const entryCount = { value: 0 };
const hitCount = { value: 0 };
const missCount = { value: 0 };
const evictionCount = { value: 0 };
const KIND_DOUBLE = 0;
const KIND_LONG = 1;
const CACHE_MASK = CACHE_CAPACITY - 1;

export function setConfig(cfg: Config): void {
  liveConfig = { ...cfg };
  epoch++;
  clearCache();
}

export function format(value: number): string {
  if (!isFinite(value)) return NOT_AVAILABLE;
  return renderDecimal(value, liveConfig, liveConfig.decimals);
}

export function formatDecimal(value: number, cfg: Config): string {
  return renderDecimal(value, cfg, cfg.decimals);
}

export function formatLong(value: number, cfg: Config): string {
  if (value > -1000 && value < 1000) return value.toString();
  return renderDecimal(value, cfg, cfg.decimals);
}

export function formatLongSimple(value: number): string {
  if (value > -1000 && value < 1000) return value.toString();
  return renderDecimal(value, liveConfig, liveConfig.decimals);
}

export function formatDouble(value: number, cfg: Config): string {
  if (!isFinite(value)) return NOT_AVAILABLE;
  return renderDecimal(value, cfg, cfg.decimals);
}

export function short(value: number): string {
  return renderDecimal(value, liveConfig, 0);
}

export function duration(seconds: number): string {
  if (seconds < 60) return `${Math.floor(seconds)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ${Math.floor(seconds % 3600 / 60)}m`;
  return `${Math.floor(seconds / 86400)}d ${Math.floor(seconds % 86400 / 3600)}h`;
}

function clearCache(): void {
  for (let i = 0; i < CACHE_CAPACITY; i++) cache[i] = null;
  entryCount.value = 0;
  hitCount.value = 0;
  missCount.value = 0;
  evictionCount.value = 0;
}

function spread(key: number): number {
  let x = key * -0x61c8864680b583eb;
  x = (x ^ (x >>> 32)) >>> 0;
  return x >>> 0;
}

function cached(key: number, kind: number, formatFn: () => string): string {
  const currentEpoch = epoch;
  const slot = spread(key) & CACHE_MASK;
  const existing = cache[slot];
  if (existing && existing.key === key && existing.epoch === currentEpoch && existing.kind === kind) {
    hitCount.value++;
    return existing.text;
  }
  missCount.value++;
  const text = formatFn();
  if (existing === null) {
    if (entryCount.value < CACHE_CAPACITY) entryCount.value++;
    else evictionCount.value++;
  } else {
    evictionCount.value++;
  }
  cache[slot] = { key, epoch: currentEpoch, kind, text };
  return text;
}

const THOUSAND = 1000;
const TEN = 10;
const HUNDRED = 100;

function renderDecimal(value: number, cfg: Config, maxDecimals: number): string {
  if (value === 0) return "0";
  const negative = value < 0;
  const magnitude = Math.abs(value);
  const sb: string[] = [];
  if (negative) sb.push("-");

  switch (cfg.mode) {
    case "GROUPED": appendGrouped(sb, magnitude, cfg, maxDecimals); break;
    case "SCIENTIFIC": appendScientificMode(sb, magnitude, cfg); break;
    case "COMPACT": appendSuffixed(sb, magnitude, cfg, maxDecimals, cfg.compactFirstExponent, false); break;
    case "ALPHABETIC":
    default: appendSuffixed(sb, magnitude, cfg, maxDecimals, cfg.firstSuffixExponent, true); break;
  }
  return sb.join("");
}

function renderFixed(value: number, cfg: Config, decimalPlaces: number): string {
  if (value === 0) {
    return decimalPlaces === 0 ? "0" : `0.${"0".repeat(decimalPlaces)}`;
  }
  const negative = value < 0;
  const magnitude = Math.abs(value);
  const rounded = roundTo(magnitude, decimalPlaces);
  const text = rounded.toFixed(decimalPlaces);
  const dot = text.indexOf(".");
  const integer = dot >= 0 ? text.substring(0, dot) : text;
  const fraction = dot >= 0 ? text.substring(dot + 1) : "";
  const sb: string[] = [];
  if (negative) sb.push("-");
  appendGroupedDigits(sb, integer, cfg);
  if (decimalPlaces > 0) {
    sb.push(".");
    sb.push(fraction.padEnd(decimalPlaces, "0"));
  }
  return sb.join("");
}

function appendBelowFirstSuffix(sb: string[], magnitude: number, cfg: Config, maxDecimals: number, alphabetic: boolean): void {
  if (alphabetic) {
    if (magnitude < 1) {
      sb.push(trimTrailingZeros(roundTo(magnitude, maxDecimals).toFixed(maxDecimals)));
    } else {
      appendGrouped(sb, magnitude, cfg, 0);
    }
    return;
  }
  if (Number.isInteger(magnitude)) {
    appendGrouped(sb, magnitude, cfg, 0);
  } else {
    sb.push(roundTo(magnitude, 1).toFixed(1));
  }
}

function appendSuffixed(sb: string[], magnitude: number, cfg: Config, maxDecimals: number, firstExponent: number, alphabetic: boolean): void {
  const exponent = decimalExponent(magnitude);
  if (exponent < firstExponent) {
    appendBelowFirstSuffix(sb, magnitude, cfg, maxDecimals, alphabetic);
    return;
  }

  let index = Math.floor((exponent - firstExponent) / cfg.exponentStep);
  if (index < 0) index = 0;
  let carry = 0;
  while (true) {
    const unitExponent = firstExponent + index * cfg.exponentStep;
    const mantissa = magnitude / Math.pow(10, unitExponent);
    const decimals = Math.min(mantissaDecimals(mantissa), maxDecimals);
    const rounded = roundTo(mantissa, decimals);

    const threshold = cfg.carryThresholdMantissa;
    const carryInto = isLabelAvailable(index + 1, cfg, alphabetic)
      && carry < 4
      && (threshold !== null ? mantissa >= threshold : rounded >= THOUSAND);
    if (carryInto) {
      index++;
      carry++;
      continue;
    }

    const label = labelFor(index, cfg, alphabetic);
    if (label === null) {
      sb.push(scientificDigits(magnitude, cfg));
      return;
    }

    sb.push(formatMantissa(rounded, decimals));
    sb.push(label);
    return;
  }
}

function appendScientificMode(sb: string[], magnitude: number, cfg: Config): void {
  const exponent = decimalExponent(magnitude);
  if (exponent >= -3 && exponent < 6) {
    appendGrouped(sb, magnitude, cfg, cfg.decimals);
  } else {
    sb.push(scientificDigits(magnitude, cfg));
  }
}

function isLabelAvailable(index: number, cfg: Config, alphabetic: boolean): boolean {
  if (alphabetic) return index >= 0;
  return index >= 0 && index < cfg.compactLetters.length;
}

function labelFor(index: number, cfg: Config, alphabetic: boolean): string | null {
  if (alphabetic) return suffix(index, cfg.suffixAlphabet);
  if (index >= 0 && index < cfg.compactLetters.length) return cfg.compactLetters[index].toString();
  return null;
}

function scientificDigits(magnitude: number, cfg: Config): string {
  const exponent = decimalExponent(magnitude);
  let mantissa = roundTo(magnitude / Math.pow(10, exponent), cfg.scientificDigits);
  let exp = exponent;
  if (mantissa >= TEN) {
    mantissa = roundTo(mantissa / TEN, cfg.scientificDigits);
    exp++;
  }
  const digits = mantissa.toFixed(cfg.scientificDigits);
  const sign = exp < 0 ? "e-" : "e+";
  return digits + sign + Math.abs(exp).toString();
}

function mantissaDecimals(mantissa: number): number {
  if (mantissa < TEN) return 2;
  if (mantissa < HUNDRED) return 1;
  return 0;
}

function formatMantissa(rounded: number, decimals: number): string {
  if (decimals === 0) return Math.floor(rounded).toString();
  return rounded.toFixed(decimals);
}

function trimTrailingZeros(text: string): string {
  if (!text.includes(".")) return text;
  let end = text.length;
  while (end > 0 && text[end - 1] === "0") end--;
  if (end > 0 && text[end - 1] === ".") end--;
  return text.substring(0, end);
}

function appendGrouped(sb: string[], magnitude: number, cfg: Config, decimals: number): void {
  const rounded = roundTo(magnitude, decimals);
  const text = decimals > 0 ? rounded.toFixed(decimals) : rounded.toString();
  const dot = text.indexOf(".");
  const integer = dot >= 0 ? text.substring(0, dot) : text;
  appendGroupedDigits(sb, integer, cfg);
  if (decimals > 0) {
    const fraction = dot >= 0 ? text.substring(dot + 1).replace(/0+$/, "") : "";
    if (fraction.length > 0) {
      sb.push(".");
      sb.push(fraction);
    }
  }
}

function appendGroupedDigits(sb: string[], integerDigits: string, cfg: Config): void {
  if (!cfg.useGrouping) {
    sb.push(integerDigits);
    return;
  }
  const size = cfg.groupSize;
  const firstGroup = integerDigits.length % size;
  let index = 0;
  if (firstGroup > 0) {
    sb.push(integerDigits.substring(0, firstGroup));
    index = firstGroup;
    if (index < integerDigits.length) sb.push(cfg.groupSeparator);
  }
  while (index < integerDigits.length) {
    sb.push(integerDigits.substring(index, index + size));
    index += size;
    if (index < integerDigits.length) sb.push(cfg.groupSeparator);
  }
}

function decimalExponent(magnitude: number): number {
  if (magnitude === 0) return 0;
  if (magnitude < 1) {
    return Math.floor(Math.log10(magnitude));
  }
  return Math.floor(Math.log10(magnitude));
}

function roundTo(value: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  switch (liveConfig.rounding) {
    case "HALF_UP": return Math.round(value * f) / f;
    case "DOWN": return Math.floor(value * f) / f;
    case "UP": return Math.ceil(value * f) / f;
    case "HALF_EVEN": {
      const scaled = value * f;
      const fl = Math.floor(scaled);
      const diff = scaled - fl;
      if (diff < 0.5) return fl / f;
      if (diff > 0.5) return (fl + 1) / f;
      return (fl % 2 === 0 ? fl : fl + 1) / f;
    }
    default: return Math.round(value * f) / f;
  }
}

function suffix(index: number, alphabet: string): string {
  const base = alphabet.length;
  let length = 1;
  let span = base;
  let total = span;
  while (index >= total) {
    length++;
    span *= base;
    total += span;
  }
  const chars = new Array<string>(length);
  let remaining = index;
  for (let pos = length - 1; pos >= 0; pos--) {
    chars[pos] = alphabet[remaining % base];
    remaining = Math.floor(remaining / base) - 1;
  }
  return chars.join("");
}
