---
layout: edition
locale: en
lang: en-US
original_url: /posts/blog-github-pages/
permalink: /en/posts/blog-github-pages/
title: "Starting a GitHub Pages blog with a permanent address"
description: "Publish a Markdown post from the GitHub website and keep the link on your social cards working through title changes."
date: 2026-12-16 17:25:00 +0900
topic: cloud
series: ai-tech-blog
series_order: 1
categories: [DevOps]
tags: [GitHub Pages, Jekyll, Markdown, Blogging]
---

I publish carousel posts with Muse. If I had one slide to explain [the library cart (Korean)](/posts/solo-game-studio-daily-report/), I would ask, “Why review the cart again after approving it?” One slide can explain asset and development approvals. Readers who want to reproduce the checks need the commands and results in the full article.

What happens when I improve the headline after sharing the link? On this blog I choose a headline and a URL slug separately. Let’s try it with a first post.

## Create a home page and one article

Sign in to GitHub and create a public repository named `username.github.io`, replacing username with your GitHub handle. Initialize it with a README and check the default branch. I use main here. If you already have a site there, preserve your existing configuration and home page.

Use **Add file → Create new file** and **Commit changes** for each of the following files. The sample keeps the original Korean labels. Start with `_config.yml` at the root.

~~~yaml
title: 도서관 개발 노트
timezone: Asia/Seoul
permalink: /posts/:title/
~~~

Next, enter the entire path `_posts/2026-12-16-book-cart.md`. Adjust the date in both places. The example asks the tester to start away from the cart, approach until the prompt appears, then walk to the end of the shelves. The prompt should disappear.

~~~markdown
---
title: "책 수레 안내가 사라지지 않는다"
date: 2026-12-16 09:00:00 +0900
---

## 재현 순서

1. 수레에서 떨어진 곳에서 시작한다.
2. 수레에 다가가 안내가 나타나는지 본다.
3. 서가 끝까지 걸어간다.

기대 결과는 수레에서 멀어지면 안내가 사라지는 것이다.
~~~

Create `index.md` at the root. I wrote the link by hand to make the destination visible.

~~~markdown
---
title: 도서관 개발 노트
---

# 도서관 개발 노트

- [책 수레의 안내 표시를 확인하는 방법](/posts/book-cart/)
~~~

This link label needs manual maintenance. To list future posts automatically, iterate over `site.posts` and output each post’s `post.title` and `post.url`. See the recent posts in [my home page source](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/index.html).

## Check three places after publishing

In **Settings → Pages → Build and deployment**, select **Deploy from a branch**, choose main and `/(root)`, and save. Pages builds the Jekyll site and publishes the result.

| Where | What to check |
| --- | --- |
| Code | Are the configuration, index and posts directory at the root of the selected branch? |
| Actions | Did both build and deployment succeed for your commit? |
| Settings → Pages → Visit site | Can you follow the cart link and read all three steps? |

If only the article returns 404, compare the URL with the filename. A file ending in `book-carts.md` adds an s to the slug. Also check whether the article date was still in the future at build time.

This example assumes a user site at the domain root. On a project site at `username.github.io/my-blog/`, the hardcoded link skips the project directory. Set `baseurl` and use Jekyll’s `relative_url` filter.

## Change the title and test the saved address

Copy the cart article URL. Change just the title field to “Why the prompt stays visible after I leave the cart” and add a distinctive sentence to the body, such as “Next I’ll check the size of the trigger area.” Commit, wait for deployment and look for that sentence at the saved address.

In this configuration, the `:title` in `/posts/:title/` comes from the part after the date in the filename, `book-cart`. Editing the displayed title preserves the address. If you must rename the file, set `permalink: /posts/book-cart/` in its front matter.

## How this blog organizes the same post

The actual file is `2026-12-13-solo-game-studio-daily-report.md`. Its [public page](/posts/solo-game-studio-daily-report/) appears by date on the home page and fifth in the [solo game studio series (Korean)](/series/#series-solo-game-studio). These fields make that possible.

~~~yaml
topic: ai
series: solo-game-studio
series_order: 5
~~~

The templates group posts by series and sort by series_order. This lets me fill a gap later without hand-editing every list.

Next come the day and night illustrations, the publishing workflow, writing for AI readers and search, GA4 and AdSense, and finally how I divide a story between a Muse carousel and the full article.

## References

- GitHub Docs · [Quickstart for GitHub Pages](https://docs.github.com/en/pages/quickstart)
- GitHub Docs · [Configuring a publishing source for your GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- Jekyll · [Posts](https://jekyllrb.com/docs/posts/)
- Jekyll · [Permalinks](https://jekyllrb.com/docs/permalinks/)
