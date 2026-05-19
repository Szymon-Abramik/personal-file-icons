import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pluginDir = resolve(here, "..");
const tsc = resolve(pluginDir, "node_modules", "typescript", "bin", "tsc");
const buildDir = resolve(pluginDir, "build");
const outputFile = resolve(pluginDir, "main.js");
const compiledFile = resolve(buildDir, "main.js");

rmSync(buildDir, { recursive: true, force: true });

execFileSync(process.execPath, [tsc, "-p", resolve(pluginDir, "tsconfig.json")], {
  cwd: pluginDir,
  stdio: "inherit",
});

if (!existsSync(compiledFile)) {
  throw new Error(`Compiled file not found: ${compiledFile}`);
}

mkdirSync(dirname(outputFile), { recursive: true });
cpSync(compiledFile, outputFile);
