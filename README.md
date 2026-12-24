# @fshowalter/stylelint-config

Shared stylelint config and plugins for my frontend projects.

## Install

stylelint is a peer dependency, so install it alongside:

```
npm install -D stylelint @fshowalter/stylelint-config
```

`stylelint.config.js`:

```js
export { default } from "@fshowalter/stylelint-config";
```

`package.json` scripts:

```json
"stylelint": "stylelint \"src/**/*.css\"",
"stylelint:fix": "stylelint --fix \"src/**/*.css\""
```

The plugins (stylelint-config-standard, stylelint-order) come with this
package; stylelint itself is the project's own.
