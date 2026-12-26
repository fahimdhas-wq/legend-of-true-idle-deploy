// assetUrl.ts — shared URL + sprite helper for the ported Kotlin pixel-art assets.
// The Kotlin drawables were copied from assets/kotlin/ into trueidle-ts/public/assets/kotlin.
// Vite serves public/ at the site root, so a relative path works in dev and in the build.

export function assetUrl(fileName: string): string {
  return `assets/kotlin/${fileName}`;
}

export function spriteImgHTML(
  fileName: string,
  alt: string,
  size = 24,
  className = "asset-sprite",
): string {
  const px = Math.max(8, Math.round(size));
  const safeAlt = String(alt ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  return `<img class="${className}" src="${assetUrl(fileName)}" alt="${safeAlt}" width="${px}" height="${px}" loading="lazy" style="image-rendering:pixelated;width:${px}px;height:${px}px;object-fit:contain;vertical-align:middle;">`;
}

export function glyphSpriteHTML(glyph: string, size = 24, className = "asset-sprite"): string {
  const px = Math.max(8, Math.round(size));
  return `<span class="${className}" style="display:inline-flex;align-items:center;justify-content:center;width:${px}px;height:${px}px;font-size:${Math.max(9, Math.round(px * 0.45))}px;line-height:1;">${glyph}</span>`;
}
