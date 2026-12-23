// Compile TS to CommonJS in ts-game/.verify-dist and run the parity vector test.
import { execSync } from "node:child_process";
import { writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const tsDir = join(root, "trueidle-ts");
execSync("npx tsc -p tsconfig.verify.json", { cwd: tsDir, stdio: "inherit" });
const outDir = join(tsDir, ".verify-dist");
writeFileSync(join(outDir, "package.json"), JSON.stringify({ type: "commonjs" }));
const entry = join(outDir, "test_vectors.js");
if (!existsSync(entry)) {
  console.error("verify: missing", entry);
  process.exit(1);
}
execSync(`node "${entry}"`, { cwd: tsDir, stdio: "inherit" });
