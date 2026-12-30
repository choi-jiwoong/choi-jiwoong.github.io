---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/blog-ga4-adsense/
permalink: /ja/posts/blog-ga4-adsense/
title: "GA4 と AdSense で読むブックカート記事への流入"
description: "公開タグと ads.txt を照合し、ランディングページと広告レポートから流入と収益を読み解く。"
date: 2026-12-30 19:00:00 +0900
topic: data
series: ai-tech-blog
series_order: 5
categories: [Data, DevOps]
tags: [GA4, AdSense, Jekyll, Privacy]
---

[前回](/ja/posts/blog-ai-readable-writing/)は、ブックカートの「完了」がどこまでを指すのか明記した。この記事を Instagram のカルーセルで紹介すると、カードを見た人が原文まで来たのか知りたくなる。

まず訪問の意味を決める。別の記事から内部リンクをたどった人も表示回数を増やす。**カードから直接この記事で始まったセッション**を調べるには、最初のページと流入元を組み合わせる。

## ブログの実際のコードを調べる

2026年12月30日、リポジトリの `_layouts/default.html` と第4回の韓国語・英語・日本語の公開 HTML を照合した。各 head に Google タグのローダー、GA4 の設定呼び出し、AdSense スクリプトが一つずつあった。広告コードの `ca-pub-…` から `ca-` を除くと、[ルートの ads.txt](/ads.txt) にある Google の直接販売者行の ID と一致した。

次の Python 3 コードは識別子を表示せずに公開ファイルを照合する。本文のコード例が検索に混ざらないよう head に限定した。

```python
import re
from urllib.request import urlopen

def read(path):
    with urlopen("https://www.sea4.net" + path, timeout=20) as r:
        return r.read().decode("utf-8")

head = read("/ja/posts/blog-ai-readable-writing/").split("</head>")[0]
ga = re.findall(r"gtag/js\?id=(G-[A-Z0-9]+)", head)
assert len(ga) == 1 and head.count("gtag('config', '" + ga[0] + "')") == 1
ads = re.findall(r"adsbygoogle\.js\?client=ca-(pub-\d+)", head)
assert len(ads) == 1
rows = [[v.strip() for v in line.split(",")] for line in read("/ads.txt").splitlines()]
assert ["google.com", ads[0], "DIRECT", "f08c47fec0942fa0"] in rows
print("タグと販売者情報が一致")
```

現在のタグの書式を前提にしている。失敗したら応答先 URL と表記の変更を確認する。一致してもブラウザーでの実行、GA4 の受信、広告表示までは分からない。ads.txt は販売権限を示すファイルだ。承認状態は AdSense のサイト画面で別途確認する。

## 二つのレポートで同じ記事を読む

GA4 は初期設定でページ読み込み時に `page_view` を送る。手動送信も追加していれば、一度の移動で二重計測されていないか確認する。

1. 計測を許可したテスト用ブラウザーで原文を一度開き、GA4 のリアルタイムで該当イベントを見る。見つからなければ同意状態、ブロック用拡張機能、対象プロパティを確認する。
2. ランディング ページ レポートでこの記事から始まったセッションを探し、セカンダリ ディメンションに「セッションの参照元 / メディア」を加える。トラフィック獲得では逆に参照元とメディアから始め、「ランディング ページ + クエリ文字列」を加える。
3. 韓国語・英語・日本語のパスを分ける。キャンペーン値だけが異なる URL は記事単位でまとめ、流入元の区分も保存する。

カードから第4回を開き、第3回へ移動すれば、一つのセッションで両記事に表示が発生し得る。入口は第4回だ。第3回の表示もカードからの直接流入に加えると過大に数える。カードを見た個人の特定もこの資料だけではできない。

## 表示と広告収益を照合する

AdSense で同じサイトと期間を選び、タイムゾーンをそろえる。ページビュー、広告表示回数、見積もり収益額は区別する。ページに複数の広告が出る場合も、一つも出ない場合もある。

**ページ RPM = AdSense の見積もり収益額 ÷ AdSense のページビュー × 1,000**

分母を GA4 のセッションにすると別の指標になる。ページビューがゼロなら計算を保留する。サイト全体の RPM をブックカート記事に掛けて記事の実績として記録しない。ページ別の根拠がなければ収益は未確認とする。

## 同意する前の動作も調べる

共通レイアウトには明示的な `gtag('consent', …)` 呼び出しが見当たらなかった。外部の同意管理ツールの動作は静的 HTML だけでは判断できない。

- タイトル、URL、キャンペーン値、イベントパラメータにメールアドレスや会員番号を入れない。検索語に機密情報が含まれる場合は送信前に URL から削除するか収集を制限する。
- プライバシー案内には分析・広告の目的、利用ツール、選択の変更方法を記す。同意モードは選択をタグに伝える。選択を受け付ける画面と手順も用意する。
- 計測設定より先に同意の初期状態を指定し、選択変更はページ移動前に反映する。新しいブラウザー環境で選択前、拒否、許可、撤回時の通信と Cookie を比較する。高度な同意モードでは拒否時も Cookie を使わない ping が送られ得る。
- 欧州経済領域、英国、スイスの利用者にパーソナライズ広告を配信する際は Google 認定 CMP と IAB TCF の連携要件を確認する。

今回確認したのは公開ファイルとコードだ。アカウントのレポート、実収益、承認状態、ブラウザー別の同意動作は未確認だ。次回は Muse で作ったカードからブックカートの原文へリンクする方法を考える。

## 参考資料

- [Google · Measure pageviews](https://developers.google.com/analytics/devguides/collection/ga4/views)
- [Google · GA4 Landing page report](https://support.google.com/analytics/answer/12931766?hl=en)
- [Google · Traffic acquisition report](https://support.google.com/analytics/answer/12923437?hl=en)
- [Google · Ads.txt guide](https://support.google.com/adsense/answer/7532444?hl=en)
- [Google · Page RPM](https://support.google.com/adsense/answer/112030?hl=en)
- [Google · Best practices to avoid sending Personally Identifiable Information (PII)](https://support.google.com/analytics/answer/6366371?hl=en)
- [Google · Set up consent mode on websites](https://developers.google.com/tag-platform/security/guides/consent)
- [Google · Google consent management requirements for serving ads in the EEA, the UK, and Switzerland (for publishers)](https://support.google.com/adsense/answer/13554116?hl=en)
