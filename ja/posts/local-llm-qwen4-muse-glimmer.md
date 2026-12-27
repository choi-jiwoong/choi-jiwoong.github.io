---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/local-llm-qwen4-muse-glimmer/
permalink: /ja/posts/local-llm-qwen4-muse-glimmer/
title: "同じ30B級でも何が違う？ Qwen4 と Muse Glimmer 1.5 のローカル LLM 選び"
description: "MoE と Dense、GGUF の配布サイズ、24・32・64GB の Mac と VRAM 8GB の PC の初期設定、実務の検証基準を整理します。"
date: 2026-12-27 16:42:00 +0900
topic: ai
series: local-llm-lab
series_order: 2
categories: [AI]
tags: [Qwen4, Muse Glimmer, Local LLM, GGUF, MoE, llama.cpp, Orca]
---

[前回の記事](/ja/posts/local-llm-magnitude-mac/) では Magnitude と SSD オフロードを取り上げた。今回はブックカートの作業キューに使う **モデルそのもの** を選ぶ。案内表示のバグ修正、貸出明細の検算、長い仕様書から根拠を探す作業に、同じモデルを使うべきだろうか。

ファイルが小さいモデルが必ず速いとは限らない。活性パラメータが少なくても全重みが VRAM に収まるとは限らない。構造と配布サイズを分けて考えたい。以下は2026年12月27日に公開資料とモデルの配布一覧を確認した内容であり、両モデルのダウンロード・推論・ベンチマークは実施していない。

## 1. MoE と Dense — 計算量と保存容量

| 項目 | Qwen4-35B-A3B | Muse Glimmer 1.5-30B |
| --- | --- | --- |
| 公開元 | Qwen | Meta Superintelligence Labs |
| 構造 | ハイブリッドアテンション + MoE、40層 | Dense Transformer、52層と画像エンコーダ |
| パラメータ | 35B 中約3Bが活性化、別途20Bの n-gram 埋め込みと2Bの MTP | 画像エンコーダを含み約29.6B |
| 文脈長 | モデルカード上1,048,576トークン | モデルカード上1M以上 |
| 入力 | テキスト・画像など | テキスト・画像・動画 |
| ライセンス | Apache-2.0 | Apache-2.0 |

Qwen4 は各 MoE 層で入力に応じてエキスパートを選ぶ。必要な本だけを棚から取り出すのに似ている。ただし選ばれなかった重みも保存する必要があり、n-gram 埋め込みテーブルも容量を使う。活性3Bは3Bモデルのファイルサイズを意味しない。一方、Glimmer は言語モデルの Dense 重みを各トークンで処理するが、画像エンコーダは必要な入力で使用する。テキストの各トークンですべての画像処理を実行するわけではない。

Glimmer のアテンションはローカル3層とグローバル1層の繰り返しだ。Meta の導入ガイドによると全体参照は13層で、残り39層はスライディングウィンドウを使う。長い文脈のキャッシュ負担を減らせるが、24GBの Mac で100万トークンが安定動作する保証にはならない。実際のメモリ使用量はランタイム、キャッシュ形式、同時実行数にも左右される。

## 2. 32GB と64GBでどのファイルを選ぶか

元モデルのカードとは別に、Unsloth 自身が配布する GGUF の表示サイズを確認した。以下は **ダウンロードサイズ** であり、実行時メモリの測定値ではない。

| 量子化 | Qwen4 | Glimmer 1.5 |
| --- | ---: | ---: |
| UD-Q3_K_XL | 30.9 GB | 14.1 GB |
| UD-IQ4_XS | 32 GB | 15.7 GB |
| UD-Q4_K_XL | 36.2 GB | 15.7 GB |
| UD-Q5_K_M | 42.4 GB | 19.2 GB |
| UD-Q6_K_XL | 52.2 GB | 26.2 GB |

GGUF ごとに混合精度や変換の方式が異なる。同じ4ビットという表記でも精度や速度は同じとは限らない。画像用 projector、候補トークン用 drafter、KV キャッシュ、計算バッファ、OS と IDE のメモリも必要だ。10進の GB と2進の GiB を区別する。Meta 自身の GGUF も別の選択肢で、導入ガイドにはモデルと projector の合計17.4GB、オプションの drafter 1.9GBと記載されている。

| 環境 | 最初の比較候補 | 初期文脈 |
| --- | --- | --- |
| M2 統合メモリ24GB | Glimmer UD-Q3_K_XL または UD-Q4_K_XL、難しければ小型モデル | 4K |
| 統合メモリ32GB | Glimmer UD-Q4_K_XL、lazy loading 対応エンジンで Qwen4 UD-IQ3_S（29.8GB） | 4K → 8K |
| 統合メモリ64GB | Qwen4 UD-Q4_K_XL と Glimmer UD-Q5_K_M を比較 | 8K → 32K |
| Windows RTX 8GB + RAM 32GB | Qwen4 UD-IQ3_S + CPU エキスパート配置、必要なら小さい量子化やモデル | 4K |

この表は **未測定の開始候補** であり、動作要件の保証ではない。メモリ帯域やほかのアプリも影響する。24GBではエディタ、ブラウザ、ゲームエンジンと共存するため、Glimmer でも短い文脈からメモリプレッシャーを確認する。64GBでも Q8 で余裕を使い切るより、テストに通る Q4 で作業領域を残す方がよい場合がある。

## 3. RTX 8GB + RAM 32GB の PC で Qwen4 を始める

現在の llama.cpp サーバー文書では、MoE エキスパートを CPU に配置する設定、mmap、埋め込み行を必要に応じて読む lazy loading を個別に指定できる。Magnitude のエキスパート予測・先読みと同じ機能ではない。CUDA 対応ビルドが Qwen4 と以下のオプションをサポートするか先に確認する。以下は設定例で、実際の GPU で試したものではない。

~~~powershell
.\llama-server.exe --version
.\llama-server.exe --help
.\llama-server.exe -hf unsloth/Qwen4-35B-A3B-GGUF:UD-IQ3_S `
  --host 127.0.0.1 --port 8080 -np 1 -c 4096 `
  --cpu-moe --load-mode mmap --lazy-mode on --no-mmproj
~~~

初回は Hugging Face からモデルをダウンロードするのでディスクの空き容量が必要だ。サーバー起動後、ブラウザの `http://127.0.0.1:8080` でテキストを一件送る。他の PC には公開しない。4K は短い確認用であり、大規模コードの最終設定ではない。

- `--cpu-moe`：エキスパート重みを CPU メモリ側に置く。
- `--load-mode mmap --lazy-mode on`：対応する埋め込み行を必要時にファイルから読む。ディスク I/O と OS のページキャッシュ負荷は残る。
- `-np 1 -c 4096`：リクエストスロットを一つにし、短い文脈で開始する。
- `--no-mmproj`：テキスト確認時に画像 projector の自動ロードを除く。

自動配置での GPU メモリ使用量をタスクマネージャーと起動ログで確認する。成功後に限り `--cpu-moe` を `--n-cpu-moe 39` に置き換えて試す。先頭 N 層のエキスパートを CPU に残す指定なので N を減らすと GPU に置けるエキスパートが増えるが、実際の配置はほかの設定と空きメモリにも依存する。OOM の場合は元に戻すか GPU 層数、文脈長を減らす。`-ngl 999` の強制指定で8GBに収まる保証はない。

KV キャッシュがボトルネックなら対応ビルドで `-fa on -ctk q8_0 -ctv q8_0` を別途比較する。対応と品質はモデル・バックエンド次第だ。プロンプトの RAM キャッシュが問題なら `--cache-ram 0` も候補だが、モデルと KV キャッシュ全体を制限する設定ではない。ドライバのフォールバック設定を一律に変える前に原因を確認する。8GB環境で毎秒20～27トークンや64K文脈は保証できない。

## 4. Mac で Glimmer 1.5 を始める

Meta の導入ガイドでは1.5の対応が各エンジンに取り込まれている途中であると注意している。モデルファイルがあっても既存の llama.cpp、LM Studio、Ollama で即座に使えるとは限らない。公式 Getting Started で必要な変更と導入バージョンを確認する。対応サーバーを用意した場合、Unsloth 配布版を使うテキスト専用の初期設定は次のようになる。

~~~bash
llama-server -hf unsloth/Muse-Glimmer-1.5-30B-GGUF:UD-Q4_K_XL \
  --host 127.0.0.1 --port 8080 -np 1 -c 4096 --no-mmproj
~~~

先に Qwen4 のサーバーを止めてから起動する。24GBの Mac でメモリプレッシャーやスワップが大きく増える場合は、小さい量子化やモデルに替える。Glimmer の公式カードには reasoning effort の `low`、`medium`、`high`、`xhigh` が記載されている。対応クライアントでは単純な依頼と複雑な依頼で設定を変えられる。生成された説明を画面上で隠すことと推論設定を変えることは別だ。画像やチャートの確認には対応 projector を別途ロードする。

対応する llama.cpp ビルドがなければ、Meta 自身の [muse-inference](https://github.com/meta-models/muse-inference) も候補となる。対応する Mac 環境で公式導入手順に従い、`uv pip install muse-inference`、`muse-inference pull glimmer_1_5`、`muse-inference serve` の順で実行する。GGUF とは異なる実行形式を取得し、標準のテキストモデルの API アドレスは `http://127.0.0.1:8000/v1` となる。この方法も実行はしていない。

## 5. 速度と正確さをどう比較するか

Magnitude 公式の v0.3.40 ベンチマーク（2026-12-18）では DFlash 2 を利用する Qwen4 35B A3B が M2 Pro 32GB で毎秒49トークン、RTX 3060 12GB・RAM 32GB で毎秒77トークンと報告されている。これは当該エンジン、量子化、draft 構成の生成速度であり、8GB GPU や通常の GGUF の速度、Glimmer との同一条件の比較には置き換えられない。次の課題を両方に渡して確かめたい。

Meta のモデルカードには両モデルを `xhigh` 条件で比較した評価もある。関連する公開スコアを抜粋する。

| 公開評価 | Qwen4 | Glimmer 1.5 |
| --- | ---: | ---: |
| DeepSWE v1.1 | 63.0 | 74.1 |
| Chartography (Original) | 20.5 | 29.8 |
| Chartography (with Python) | 67.7 | 78.0 |
| AutomationBench | 57.9 | 65.0 |
| AA-Omniscience v1.1 | 2.0 | -5.9 |

Meta の評価方法の文書によると DeepSWE には機能検証と回帰チェックが含まれる。各評価は尺度が異なり、これは公開元の指標であって特定の GGUF を Mac で再現した数値ではない。Glimmer がすべての質問で正確とは言えない。チャート評価では Python を利用すると両方のスコアが上がる点に注目したい。

| 確認項目 | 図書館の課題 | 合格条件 |
| --- | --- | --- |
| 文書 | 運用案内を自然な日本語でまとめる | 与えた事実と指定形式を維持 |
| 表・数式 | 数量と単価から購入合計を求める | 実行したコードまたは式による検算と一致 |
| コード | カート案内表示のバグ修正 | 既存動作と境界値のテストを維持 |
| 画像 | 架空の貸出数グラフから最大増加区間を探す | 単位・軸・区間を正しく読む |
| 長文 | 架空の規則集から予約条件を検索 | 正答と根拠の位置が一致 |
| エージェント | ツールにない予約番号を調査 | 呼び出し上限を守り、確認不可を報告して終了 |

計算をモデルの文章だけで信用しない。例えば数量と単価の合計は通常のコードで求められる。

~~~python
def total(rows):
    return sum(quantity * price for quantity, price in rows)

assert total([(2, 1200), (3, 800), (0, 500)]) == 4800
assert total([]) == 0
~~~

ローカル Python で二つの assert が通ることだけを確認した。モデルの正答率を測定したものではない。実際の比較では入力、モデルファイル、文脈、最大出力、reasoning 設定、エンジンのバージョン、コールド・ウォーム条件をそろえ、繰り返し実施する。初回トークンまでの遅延、完了までの時間、生成速度、メモリプレッシャー、合格率を分けて記録する。長く推論したという事実だけでは正確さの証拠にならない。

## 6. Orca と Hermes で仕事を分ける

例えば Qwen4 が文書検索のテストを素早く通過したなら、Orca の検索・下書きチケットを任せる。Glimmer が回帰テストでよりよい結果ならレビュー候補にする。Hermes や OpenCode ではローカルサーバーの OpenAI 互換アドレス `http://127.0.0.1:8080/v1` と実際のモデル ID を設定し、ツール呼び出し形式の互換性も確認する。API 互換だけではツール実行やエージェントの正しさは保証されない。

24GBの Mac では二つのモデルを同時にロードするより、一つの作業が終わってからサーバーを切り替えるキューが現実的な出発点だ。クラウドの利用上限に達しても独立したローカル作業は続けられるが、中断したセッションの状態が自動で移るわけではない。コード反映、外部アクセス、重要な計算はテストと明示的な承認で確認する。**モデル選びは速度順位ではなく、作業ごとの合格条件と実際のメモリの余裕で決めたい。**

## 参考資料

- [Qwen · Qwen4-35B-A3B model card](https://huggingface.co/Qwen/Qwen4-35B-A3B)
- [Meta Superintelligence Labs · Muse Glimmer 1.5 model card](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B)
- [Meta · Muse Glimmer 1.5 Getting Started](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B/blob/main/GETTING_STARTED.md)
- [Meta · Muse Glimmer 1.5 Evaluation Methodology](https://research.meta.ai/static/muse-glimmer-1-5-evaluation-methodology)
- [Meta · muse-inference](https://github.com/meta-models/muse-inference)
- [Meta · Muse Glimmer 1.5 GGUF](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B-GGUF)
- [Unsloth · Qwen4-35B-A3B-GGUF](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF)
- [Unsloth · Muse-Glimmer-1.5-30B-GGUF](https://huggingface.co/unsloth/Muse-Glimmer-1.5-30B-GGUF)
- [Unsloth · Qwen4 Usage Guide](https://unsloth.ai/docs/models/qwen4)
- [ggml-org · llama.cpp server documentation](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md)
- [Magnitude · Benchmarks](https://magnitude.dev/benchmarks)
