---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/local-llm-magnitude-mac/
permalink: /ja/posts/local-llm-magnitude-mac/
title: "24GB の Mac で 249GB のモデルは動く？ Magnitude とローカル LLM ツール4選"
description: "SSD から必要なエキスパートを読む方式と、小型モデルをメモリに載せる方式を比較。M2 Mac でコードレビューを試す手順も紹介します。"
date: 2026-12-25 15:00:00 +0900
topic: ai
series: local-llm-lab
series_order: 1
categories: [AI]
tags: [Magnitude, Ollama, MLX, llama.cpp, MoE, Apple Silicon]
---

図書館のゲームでブックカートに近づくと案内が出る。離れても表示が消えない。このバグを見つけるのに 249GB のモデルが必要だろうか。

[Magnitude の公式サイト](https://magnitude.dev/) では、GPU・RAM・SSD にモデルを分散する推論エンジンが紹介されている。この方法で小さな Mac にどれほど大きなモデルを載せられるだろうか。ところが一行直すたびに回答を待つと考えると、選ぶ基準が変わる。**メモリ 24GB の M2 MacBook Pro なら、まず再現できるバグを小型モデルに渡し、見落とした問題があれば大型モデルと比べたい。**

ここでは学習済みの重みをダウンロードし、手元で回答を生成する環境を作る。数値は公開資料に基づく。この Mac でモデルの実行や速度測定は行っていない。

## 毎秒31トークンに含まれない時間

[Magnitude のベンチマーク](https://magnitude.dev/benchmarks)で DeepSeek V4.1 Flash を見てみよう。配布サイズは 249GB。次のトークン候補を DSpark が提案する構成だ。

| 機器 | ストレージ | 生成速度 |
| --- | --- | --- |
| RTX 5090 32GB、システム RAM 64GB | PCIe 5.0 SSD | 毎秒31トークン |
| Mac mini M2 Pro、ユニファイドメモリ 32GB | 内蔵 SSD | 毎秒4トークン |

一定の速度で200トークンを生成すると仮定すると、約6.5秒と50秒になる。モデルを開く時間や長いコードを読んで最初の一文字を返すまでの時間は含まれない。チップもメモリも異なるので、速度差を SSD だけで説明することもできない。24GB の M2 で動くかどうかは、この表からは分からない。

### GPU の性能が低くても使えるか

Magnitude は CPU だけでの推論にも対応する。速度を見るときは機器とモデルを組み合わせて考えたい。公式表では RTX 3060 12GB、RAM 32GB、PCIe 4.0 SSD の環境で Qwen 4 35B A3B が毎秒77トークン、DeepSeek V4.1 Flash が毎秒6トークンだった。200トークンの生成だけでそれぞれ約2.6秒と33秒になる。候補を提案するモデルも異なるので、サイズだけでは速度差を説明できない。

まず短い関数を一つ渡し、回答が始まるまでの時間と修正の正しさを記録する。次は同じ質問にファイルを一つ加える。モデルが起動してもエディタの操作が重くなるなら、小さなモデルを試してみよう。

## カートにすべての本を積まなくていい理由

貸出台帳と依頼された本だけをカートに載せる。次の人も同じ本を探していればすぐ渡せる。毎回違う棚まで取りに行くなら、カートが軽くても時間がかかる。

MoE（Mixture of Experts）にはエキスパートと呼ぶ計算モジュールがあり、各 MoE 層でルーターが使うものを選ぶ。Magnitude は RAM や SSD からその重みを読み込む。よく使う重みがメモリに残ればディスクを読む回数を減らせる。

上のモデルは全 552B パラメータのうち 16B が活性化し、384個のエキスパートからトークンごとに6個が選ばれる。二つの比率は数えている対象が違う。どちらも必要なメモリの割合には換算できない。共通の重みや文脈を保持する KV キャッシュにも容量が必要だ。Apple シリコンでは CPU と GPU がメモリを共有する。24GB に別枠の VRAM を足すことはできない。

## 用途から選ぶ五つのツール

| ツール | 試したいこと | 先に確認する点 |
| --- | --- | --- |
| Magnitude | アプリで大型 MoE を選び Hermes などにつなぐ | モデルごとの対応機器とディスクの空き容量 |
| mlx-moe-offload | Mac で選択された重みを SSD から読む仕組みを追う | 独立した実験プロジェクト。対応するモデル構造を確認する |
| llama.cpp | GGUF モデルで CPU と GPU の分担を調整する | `--cpu-moe` は重みを CPU 側に置く指定。SSD の先読みとは別の機能だ |
| MLX LM | Mac で Python から入力処理を調整する | `--prefill-step-size` を小さくすると長い入力のピークメモリを抑えられるが、処理時間が延びる場合がある |
| Ollama | ターミナルで小さなテストを繰り返す | ローカルモデルを選び、文脈長を設定する |

仕組みが最も近いのは **mlx-moe-offload** だ。Inkling の2ビット版の例では常駐部分だけで約 35GB 必要になる。約 270GB を SSD に置いても、24GB の Mac では常駐部分が収まらない。ダウンロードする前にまずこの数字を探そう。

## 小型モデルにレビューを一件頼む

[Ollama の導入手順](https://docs.ollama.com/quickstart)に沿ってインストールし、アプリを開いて次を実行する。配布サイズは約 2.5GB。実行時のメモリ使用量はこれより大きくなることがある。

~~~bash
ollama run qwen3:4b
~~~

対話画面で短い演習用の初期値を設定する。

~~~text
/set parameter num_ctx 4096
~~~

続けて次の質問を送る。

~~~text
毎フレームこの関数を呼ぶ。最初の visible は False。
距離が 3 → 1 → 3 のときの各戻り値と、
最後に案内が残る理由を説明してほしい。
関数本体を一行に直し、距離がちょうど 2 の場合の結果も示してほしい。

def update(distance, visible):
    if distance < 2:
        visible = True
    return visible
~~~

元のコードを追うと `False → True → True` になる。離れたときに前の値をそのまま返すためだ。本体を `return distance < 2` にすると最後は False で、ちょうど 2 でも False になる。これはコードから求めた期待値で、モデルの実際の出力は記録していない。

別のターミナルで `ollama ps` を実行し、アクティビティモニタのメモリタブを開く。同じ質問を繰り返した後で関連ファイルを追加し、次の三点を記録する。

1. **正確さ** — 修正前後を区別し、境界値の 2 も正解したか。
2. **待ち時間** — 初回と二回目で答えが出始めるまでに何秒かかったか。
3. **作業の余裕** — エディタを開いたままメモリプレッシャーが高まったり、スワップ使用量が増え続けたりしないか。

短い質問で間違えるなら別のモデルと比較する理由になる。ファイルを増やしたときだけ遅いなら、まず関数と呼び出し元だけを残してみよう。一度に変える条件は一つにする。

## エージェントにつなぐ前に

[ブックカートの作業キュー（韓国語）](/posts/solo-game-studio-resume-queue/)に組み込むなら、最初は修正案の作成だけを任せる。実行とファイル変更は別途承認する。推論がローカルでもエージェントはウェブ検索や外部ツールを使える。Ollama の `OLLAMA_NO_CLOUD=1` も他のプログラムの通信までは止めない。

Magnitude のエンジンは Apache-2.0 で公開されている。重みにはモデルごとの利用条件がある。呼び出しごとの API 料金を抑えてもディスク容量と電力、待ち時間は必要だ。小型モデルが解ける問題を把握すれば、大型モデルを待つ価値がある場面も見えてくる。

## Orca で一つのバグを二人のエージェントに任せるなら

最近 [Orca](https://orca.dev/docs) をインストールし、複数のコーディングエージェントをつないで開発している。推論エンジンはモデルの回答を生成する。Orca は作業ごとに Git ワークツリーとターミナルを分け、Codex、Claude Code、Gemini CLI などを並べて使える開発環境だ。同じリポジトリでも作業フォルダが分かれるので、片方の編集中のファイルを元に戻さずに別の作業を進められる。

カートで試すなら、同じコミットから二つの作業を始める。以下は読者向けの演習例だ。両方に「距離が 2 未満のときだけ案内を表示する」と伝える。

| 作業 | 依頼する内容 |
| --- | --- |
| `cart-fix` | 表示関数だけを修正し、呼び出し元とテストは変更しないでください。 |
| `cart-test` | 実装は変更せず、3 → 1 → 3 と 1 → 2 の順に距離を変えるテストを書いてください。 |

二つ目のテストを 2 から始めない理由は何だろう。初めから非表示なら元の関数も距離 2 で False を返す。一度表示してからちょうど 2 に戻るとバグが分かる。元のコードでテストが失敗し、修正後に同じテストが通ることを確認する。両方の変更をまとめてレビューしてからマージを決める。

ワークツリーで分かれるのは作業ファイルだ。同じ Mac で二つのローカルモデルを使えばメモリを共有する。リモートモデルには提供元の利用上限がある。

## Orca から Magnitude のモデルでテストを書く

まず `cart-test` だけをローカルモデルに任せてみよう。**Orca で作業フォルダを開き、そこで起動した OpenCode が Magnitude に推論を依頼する。** 既存の Codex の接続を維持できる。以下は公式資料を組み合わせた設定例で、この構成での接続試験は行っていない。

1. 同じ Mac に OpenCode をインストールし、Magnitude で対応モデルを一つダウンロードする。先ほど Ollama で取得したモデルが自動的に表示されるとは限らない。
2. Magnitude アプリで **Connections → OpenCode → Connect** を選ぶ。カードでモデルを選択し、表示されたコマンドをコピーする。起動オプションは OpenCode のバージョンによって異なる。
3. Orca で `cart-test` のターミナルを開き、`pwd` で作業場所を確認してからコマンドを実行する。Magnitude は起動したままにする。
4. OpenCode のモデル選択画面で、提供元が Magnitude であることとモデル名を確認する。「ファイルを変更せず、距離が 1 → 2 と変わるときの元の関数の戻り値を説明して」と依頼する。回答とモデルの選択をそれぞれ確認してからテスト作成を頼む。

### クラウドの利用上限に達したら

例えばクラウドの Codex が `cart-fix` を実装し、Claude Code がレビューする。ローカルの OpenCode がテストを書き、必要なら Hermes も別途 Magnitude につないで日報の下書きを任せる。24GB の Mac ではローカルの作業を一つずつ始めたい。

独立したローカルの作業は続けられる。中断したセッションが自動で移るわけではない。最後のコミット、未コミットの変更、失敗したテスト、次の作業を記録しておこう。別のワークツリーからは未保存や未コミットの変更が見えないので、必要な差分を先に渡す。

### Codex でローカルモデルを使う場合

別の方法として **Connections → Codex → Connect** からモデルを選び、Orca のターミナルで次の形式で起動する。`MODEL_ID` は接続カードにある正確な ID に置き換える。表示名とは異なる。

~~~bash
codex -c model_provider=magnitude --model magnitude-local/MODEL_ID
~~~

接続すると Codex のゲートウェイとモデル一覧が変わる。クラウドモデルへのリクエストも Magnitude 経由で提供元に届くため、利用上限は引き続き適用される。元に戻すには Magnitude で接続を解除して Codex を再起動する。

## 参考資料

- [Magnitude · Official website](https://magnitude.dev/)
- [Magnitude · Magnitude](https://github.com/magnitudedev/magnitude)
- [huckiyang · mlx-moe-offload](https://github.com/huckiyang/mlx-moe-offload)
- [ggml-org · llama.cpp](https://github.com/ggml-org/llama.cpp)
- [MLX · MLX LM](https://github.com/ml-explore/mlx-lm)
- [Ollama · Quickstart](https://docs.ollama.com/quickstart)
- [Ollama · qwen3:4b](https://ollama.com/library/qwen3:4b)
- [Ollama · Local FAQ](https://docs.ollama.com/faq)
- [Apple · View memory usage in Activity Monitor on Mac](https://support.apple.com/guide/activity-monitor/view-memory-usage-actmntr1004/mac)
- [Magnitude · Benchmarks](https://magnitude.dev/benchmarks)
- [ggml-org · llama.cpp CLI](https://github.com/ggml-org/llama.cpp/blob/master/tools/cli/README.md)
- [Orca · What is Orca?](https://orca.dev/docs)
- [Stably · Orca](https://github.com/stablyai/orca)
- [Git · git-worktree](https://git-scm.com/docs/git-worktree)
- [Magnitude · OpenCode](https://docs.magnitude.dev/integrations/opencode)
- [Magnitude · Codex](https://docs.magnitude.dev/integrations/codex)
- [Magnitude · Hermes](https://docs.magnitude.dev/integrations/hermes)
