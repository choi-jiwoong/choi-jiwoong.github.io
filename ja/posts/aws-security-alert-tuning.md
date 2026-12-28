---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/aws-security-alert-tuning/
permalink: /ja/posts/aws-security-alert-tuning/
title: "セキュリティアラートが多すぎるときはどうするか"
description: "誤検知の分類、例外の期限、配信状態を検証する。"
date: 2026-12-02 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 5
categories: [Security]
tags: [AWS, CloudWatch, GuardDuty, Alerting]
---

> 2026-12-28 に執筆・公開し、表示日は既存のアーカイブの空白に配置した。すべて架空の図書館を題材とした独自例であり、実組織の情報や実測結果は使用していない。公式文書確認日：2026-12-28。

架空の図書館では承認された蔵書同期が繰り返され、通知疲れが生じ得る。しかしサービス全体を抑制すれば検知範囲も変わる。

**件数を減らす前に調査価値と検知範囲を定義する。**

## 1. イベントの分類

| 種類 | 対応 |
| --- | --- |
| 承認済み活動 | 範囲を確認して記録 |
| 誤分類 | パーサーとルールを修正 |
| 繰り返し | 事件をグループ化し原本保持 |
| 根拠不足 | 情報を追加 |

正常活動を正しく検知すれば技術的誤検知とは限らない。グループ化や優先度調整でノイズを減らせる。

## 2. 例外を狭くする

承認と有効期限が検証済みと仮定した模擬ロジックである。

```python
def route(event, exception):
    if (event["verified_identity"] == exception["identity"]
        and event["action"] == exception["action"]
        and exception["active"]
        and event["approval_verified"]):
        return "record_only"
    return "review"

rule = {"identity": "catalog-sync", "action": "catalog_read", "active": True}
assert route({"verified_identity": "catalog-sync", "action": "catalog_read",
              "approval_verified": True}, rule) == "record_only"
assert route({"verified_identity": "catalog-sync", "action": "catalog_read",
              "approval_verified": False}, rule) == "review"
```

実環境では信頼できる主体、対象、承認範囲、期限を検証する。表示名の部分一致は認可ではない。承認元や永続保存は例に含めない。

GuardDuty suppression rule は一致する finding を自動 archive する。チャット通知だけを抑える処理とは異なり、調査や統制への影響を先に確認する。

## 3. 無通知は正常か

CloudWatch ではメトリクス欠損時の扱いを設定できる。事件時だけの指標と継続報告する状態指標は区別する。収集、実行、配信を個別に確認する。

## 4. 完了条件

理由、例外期限、正常・不審 fixture、影響、ロールバックを記録する。件数に加え調査可能な割合と確認時間を見る。ローカルコードだけを検証し、実運用の通知や統計は使っていない。

[ルールをコードで管理する方法（韓国語）](/posts/detection-as-code-siem-rules-git/)

Python 例は標準ライブラリでローカル実行した。フィルターとサービス設定は文書・静的確認のみで、AWS リソースは作成していない。

## 参考資料

- [AWS · Using Amazon CloudWatch alarms - Amazon CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html)
- [AWS · Suppression rules in GuardDuty - Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/findings_suppression-rule.html)
- [AWS · Configuring how CloudWatch alarms treat missing data](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarms-and-missing-data.html)
