import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const bin = path.join(testDir, "..", "bin", "stylelint-frank.js");

/**
 * Runs the CLI and returns its exit status and combined output.
 * @param {string[]} args
 * @param {string} [cwd]
 */
function run(args, cwd = testDir) {
  const result = spawnSync(process.execPath, [bin, ...args], {
    cwd,
    encoding: "utf8",
  });

  return { output: result.stdout + result.stderr, status: result.status };
}

describe("stylelint-frank", () => {
  describe("given a file with no violations", () => {
    it("exits 0", () => {
      const { output, status } = run(["fixtures/good.css"]);

      assert.equal(status, 0, output);
    });
  });

  describe("given a file with violations", () => {
    it("exits non-zero", () => {
      const { status } = run(["fixtures/bad.css"]);

      assert.notEqual(status, 0);
    });

    it("reports the rule that failed", () => {
      const { output } = run(["fixtures/bad.css"]);

      assert.match(output, /order\/properties-order/);
    });
  });

  describe("with --fix", () => {
    /** @type {string} */
    let tmpDir;
    /** @type {string} */
    let target;

    before(() => {
      tmpDir = mkdtempSync(path.join(testDir, "tmp-"));
      target = path.join(tmpDir, "bad.css");
      copyFileSync(path.join(testDir, "fixtures", "bad.css"), target);
    });

    after(() => {
      rmSync(tmpDir, { force: true, recursive: true });
    });

    it("exits 0 once the violations are fixed", () => {
      const { output, status } = run([path.relative(testDir, target), "--fix"]);

      assert.equal(status, 0, output);
    });

    it("rewrites the file in the configured order", () => {
      const fixed = readFileSync(target, "utf8");

      assert.ok(fixed.indexOf("display") < fixed.indexOf("gap"));
    });
  });

  describe("given no file arguments", () => {
    // fixtures/ has no src/ folder, so stylelint reports the default glob as
    // matching nothing -- which proves the default was passed.
    it("lints src/**/*.css", () => {
      const { output } = run([], path.join(testDir, "fixtures"));

      assert.match(output, /src\/\*\*\/\*\.css/);
    });
  });
});
