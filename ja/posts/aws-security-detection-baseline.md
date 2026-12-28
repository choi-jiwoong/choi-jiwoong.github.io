---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/aws-security-detection-baseline/
permalink: /ja/posts/aws-security-detection-baseline/
title: "AWS のセキュリティ検知はどこから構築するか"
description: "CloudTrail、GuardDuty、CIS チェック、通知の役割を分け、検証可能な基盤を設計する。"
date: 2026-11-10 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 1
categories: [Security]
tags: [AWS, CloudTrail, CloudWatch, GuardDuty, CIS]
---

> 2026-12-28 に執筆・公開し、表示日は既存のアーカイブの空白に配置した。すべて架空の図書館を題材とした独自例であり、実組織の情報や実測結果は使用していない。公式文書確認日：2026-12-28。

AWS で動く架空の図書館予約サービスを考える。管理者が設定を変更しても、サービスが正常に応答している間に変更を把握できる必要がある。

**最初に行うべきことはすべての検知製品を導入することではなく、保護対象と観測可能なイベントを結び付けることだ。**

## 1. ログ、ルール、マネージド検知を分ける

| レイヤー | 役割 | 確認項目 |
| --- | --- | --- |
| CloudTrail | AWS API 操作の記録 | アカウント、リージョン、イベント種別 |
| CloudWatch Logs | 検索、フィルター、メトリクス変換 | 配信、保持、アクセス |
| CloudWatch Alarm | メトリクスに基づく通知 | 欠損データと通知経路 |
| GuardDuty | マネージド脅威検知と finding | 保護プラン、対応リージョン、範囲 |
| Security Hub CSPM | CIS などの構成チェック | バージョン、統制、例外 |

CloudTrail は証跡の設定で選択したイベントのみを CloudWatch Logs に送る。管理イベントとデータイベントを区別し、追加収集の費用と範囲を検討する。GuardDuty の基本保護は独自のデータソースを使うため、利用者が用意する証跡や VPC Flow Logs の保存設定を前提としない。追加保護プランは個別に確認する。

CIS AWS Foundations Benchmark は構成の評価基準であり、Security Hub の特定バージョンの統制に合格しても全攻撃の検知は保証されない。適用範囲と証拠を残す。

## 2. 小さな検知ルールから始める

図書館のログ参照失敗を例にする。次の教育用ルールは CloudWatch Logs の JSON フィルター構文を使う。

```text
{ ($.eventSource = "logs.amazonaws.com") && ($.errorCode = "AccessDenied") }
```

次は実ログではない最小 fixture だ。1行目が一致し、2行目は除外される想定である。

```json
{"eventSource":"logs.amazonaws.com","errorCode":"AccessDenied"}
{"eventSource":"logs.amazonaws.com","eventName":"DescribeLogGroups"}
```

一致をメトリクスへ変換し、アラームを設定して担当者への通知を確認する。実際のエラーコードやログの配信形式はサンプルで確認する。この例はすべての権限エラーを網羅する CIS ルールではない。

## 3. 導入前の確認順序

1. 管理イベントの収集範囲を確認する。
2. 原本保管と比較的高価な短期検索経路を分離する。
3. 一致・不一致の fixture を用意する。
4. 実際の権限変更ではなくテストイベントで通知を確認する。
5. ログ収集の停止と検知なしを別の状態指標で判別する。

規模が拡大したら SIEM のような正規化と分析ストレージを追加できる。最初から全機能を作ることと基本経路の確認は別問題だ。

## 4. 次回

管理 API の記録だけではデータベースの全クエリは分からない。次回は認証情報とバックアップに焦点を当てる。

[背景：SIEM 入門（韓国語）](/posts/what-is-siem/)

## 参考資料

- [AWS · Sending events to CloudWatch Logs - AWS CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/send-cloudtrail-events-to-cloudwatch-logs.html)
- [AWS · What is Amazon GuardDuty? - Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html)
- [AWS · CIS AWS Foundations Benchmark in Security Hub CSPM - AWS Security Hub](https://docs.aws.amazon.com/securityhub/latest/userguide/cis-aws-foundations-benchmark.html)
- [AWS · Filter pattern syntax](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/FilterAndPatternSyntax.html)
