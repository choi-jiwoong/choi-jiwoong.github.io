---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/aws-security-alert-routing/
permalink: /ja/posts/aws-security-alert-routing/
title: "複数のセキュリティ通知を一つの対応経路にまとめる"
description: "事件形式、担当者、重複管理、配信失敗処理を設計する。"
date: 2026-12-14 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 7
categories: [Security]
tags: [AWS, EventBridge, GuardDuty, Alertmanager, IncidentResponse]
---

> 2026-12-28 に執筆・公開し、表示日は既存のアーカイブの空白に配置した。すべて架空の図書館を題材とした独自例であり、実組織の情報や実測結果は使用していない。公式文書確認日：2026-12-28。

CloudWatch アラームと GuardDuty finding は異なる形式で届く。架空の図書館では一つの事件か判断しにくい。**統合は共通形式と責任を定めることだ。**

## 1. 論理アーキテクチャ

```mermaid
flowchart TD
    A["CloudWatch アラーム"] --> B["EventBridge"]
    G["GuardDuty finding"] --> B
    B --> C["検証・正規化"]
    C --> D["事件保存"]
    D --> E["Alertmanager または通知ルーター"]
    E --> F["担当者"]
    B --> X["配信失敗の保管"]
```

GuardDuty の finding 関連イベントは EventBridge に届く。CloudWatch の状態変更も利用できる。意味が異なるため severity と状態の変換を定義する。

## 2. 共通スキーマ

GuardDuty 原本や Alertmanager API payload ではない教育用例だ。

```json
{
  "source": "library-demo",
  "event_id": "demo-001",
  "category": "configuration_review",
  "priority": "review",
  "owner": "library-operations",
  "status": "open"
}
```

実装では信頼できる原本識別子、観測時刻、制限されたリソース参照を管理する。秘密値、行データ、原本全部を通知に入れない。

重複を一つの事件にまとめ、新しい観測や状態変更は捨てない。Alertmanager は grouping、routing、inhibition、silence を提供するが永続的な事件・調査台帳ではない。

## 3. 配信失敗

EventBridge のターゲット配信は再試行され得る。必要なら DLQ を設定する。そのターゲットの失敗を扱い、後続の成功までは保証しない。アダプターの保存と配信を分離し冪等キーを使う。HTTP 応答だけでなく実際の受信を確認する。

## 4. 試験表

| 模擬条件 | 期待動作 |
| --- | --- |
| 新規事件 | 保存・配送 |
| 再配信 | 重複送信防止 |
| 状態変更 | 既存事件更新 |
| 宛先障害 | 失敗記録、再試行、必要に応じ DLQ |
| 不正入力 | 拒否、機密原本を非公開 |

設計と静的確認のみ実施した。AWS、Alertmanager、チャットへ実通知は送っていない。

## 参考資料

- [AWS · Processing GuardDuty findings with Amazon EventBridge - Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings_eventbridge.html)
- [AWS · Using dead-letter queues to process undelivered events in EventBridge - Amazon EventBridge](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-dlq.html)
- [Prometheus · Configuration | Prometheus](https://prometheus.io/docs/alerting/latest/configuration/)
- [AWS · Alarm events and EventBridge](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch-and-eventbridge.html)
