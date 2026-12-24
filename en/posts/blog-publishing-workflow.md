---
layout: edition
locale: en
lang: en-US
original_url: /posts/blog-publishing-workflow/
permalink: /en/posts/blog-publishing-workflow/
title: "When is an AI-assisted article actually published?"
description: "Follow a draft from evidence selection to a live GitHub Pages article and its series entry."
date: 2026-12-23 19:00:00 +0900
topic: ai
series: ai-tech-blog
series_order: 3
categories: [AI, DevOps]
tags: [GitHub Pages, Jekyll, Automation]
---

“The book cart passed the test.”

Could I publish that sentence? The queue in [the game studio finale (Korean)](/posts/solo-game-studio-daily-report/) did reach completion. But the object loaded into Blender was a default cube. The development step returned immediately in demo mode. A reader might reasonably expect someone to have walked past the cart in the game.

A spelling check won’t catch that gap. Before requesting a draft, I record what I checked and what remains unknown.

## Start with the evidence

Here is a brief for revisiting the cart.

~~~text
Write for a developer running a local demo for the first time after installing Blender.
Does complete mean gameplay has been verified?

Observed
- The test cube GLB recorded 12 triangles.
- The queue reached complete after two ticket approvals.

Unchecked
- Dimensions and wheel placement of the actual cart
- Whether the prompt changes as the player approaches and leaves

Answer in the opening paragraph. Turn the unchecked items into next steps.
~~~

Now the opening can say, “We checked the approval flow for two tickets. You still need to check in the game whether the prompt disappears when you walk away.” The reader knows what to do next.

## One file for the original post

[Part one](/en/posts/blog-github-pages/) established the URL and [part two](/en/posts/blog-ai-theme/) changed the appearance. New posts no longer require home page edits. Look at these fields in the Korean source, `_posts/2026-12-23-blog-publishing-workflow.md`.

~~~yaml
topic: ai
series: ai-tech-blog
series_order: 3
~~~

The topic selects a listing. The other fields identify the series and reading order. Register a new series once in `_data/series.json` and reuse its ID.

If a connection drops after commit but before deployment verification, a retry could create two copies of part three. Check the English files on the latest main branch first. Repeat with `_posts` for the Korean original.

~~~bash
git fetch origin main
git grep -l '^series: ai-tech-blog$' origin/main -- en/posts |
while IFS= read -r path; do
  git show "$path" | grep -qx 'series_order: 3' && echo "$path"
done
~~~

This matches the exact formatting above. If quotes or spacing vary, parse the YAML front matter and compare its fields. When the installment exists, check its deployment first.

## Scheduled writing and site builds

A scheduled task checks the installment, prepares the draft and commits it to GitHub. GitHub Pages then builds the site. Check each stage independently.

| Symptom | First check |
| --- | --- |
| Scheduled time passed, no file | Task history and repository write permission |
| File exists, old site still visible | Pages build and deployment for this commit in Actions |
| Article opens but is missing from the series | Series IDs in the article and registry |
| Right address, old content | A distinctive sentence from the commit |

The displayed date can differ from the commit time. I adjusted the dates of the first three installments to space them out. Consult the commit and Actions history for actual deployment timing.

## Check what readers see

After deployment, check the English article and the [English index](/en/). Assemble the sentence in two pieces so the search command cannot match its own example.

~~~bash
base=https://www.sea4.net
post_path=/en/posts/blog-publishing-workflow/
phrase='The test cube GLB'
curl -fsSL "$base$post_path" | grep -F "$phrase recorded 12 triangles."
curl -fsSL "$base/en/" | grep -F "href=\"$post_path\""
~~~

The first match locates our example. The second locates the link from the English index. Even if both succeed, someone must compare the claim about the cube with the original log. A script can verify that a sentence arrived.

Next we’ll arrange the question and evidence so an AI reader is less likely to confuse approval with gameplay verification.

## References

- Jekyll · [Front Matter](https://jekyllrb.com/docs/front-matter/)
- GitHub Docs · [Configuring a publishing source for your GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- Choi Jiwoong · [JIWOONG.dev home page post list](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/index.html)
