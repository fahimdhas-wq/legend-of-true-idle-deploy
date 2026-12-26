// clean_unused_imports.mjs — removes unused import specifiers/declarations using the TS compiler API.
// Only touches import declarations flagged with TS 6133 / 6192 / 6196 / 6198. Never touches code.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const root = path.resolve(process.cwd());
const require = createRequire(path.join(root, "trueidle-ts", "package.json"));
const ts = require("typescript");
const tsRoot = path.join(root, "trueidle-ts");
const configFile = ts.readConfigFile(path.join(tsRoot, "tsconfig.json"), ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, tsRoot);
const program = ts.createProgram(parsed.fileNames, { ...parsed.options, noUnusedLocals: true, noEmit: true });

const UNUSED_CODES = new Set([6133, 6192, 6196, 6198]);
const filesChanged = [];
let removedSpecifiers = 0;
let removedDecls = 0;

for (const sf of program.getSourceFiles()) {
  if (sf.isDeclarationFile) continue;
  if (!sf.fileName.includes("/trueidle-ts/src/")) continue;
  const diags = program.getSemanticDiagnostics(sf).filter((d) => UNUSED_CODES.has(d.code) && typeof d.start === "number");
  if (diags.length === 0) continue;

  const text = sf.text;
  const edits = [];

  for (const stmt of sf.statements) {
    if (!ts.isImportDeclaration(stmt) || !stmt.importClause) continue;
    const declStart = stmt.getStart(sf);
    const declEnd = stmt.getEnd();
    const declDiags = diags.filter((d) => d.start >= declStart && d.start < declEnd);
    if (declDiags.length === 0) continue;

    const clause = stmt.importClause;
    const isTypeOnly = clause.isTypeOnly;
    const moduleSpec = stmt.moduleSpecifier.getText(sf);
    const allUnused = declDiags.some((d) => d.code === 6192 || d.code === 6196);
    const isUnused = (node) => {
      const s = node.getStart(sf);
      const e = node.getEnd();
      return declDiags.some((d) => d.start >= s && d.start < e);
    };

    if (allUnused) {
      edits.push({ start: declStart, end: declEnd, text: "" });
      removedDecls++;
      continue;
    }

    const keepDefault = clause.name && !isUnused(clause.name);
    let keepNamespace = false;
    let namespaceName = "";
    const namedKeeps = [];
    if (clause.namedBindings) {
      if (ts.isNamespaceImport(clause.namedBindings)) {
        if (!isUnused(clause.namedBindings.name)) {
          keepNamespace = true;
          namespaceName = clause.namedBindings.name.text;
        }
      } else if (ts.isNamedImports(clause.namedBindings)) {
        for (const el of clause.namedBindings.elements) {
          if (!isUnused(el.name)) namedKeeps.push(el.getText(sf));
        }
      }
    }

    if (!keepDefault && !keepNamespace && namedKeeps.length === 0) {
      edits.push({ start: declStart, end: declEnd, text: "" });
      removedDecls++;
      continue;
    }

    const parts = [];
    if (keepDefault) parts.push(clause.name.text);
    if (keepNamespace) parts.push(`* as ${namespaceName}`);
    let clauseText = parts.join(", ");
    if (namedKeeps.length) clauseText += (clauseText ? ", " : "") + `{ ${namedKeeps.join(", ")} }`;
    const newImport = `import ${isTypeOnly ? "type " : ""}${clauseText} from ${moduleSpec};`;
    const oldText = stmt.getText(sf);
    if (newImport !== oldText) {
      edits.push({ start: declStart, end: declEnd, text: newImport });
      removedSpecifiers++;
    }
  }

  if (edits.length === 0) continue;
  edits.sort((a, b) => b.start - a.start);
  let out = text;
  for (const e of edits) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  fs.writeFileSync(sf.fileName, out, "utf8");
  filesChanged.push(path.relative(root, sf.fileName));
}

console.log(`filesChanged=${filesChanged.length} removedDeclarations=${removedDecls} rewrittenImports=${removedSpecifiers}`);
for (const f of filesChanged) console.log(f);
