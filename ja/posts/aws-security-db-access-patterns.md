---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/aws-security-db-access-patterns/
permalink: /ja/posts/aws-security-db-access-patterns/
title: "正常な DB 接続と不審なアクセスを区別する"
description: "人とサービスの識別、接続経路、大量読み取り検知と証拠の限界を扱う。"
date: 2026-11-26 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 4
categories: [Security]
tags: [AWS, RDS, IAM, DatabaseSecurity, LeastPrivilege]
---

> 2026-12-28 に執筆・公開し、表示日は既存のアーカイブの空白に配置した。すべて架空の図書館を題材とした独自例であり、実組織の情報や実測結果は使用していない。公式文書確認日：2026-12-28。

図書館職員が予約1件を確認する場合と集計サービスが多数の蔵書を読む場合は、どちらも正常でも活動パターンが異なる。同じ SELECT 回数で判定すると通知品質が低下する。

## 1. アクセスを三層に分ける

| 層 | 質問 |
| --- | --- |
| 認証 | どの識別子がログインするか |
| ネットワーク | 許可された経路で到達するか |
| データ権限 | どの行・テーブルに何ができるか |

RDS IAM DB 認証は対応エンジン・バージョンで IAM ベースのトークンによるログインを可能にする。DB 内の権限付与に代わるものではない。Session Manager などで管理者が接続する場合もネットワーク経路と DB 権限を別に確認する。ポートフォワーディングで送る全 SQL がセッションログに記録されるとは仮定しない。

## 2. 接続と読み取り量を区別する

接続回数では返却行数は分からない。監査 SQL 文、対応エンジン統計、アプリの読み取り・エクスポート監査イベントを目的に合わせて組み合わせる。集計・サンプリングされた性能指標はユーザー別の完全な監査台帳ではない。

架空の図書館では、エクスポートサービスが返却行数と承認範囲を記録すると仮定する。DB の標準ログではなく独自の観測データだ。

```python
def classify(record):
    if record["scope_verified"] is not True:
        return "review"
    if record["row_count"] is None:
        return "insufficient_evidence"
    if record["row_count"] > record["approved_limit"]:
        return "review"
    return "within_scope"

assert classify({
    "scope_verified": True, "row_count": 4, "approved_limit": 5
}) == "within_scope"
assert classify({
    "scope_verified": True, "row_count": None, "approved_limit": 5
}) == "insufficient_evidence"
```

数値はコード説明用の任意の小さい値であり、運用閾値ではない。この関数だけではあらゆる経路の読み取りを観測できない。

## 3. 適用時の確認

- サービス ID は目的別の最小権限とし、人との共有を避ける。
- 人の高リスク操作は可能な限り承認と個人識別を関連付ける。
- ログ欠損を正常ではなく根拠不足として扱う。
- 大量集計と人による例外的エクスポートを別基準で確認する。
- DB とアプリの時刻基準、セッションの相関可否を確認する。

接続アラートが減ってもデータアクセスが統制されたとは限らない。次回は調査に役立つアラートを作る。

Python 例は標準ライブラリでローカル実行した。フィルターとサービス設定は文書・静的確認のみで、AWS リソースは作成していない。

## 参考資料

- [AWS · IAM database authentication for MariaDB, MySQL, and PostgreSQL - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.IAMDBAuth.html)
- [AWS · Monitoring DB load with Amazon CloudWatch Database Insights on Amazon RDS - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PerfInsights.html)
- [AWS · AWS Systems Manager Session Manager - AWS Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html)
- [AWS · Enabling and disabling session logging](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-logging.html)
