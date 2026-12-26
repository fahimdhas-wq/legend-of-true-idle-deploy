// ui_import_audit.mjs — finds UI TS modules that are never imported from the live entry graph.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.cwd());
const srcRoot = path.join(root, "trueidle-ts", "src");

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".ts")) out.push(p);
  }
  return out;
}

const allFiles = walk(srcRoot);
const allSet = new Set(allFiles);
const importRe = /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?["'](\.[^"']+)["']/g;

function resolveImport(fromFile, spec) {
  const base = path.resolve(path.dirname(fromFile), spec);
  const candidates = [base + ".ts", base + ".tsx", path.join(base, "index.ts"), base];
  for (const c of candidates) if (allSet.has(c)) return c;
  return null;
}

const graph = new Map();
for (const f of allFiles) {
  const text = fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const targets = [];
  let m;
  while ((m = importRe.exec(text))) {
    const t = resolveImport(f, m[1]);
    if (t) targets.push(t);
  }
  graph.set(f, targets);
}

const entry = path.join(srcRoot, "main.ts");
const reachable = new Set();
const queue = [entry];
while (queue.length) {
  const f = queue.pop();
  if (!f || reachable.has(f)) continue;
  reachable.add(f);
  for (const t of graph.get(f) || []) if (!reachable.has(t)) queue.push(t);
}

const uiFiles = allFiles.filter((f) => f.includes(path.sep + "ui" + path.sep));
const orphans = uiFiles.filter((f) => !reachable.has(f));
const rel = (f) => path.relative(root, f).replace(/\\/g, "/");

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ total: allFiles.length, reachable: reachable.size, uiTotal: uiFiles.length, orphans: orphans.map(rel) }, null, 2));
} else {
  console.log(`total=${allFiles.length} reachable=${reachable.size} uiTotal=${uiFiles.length} uiOrphans=${orphans.length}`);
  for (const f of orphans) console.log(rel(f));
}
