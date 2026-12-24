# @fshowalter/stylelint-config

Shared stylelint config, dependencies and CLI for my frontend projects.

## Install

```
npm install -D @fshowalter/stylelint-config
```

`stylelint.config.js`:

```js
export { default } from "@fshowalter/stylelint-config";
```

`package.json` scripts:

```json
"stylelint": "stylelint-frank",
"stylelint:fix": "stylelint-frank --fix"
```

`stylelint-frank` runs stylelint on `src/**/*.css` unless you pass files or globs, and forwards every other option (`--fix`, `--formatter`, …).
