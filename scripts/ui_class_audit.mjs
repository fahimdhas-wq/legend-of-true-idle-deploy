// ui_class_audit.mjs — static audit of CSS classes used in TS UI markup that have no CSS rule.
// Reads every .ts file under trueidle-ts/src/ui and every .css file under trueidle-ts/src.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.cwd());
const tsRoot = path.join(root, "trueidle-ts", "src");
const cssRoot = path.join(root, "trueidle-ts", "src");

function walk(dir, ext, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, ext, out);
    else if (entry.name.endsWith(ext)) out.push(p);
  }
  return out;
}

// 1. CSS class selectors
const cssFiles = walk(cssRoot, ".css");
const cssClasses = new Set();
const selectorClassRe = /\.([a-zA-Z_][\w-]*)/g;
for (const file of cssFiles) {
  const text = fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  // Only look at selector parts before { } blocks; attribute values may include dots, so split conservatively.
  const blocks = text.split("}");
  for (const block of blocks) {
    const selPart = block.split("{")[0];
    if (!selPart) continue;
    let m;
    while ((m = selectorClassRe.exec(selPart))) cssClasses.add(m[1]);
  }
}

// 2. TS class attributes
const tsFiles = walk(path.join(tsRoot, "ui"), ".ts");
const used = new Map(); // class -> Map(file -> count)
const attrRe = /\bclass(?:Name)?\s*=\s*\\?["']([^"'\\]*(?:\\.[^"'\\]*)*)\\?["']/g;
const litRe = /classList\.(?:add|toggle|remove|contains)\(\s*["'`]([a-zA-Z_][\w-]*)["'`]/g;

function addClass(cls, file) {
  if (!cls) return;
  if (!used.has(cls)) used.set(cls, new Map());
  const f = used.get(cls);
  f.set(file, (f.get(file) || 0) + 1);
}

for (const file of tsFiles) {
  const text = fs.readFileSync(file, "utf8");
  let m;
  while ((m = attrRe.exec(text))) {
    const raw = m[1];
    // Remove template expressions ${...} (which may contain spaces) before splitting.
    let cleaned = "";
    let depth = 0;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (ch === "$" && raw[i + 1] === "{") {
        depth++;
        i++;
        continue;
      }
      if (depth > 0) {
        if (ch === "{") depth++;
        else if (ch === "}") depth--;
        continue;
      }
      cleaned += ch;
    }
    for (const tok of cleaned.split(/\s+/)) {
      if (tok && /^[a-zA-Z_][\w-]*$/.test(tok)) addClass(tok, file);
    }
  }
  while ((m = litRe.exec(text))) addClass(m[1], file);
}

const missing = [...used.keys()].filter((c) => !cssClasses.has(c)).sort();
const rows = missing
  .map((c) => {
    const files = [...used.get(c).entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([f, n]) => `${path.relative(root, f).replace(/\\/g, "/")} (${n})`);
    return { cls: c, count: [...used.get(c).values()].reduce((a, b) => a + b, 0), files };
  })
  .sort((a, b) => b.count - a.count);

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ cssFiles: cssFiles.length, cssClasses: cssClasses.size, usedClasses: used.size, missingCount: rows.length, rows }, null, 2));
} else {
  console.log(`cssFiles=${cssFiles.length} cssClasses=${cssClasses.size} usedClasses=${used.size} missing=${rows.length}`);
  for (const r of rows) {
    console.log(`${r.cls} (${r.count}) <- ${r.files.join(", ")}`);
  }
}
