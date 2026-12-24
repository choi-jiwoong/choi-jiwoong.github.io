---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/blog-publishing-workflow/
permalink: /ja/posts/blog-publishing-workflow/
title: "AI と書いた記事はいつ公開されたのか"
description: "下書きに使う根拠を選び、GitHub Pages で本文と連載一覧に反映されるまでを確認します。"
date: 2026-12-23 19:00:00 +0900
topic: ai
series: ai-tech-blog
series_order: 3
categories: [AI, DevOps]
tags: [GitHub Pages, Jekyll, Automation]
---

「ブックカートのテストに合格した。」

このまま公開してよいだろうか。[ゲーム制作連載の最終回（韓国語）](/posts/solo-game-studio-daily-report/)の記録ではキューは完了している。ただし Blender に読み込んだのは初期状態の立方体だ。開発工程もデモモードですぐに戻った。読者はゲーム内でカートの横を歩いたと思うかもしれない。

校正だけではこの差を見落とす。AI に下書きを頼む前に、確認したことと未確認のことを書き出しておく。

## 先に根拠を選ぶ

カートの事例を書き直すなら、次のように依頼できる。

~~~text
読者は Blender を導入し、初めてローカルデモを動かす開発者。
complete になればゲームの動作まで確認できたのか。

確認済み
- 試験用の立方体の GLB で三角形が12個記録された。
- 二つのチケットを承認するとキューが complete になった。

未確認
- 実際のカートの寸法と車輪の位置
- プレイヤーが近づき、離れたときの案内表示の変化

冒頭で質問に答え、未確認の項目は読者が次に試す手順にする。
~~~

これなら「二つのチケットの承認手順を確認した。離れると案内が消えるかはゲーム内で別途確認する」と書ける。次の作業も伝わる。

## 原文を一つのファイルにまとめる

[第1回](/ja/posts/blog-github-pages/)で URL を決め、[第2回](/ja/posts/blog-ai-theme/)で見た目を変えた。新着記事のために毎回トップページを編集する必要はない。今回の韓国語原文 `_posts/2026-12-23-blog-publishing-workflow.md` の先頭を見てみよう。

~~~yaml
topic: ai
series: ai-tech-blog
series_order: 3
~~~

topic が分類を、残りの二項目が連載と読む順を決める。連載名と説明を一度だけ `_data/series.json` に登録し、同じ ID を使う。

コミット後、公開確認の途中で通信が切れたとする。再実行でファイル作成から始めると第3回が重複しかねない。まず最新の main で日本語版を探す。原文を調べるときは ja/posts を `_posts` に替える。

~~~bash
git fetch origin main
git grep -l '^series: ai-tech-blog$' origin/main -- ja/posts |
while IFS= read -r path; do
  git show "$path" | grep -qx 'series_order: 3' && echo "$path"
done
~~~

この例は上と同じ書式に一致する。引用符や空白が異なる場合は先頭の YAML を解析し、項目を比較しよう。すでに存在すればそのコミットの公開状況を先に確認する。

## 予約実行からビルドまで

予約タスクが対象の回を確認して原稿を作り、GitHub に反映する。続いて GitHub Pages がサイトをビルドする。結果は別々に確認できる。

| 症状 | 最初に見る場所 |
| --- | --- |
| 予定時刻を過ぎてもファイルがない | 実行履歴と書き込み権限 |
| ファイルはあるがサイトが古い | Actions の該当コミットのビルドとデプロイ |
| 記事は開けるが連載にない | 原稿と登録済みの連載 ID |
| URL は正しいが本文が古い | コミットで追加した固有の一文 |

表示日とコミット時刻は異なる場合がある。この連載も間隔を整えるため第1〜3回の表示日を調整した。実際の公開時刻はコミットと Actions の履歴で確認できる。

## 読者に届いた一文を確認する

公開後、日本語の記事と[日本語の一覧](/ja/)を確認する。検索文を二つに分けて組み立てると、このコマンド自体が検索に一致するのを防げる。

~~~bash
base=https://www.sea4.net
post_path=/ja/posts/blog-publishing-workflow/
phrase='試験用の立方体の GLB'
curl -fsSL "$base$post_path" | grep -F "$phrase で三角形が12個記録された。"
curl -fsSL "$base/ja/" | grep -F "href=\"$post_path\""
~~~

一つ目は本文の事例、二つ目は日本語の一覧から記事へのリンクを探す。両方が見つかっても、立方体で検証できた範囲は人が元の記録と照らし合わせる必要がある。自動化しやすいのは一文が届いたかどうかの確認だ。

次回は AI が承認完了とゲームの検証完了を混同しにくいように、質問と根拠を配置してみる。

## 参考資料

- Jekyll · [Front Matter](https://jekyllrb.com/docs/front-matter/)
- GitHub Docs · [Configuring a publishing source for your GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- Choi Jiwoong · [JIWOONG.dev トップページの記事一覧](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/index.html)
