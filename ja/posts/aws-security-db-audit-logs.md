---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/aws-security-db-audit-logs/
permalink: /ja/posts/aws-security-db-audit-logs/
title: "データベース監査ログには何を記録するか"
description: "接続・DDL・DCL・DML の監査目的、機密ログ保護、保持を区別する。"
date: 2026-11-20 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 3
categories: [Security]
tags: [AWS, RDS, MySQL, Audit, CloudWatch]
---

> 2026-12-28 に執筆・公開し、表示日は既存のアーカイブの空白に配置した。すべて架空の図書館を題材とした独自例であり、実組織の情報や実測結果は使用していない。公式文書確認日：2026-12-28。

蔵書テーブルが変更されたら、誰が何を行ったのか説明できる必要がある。AWS 管理 API の記録と SQL 実行記録は異なるため、DB 固有の監査が必要になる場合がある。

## 1. 最初から全 SQL を収集しない

| 分類 | 例 | 確認したいこと |
| --- | --- | --- |
| CONNECT | 接続成功・失敗・切断 | 誰がアクセスしたか |
| DDL | CREATE、ALTER、DROP | 構造が変わったか |
| DCL | GRANT、REVOKE | 権限が変わったか |
| DML | SELECT、INSERT、UPDATE | どのデータ操作が行われたか |

RDS for MySQL は MariaDB Audit Plugin ベースのオプションを提供する。公式文書の `SERVER_AUDIT_EVENTS` には `CONNECT`、`QUERY_DDL`、`QUERY_DCL`、`QUERY_DML` などがある。Aurora や PostgreSQL にはそのまま設定をコピーせず、エンジン固有の機能を確認する。

## 2. 模擬監査ポリシー

架空の図書館で承認済み変更を区別するための設計メモだ。そのまま適用する Terraform や AWS API リクエストではない。

```yaml
audit_policy:
  engine: mysql
  events:
    - CONNECT
    - QUERY_DDL
    - QUERY_DCL
  retention: "review-required"
  restricted_raw_access: true
```

対応バージョン、オプショングループ、出力設定、CloudWatch export を確認する。RDS のログローテーションと CloudWatch Logs の保持は別ライフサイクルだ。削除方針は監査目的、費用、法的要件、調査期間から決める。この選択では全 SELECT を記録せず、大量読み取りの検知には十分でない。

## 3. 監査ログ自体も保護する

SQL 文には機密値が含まれ得る。監査ツールが全構文をマスキングするとは仮定しない。権限変更や失敗時の入力処理はエンジンとバージョンで異なり得る。

原本アクセスを制限し、通知へは必要な項目だけを渡す。次は許可リストによって SQL 文全体を除く例だ。

```python
def notification(event):
    return {k: event[k] for k in ("actor", "operation", "result")}
```

模擬オブジェクトに `statement` があっても結果には入らない。これは別の通知 payload の最小化であり、原本のマスキングや匿名化ではない。ユーザー識別子も公開チャンネルに送らない。

## 4. 検証項目

隔離試験環境で正常接続、失敗、承認済み構造・権限変更の期待記録と実際の記録を比較する。本番 DB で危険な変更を試さない。DDL はキーワードだけでなくパーサーの精度、複数文、承認の文脈を確認する。配信停止が分かるかも別途確認する。

教育用設計であり、プラグインの導入や DB 変更は行っていない。次回は読み取り検知に必要な証拠を考える。

Python 例は標準ライブラリでローカル実行した。フィルターとサービス設定は文書・静的確認のみで、AWS リソースは作成していない。

## 参考資料

- [AWS · MariaDB Audit Plugin support for MySQL - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Appendix.MySQL.Options.AuditPlugin.html)
- [AWS · Overview of RDS for MySQL database logs - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_LogAccess.MySQL.LogFileSize.html)
- [AWS · Working with log groups and log streams - Amazon CloudWatch Logs](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Working-with-log-groups-and-streams.html)
