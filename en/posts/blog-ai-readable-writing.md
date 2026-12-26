---
layout: edition
locale: en
lang: en-US
original_url: /posts/blog-ai-readable-writing/
permalink: /en/posts/blog-ai-readable-writing/
title: "Writing for AI readers — what does “complete” mean for a book cart?"
description: "Rewrite a test report and inspect what robots.txt, the sitemap and two llms files can tell us about SEO and GEO."
date: 2026-12-26 18:57:00 +0900
topic: ai
series: ai-tech-blog
series_order: 4
categories: [AI, DevOps]
tags: [SEO, GEO, Jekyll, robots.txt, Sitemap, llms.txt]
---

“Can we put the cart in the game now?”

[Part three](/en/posts/blog-publishing-workflow/) checked whether the sentence we published reached readers. Suppose someone sees just one sentence in a search result and acts on it. “The test passed” might suggest that someone actually pushed the cart around the game.

## Before — the missing subject

> We finished testing the book cart. The report says `complete`. We can move on.

I wrote this draft for illustration. Even the word “report” leaves it unclear whether we tested the cart or the approval process. The first and last approvals also produce different states. I went back to the [original daily report (Korean)](/posts/solo-game-studio-daily-report/) before editing.

## After — read this passage in isolation

> **Question** Does `complete` in the report mean we verified the cart in the game?
>
> **Short answer** Both tickets cleared approval. We have yet to check whether the prompt disappears when the player walks away.
>
> **Conditions** The local PM starter was unpacked into a fresh directory and initialized with `init --demo`. The test asset was the default Blender 4.3.2 cube exported as GLB.
>
> **Steps** Submit the cube in the demo and inspect the result. Approve the asset and advance to development review. At that point on each ticket, run the two commands below and compare the reports.
>
> **Result** The earlier run recorded 12 triangles for the cube. The first development approval advances to `plan` for the second task. Only the final approval sets the queue to `complete`.
>
> **Limit** The record cannot establish wheel placement on the real cart or prompt behavior in the game.
>
> **Evidence** [Is the book cart ready? Reading the daily report and opening the next ticket (Korean)](/posts/solo-game-studio-daily-report/)

~~~bash
python3 pm.py approve-dev
python3 pm.py report
~~~

The first command changes state. Use it on a practice copy only after reviewing the work. The second command alone reads the current report. I checked the earlier account and did not run the game for this article.

If I could keep one sentence, it would be **“We checked both approvals using a cube, and the prompt still needs testing when the player walks away.”** Put that caveat in a footnote and it can easily disappear from a summary.

Try copying only your conclusion. Can a reader answer “What did you test?” and “Can we ship?” Here the answers should be “the approval flow using a cube” and “the record alone cannot settle that.” Revise until both answers survive the excerpt.

## Discovery and citation

For search engine optimization (SEO), I ask whether a crawler can find the URL and read the page. For generative engine optimization (GEO), I ask whether a partial quotation preserves the evidence and its limits. These are editorial checks. They cannot predict a service’s citation rankings.

OpenAI distinguishes `OAI-SearchBot` for search from `GPTBot`, which collects content that may be used for training. A search crawler visit tells you nothing conclusive about training. To check a citation, open the source in an actual answer and compare the claim with the linked passage. An answer that says “gameplay verified” still gets this case wrong even if it links here.

## Four files on this site

| Public file | What the site publishes | What remains unknown |
| --- | --- | --- |
| [robots.txt](/robots.txt) | `Allow: /` for all user agents and the sitemap address | Whether a crawler visited. The file cannot protect private content |
| [sitemap.xml](/sitemap.xml) | Jekyll lists URLs from `site.posts` and translation pages with `original_url`, among others | Whether Google indexed each URL |
| [llms.txt](/llms.txt) | Korean titles, URLs, dates and descriptions plus links to translations | Whether an answer service consults this index |
| [llms-full.txt](/llms-full.txt) | Original Markdown and translations using the `edition` layout in one file | How much a model reads or which passage it cites |

The [full-text template](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/llms-full.txt) reads files with `include_relative`, strips front matter and expands Markdown links beginning with `](/` to absolute URLs. Simple string replacement can also change matching text inside code samples. Compare commands with the individual article before copying them.

The `llms.txt` format is a public proposal. The full-text bundle is a convenience this site offers. Google says its generative search features require no special AI file. That is why I edited the sentence about completion first.

## Check the published address

Run this in Bash to check the sitemap declaration and look for this English article in three files.

~~~bash
set -eo pipefail
base=https://www.sea4.net
article="$base/en/posts/blog-ai-readable-writing/"
curl -fsSL "$base/robots.txt" | grep -Fx "Sitemap: $base/sitemap.xml"
for file in sitemap.xml llms.txt llms-full.txt; do
  curl -fsSL "$base/$file" | grep -F "$article" >/dev/null
  echo "OK $file"
done
~~~

Three `OK` lines establish only that the address appears. Find the title in the full-text file and read the conclusion below it to distinguish a full entry from a link alone. Next time we’ll separate visits from ad performance.

## References

- [Google Search Central · Robots.txt Introduction and Guide](https://developers.google.com/search/docs/crawling-indexing/robots/intro)
- [Google Search Central · What Is a Sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview)
- [Google Search Central · Google’s Guide to Optimizing for Generative AI Features on Google Search](https://developers.google.com/search/docs/appearance/ai-features)
- [OpenAI · Overview of OpenAI Crawlers](https://developers.openai.com/api/docs/bots)
- [Jeremy Howard · The /llms.txt file, v2.1](https://llmstxt.org/)
