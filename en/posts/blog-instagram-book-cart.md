---
layout: edition
locale: en
lang: en-US
original_url: /posts/blog-instagram-book-cart/
permalink: /en/posts/blog-instagram-book-cart/
title: "Is the book cart ready? Linking a Muse carousel on Instagram to the original post"
description: "Plan five slides around what the demo verified, then use GA4 to check where sessions from a profile link began."
date: 2027-01-02 18:55:00 +0900
topic: data
series: ai-tech-blog
series_order: 6
categories: [Data, AI]
tags: [Instagram, Muse, GA4, UTM, Jekyll]
---

“Book cart passes test.” Put those words over a drawing of the cart and a reader could easily imagine it rolling through the game. The object we inspected in Blender was a cube.

I publish Instagram carousels with Muse. For this example I’ve turned [the book cart article](/en/posts/blog-ai-readable-writing/) into five slides. I want the first slide to stay accurate even if someone shares a screenshot of it on its own.

## What goes on each slide?

| Slide | Copy | Visual |
| --- | --- | --- |
| 1 | The report says `complete`. We still don’t know whether the cart moves. | A cart with a question mark beside the report |
| 2 | We tested Blender’s default cube. The GLB contained 12 triangles. | A cube with one face split into two triangles |
| 3 | The first development approval took us to `plan` for the next ticket. | An arrow from the first ticket to the second |
| 4 | The last approval closed the queue. Does the prompt disappear when you walk away from the cart? | A checked approval box and an empty gameplay box |
| 5 | Open “Book cart test notes” in the profile to compare what happened after each approval. | The word to find in the article, “Result” |

“Book cart test notes” is a suggested link label. I’d point it straight to [Part 4](/en/posts/blog-ai-readable-writing/). Sending readers here would give them another explanation of how to make slides. In Part 4 they can search for “Result” and see how the two approvals differed.

## Two checks before copying the link

This blog builds its canonical URL from `page.url | absolute_url` in `_layouts/default.html`. The automatic redirect for a saved language in `assets/js/languages.js` applies only to the root path. Each carousel should therefore link directly to the article in its own language.

In this shell example, `url` holds the profile link. The article path is followed by the source, medium, campaign and a label for the link. All three languages share `book_cart`, with the last value distinguishing the links. Internal links keep their original paths.

~~~sh
set -eu
base=https://www.sea4.net
path=/en/posts/blog-ai-readable-writing/
url="${base}${path}?utm_source=instagram&utm_medium=social&utm_campaign=book_cart&utm_content=profile_en"
html=$(curl -fsSL "$url")
printf '%s\n' "$html" | grep -Fq '12 triangles for the cube'
printf '%s\n' "$html" | grep -Fq "rel=\"canonical\" href=\"$base$path\""
echo 'Article text and canonical URL verified'
~~~

The first check catches a working link that lands on the homepage by mistake. The second checks that the tracking parameters stayed out of the canonical URL. I verified both in the public HTML for all three languages on January 2, 2027. When placing the link, open it on a phone too and find the passage promised on the last slide.

## When two carousels share a link

Open the GA4 Landing page report from [Part 5](/en/posts/blog-ga4-adsense/) and add “Session source / medium” as a secondary dimension. Choose a date range. For landing pages beginning with the `path` above, check sessions in the `instagram / social` row. In Traffic acquisition, filter “Session campaign” to `book_cart` and add “Landing page + query string” as a secondary dimension to see which language version started the session.

Suppose two carousels have different covers and direct readers to the same profile link. Which cover brought in more visits? The link carries no cover information. Even if you replace it later, someone reading the older carousel can follow the new link. I’d record only “sessions starting via the book cart profile link.” A copy shared elsewhere also retains the tags. Sessions alone can’t establish a click-through rate for each carousel, how many people finished reading or how much ad revenue it generated. I didn’t access account metrics for this example.

In Part 1 we chose an address that would survive a title change. We designed the page, checked deployment and revised the text so a single sentence in search results could convey the limits of the test. I’ll close this six-part series by opening that address one last time. **Can readers find the answer to the question on the slide where the link takes them?**

## References

- Google Analytics · [URL builders: Collect campaign data with custom URLs](https://support.google.com/analytics/answer/10917952?hl=en)
- Google Analytics · [GA4 Landing page report](https://support.google.com/analytics/answer/12931766?hl=en)
- Google Analytics · [Traffic acquisition report](https://support.google.com/analytics/answer/12923437?hl=en)
