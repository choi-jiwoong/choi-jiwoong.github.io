---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/blog-ai-readable-writing/
permalink: /ja/posts/blog-ai-readable-writing/
title: "AI が読みやすい記事を書く — ブックカートの「完了」はどこまで？"
description: "テスト記録を書き直し、SEO と GEO の観点から robots.txt、サイトマップ、二つの llms ファイルの役割と限界を確かめます。"
date: 2026-12-26 18:57:00 +0900
topic: ai
series: ai-tech-blog
series_order: 4
categories: [AI, DevOps]
tags: [SEO, GEO, Jekyll, robots.txt, Sitemap, llms.txt]
---

「もうカートをゲームに入れてもいいですか？」

[第3回](/ja/posts/blog-publishing-workflow/)では、公開した一文が読者に届いたかを確認した。今回は検索結果で一文だけを読んだ人が、次の作業を決める場面を考えよう。「テストに合格した」とあれば、ゲーム内でカートを押してみたと思う人もいるだろう。

## 修正前 — 何が終わったのかが抜けている

> ブックカートのテストが終わった。日報にも `complete` と出ている。次の作業へ進める。

説明用に作った下書きだ。「日報」と書いても、テストしたのがカートか承認手順かは分からない。最初と最後の承認直後では状態も違う。書き直す前に[当時の日報記事（韓国語）](/posts/solo-game-studio-daily-report/)を読み返した。

## 修正後 — ここだけを切り出して読む

> **質問**　日報が `complete` ならゲーム内の動作も確認済みか。
>
> **結論**　二つのチケットの承認が終わった。プレイヤーが離れたときに案内が消えるかは未確認だ。
>
> **条件**　ローカル PM のスターターを新しいフォルダに展開し、`init --demo` で開始した。Blender 4.3.2 の初期状態の立方体を GLB に書き出して試験用に使った。
>
> **再現手順**　デモで立方体を提出し、検査結果を確認する。素材を承認して開発レビューまで進む。各チケットでレビュー後に下の二つのコマンドを実行し、日報を比較する。
>
> **確認結果**　当時の記録では立方体の三角形は12個。最初の開発承認後は二つ目の作業の `plan` に進む。最後の承認で初めてキューが `complete` になる。
>
> **限界**　実物の車輪の位置やゲーム内の案内表示はこの記録から判断できない。
>
> **根拠**　[ブックカートは完成したか？ 日報を読んで次のチケットを開く（韓国語）](/posts/solo-game-studio-daily-report/)

~~~bash
python3 pm.py approve-dev
python3 pm.py report
~~~

最初のコマンドは状態を変える。練習用のコピーでレビューを終えたときだけ実行しよう。現在の状態を読むだけなら二つ目で足りる。今回は以前の記録と照合し、ゲームは実行していない。

一文だけ残すなら **「立方体で二つの承認手順を確認し、カートから離れたときの案内表示は未確認だ」** と書く。「未確認」を末尾の注記に回すと要約で結論から離れてしまう。

自分の記事でも結論だけをコピーし、「何を試したか」「今すぐ公開できるか」と問うてみよう。「立方体を使った承認手順」「この記録だけでは決められない」と答えられるよう、必要な条件を一文に残したい。

## 検索で見つかることと回答で引用されること

検索エンジン最適化（SEO）ではクローラーが URL を発見し、本文を読めるかを確認する。生成エンジン最適化（GEO）では一部だけ使われても根拠と限界が残るかを見る。これは編集時の目安で、引用順位の計算式ではない。

OpenAI は検索用の `OAI-SearchBot` と、学習に使う可能性のあるコンテンツを集める `GPTBot` を区別する。検索用の訪問記録だけでは学習の有無は分からない。引用を確認するには実際の回答から出典を開き、該当箇所が主張を裏付けるか読む。ここにリンクしても「ゲームの動作確認済み」と答えたら誤りだ。

## このサイトの四つのファイル

| 公開ファイル | 出力する内容 | 分からないこと |
| --- | --- | --- |
| [robots.txt](/robots.txt) | 全ユーザーエージェントに `Allow: /` を指定し、サイトマップの場所を示す | 訪問の有無。非公開情報を守るアクセス制御にも使えない |
| [sitemap.xml](/sitemap.xml) | Jekyll が `site.posts` や `original_url` のある翻訳ページから URL を列挙する | Google が各 URL を登録したか |
| [llms.txt](/llms.txt) | 韓国語記事のタイトル、URL、日付、説明と翻訳へのリンク | 回答サービスが目次を参照するか |
| [llms-full.txt](/llms-full.txt) | 原文と `edition` の翻訳の Markdown を一つにまとめる | モデルがどこまで読み、何を引用するか |

[全文テンプレート](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/llms-full.txt)は `include_relative` でファイルを読み、先頭のメタデータを除き、`](/` で始まるリンク表記を絶対 URL に変換する。文字列置換なのでコード例の同じ表記まで変わる可能性がある。コマンドは個別記事と照合してから使おう。

`llms.txt` は公開提案で、全文ファイルは当サイトが便宜上まとめたものだ。Google は生成 AI 検索機能への掲載に特別な AI 用ファイルを求めていない。そこでまず「完了」の一文を直した。

## 公開後に URL を確認する

Bash でサイトマップの指定と、三つのファイルにこの日本語版の URL が含まれるかを調べる。

~~~bash
set -eo pipefail
base=https://www.sea4.net
article="$base/ja/posts/blog-ai-readable-writing/"
curl -fsSL "$base/robots.txt" | grep -Fx "Sitemap: $base/sitemap.xml"
for file in sitemap.xml llms.txt llms-full.txt; do
  curl -fsSL "$base/$file" | grep -F "$article" >/dev/null
  echo "OK $file"
done
~~~

`OK` が三行出ても確認できたのは URL の存在までだ。全文ファイルでタイトルを探し、その下の結論まで読めば目次だけの場合と区別できる。次回はリンクからの訪問と広告実績を分けて考える。

## 参考資料

- [Google Search Central · Robots.txt Introduction and Guide](https://developers.google.com/search/docs/crawling-indexing/robots/intro)
- [Google Search Central · What Is a Sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview)
- [Google Search Central · Google’s Guide to Optimizing for Generative AI Features on Google Search](https://developers.google.com/search/docs/appearance/ai-features)
- [OpenAI · Overview of OpenAI Crawlers](https://developers.openai.com/api/docs/bots)
- [Jeremy Howard · The /llms.txt file, v2.1](https://llmstxt.org/)
