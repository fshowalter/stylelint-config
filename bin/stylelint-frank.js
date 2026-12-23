#!/usr/bin/env node
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";

const DEFAULT_GLOB = "src/**/*.css";

const require = createRequire(import.meta.url);
const pkgPath = require.resolve("stylelint/package.json");
const pkg = /** @type {unknown} */ (JSON.parse(readFileSync(pkgPath, "utf8")));
const { bin } = /** @type {{ bin: Record<string, string> | string }} */ (pkg);
const cli = path.join(
  path.dirname(pkgPath),
  typeof bin === "string" ? bin : bin.stylelint,
);

const userArgs = process.argv.slice(2);
const hasPositional = userArgs.some((arg) => !arg.startsWith("-"));
const args = hasPositional ? userArgs : [DEFAULT_GLOB, ...userArgs];

const child = spawn(process.execPath, [cli, ...args], { stdio: "inherit" });

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 1);
  }
});
