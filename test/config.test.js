import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import stylelint from "stylelint";

import config from "../index.js";

// These run before every automatic release, so they guard what an upstream
// bump (stylelint, stylelint-config-standard, stylelint-order) could break.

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

  it("loads stylelint-order and requires alphabetical properties", async () => {
    const rules = await lint("a {\n  gap: 1rem;\n  display: flex;\n}\n");

    assert.ok(rules.includes("order/properties-order"), rules.join(", "));
  });
});

describe("as a project's stylelint.config.js", () => {
  it("finds the re-exported config and its plugins", async () => {
    // test/stylelint.config.js re-exports the config, the way consumers do;
    // stylelint has to resolve it and the plugins from this package.
    const { errored } = await stylelint.lint({
      cwd: import.meta.dirname,
      files: [path.join("fixtures", "bad.css")],
    });

    assert.equal(errored, true);
  });
});
