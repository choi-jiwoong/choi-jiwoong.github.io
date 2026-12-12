# SEA4 reading and navigation follow-up

Baseline: latest origin/main `a01742f` (restoration PR #2), inspected 2026-12-12 KST. Production was read-only; no secret files were opened. The restored green palette, brand mark, large hero, five topic cards, recent eight posts and series panels remain.

## Eight improvements

1. Hero shortcuts jump directly to recent posts, topics and series without removing the visual introduction.
2. Recent/list titles have a larger link area, meaningful word wrapping and visible row keyboard focus.
3. Topic navigation has 44px targets and a bordered, filled current-topic state.
4. Article heading hierarchy gains section dividers and mobile title wrapping; the 760px body, 17/16px text and 1.95 line height remain.
5. Collapsible generated TOC links to existing h2/h3 IDs, moves keyboard focus to the heading, and stays absent without JavaScript.
6. Previous/next dated posts show their titles below the preserved series panel, including appropriate single-neighbor behavior at archive boundaries.
7. Search shows every match (51 initial, 48 for AI), a live count, labeled input, pressed tag state, focus containment and focus restoration. The input stays available while results scroll.
8. Code-copy and mobile search/theme targets reach 44px; search shortcut contrast and narrow-screen result wrapping are corrected.

## Evidence and sources

- `production-*`: read-only https://www.sea4.net, captured before implementation (search screenshots subsequently recaptured with viewport-only framing).
- `before-*`: unchanged local build of a01742f at http://localhost:4371.
- `after-*`: local branch build at http://localhost:4372, **not deployed**.
- Same 51-post data, Chromium, system fonts, device scale 1, light/dark stored theme plus browser preference, 1440×1000 and 390×1000. Routes: `/`, `/topics/cloud/`, `/posts/solo-game-studio-antigravity-cart/`; search opens on home with `AI`, no tag filter.
- Full-page screenshots except search and supplemental `*-top-*`, `*-code-*`, `*-end-*` viewport images. Supplemental code/end frames align to the same semantic element rather than a changed page offset.
- Each source report records CSS responses, computed theme, errors and document overflow: 16 cases each, zero errors/overflow.

## Validation

Jekyll 3.10.0 build passed. Existing 28-case browser suite passed, including exact clipboard whitespace, keyboard copy, long/raw HTML code, denied-copy feedback and search. Mermaid rendering/source copy/theme rerender/keyboard scroll passed. Navigation suite passed 31 home links, 320/768px overflow, theme persistence and no-JS article. Added 24 axe WCAG A/AA audits across 320/390/1440px, light/dark and home/topic/article/search: zero violations, including contrast. Keyboard TOC, search focus wrap/return, 51 results, empty search, and search-body overflow assertions passed.

All 51 post routes, article/series HTML, SEO meta/link tags, RSS, sitemap and search index match baseline (only build timestamps normalized); code, diagram and theme JS unchanged. Original post sources and URL configuration unchanged. `node --check` and `git diff --check` passed.

Limits: Chromium on this Mac only; no Safari, Firefox, physical touch device or screen-reader session. Automated contrast checks do not replace owner visual approval. Existing Mermaid CDN dependency remains. No merge/deployment; owner must approve screenshots first.

## Reproduction

Build baseline and current checkout with `jekyll build --destination /tmp/sea4-polish-before` and `/tmp/sea4-polish-after`, then serve at ports 4371 and 4372. Install test-only `playwright` and `@axe-core/playwright` into `/tmp/sea4-qa` and Chromium, then:

```sh
NODE_PATH=/tmp/sea4-qa/node_modules node _review/polish/capture.cjs http://localhost:4371 before _review/polish/screenshots
NODE_PATH=/tmp/sea4-qa/node_modules node _review/polish/capture.cjs http://localhost:4372 after _review/polish/screenshots
NODE_PATH=/tmp/sea4-qa/node_modules node _review/polish/details.cjs
NODE_PATH=/tmp/sea4-qa/node_modules node _review/polish/verify.cjs
python3 _review/polish/preserve.py /tmp/sea4-polish-before /tmp/sea4-polish-after
```

`_review` is excluded from Jekyll publication.

## Full comparison matrix

| Screen | Before | After |
| --- | --- | --- |
| home / light / 1440 | [Before](screenshots/before-home-light-1440.png) | [After](screenshots/after-home-light-1440.png) |
| home / light / 390 | [Before](screenshots/before-home-light-390.png) | [After](screenshots/after-home-light-390.png) |
| home / dark / 1440 | [Before](screenshots/before-home-dark-1440.png) | [After](screenshots/after-home-dark-1440.png) |
| home / dark / 390 | [Before](screenshots/before-home-dark-390.png) | [After](screenshots/after-home-dark-390.png) |
| post / light / 1440 | [Before](screenshots/before-post-light-1440.png) | [After](screenshots/after-post-light-1440.png) |
| post / light / 390 | [Before](screenshots/before-post-light-390.png) | [After](screenshots/after-post-light-390.png) |
| post / dark / 1440 | [Before](screenshots/before-post-dark-1440.png) | [After](screenshots/after-post-dark-1440.png) |
| post / dark / 390 | [Before](screenshots/before-post-dark-390.png) | [After](screenshots/after-post-dark-390.png) |
| topic / light / 1440 | [Before](screenshots/before-topic-light-1440.png) | [After](screenshots/after-topic-light-1440.png) |
| topic / light / 390 | [Before](screenshots/before-topic-light-390.png) | [After](screenshots/after-topic-light-390.png) |
| topic / dark / 1440 | [Before](screenshots/before-topic-dark-1440.png) | [After](screenshots/after-topic-dark-1440.png) |
| topic / dark / 390 | [Before](screenshots/before-topic-dark-390.png) | [After](screenshots/after-topic-dark-390.png) |
| search / light / 1440 | [Before](screenshots/before-search-light-1440.png) | [After](screenshots/after-search-light-1440.png) |
| search / light / 390 | [Before](screenshots/before-search-light-390.png) | [After](screenshots/after-search-light-390.png) |
| search / dark / 1440 | [Before](screenshots/before-search-dark-1440.png) | [After](screenshots/after-search-dark-1440.png) |
| search / dark / 390 | [Before](screenshots/before-search-dark-390.png) | [After](screenshots/after-search-dark-390.png) |
