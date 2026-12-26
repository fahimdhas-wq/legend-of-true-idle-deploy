// Scan UI templates for data-* controls that GameUI never binds.
import fs from "node:fs";
import path from "node:path";

const root = process.argv[2] ?? "trueidle-ts/src";
const uiDir = path.join(root, "ui");
const gameUiPath = path.join(uiDir, "GameUI.ts");

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith(".ts")) out.push(full);
  }
  return out;
}

const files = walk(uiDir);
const gameUi = fs.readFileSync(gameUiPath, "utf8");
const tokens = new Map();
for (const file of files) {
  if (file === gameUiPath) continue;
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(/data-[a-z][a-z0-9-]*/g)) {
    const token = match[0];
    if (!tokens.has(token)) tokens.set(token, path.relative(root, file));
  }
}

const unbound = [];
for (const [token] of [...tokens].sort((a, b) => a[0].localeCompare(b[0]))) {
  const camel = token.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  if (gameUi.includes(token) || gameUi.includes(`dataset.${camel}`) || gameUi.includes(`getAttribute("${token}")`)) continue;
  unbound.push(token);
}
console.log(`Total data-* tokens: ${tokens.size}`);
console.log(`Not referenced by GameUI: ${unbound.length}`);
console.log(unbound.join("\n"));
