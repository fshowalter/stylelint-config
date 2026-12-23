import eslint from "@eslint/js";
import perfectionist from "eslint-plugin-perfectionist";
import eslintPluginUnicorn from "eslint-plugin-unicorn";
import { defineConfig } from "eslint/config";
import tsEslint from "typescript-eslint";

export default defineConfig(
  {
    ignores: ["coverage/"],
  },
  eslint.configs.recommended,
  eslintPluginUnicorn.configs.unopinionated,
  perfectionist.configs["recommended-natural"],
  tsEslint.configs.recommendedTypeChecked,
  {
    rules: {
      // node:test's describe/it return promises that are not meant to be awaited.
      // Exempt only those two imports, so any other floating promise still errors.
      "@typescript-eslint/no-floating-promises": [
        "error",
        {
          allowForKnownSafeCalls: [
            { from: "package", name: ["describe", "it"], package: "node:test" },
          ],
        },
      ],
      "unicorn/no-top-level-side-effects": "off",
      "unicorn/prefer-await": "off",
    },
  },
  {
    languageOptions: {
      parserOptions: {
        project: true,
        tsconfigRootDir: import.meta.dirname,
        warnOnUnsupportedTypeScriptVersion: false,
      },
    },
  },
);
