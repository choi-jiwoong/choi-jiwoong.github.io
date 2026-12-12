# SEA4 visual restoration review — 2026-12-12 KST

The production site is styled correctly at the network level. The visual regression came from PR #1 (`d2e8c38`): the hero and topic cards were replaced with text, series card backgrounds/borders were removed, the header brand mark disappeared, the shell narrowed from 1120 to 960px and the green accent changed to blue. All three production stylesheets returned **200**, `text/css; charset=utf-8`, and were enabled. Computed light body background was `rgb(250, 249, 246)` and home h1 was `32px`; no console/page errors occurred. The eight production PNGs are byte-identical to the corresponding local main PNGs.

Restored: original 1120px shell, green palette, brand mark, large editorial hero and five topic cards. Recent eight posts precede compact series summary cards, avoiding the old homepage's repeated full series contents. Article headers regain an accent divider, tag pills and a series panel while retaining the 760px reading column and all PR #1 code UI. No image was removed by PR #1: the compared home and representative post have zero `img` elements in all versions; the existing OG image and metadata are unchanged. No new decorative imagery was invented.

## Capture sources and conditions

- `production`: read-only Chromium visits to **https://www.sea4.net** before editing.
- `baseline`: local Jekyll build of **c1fd651**, http://localhost:4271.
- `main`: local Jekyll build of **d2e8c38**, http://localhost:4272.
- `after`: local restored branch build, http://localhost:4273; **not deployed**.
- Every source: home `/` and representative code article `/posts/solo-game-studio-antigravity-cart/`, light/dark (both browser preference and stored theme), 1440×1000 and 390×1000 viewport, full-page PNG, device scale factor 1, same local Chromium and system fonts.
- Per-source `screenshots/*-report.json` records CSS HTTP/MIME, loaded stylesheets, computed styles, errors, overflow and image state. All 32 captures: zero console/page errors and zero document overflow.

## Validation

- Jekyll 3.10.0 builds of c1fd651, main and restored branch passed, same Ruby 4.0.10 environment. Build from each source directory (rather than passing an external absolute `--source` on this Ruby/Jekyll combination).
- Existing Chromium suite: 28 combinations across home, archive, cloud topic, series, code, prose and Mermaid articles; light/dark × 1440/390. Copy exact text including whitespace, keyboard Enter, long lines, raw HTML, failure feedback, syntax highlighting and search passed.
- Mermaid render, exact source copy including final newline, theme rerender and keyboard horizontal scroll passed.
- Additional navigation check: 29 homepage internal URLs/anchors; 320/768px home/article overflow; theme storage; JavaScript-disabled article passed.
- All 51 post paths, article content/series HTML and SEO meta/link tags match main. RSS, sitemap and search match except generated build timestamps. All four JS assets are byte-identical to main. Post Markdown, permalink config, SEO templates and feed templates unchanged.
- Visual inspection of desktop/mobile light/dark home and article captures found legible headings, intact header controls, card boundaries and readable code; no clipped layout.
- `node --check` and `git diff --check` passed.

Limitations: Chromium on this Mac, no Safari/Firefox/physical-device verification; Mermaid retains its existing external CDN dependency. After images are local previews, not evidence of production deployment. GitHub Pages configuration is legacy/main/root; only a branch and PR are created. Owner must review the screenshots and approve before merge/deployment.

## Reproduce

Install Playwright outside the site as documented in `../README.md`, then build/serve each version with Jekyll and Python HTTP server. From the repository root:

```sh
NODE_PATH=/tmp/sea4-qa/node_modules node _review/restore/capture.cjs http://localhost:4273 after _review/restore/screenshots
SEA4_BASE_URL=http://localhost:4273 NODE_PATH=/tmp/sea4-qa/node_modules node _review/verify.cjs
SEA4_BASE_URL=http://localhost:4273 NODE_PATH=/tmp/sea4-qa/node_modules node _review/verify-diagrams.cjs
SEA4_BASE_URL=http://localhost:4273 NODE_PATH=/tmp/sea4-qa/node_modules node _review/restore/navigation.cjs
python3 _review/restore/preserve.py /tmp/sea4-restore-main-site /tmp/sea4-restore-after-site
```

The `_review` directory is excluded from Jekyll publication by its underscore prefix.

## Full-resolution comparison

| Page/theme/width | Production (read-only) | c1fd651 (local) | Main d2e8c38 (local before) | Restoration (local after) |
| --- | --- | --- | --- | --- |
| home / light / 1440 | [production](screenshots/production-home-light-1440.png) | [baseline](screenshots/baseline-home-light-1440.png) | [main](screenshots/main-home-light-1440.png) | [after](screenshots/after-home-light-1440.png) |
| home / light / 390 | [production](screenshots/production-home-light-390.png) | [baseline](screenshots/baseline-home-light-390.png) | [main](screenshots/main-home-light-390.png) | [after](screenshots/after-home-light-390.png) |
| home / dark / 1440 | [production](screenshots/production-home-dark-1440.png) | [baseline](screenshots/baseline-home-dark-1440.png) | [main](screenshots/main-home-dark-1440.png) | [after](screenshots/after-home-dark-1440.png) |
| home / dark / 390 | [production](screenshots/production-home-dark-390.png) | [baseline](screenshots/baseline-home-dark-390.png) | [main](screenshots/main-home-dark-390.png) | [after](screenshots/after-home-dark-390.png) |
| post / light / 1440 | [production](screenshots/production-post-light-1440.png) | [baseline](screenshots/baseline-post-light-1440.png) | [main](screenshots/main-post-light-1440.png) | [after](screenshots/after-post-light-1440.png) |
| post / light / 390 | [production](screenshots/production-post-light-390.png) | [baseline](screenshots/baseline-post-light-390.png) | [main](screenshots/main-post-light-390.png) | [after](screenshots/after-post-light-390.png) |
| post / dark / 1440 | [production](screenshots/production-post-dark-1440.png) | [baseline](screenshots/baseline-post-dark-1440.png) | [main](screenshots/main-post-dark-1440.png) | [after](screenshots/after-post-dark-1440.png) |
| post / dark / 390 | [production](screenshots/production-post-dark-390.png) | [baseline](screenshots/baseline-post-dark-390.png) | [main](screenshots/main-post-dark-390.png) | [after](screenshots/after-post-dark-390.png) |
