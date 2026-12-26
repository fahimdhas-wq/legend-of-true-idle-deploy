// StatsComponents.ts — parity module for Kotlin ui/screens/stats/StatsComponents.kt (StatBox).
export interface StatBox {
  label: string;
  value: string;
  color: string;
}

/** One stat box card (Kotlin StatBox). */
export function statBoxHTML(box: StatBox): string {
  return `
    <div class="stat-card" style="border-color:${box.color};">
      <div class="stat-label">${box.label}</div>
      <div class="stat-value" style="color:${box.color};">${box.value}</div>
    </div>
  `;
}

/** Row of stat boxes using the shared .stats-grid layout. */
export function statBoxGridHTML(boxes: StatBox[]): string {
  return `<div class="stats-grid">${boxes.map(statBoxHTML).join("")}</div>`;
}
