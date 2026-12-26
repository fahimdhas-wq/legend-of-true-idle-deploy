import { colorFor as beastRankColor, glowFor as beastRankGlow } from "../../core/BeastRankConfig";
export function beastStarColor(rank) {
    return beastRankColor(rank);
}
export function beastStarGlow(rank) {
    return 0.10 + 0.34 * beastRankGlow(rank);
}
export function beastStarRowHTML(rank, stars, starSize = 15, socketCount = 5) {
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
export function tierStarsHTML(props) {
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
