# Handoff – Zenith Dashboard (Chrome MV3 new-tab extension)

Read this first. It replaces the earlier chat history.

## Current state (Dec 8, 2026)

- **Branch:** `feat/bento-redesign` (pushed). PR not opened yet. The user opens it from:
  https://github.com/ST0RM-Z/Zenith-Dashboard/pull/new/feat/bento-redesign
- **Base:** built on `fix/rss-layout-engine-logos` (also pushed, PR not merged).
  **Merge order:** RSS/logo PR first, then the redesign. `main` is at `2972b55` (PR #3).
- **Version:** 1.3 in `manifest.json`. The upload package is `dist/zenith-dashboard-1.3.zip`
  (gitignored; rebuild it from `main` after both merges, see "Build the zip" below).
- **Working tree:** clean. This file and `tests/e2e/` are committed on the branch.

## What's done

1. **Chrome-policy compliance (merged in PR #3)**
   - Flash-free wallpaper: `#wallpaper-layer` fades in after `Image.decode()` and falls back to `wallpapers/default.jpg`, then to a CSS gradient.
   - Search box respects the user's default engine via `chrome.search.query`.
   - Engine/AI picker: Google, Bing, DDG, Brave, ChatGPT, Claude, Perplexity, Copilot, Grok.
   - Least-privilege permissions; XSS hardening (`escapeHtml`, `safeUrl`, `htmlToText`).
   - New round ZEN/TH icons.
2. **RSS/logo fix:** clipped RSS headlines fixed; engine logos bundled in `icons/engines/`.
3. **Bento redesign (this branch)**
   - Layout: frosted app shell, left rail (widget list, Grid/Free switch, settings), greeting header with search.
   - Bento tile grid plus a side column; tile accents glass/yellow/coral/lavender/mint/sky; sizes s/w/t/l.
   - Reordering: drag the header, or Move earlier/later in the sidebar.
   - The free-floating layout is kept behind the Grid/Free toggle.
   - Older saved states migrate in `normalizeState()`.
   - Inspiration was a Pinterest reading-tracker dashboard shot (adapted, not copied).
4. **Store submission copy:** `store/STORE_LISTING.md` (every form field) and `PRIVACY.md` (privacy policy; README links to it).

## To do

- [ ] User: open the redesign PR; merge the RSS PR, then the redesign PR.
- [ ] After the merges: `git switch main && git pull`, rebuild the zip, rerun the e2e suite.
- [ ] User checks manually in normal Chrome (load unpacked):
  - Sports tile shows scores (ESPN returns 403 to headless Chrome).
  - Dragging a tile header with a real mouse reorders it (headless runs could only simulate the drag events).
- [ ] User: take new store screenshots (1280×800) of the 1.3 design.
- [ ] User: upload the zip and fill the form from `store/STORE_LISTING.md`.
  Claude has no dashboard access and must not try to log in.
- [ ] Open decision: the Claude engine URL `claude.ai/new?q=` triggers Claude's "Use caution before running this prompt" prefill warning. Options:
  - keep it (recommended; the warning is Claude's safety feature)
  - open blank and copy the query to the clipboard
  - remove Claude from the list

  The user hasn't chosen yet.
- [ ] Optional: a GitHub Action to publish via the Chrome Web Store API (the user would supply OAuth secrets).

## Code map

- `newtab.html`: shell, rail, header/search, modals (`global-settings-modal`, `card-modal`, `link-modal`), widget sidebar.
- `styles.css`: design tokens in `:root`, then the shell, rail, search, bento/free layouts, tiles (`--tile-fg`/`--tile-muted`/`--tile-inset`), widgets, modals, responsive rules.
- `script.js`:
  - Constants: `SEARCH_ENGINES`, `ACCENTS`, `TYPE_DEFAULTS`, `ICONS`.
  - State: `normalizeState`, `loadData`, `bindStorageSync` (cross-tab sync via `lastWriter`/`TAB_ID`), `createCard`, `applyWallpaper`.
  - Rendering: `renderWorkspace` → `buildCard`, plus `render{Clock,Countdown,Rss,Sports,Shortcuts}`.
  - Reorder: `bindCardReorder`/`moveCard`/`moveCurrentCard`.
  - Also: `renderRail`, search picker, sidebar (`openSidebar`/`applyGUIChanges`).
- State is stored under `chrome.storage.local['workspaceState']` = `{ theme:{menuBg, wallpaper, workspaceName, workspaceIcon, userName, layout}, search:{engine}, cards:[...] }`.

## Commands

- **Lint (what CI runs):** `npm run lint`, which lints `script.js` only.
  - `npx eslint .` also flags `eslint.config.js`. That's pre-existing and not CI.
- **Build the zip:**
  ```
  zip -qr dist/zenith-dashboard-1.3.zip manifest.json newtab.html script.js styles.css \
    icons/16.png icons/48.png icons/128.png icons/engines wallpapers/default.jpg
  ```
- **E2E (real extension, headless Chrome for Testing 158):**
  - Scripts: `tests/e2e/real.js` (32 checks; the sports check is a known SKIP) and `tests/e2e/shots.js` (screenshots to `/tmp/zenith-test/*.png`).
  - They need `puppeteer-core` (installed in `/tmp/zenith-test/node_modules`) and Chrome for Testing at:
    `/tmp/zenith-test/cft/chrome/mac_arm-158.0.8127.107/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`
  - `/tmp` may have been cleared. If so, reinstall with `npm i puppeteer-core` and `npx @puppeteer/browsers install chrome@stable`.
  - The scripts load the unpacked package from `/tmp/zenith-pkg`; copy the same files as the zip there first.
  - Run: `node real.js "<chrome path>"` from the folder with `node_modules`.
  - Branded Chrome 137+ ignores `--load-extension`, so use Chrome for Testing.

## Working agreements with the user

- Propose a plan before big changes; commit on a branch; the user merges PRs themselves.
- Ask before pushing new branches or anything outward-facing.
- Commit trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Don't put the user's personal details into any external request.
