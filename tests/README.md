# Quoin D tests

The tests belong to the code in the same commit. Running them over an older copy of the app reports missing features as failures, so clone the branch you want to test and do not copy test files on top of it.

## What is tested

| Path | What it checks |
|---|---|
| `tests.js`, opened by `tests.html` | The DAX engine, file import and export, and filter context behaviour |
| `tests/browser.mjs` | Runs `tests.html` in the Cairo time zone, then walks through the app at desktop, phone and dark sizes with an accessibility audit and checks of the custom tooltip, confirmation, search clear and editor resize |
| `tests/static.mjs` | No code comments, engine and app stay separate, no remote assets, no native browser pop-ups, tooltips or special inputs, result copies can be read |
| `tests/package.mjs` | Copies only the files the app needs into `dist/` and checks that copy runs |
| `native/build.mjs --check` | The Power BI comparison kit matches its source |
| `fixtures/` | Reference cases that `tests.js` loads. See [fixtures](../fixtures/README.md) |
| `.github/workflows/ci.yml` | Runs all of the above on pull requests and on pushes to `main` |

A pass is 0 failures and 0 findings.

## Quickest run

Serve the repository folder with any static web server and open `tests.html`. With Python:

```
python3 -m http.server 8000
```

Then open `http://localhost:8000/tests.html`. The last line shows the totals.

## Everything CI runs

Needs Node 22 or newer. Run from the repository folder:

```
npm install --prefix ../pw playwright@1.56.0 axe-core@4.10.3
../pw/node_modules/.bin/playwright install chromium
node tests/static.mjs
node native/build.mjs --check
PW_DIR=../pw node tests/browser.mjs chromium
PW_DIR=../pw node tests/package.mjs
```

Use `firefox` or `webkit` in place of `chromium` for the other engines. Screenshots land in `shots/`.

## Comparing with Power BI

These tests only show the app agrees with its own expectations. To compare with a real engine, follow [native](../native/README.md). `native/powerbi.tsv` holds results captured on 30 December 2026, and `node native/build.mjs --check` fails if the app stops matching them.
