// CyberFxEngine.ts — TS port of Kotlin ui/motion/CyberFxEngine.kt.
// Canvas particle bursts + floating combat text used by the HTML port's overlays.

export type FxKind = "HIT" | "CRIT" | "KILL" | "PICKUP" | "LEVELUP" | "SHIELD" | "HEAL" | "FORGE" | "BREW" | "LOOT";

export interface FxAnchor {
  /** Viewport/CSS pixel position of the anchor's top-left. */
  x: number;
  y: number;
  width: number;
  height: number;
}

export function anchorCenter(anchor: FxAnchor): { x: number; y: number } {
  return { x: anchor.x + anchor.width / 2, y: anchor.y + anchor.height / 2 };
}

export interface FxParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  kind: FxKind;
}

export interface FxFloatingText {
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  text: string;
  color: string;
  size: number;
  bold: boolean;
}

export interface FxBurstOptions {
  kind?: FxKind;
  color?: string;
  secondaryColor?: string;
  count?: number;
  speed?: number;
  size?: number;
  gravity?: number;
  life?: number;
}

const DEFAULT_COLORS: Record<FxKind, [string, string]> = {
  HIT: ["#F5F2EA", "#6EC6FF"],
  CRIT: ["#FFE9A8", "#FFB020"],
  KILL: ["#E14B5A", "#FF8A3D"],
  PICKUP: ["#34D399", "#F5C542"],
  LEVELUP: ["#F5C542", "#6EC6FF"],
  SHIELD: ["#4F8CFF", "#6EC6FF"],
  HEAL: ["#34D399", "#A7F3D0"],
  FORGE: ["#FFB020", "#F5C542"],
  BREW: ["#38BDF8", "#A78BFA"],
  LOOT: ["#F5C542", "#F472B6"],
};

function rand(seed: { s: number }): number {
  // xorshift32 deterministic-enough PRNG for burst spread.
  let x = seed.s | 0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  seed.s = x | 0;
  return ((x >>> 0) % 100000) / 100000;
}

/** Kotlin FxBurstController: manages particle bursts and floating combat text. */
export class FxBurstController {
  readonly particles: FxParticle[] = [];
  readonly texts: FxFloatingText[] = [];
  private seed = { s: 0x9e3779b9 };
  private clock = 0;
  maxParticles = 260;

  get particleCount(): number {
    return this.particles.length;
  }

  get textCount(): number {
    return this.texts.length;
  }

  clear(): void {
    this.particles.length = 0;
    this.texts.length = 0;
  }

  /** Spawn a radial pixel burst at (x, y). */
  burst(x: number, y: number, options: FxBurstOptions = {}): void {
    const kind = options.kind ?? "HIT";
    const defaults = DEFAULT_COLORS[kind];
    const count = Math.max(1, Math.round(options.count ?? (kind === "CRIT" || kind === "KILL" ? 22 : 12)));
    const speed = options.speed ?? 140;
    const baseSize = options.size ?? 3;
    const gravity = options.gravity ?? 220;
    const life = options.life ?? 0.55;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;
      const angle = (Math.PI * 2 * i) / count + rand(this.seed) * 0.5;
      const vel = speed * (0.35 + rand(this.seed) * 0.85);
      const color = i % 2 === 0 ? (options.color ?? defaults[0]) : (options.secondaryColor ?? defaults[1]);
      const maxLife = life * (0.65 + rand(this.seed) * 0.6);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * vel,
        vy: Math.sin(angle) * vel - speed * 0.25,
        life: maxLife,
        maxLife,
        size: Math.max(1, baseSize * (0.7 + rand(this.seed) * 0.9)),
        color,
        gravity,
        kind,
      });
    }
  }

  /** Kotlin spawnFloatingText: rising combat/pickup number anchored at (x, y). */
  floatingText(x: number, y: number, text: string, options: { color?: string; size?: number; bold?: boolean; life?: number } = {}): void {
    if (!text) return;
    const maxLife = options.life ?? 0.85;
    this.texts.push({
      x,
      y,
      vy: -46,
      life: maxLife,
      maxLife,
      text,
      color: options.color ?? "#F5F2EA",
      size: options.size ?? 13,
      bold: options.bold ?? false,
    });
  }

  /** Convenience: impact burst + optional floating text at an anchor's center. */
  impact(anchor: FxAnchor, options: FxBurstOptions & { text?: string; textColor?: string } = {}): void {
    const c = anchorCenter(anchor);
    this.burst(c.x, c.y, options);
    if (options.text) {
      this.floatingText(c.x, c.y - anchor.height * 0.25, options.text, { color: options.textColor ?? DEFAULT_COLORS[options.kind ?? "HIT"][0], bold: options.kind === "CRIT" });
    }
  }

  update(dtSeconds: number): void {
    const dt = Math.max(0, Math.min(0.1, dtSeconds));
    this.clock += dt;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.texts.splice(i, 1);
        continue;
      }
      t.vy *= 1 - Math.min(0.9, dt * 1.8);
      t.x += 0;
      t.y += t.vy * dt;
    }
  }

  /** Draw all particles and floating text into a 2D canvas context. */
  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const p of this.particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      const size = Math.max(1, Math.round(p.size * (0.5 + alpha * 0.5)));
      ctx.fillRect(Math.round(p.x - size / 2), Math.round(p.y - size / 2), size, size);
    }
    for (const t of this.texts) {
      const alpha = Math.max(0, Math.min(1, t.life / t.maxLife));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = t.color;
      ctx.font = `${t.bold ? "700" : "600"} ${t.size}px Orbitron, Rajdhani, monospace`;
      ctx.textAlign = "center";
      ctx.fillText(t.text, Math.round(t.x), Math.round(t.y));
    }
    ctx.restore();
  }
}

/** Kotlin rememberFxBurstController. */
export function createFxBurstController(): FxBurstController {
  return new FxBurstController();
}

/** Ensure a canvas sized to its CSS box with device-pixel-ratio scaling. */
export function resizeFxOverlayCanvas(canvas: HTMLCanvasElement, width: number, height: number, dpr = 1): void {
  const scale = Math.max(1, Math.min(3, dpr));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.setTransform(scale, 0, 0, scale, 0, 0);
}
