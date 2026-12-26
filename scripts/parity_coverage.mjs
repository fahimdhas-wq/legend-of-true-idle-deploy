// Rough parity checklist: Kotlin core/engine function names with no matching
// identifier anywhere in the TypeScript source. Useful as a prioritization aid.
import fs from "node:fs";
import path from "node:path";

const root = process.argv[2] ?? ".";
const kotlinDirs = ["core", "engine"].map(d => path.join(root, "kotlin-reference", d));
const tsDir = path.join(root, "trueidle-ts", "src");

function walk(dir, ext, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, ext, out);
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

const kotlinFiles = kotlinDirs.flatMap(d => walk(d, ".kt"));
const tsText = walk(tsDir, ".ts").map(f => fs.readFileSync(f, "utf8")).join("\n");

const functions = new Map();
for (const file of kotlinFiles) {
  const text = fs.readFileSync(file, "utf8");
  for (const m of text.matchAll(/\bfun\s+(?:<[^>]+>\s*)?(?:[A-Za-z_][A-Za-z0-9_.]*\.)?([A-Za-z_][A-Za-z0-9_]*)\s*\(/g)) {
    const name = m[1];
    if (!functions.has(name)) functions.set(name, path.relative(root, file));
  }
}

const missing = [...functions.entries()]
  .filter(([name]) => !new RegExp(`\\b${name}\\b`).test(tsText))
  .sort((a, b) => a[0].localeCompare(b[0]));

console.log(`Kotlin core+engine functions: ${functions.size}`);
console.log(`Names with no TS identifier: ${missing.length}`);
for (const [name, file] of missing) console.log(`${name}\t${file}`);
