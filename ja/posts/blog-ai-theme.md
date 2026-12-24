---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/blog-ai-theme/
permalink: /ja/posts/blog-ai-theme/
title: "昼は図書館、夜は研究室。AI のイラストでブログを着せ替える"
description: "AI のデザイン案から絵を取り出し、ロボットの場面と五つのアイコンを CSS で切り替えます。"
date: 2026-12-19 19:00:00 +0900
topic: development
series: ai-tech-blog
series_order: 2
categories: [AI, Development]
tags: [WebP, CSS, Jekyll, Dark Mode]
---

[韓国語のトップページ](/#topics)を開き、ページの先頭まで戻って右上でテーマを切り替えてみよう。カートの横で本を読んでいたロボットが、暗い研究室でサーバーをのぞき込む。下の雲と鍵も照明が変わる。新着記事のボタンは元の位置に残る。

最初の AI の案ではロボットも見出しもメニューも一枚の絵だった。幅390ピクセルの画面では文字まで小さくなる。見出しを直すたびに絵も作り直すことになる。そこでまず絵から文字を取り除いた。

## 一枚に何を収めるか

[ゲーム制作の連載（韓国語）](/series/#series-solo-game-studio)のカートを使った。昼は本を探す場所、夜は読んだことを形にする場所だ。二枚を別々に作る場合も同じ位置に同じ種類の物を置くよう頼んだ。指示をまとめ直すとこうなる。

> 横縦比3対2の絵を一枚。上部に木の書架とカート、本を読む小さなロボットを置く。下部にはロボット、クラウドサーバー、鍵、データベース、ノートパソコンを等間隔に一列に並べる。文字とカードの枠は省き、物の間に余白を取る。

夜は上の場面と照明を変え、アイコンの順番を保った。[昼の絵](/assets/images/day.webp)と[夜の絵](/assets/images/night.webp)の下にはアイコンが並んでいる。複数の絵をまとめ、必要な部分だけ見せるのが CSS スプライトだ。

## 雲を見せるにはどれだけ動かすか

元画像は1536 × 1024ピクセル。元画像で幅280ピクセル相当の窓の奥で絵を左に動かす。雲のカードに使う値を抜き出した。

~~~css
html[data-theme="light"] { --art: url("/assets/images/day.webp"); }
html[data-theme="dark"]  { --art: url("/assets/images/night.webp"); }

.topic-cloud .studio-icon {
  width: 144px;
  aspect-ratio: 1;
  background: var(--art) 26.5% 90% / 548.57% auto no-repeat;
}
~~~

1536 を 280 で割ると約5.486倍なので背景幅は 548.57%。横位置の 26.5% は背景と窓の幅の差に掛かる。元画像の左端から約333ピクセルの位置が見え始める。

~~~
(1536 - 280) × 0.265 ≈ 333
表示範囲は約333〜613px
~~~

ずれたら開発者ツールで1ポイントずつ動かす。この例では元画像で約13ピクセル動く。同じ順番でも座標は多少ずれる。片方だけ切れるなら、そのテーマだけ位置を調整する。

## 初めての訪問と次の訪問

[共通レイアウト](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/_layouts/default.html)は本文を描画する前に保存値を読む。[テーマのスクリプト](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/assets/js/theme.js)は手動で選ぶまで OS の変更に追従する。新しいブラウザプロファイルで試してみよう。

1. OS の設定を変え、トップの絵が変わるか見る。
2. サイトで反対のテーマを選び、[第1回](/ja/posts/blog-github-pages/)を開いて再読み込みする。
3. 韓国語のトップに戻り、設定が残るか、雲のカードから記事一覧を開けるか確認する。

絵は装飾にして名前とリンクを HTML に残した。読み込み中でも読者はリンクを使える。一方、雲一つを直してもそのテーマの WebP 全体を再配布する必要がある。頻繁に変わる記事のサムネイルは別にした。

次回は Markdown を一つ追加してから記事一覧と公開 URL が更新されるまでを追う。

## 参考資料

- MDN Web Docs · [background-position](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/background-position)
- MDN Web Docs · [prefers-color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme)
- Choi Jiwoong · [JIWOONG.dev テーマの CSS](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/assets/css/module-play.css)
