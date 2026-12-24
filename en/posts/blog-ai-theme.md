---
layout: edition
locale: en
lang: en-US
original_url: /posts/blog-ai-theme/
permalink: /en/posts/blog-ai-theme/
title: "A library by day, a lab by night"
description: "How I turned AI mockups into two themes using one robot scene and five CSS sprite icons per theme."
date: 2026-12-19 19:00:00 +0900
topic: development
series: ai-tech-blog
series_order: 2
categories: [AI, Development]
tags: [WebP, CSS, Jekyll, Dark Mode]
---

Open [the Korean home page](/#topics), scroll to the top and try the theme switch. The robot reading beside the cart now studies a server in a dark lab. The cloud and lock below change lighting too. The recent posts button stays put.

The first AI mockup baked the robot, headline, menu and buttons into one image. On a 390-pixel screen the letters would shrink with the robot. Every new headline would require a new image. My first edit was to remove the lettering.

## What belongs in the image?

I borrowed the cart from [the game series (Korean)](/series/#series-solo-game-studio). By day you look for books. At night you build things from what you read. I asked for corresponding objects in the same places in both scenes. Here is a reconstruction of the brief.

> Make a landscape image in a 3:2 ratio. Above, place wooden shelves, a cart and a small reading robot. Below, evenly space a robot, cloud server, lock, database and laptop in one row. Leave space between objects and omit lettering and card outlines.

For night I changed the upper scene and lighting while preserving icon order. Open the [day](/assets/images/day.webp) and [night](/assets/images/night.webp) files to see the bottom strip. A CSS sprite packs several pictures into a file and reveals a selected region.

## How far should the cloud move?

The source measures 1536 × 1024 pixels. Imagine sliding it left behind a window 280 source pixels wide. These are the relevant styles for the cloud.

~~~css
html[data-theme="light"] { --art: url("/assets/images/day.webp"); }
html[data-theme="dark"]  { --art: url("/assets/images/night.webp"); }

.topic-cloud .studio-icon {
  width: 144px;
  aspect-ratio: 1;
  background: var(--art) 26.5% 90% / 548.57% auto no-repeat;
}
~~~

Dividing 1536 by 280 gives a scale of about 5.486, hence 548.57%. The tricky part is 26.5%. CSS applies it to the difference between the container and background widths. In source coordinates, the visible strip begins about 333 pixels from the left.

~~~
(1536 - 280) × 0.265 ≈ 333
Visible range ≈ 333–613 px
~~~

Try one percentage point at a time in developer tools. That moves the crop about 13 source pixels. Matching icon order does not guarantee matching coordinates. If only one theme clips the cloud, override its position there.

## First visit and return visits

The [layout](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/_layouts/default.html) checks the saved choice before painting the article. The [theme script](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/assets/js/theme.js) follows system changes until you choose a theme. Try a fresh browser profile.

1. Change the system appearance and watch the home scene.
2. Select the opposite theme on the site, open [part one](/en/posts/blog-github-pages/) and reload.
3. Return to the Korean home page. Check the theme and follow the cloud card to its topic list.

With decorative artwork and HTML labels, the cloud link works even while the image loads. Changing a single icon does require redeploying that theme’s entire WebP. That is why I keep frequently changing thumbnails separate.

Next we’ll see how a Markdown file reaches the public list and its own URL.

## References

- MDN Web Docs · [background-position](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/background-position)
- MDN Web Docs · [prefers-color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme)
- Choi Jiwoong · [JIWOONG.dev theme CSS](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/assets/css/module-play.css)
