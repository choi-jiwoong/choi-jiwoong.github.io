---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/blog-instagram-book-cart/
permalink: /ja/posts/blog-instagram-book-cart/
title: "ブックカートは完成した？ Muse で作る Instagram 投稿から元記事へ"
description: "デモで確認した範囲を5枚の画像にまとめ、プロフィールのリンクから始まったセッションを GA4 で確認する。"
date: 2027-01-02 18:55:00 +0900
topic: data
series: ai-tech-blog
series_order: 6
categories: [Data, AI]
tags: [Instagram, Muse, GA4, UTM, Jekyll]
---

「ブックカートのテストに合格」。表紙にそう書いてカートの絵を添えると、ゲームの中でカートが動いたと思う人もいるだろう。当時 Blender で調べたのは立方体だった。

私は Muse を使って Instagram にカルーセル投稿をしている。今回は[ブックカートの記事](/ja/posts/blog-ai-readable-writing/)を5枚にまとめる例を考えた。表紙のスクリーンショットだけが共有されても、テストの結果が正しく伝わるようにしたい。

## 1枚ずつ何を見せるか

| 枚目 | 画像に入れる文 | 図にするもの |
| --- | --- | --- |
| 1 | 日報は `complete`。カートが動くかはまだ分からない。 | 日報の横に疑問符付きのカート |
| 2 | 調べたのは Blender の初期状態の立方体。GLB の三角形は12個だった。 | 一つの面を二つの三角形に分けた立方体 |
| 3 | 最初の開発承認後は次のチケットの `plan` に進んだ。 | 1件目から2件目への矢印 |
| 4 | 最後の承認でキューは終了。カートから離れると案内は消える？ | チェック済みの「承認」と空欄の「ゲーム内確認」 |
| 5 | プロフィールの「ブックカートの検証記録」で、二つの承認直後の状態を比べてみよう。 | 記事内で探す言葉「確認結果」 |

「ブックカートの検証記録」はリンク名の例だ。プロフィールにこの名前で置くなら、リンク先は[第4回](/ja/posts/blog-ai-readable-writing/)にする。この記事に来ると、読者はまた投稿の作り方を読むことになる。第4回なら「確認結果」で検索すると、二つの承認の違いがすぐに分かる。

## リンクをコピーする前に確かめる二つのこと

このブログでは `_layouts/default.html` の `page.url | absolute_url` で正規 URL を作る。`assets/js/languages.js` が保存済みの言語に自動で切り替えるのはルートパスに限られる。そこで各言語の投稿から同じ言語の記事に直接リンクする。

次のシェルの例では `url` がプロフィール用のリンクだ。記事のパスに参照元、メディア、キャンペーン、リンクの識別用の値を付けた。3言語で `book_cart` を共通にし、最後の値でリンクを区別する。サイト内のリンクには元のパスを使う。

~~~sh
set -eu
base=https://www.sea4.net
path=/ja/posts/blog-ai-readable-writing/
url="${base}${path}?utm_source=instagram&utm_medium=social&utm_campaign=book_cart&utm_content=profile_ja"
html=$(curl -fsSL "$url")
printf '%s\n' "$html" | grep -Fq '立方体の三角形は12個'
printf '%s\n' "$html" | grep -Fq "rel=\"canonical\" href=\"$base$path\""
echo '本文と正規 URL を確認しました'
~~~

最初の検査で、リンクは開けてもトップページに着いてしまう間違いに気づける。次に正規 URL に計測用のパラメータが混ざっていないかを調べる。2027年1月2日に3言語の公開 HTML で両方を確認した。実際にリンクを置くときはスマートフォンでも開き、最後の画像で案内した箇所を探してみよう。

## 二つの投稿が同じリンクを案内したら

[第5回](/ja/posts/blog-ga4-adsense/)で取り上げた GA4 のランディング ページ レポートに「セッションの参照元 / メディア」をセカンダリ ディメンションとして追加する。期間を指定し、上の `path` で始まるページについて `instagram / social` の行でセッション数を見る。トラフィック獲得レポートでは「セッションのキャンペーン」を `book_cart` に絞り、「ランディング ページ + クエリ文字列」をセカンダリ ディメンションに追加して、どの言語の記事から始まったかを照合する。

表紙だけが違う二つの投稿から同じプロフィールリンクを案内したら、どちらの表紙が多くの訪問を生んだだろうか。リンクに表紙の情報はない。後でリンクを差し替えても、古い投稿を見た人が新しいリンクを開くこともある。この場合は「ブックカートのプロフィールリンクから始まったセッション」とだけ記録する。別の場所にコピーされた URL にも同じ値が残る。セッション数だけでは投稿ごとのクリック率、読了、広告収益は分からない。今回の例では実際のアカウントの数値は参照していない。

第1回ではタイトルを変えても使い続けられる URL を決めた。ページを整え、公開を確認し、検索結果で一文だけ読んでもテストの限界が伝わるように書き直した。全6回を終える前に、もう一度その URL を開いてみよう。**画像で投げかけた問いの答えを、読者はリンク先で見つけられるだろうか。**

## 参考資料

- Google Analytics · [URL 生成ツールでカスタム URL のキャンペーン データを収集する](https://support.google.com/analytics/answer/10917952?hl=en)
- Google Analytics · [GA4 ランディング ページ レポート](https://support.google.com/analytics/answer/12931766?hl=en)
- Google Analytics · [トラフィック獲得レポート](https://support.google.com/analytics/answer/12923437?hl=en)
