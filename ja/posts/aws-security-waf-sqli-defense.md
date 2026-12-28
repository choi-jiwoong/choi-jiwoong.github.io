---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/aws-security-waf-sqli-defense/
permalink: /ja/posts/aws-security-waf-sqli-defense/
title: "AWS WAF は SQL インジェクションをどう防ぐか"
description: "マネージドルール、ログ分析、パラメーター化 SQL の役割を分ける。"
date: 2026-12-08 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 6
categories: [Security]
tags: [AWS, WAF, SQLInjection, OWASP, ApplicationSecurity]
---

> 2026-12-28 に執筆・公開し、表示日は既存のアーカイブの空白に配置した。すべて架空の図書館を題材とした独自例であり、実組織の情報や実測結果は使用していない。公式文書確認日：2026-12-28。

架空の図書館ではタイトルで本を探す。入力を SQL 文字列に連結するとクエリ構造が変わる危険がある。WAF はバックエンドの欠陥を修正しない。

## 1. 防御層を分ける

| 層 | 役割 |
| --- | --- |
| AWS WAF | HTTP の危険パターンを観測・遮断 |
| アプリ | 入力を値として扱い認可・業務規則を強制 |
| DB | 最小権限とアクセス制御 |
| 監査 | 限定的な調査証拠を収集 |

AWS の `AWSManagedRulesSQLiRuleSet` は SQL インジェクション関連のパターンを検査する。対象要素、サイズ制限、バージョン、設定で範囲が変わる。脆弱性修正は別途行う。

## 2. 図書館の検索

Python 標準 SQLite のメモリ DB で独立した例を作る。

```python
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE books (title TEXT)")
db.executemany("INSERT INTO books VALUES (?)",
               [("クラウド案内",), ("図書館案内",)])

def search(title):
    return db.execute(
        "SELECT title FROM books WHERE title = ?", (title,)
    ).fetchall()

assert search("クラウド案内") == [("クラウド案内",)]
assert search("存在しない本") == []
```

バインディングは入力値と SQL 構文を分離する。SQLite の `?` は別のドライバーで異なり得る。動的カラム・ソート名は許可リストで制御する。この例は全体の安全性を保証しない。

## 3. 導入手順

1. Web ACL のルールグループと優先順位を設計する。
2. 隔離環境で正常動作を確認し、必要に応じ Count で影響を観察する。
3. 機密項目処理、保持、ログアクセスを設計する。
4. 承認後段階的に適用し正常要求への影響を確認する。
5. 不審事件はコードと権限を調べる担当者に関連付ける。

action、terminating rule、要求種別を合わせて見る。遮断数は攻撃成功数でも侵害件数でもない。非遮断要求も安全とは限らない。

## 4. 検証の限界

ローカル SQLite で存在する・しないタイトルの検索だけを確認した。WAF 作成、攻撃送信、脆弱性試験は行っていない。運用完了にはアプリ修正と正常機能の試験が必要だ。

Python 例は標準ライブラリでローカル実行した。フィルターとサービス設定は文書・静的確認のみで、AWS リソースは作成していない。

## 参考資料

- [AWS · Use-case specific rule groups](https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-use-case.html)
- [AWS · Logging AWS WAF protection pack (web ACL) traffic - AWS WAF, AWS Firewall Manager, and AWS Shield Advanced](https://docs.aws.amazon.com/waf/latest/developerguide/logging.html)
- [OWASP · SQL Injection Prevention - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
