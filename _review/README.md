# SEA4 reading and code UI review

2026-12-12. Baseline: `c1fd651` and the live https://www.sea4.net site.

The home now opens with recent titles, dates and summaries. Topic links and a compact series index retain existing navigation without repeating every article. Article width, headings, line height, muted metadata and unboxed lists are shared across light and dark themes. Header search, theme selection, About, GitHub, RSS, archive, topic and series routes remain available. The article body is 760px maximum; mobile text stays in the viewport while individual code blocks and tables scroll.

The existing Jekyll/kramdown/Rouge renderer remains responsible for syntax highlighting. A shared post script enhances every rendered `pre`, including raw HTML and Mermaid source, without replacing highlight spans or trimming source text. Declared languages are shown; undeclared blocks are labeled “코드” without guessing. Copy uses `textContent`, reports success or failure in a live region, and works with native keyboard buttons. Focusable code regions support arrow-key scrolling. Inline code keeps its own semantic element and style. JavaScript-disabled pages retain the original readable code.

## Content audit

51 posts; 230 declared fences: 107 Mermaid, 45 text, 22 Python, 13 JSON, 13 bash, 12 JavaScript, 8 SQL, 4 YAML, 2 sh, and one each of properties, Java, GDScript and Markdown. No raw `<pre>`/`<code>` or Liquid highlight blocks were found in post sources; inline backticks are used throughout, and indented Markdown code also occurs (for example in the resumable-work article). Raw HTML compatibility is covered with a browser fixture. Text fences include conceptual examples, so no prose or original post Markdown was rewritten. Mermaid's previous `.trim()` was removed to retain the complete source, including the final newline.

## Validation

- Local Jekyll **3.10.0**, kramdown **2.6.1**, Rouge **3.30.0**, Ruby **4.0.10** build passed. No custom Jekyll plugin required.
- Playwright Chromium: **28** combinations (home, archive, cloud topic, series, code article, prose article, Mermaid article × light/dark × 1440/390px). No document horizontal overflow.
- Exact clipboard equality after keyboard Enter, syntax highlight spans, 900-character line, tabs/blank lines/trailing newline, raw HTML `pre`, copy-denied feedback, search results and Escape dismissal passed.
- Live Mermaid rendering, source copy including newline, theme re-render and keyboard horizontal scrolling passed.
- Baseline and new builds: all **51** post routes, article HTML and meta/link tags identical. RSS, sitemap and search output identical except build timestamps. Original post files, permalink configuration and SEO templates retained.
- `node --check` and `git diff --check` passed.
- Visual review of desktop and mobile screenshots confirmed readable headings, code, metadata and navigation in both themes.

Chromium was tested locally; Safari/Firefox and a physical touch device were not tested. Clipboard access needs a secure context (production HTTPS or localhost); denial gives a visible and announced manual-copy instruction. Mermaid still uses the existing external CDN and its existing error fallback.

## Screenshots

| Screen | Before (production) | After (local build) |
| --- | --- | --- |
| Home, light desktop | [Before](screenshots/before-home-light-desktop.png) | [After](screenshots/after-home-light-1440.png) |
| Home, light mobile | [Before](screenshots/before-home-light-mobile.png) | [After](screenshots/after-home-light-390.png) |
| Code article, light desktop | [Before](screenshots/before-code-light-1440.png) | [After](screenshots/after-code-light-1440.png) |
| Code article, light mobile | [Before](screenshots/before-code-light-390.png) | [After](screenshots/after-code-light-390.png) |

Additional checks: [dark home](screenshots/after-home-dark-1440.png), [dark article desktop](screenshots/after-code-dark-1440.png), [dark article mobile](screenshots/after-code-dark-390.png), [archive mobile](screenshots/after-archive-light-390.png), [prose mobile](screenshots/after-prose-dark-390.png), [long code](screenshots/after-long-code-mobile.png), [Mermaid source](screenshots/mermaid-source.png).

## Reproduce

Install Jekyll 3.10.0 and kramdown-parser-gfm with a compatible Ruby, then run `jekyll build` and serve `_site` with `python3 -m http.server 4173 --directory _site`.

Install test-only dependencies outside the site:

```sh
npm install --prefix /tmp/sea4-qa playwright
/tmp/sea4-qa/node_modules/.bin/playwright install chromium
NODE_PATH=/tmp/sea4-qa/node_modules node _review/verify.cjs
NODE_PATH=/tmp/sea4-qa/node_modules node _review/verify-diagrams.cjs
```

Screenshots from the matrix go to `/tmp/sea4-qa/screenshots` (override with `SEA4_SCREENSHOTS`). `_review` is excluded by Jekyll's underscore-directory convention and is not published.

## Deployment boundary

GitHub Pages API reports `build_type: legacy`, `source.branch: main`, `source.path: /`. There are no repository workflow files. The feature branch and PR do not publish the production site. No merge or deployment was performed.
