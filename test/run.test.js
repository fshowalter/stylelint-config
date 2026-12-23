import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const bin = path.join(testDir, "..", "bin", "stylelint-frank.js");

function run(args) {
  return spawnSync(process.execPath, [bin, ...args], {
    cwd: testDir,
    encoding: "utf8",
  });
}

test("passes a valid file", () => {
  const result = run(["fixtures/good.css"]);
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test("fails an invalid file", () => {
  const result = run(["fixtures/bad.css"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stdout + result.stderr, /order\/properties-order/);
});

test("--fix repairs an invalid file", () => {
  const tmp = mkdtempSync(path.join(testDir, "tmp-"));
  try {
    const target = path.join(tmp, "bad.css");
    copyFileSync(path.join(testDir, "fixtures", "bad.css"), target);
    const result = run([path.relative(testDir, target), "--fix"]);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    const fixed = readFileSync(target, "utf8");
    assert.ok(fixed.indexOf("display") < fixed.indexOf("gap"));
  } finally {
    rmSync(tmp, { force: true, recursive: true });
  }
});

test("defaults to src/**/*.css when no files are given", () => {
  const result = spawnSync(process.execPath, [bin], {
    cwd: path.join(testDir, "fixtures"),
    encoding: "utf8",
  });
  // No src/ folder here, so stylelint reports no matching files.
  assert.match(result.stdout + result.stderr, /src\/\*\*\/\*\.css/);
});
