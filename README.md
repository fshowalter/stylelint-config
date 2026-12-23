# stylelint-config-frank

Shared stylelint config, dependencies and CLI for my frontend projects.

## Install

```
npm install -D git+https://github.com/fshowalter/stylelint-config-frank.git
```

`stylelint.config.js`:

```js
export { default } from "stylelint-config-frank";
```

`package.json` scripts:

```json
"stylelint": "stylelint-frank",
"stylelint:fix": "stylelint-frank --fix"
```

`stylelint-frank` runs stylelint on `src/**/*.css` unless you pass files or globs, and forwards every other option (`--fix`, `--formatter`, …).
