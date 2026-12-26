// TierStars.ts — minimal stub for GenesisScreen
// TODO: full component when UI work continues.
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
