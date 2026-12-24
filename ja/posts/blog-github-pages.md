---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/blog-github-pages/
permalink: /ja/posts/blog-github-pages/
title: "GitHub Pages で技術ブログを作るとき、最初に記事の URL を決めた理由"
description: "GitHub の画面から Markdown の記事を公開し、タイトルを変えても SNS で案内したリンクが使えることを確かめます。"
date: 2026-12-16 17:25:00 +0900
topic: cloud
series: ai-tech-blog
series_order: 1
categories: [DevOps]
tags: [GitHub Pages, Jekyll, Markdown, Blogging]
---

最近は Muse でスライド形式の投稿を作っている。[図書館のブックカートの記事（韓国語）](/posts/solo-game-studio-daily-report/)を一枚にまとめるなら、「カートは承認したのに、なぜもう一度レビューするのか」と問いかけたい。素材と実装の承認の違いは一枚で伝わる。手元で確かめたい人には、コマンドと実行結果を載せた記事が必要だ。

投稿を共有した後で記事の見出しを直したら、リンクはどうなるだろう。このブログでは表示用のタイトルと URL に使う名前を別々に決めている。最初の記事で試してみよう。

## 一つのリポジトリにトップページと記事を作る

GitHub にログインし、`username.github.io` の username を自分のユーザー名に置き換えて公開リポジトリを作る。README を追加し、既定のブランチを確認する。ここでは main を使う。すでに運営中なら設定やトップページを上書きしないようにしよう。

**Add file → Create new file** から次の三つのファイルを一つずつ作り、**Commit changes** で保存する。例の表示文は韓国語原文のままにした。まずルートの `_config.yml`。

~~~yaml
title: 도서관 개발 노트
timezone: Asia/Seoul
permalink: /posts/:title/
~~~

次にファイル名の欄に `_posts/2026-12-16-book-cart.md` と入力する。ファイル名と本文の日付を執筆日に合わせる。カートから離れた位置で始め、近づいて案内を表示させ、書架の端まで歩く。離れたら案内が消えるのが期待する動作だ。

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

最後にルートに `index.md` を置く。行き先が分かるようリンクを直接書いた。

~~~markdown
---
title: 도서관 개발 노트
---

# 도서관 개발 노트

- [책 수레의 안내 표시를 확인하는 방법](/posts/book-cart/)
~~~

この例ではリンクの文言は手動で直す。二本目から自動で表示するには `site.posts` を順に読み、`post.title` と `post.url` を出力する。[このブログのソース](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/index.html)の新着記事欄が参考になる。

## 初回の公開で見る三か所

**Settings → Pages → Build and deployment** で **Deploy from a branch** を選び、main と `/(root)` を指定して保存する。GitHub Pages が Jekyll でビルドして公開する。

| 場所 | 確認すること |
| --- | --- |
| Code | 対象ブランチのルートに設定、トップページ、記事フォルダがあるか |
| Actions | 今回のコミットでビルドとデプロイが成功したか |
| Settings → Pages → Visit site | カートのリンクから再現手順を三つとも読めるか |

記事だけが 404 ならファイル名と URL を比べよう。`book-carts.md` なら末尾の s も必要だ。ビルド時に記事の公開日時を過ぎていたかも確認する。

今回はドメイン直下に置くユーザーサイトを想定した。`username.github.io/my-blog/` では固定リンクがプロジェクトのパスを飛ばしてしまう。`baseurl` を設定し、リンクには Jekyll の `relative_url` フィルターを使う。

## タイトルを変えて元の URL を開く

記事の URL をコピーし、先頭の title を「カートから離れても案内が残る理由」に変える。本文にも「次は検知範囲の広さを確認する」と一行足してコミットする。公開後に保存した URL で新しい一文を探してみよう。

この設定では `/posts/:title/` の `:title` にファイル名の日付に続く `book-cart` が入る。表示用タイトルを変えても URL は変わらない。ファイル名も変更する場合は先頭で `permalink: /posts/book-cart/` と明示できる。

## このブログで追加した項目

実際のファイルは `2026-12-13-solo-game-studio-daily-report.md`。[同じ記事](/posts/solo-game-studio-daily-report/)が新着一覧では日付順に、[ゲームスタジオ連載（韓国語）](/series/#series-solo-game-studio)では第5回として並ぶ。

~~~yaml
topic: ai
series: solo-game-studio
series_order: 5
~~~

テンプレートで同じ連載の記事を集めて series_order 順に並べれば、途中の回を後で補っても読む順番を保てる。

次回からは昼と夜のイラスト、執筆と公開の自動化、AI が読みやすい文章と検索、GA4 と AdSense、最後に Muse のスライドとブログ本文の使い分けを紹介する。

## 参考資料

- GitHub Docs · [Quickstart for GitHub Pages](https://docs.github.com/en/pages/quickstart)
- GitHub Docs · [Configuring a publishing source for your GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- Jekyll · [Posts](https://jekyllrb.com/docs/posts/)
- Jekyll · [Permalinks](https://jekyllrb.com/docs/permalinks/)
