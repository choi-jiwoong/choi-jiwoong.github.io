# Module Play — selected final design

Integrated on PR #3 after owner selection, based on `0e12c651aa85a594c6538548cdbdc8c8c16f7e31`. Only the selected stylesheet and four SVGs are added; earlier PR functionality and review evidence remain. No rejected direction assets or prototype code are included.

The home hero uses cobalt, orange, pink and yellow geometric modules in its own decorative area. A faint 8% geometric pattern sits behind hero and article-header text. The article body remains unpatterned with its existing reading width, typography, content and code-copy behavior. CSS backgrounds have no semantic content and do not intercept pointer events. `contain` preserves the entire 640×320 illustration at desktop and mobile widths.

## Original artwork and reproduction

The four SVGs were authored directly for this task, using SVG rect/circle/path primitives: a circle and triangle tile, an arrow pill, an outlined rectangular tile, a circle/square tile and a zigzag tile. The repeating pattern contains one dot and one outlined square. Light and dark use explicit palette variants. The committed SVG markup is the complete editable, reproducible source: no generator, external images, fonts, scripts, filters or third-party asset dependencies are required. Load `assets/css/module-play.css` after the other site stylesheets, as done by the shared layout. The source files are byte-identical to the owner's selected Module Play preview; only CSS asset URLs and its source comment changed during integration.

## Actual asset cost

Each theme has an 815-byte hero and 191-byte pattern. Four SVG source files total 2,012 bytes; the stylesheet is 2,612 bytes. On a cold home/search load, CSS + the selected two SVGs add **3 requests / 3,618 body bytes / 4,518 Chromium transferSize bytes**. Article: CSS + pattern add **2 requests / 2,803 body bytes / 3,403 transferSize bytes**. Both themes and widths were measured through Resource Timing; the inactive theme is not requested on initial load. Local Python HTTP serves uncompressed content; transferSize includes Chromium's measured header allowance and production compression/cache may differ. Individual measurements and source checksums are in `validation.json` and `assets.json`.

## Final captures

Actual local Jekyll build, http://localhost:4400; not a production deployment. Chromium 160.0.8195.19, device scale 1, viewport 1440×1000 or 390×1000, matching browser preference and stored theme. Home `/`, representative article `/posts/solo-game-studio-antigravity-cart/`, and search opened on home with `AI`, all tags, result list at top. Page scroll is (0,0); TOC is closed. These 12 PNGs show the integrated stylesheet, not injected prototype CSS.

| Page / width | Light | Dark |
| --- | --- | --- |
| home / 1440 | [Light](screenshots/home-light-1440.png) | [Dark](screenshots/home-dark-1440.png) |
| home / 390 | [Light](screenshots/home-light-390.png) | [Dark](screenshots/home-dark-390.png) |
| article / 1440 | [Light](screenshots/article-light-1440.png) | [Dark](screenshots/article-dark-1440.png) |
| article / 390 | [Light](screenshots/article-light-390.png) | [Dark](screenshots/article-dark-390.png) |
| search / 1440 | [Light](screenshots/search-light-1440.png) | [Dark](screenshots/search-dark-1440.png) |
| search / 390 | [Light](screenshots/search-light-390.png) | [Dark](screenshots/search-dark-390.png) |

## Validation

- Jekyll 3.10.0 build and `git diff --check` passed.
- All 61 built HTML routes (including 51 posts) are byte-identical to the previous PR head after removing the one new stylesheet link; existing JS, search index, RSS and sitemap preserved (build timestamps normalized).
- Final 12-case Chromium/axe WCAG A/AA checks passed: zero violations, including contrast; zero page errors or document/search-body horizontal overflow; correct theme assets loaded; AI search returns 48 matches.
- Actual background pixel test: 76 text regions across home/article light/dark and 1440/390, using original computed foreground colors against every pixel behind text after temporarily hiding text. Minimum contrast 5.21:1, above the 4.5:1 normal-text threshold. `proofs/` contains the internal text-hidden images; `pixel-contrast.json` records darkest, brightest and worst-case background colors.
- Existing 28-case page/theme/viewport suite passed, including exact clipboard whitespace, keyboard copy, long raw code, denied-copy feedback and search. Mermaid render/source copy/theme rerender/horizontal keyboard scroll passed. Navigation tests passed 31 home URLs/anchors, 320/768px overflow, theme persistence and JavaScript-disabled reading.
- Original layout/navigation functions, post sources and existing URL/SEO/feed templates are unchanged. Selected art was visually inspected at desktop/mobile sizes.

Limits: Chromium on this Mac; no Safari/Firefox, physical mobile device or screen-reader session. Automated contrast/axe checks are not a complete accessibility certification. Existing Mermaid/analytics dependencies are unchanged. No merge, deployment or code-review request was performed.

## Reproduce

Build this checkout to `/tmp/sea4-module-final`, serve it on 4400, and install test-only Playwright, @axe-core/playwright and pngjs outside the repository.

```sh
NODE_PATH=/tmp/sea4-qa/node_modules node _review/module-play/verify.cjs
NODE_PATH=/tmp/sea4-qa/node_modules node _review/module-play/contrast.cjs
SEA4_BASE_URL=http://localhost:4400 NODE_PATH=/tmp/sea4-qa/node_modules node _review/verify.cjs
SEA4_BASE_URL=http://localhost:4400 NODE_PATH=/tmp/sea4-qa/node_modules node _review/verify-diagrams.cjs
SEA4_BASE_URL=http://localhost:4400 NODE_PATH=/tmp/sea4-qa/node_modules node _review/restore/navigation.cjs
python3 _review/module-play/preserve.py /tmp/sea4-module-before /tmp/sea4-module-final
```

Set `SEA4_REVIEW_OUTPUT` for the two Module Play scripts to write fresh verification results outside the committed review folder. `_review` is excluded from the published Jekyll site.
