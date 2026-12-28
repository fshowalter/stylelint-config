import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// Resolve extends/plugins from this package so they work no matter how npm
// lays out the consuming project's node_modules.

/** @type {import('stylelint').Config} */
export default {
  extends: [require.resolve("stylelint-config-standard")],
  plugins: [require.resolve("stylelint-order")],
  rules: {
    "at-rule-no-unknown": [
      true,
      {
        ignoreAtRules: [
          "theme",
          "layer",
          "utility",
          "component",
          "custom-variant",
          "variant",
        ],
      },
    ],
    "custom-property-empty-line-before": null,
    "custom-property-pattern": null,
    "function-no-unknown": [
      true,
      {
        ignoreFunctions: ["theme"],
      },
    ],
    "import-notation": null,
    "media-query-no-invalid": [
      true,
      {
        ignoreFunctions: ["theme"],
      },
    ],
    "nesting-selector-no-missing-scoping-root": null,
    "no-descending-specificity": null,
    "order/order": [["custom-properties", "declarations", "rules", "at-rules"]],
    "order/properties-order": [["all"], { unspecified: "bottomAlphabetical" }],
    "selector-class-pattern": null,
    "selector-id-pattern": null,
  },
};
