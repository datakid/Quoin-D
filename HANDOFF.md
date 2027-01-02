# Handover · Quoin D

Read this, then [README](README.md), [docs/PLAN.md](docs/PLAN.md), [tests/README.md](tests/README.md) and [native/README.md](native/README.md). The repo and the latest CI run outrank this file.

## Start a new chat with

> Clone github.com/datakid/Quoin-D, read HANDOFF.md and continue.

Give the GitHub token in that chat. It needs Contents and Workflows write on this repo.

## State on 1 January 2027

- `main` holds the whole web app. CI runs Chromium, Firefox and WebKit on pull requests and pushes to `main`.
- `v0.1.0` is published as a pre-release. It does not include the run timer fix (#8).
- 188 of 191 Power BI results match (`native/powerbi.tsv`). CI fails on any new disagreement.
- #8 was pushed by another agent: the run budget now starts when a worker reports `ready`. The owner asked to keep it. It edits `vendor/packages/kit-runtime`, so a Kit update would overwrite it. Every new worker must post `{protocol:1,type:'ready'}`.
- #9 (`feat/desktop`) is another agent's Tauri desktop app, open for the owner to merge. Do not change or merge it unasked. It has not been reviewed from this side. It carries notes for `v0.1.1`.

## Waiting on the owner

1. Results of `native/kit/followup.dax` (20 rows). Add them to `native/powerbi.tsv`, run `node native/build.mjs --check`, fix each difference.
2. Whether to turn on filtering across one-to-one relationships. Power BI does it (`Q06`, and `P19`, `P20` to confirm); the plan holds it until approved.
3. Merging #9, then whether to tag `v0.1.1`.

## Still open

- `DATEDIFF` with `WEEK` is refused until `P01` settles which day starts a week.
- `ALLSELECTED` works only in the safe cases. Time intelligence and two-way and many-to-many filtering are blocked by the plan.
- Grid virtualization waits on agreed speed and memory limits. Screen reader behaviour is untested.
- Real BIM, TMDL and PBIT exports of one model would check import further.

## Owner's rules

- No code comments.
- Work on a branch and open a pull request. Merge your own once CI is green.
- Report each milestone as a commit subject with a short body.
- Hand over tests with a README.
- No native browser controls. `tests/static.mjs` enforces the main ones.
- The app is named Quoin D. Stay faithful to `docs/PLAN.md`.

## Working notes

- Never write the token into a file, commit or remote URL. Pass it per command: `git -c http.extraHeader="Authorization: Basic $(printf 'x-access-token:%s' "$TOKEN" | base64 -w0)" push`.
- A sandbox that cannot download Playwright browsers can run Chromium this way: `npm install playwright-core@1.56.0 @sparticuz/chromium@141.0.0 axe-core@4.10.3` in a scratch folder, get the path from `executablePath()`, then `PW_DIR=<folder> CHROME_PATH=<path> node tests/browser.mjs chromium`. Firefox and WebKit run in CI.
- Microsoft's TMDL serializer runs on Linux: .NET 8 plus the Analysis Services DLLs inside the `semantic-link-sempy` wheel. Use it to validate `native/kit/model.tmdl` and TMDL export.
- A WebKit job once hit its time limit while installing the browser. Rerun it; the tests had not started.
