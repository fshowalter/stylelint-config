# Plan: shared `stylelint-config-frank` package

## Context

franksmovielog.com, franksbooklog.com and frankshowalter.com each have their own copy of `stylelint.config.js`, the same three exact-pinned devDeps (`stylelint` 18.2.0, `stylelint-config-standard` 41.1.0, `stylelint-order` 9.0.0) and the same scripts (`stylelint "src/**/*.css"` / `--fix`). Movielog and booklog have identical configs. frankshowalter.com is missing only `"nesting-selector-no-missing-scoping-root": null`. The goal is one GitHub-hosted package that each project adds as a single git dependency, the same way it adds `eslint-plugin-separate-type-imports`. The package owns the config, the stylelint dependencies and a CLI behind both scripts.

Decisions (from the interview):

- Name/repo: `stylelint-config-frank` (github.com/fshowalter/stylelint-config-frank)
- The shared config includes `nesting-selector-no-missing-scoping-root: null`
- Each project keeps a one-line `stylelint.config.js` that re-exports the shared config, because the VS Code stylelint extension (`stylelint.validate` in `.vscode/settings.json`) needs a config file
- Projects reference it by a bare git URL, like the eslint plugin

## Steps

### 1. Scaffold the repo `/Users/frank/Developer/stylelint-config-frank`

Copy the conventions from `eslint-plugin-separate-type-imports/`:

- `.npmrc` (engine-strict, strict-peer-deps, save-exact), `.nvmrc` (26.15.1), `.gitignore`, `renovate.json` (copy as-is)
- `README.md`: install line plus the two scripts
- `git init`, then `gh repo create fshowalter/stylelint-config-frank --public --source . --push`. The repo must be public so the projects' CI can `npm ci` it without auth, as with the eslint plugin.

### 2. `package.json`

- `name: stylelint-config-frank`, `version: 1.0.0`, `type: module`, `exports: { ".": "./index.js" }`
- `bin: { "stylelint-frank": "./bin/stylelint-frank.js" }`
- `files: ["index.js", "bin"]`
- **`dependencies`** (exact): `stylelint`, `stylelint-config-standard`, `stylelint-order`, at the versions the projects use now
- `devDependencies`: `prettier`, `knip` (same versions as the eslint plugin)
- Scripts: `format`, `format:fix`, `knip`, `test`
- No `prepare`/`postinstall` script: npm runs those for git deps, and they would slow every install

### 3. `index.js`: the shared config

Move the movielog config here unchanged, with one fix: resolve `extends` and `plugins` to absolute paths with `createRequire(import.meta.url).resolve(...)`, or pass the imported `stylelint-order` plugin object. Stylelint otherwise resolves these names from the consuming project's config directory, and that only works while npm happens to hoist them.

### 4. `bin/stylelint-frank.js`: the CLI

- `#!/usr/bin/env node`. Find stylelint's CLI entry from this package (resolve `stylelint/package.json` → its `bin` field) and run it with `child_process.spawn(process.execPath, [cli, ...args], { stdio: "inherit" })`. Pass the child's exit code through.
- Args: if the user gives no positional (non-flag) argument, put the default glob `"src/**/*.css"` first, then forward every user argument (`--fix`, `--formatter`, …).
- Don't pass `--config`. Stylelint finds the project's `stylelint.config.js` itself, so the editor and the CLI use the same config, and per-project overrides work.

### 5. Tests and CI for the package

- `test/fixtures/good.css` and `test/fixtures/bad.css` (for example, a property-order violation), plus a `test/stylelint.config.js` that re-exports `../index.js`
- `test/run.test.js` (node:test): run the bin with `cwd` set to `test/`. `good.css` should exit 0 and `bad.css` non-zero. `--fix` on a temp copy of the bad file should exit 0.
- `.github/workflows/ci.yml`: copy the eslint plugin's workflow (same pinned action SHAs) and keep the jobs knip, format and test
- Commit and push to `main`

### 6. Migrate each project (movielog → booklog → frankshowalter.com)

In each project folder:

1. `npm uninstall stylelint stylelint-config-standard stylelint-order`
2. `npm install -D git+https://github.com/fshowalter/stylelint-config-frank.git`
3. Replace `stylelint.config.js` with:
   ```js
   export { default } from "stylelint-config-frank";
   ```
4. `package.json` scripts:
   `"stylelint": "stylelint-frank"`, `"stylelint:fix": "stylelint-frank --fix"`
5. `.github/workflows/ci.yml` needs no change: it still runs `npm run stylelint`
6. Run `npm run stylelint` and `npm run knip`. Fix any new frankshowalter.com findings caused by the added rule (none are expected, since the shared config only switches a rule off).
7. Commit on a branch and open a PR

## Verification

- In the package: `npm test`, `npm run knip` and `npm run format` all pass
- In each project: `npm ci` gives a clean install (checks `allow-git = "root"` and strict-peer-deps), `npm run stylelint` passes, and `npm run stylelint:fix` leaves `git status` clean
- Put a deliberate violation in a project CSS file (wrong property order): `npm run stylelint` should fail, and `stylelint:fix` should fix it
- Open a CSS file in VS Code and check that the stylelint extension still shows a diagnostic
- `npm ls stylelint` in each project shows a single copy, under `stylelint-config-frank`
- The project's CI stylelint job passes on its PR
