// TierStars.ts — minimal stub for GenesisScreen
// TODO: full component when UI work continues.

export interface TierStarsProps {
  stars: number;
  lastStarFull: boolean;
  accent: string;
}

const BEAST_RANK_HSL: readonly string[] = [
  "hsl(210, 10%, 66%)",
  "hsl(146, 52%, 62%)",
  "hsl(199, 68%, 64%)",
  "hsl(270, 60%, 68%)",
  "hsl(40, 86%, 62%)",
  "hsl(344, 72%, 66%)",
  "hsl(214, 20%, 90%)",
];

export function beastStarColor(rank: number): string {
  const idx = Math.max(1, Math.min(7, rank)) - 1;
  return BEAST_RANK_HSL[idx];
}

export function beastStarGlow(rank: number): number {
  const known = Math.max(1, Math.min(7, rank));
  return 0.10 + 0.34 * (0.25 + 0.75 * ((known - 1) / 6));
}

export function beastStarRowHTML(
  rank: number,
  stars: number,
  starSize: number = 15,
  socketCount: number = 5,
): string {
  const color = beastStarColor(rank);
  const glow = beastStarGlow(rank);
  const filled = Math.max(0, Math.min(socketCount, stars));
  const starsHtml = Array.from({ length: socketCount }, (_, i) => {
    const isFilled = i < filled;
    const halo = isFilled
      ? `<span class="beast-star-halo" style="width:${starSize + 6}px;height:${starSize + 6}px;background:radial-gradient(circle, ${color} ${Math.round(glow * 100)}%, transparent 70%);"></span>`
      : "";
    return `<span class="beast-star ${isFilled ? "filled" : "empty"}" style="font-size:${starSize}px;color:${isFilled ? color : "rgba(180,180,180,0.45)"}">${halo}${isFilled ? "★" : "☆"}</span>`;
  }).join("");
  return `<div class="beast-star-row" style="--star-color:${color}">${starsHtml}</div>`;
}

export function tierStarsHTML(props: TierStarsProps): string {
  const filled = props.lastStarFull ? props.stars : Math.max(0, props.stars - 1);
  const partial = props.lastStarFull && props.stars > 0 ? 1 : 0;
  const empty = 5 - filled - partial;
  return `
    <div class="tier-stars" style="--star-accent:${props.accent}">
      ${"★".repeat(filled)}
      ${partial ? "★" : ""}
      ${"☆".repeat(empty)}
    </div>
  `;
}
