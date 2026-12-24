import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import stylelint from "stylelint";

import config from "../index.js";

/**
 * Lints a CSS string with the shared config and returns the failing rule names.
 * @param {string} code
 */
async function lint(code) {
  const { results } = await stylelint.lint({ code, config });

  return results.flatMap((result) =>
    result.warnings.map((warning) => warning.rule),
  );
}

describe("config", () => {
  describe("Tailwind syntax", () => {
    it("allows @theme, @utility, @layer and @component", async () => {
      const rules = await lint(
        "@theme {\n  --color-a: red;\n}\n\n@utility foo {\n  color: red;\n}\n\n@layer base {\n  a {\n    color: red;\n  }\n}\n\n@component bar {\n  color: red;\n}\n",
      );

      assert.deepEqual(rules, []);
    });

    it("allows theme() as a function", async () => {
      const rules = await lint("a {\n  margin: theme(--spacing-4);\n}\n");

      assert.ok(!rules.includes("function-no-unknown"), rules.join(", "));
    });

    it("allows theme() in media queries", async () => {
      const rules = await lint(
        "@media (width >= theme(--breakpoint-md)) {\n  a {\n    color: red;\n  }\n}\n",
      );

      assert.ok(!rules.includes("media-query-no-invalid"), rules.join(", "));
    });
  });

  describe("ordering", () => {
    it("requires custom properties before declarations", async () => {
      const rules = await lint("a {\n  color: red;\n  --x: 1;\n}\n");

      assert.ok(rules.includes("order/order"), rules.join(", "));
    });

    it("requires declarations before nested rules", async () => {
      const rules = await lint(
        "a {\n  & b {\n    color: red;\n  }\n\n  color: blue;\n}\n",
      );

      assert.ok(rules.includes("order/order"), rules.join(", "));
    });

    it("requires properties in alphabetical order", async () => {
      const rules = await lint("a {\n  gap: 1rem;\n  display: flex;\n}\n");

      assert.ok(rules.includes("order/properties-order"), rules.join(", "));
    });
  });

  describe("relaxed rules", () => {
    it("allows any class and id naming", async () => {
      const rules = await lint("#fooBar .Some_Class {\n  color: red;\n}\n");

      assert.deepEqual(rules, []);
    });

    it("allows nesting selectors without a scoping root", async () => {
      const rules = await lint("& a {\n  color: red;\n}\n");

      assert.deepEqual(rules, []);
    });
  });
});

describe("as a project's stylelint.config.js", () => {
  // test/stylelint.config.js re-exports the config, the way consumers do.
  const cwd = import.meta.dirname;

  /**
   * Lints a fixture file, letting stylelint find the config itself.
   * @param {string} file
   */
  async function lintFile(file) {
    return stylelint.lint({ cwd, files: [path.join("fixtures", file)] });
  }

  it("passes a clean file", async () => {
    const { errored } = await lintFile("good.css");

    assert.equal(errored, false);
  });

  it("fails a file that breaks the rules", async () => {
    const { errored } = await lintFile("bad.css");

    assert.equal(errored, true);
  });
});
