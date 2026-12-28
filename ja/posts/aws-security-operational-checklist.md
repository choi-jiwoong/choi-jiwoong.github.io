---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/aws-security-operational-checklist/
permalink: /ja/posts/aws-security-operational-checklist/
title: "セキュリティ検知システムの構築後に何をするか"
description: "収集・検知・配信・対応、ログ完全性、安全な訓練で連載を締めくくる。"
date: 2026-12-21 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 8
categories: [Security]
tags: [AWS, SecurityOperations, IncidentResponse, GuardDuty, CloudTrail]
---

> 2026-12-28 に執筆・公開し、表示日は既存のアーカイブの空白に配置した。すべて架空の図書館を題材とした独自例であり、実組織の情報や実測結果は使用していない。公式文書確認日：2026-12-28。

図書館のセキュリティシステムが一度も鳴らなければ成功だろうか。事件がない場合もあれば収集や配信が停止した可能性もある。

**完了とはツールの有効化ではなく、収集・検知・対応を繰り返し検証できる状態だ。**

## 1. 四つの運用確認

| 領域 | 証拠 |
| --- | --- |
| 収集 | ソースごとの最新イベントと状態 |
| 検知 | 正常・不審 fixture の結果 |
| 配信 | 試験受信と失敗処理 |
| 対応 | 担当者、調査記録、フォローアップ |

頻度はデータの重要性と対応要件から決め、全環境共通の周期を強制しない。保護範囲と費用も定期的に確認する。

## 2. 安全な試験

GuardDuty はサンプル finding を提供する。承認された隔離環境ではテスト表示のある finding で配信経路を確認する。実際の脅威検知精度を測る試験ではない。通知試験のために実攻撃は不要だ。

| 模擬試験 | 合格条件 |
| --- | --- |
| 正常 fixture | 意図しない事件に誤分類しない |
| 不審 fixture | 調査対象として記録 |
| 宛先障害 | 失敗を記録し復旧可能 |
| 収集停止 | 別の状態アラームを確認 |
| ロールバック | 承認済み旧版と試験結果を確認 |

## 3. ログ完全性と対応

CloudTrail ログファイル完全性検証は配信済みログの変更・削除の確認を支援する。digest の配信設定自体は検証実行ではない。保持、アクセス制御、定期検証が必要で、収集されなかった全操作を発見する機能でもない。

事件が発生したら影響を確認し証拠を保護する。担当者を決め承認された封じ込め・復旧を実施し正常機能を確認する。原因と改善策を記録して検知ルールを再検証する。承認なく広範な遮断や証拠削除を行う自動化は避ける。

## 4. 全8回を終えて

CloudTrail と GuardDuty、DB 資産、監査、アクセス分析、ノイズ、WAF、通知統合、運用確認を扱った。特定組織の実構成を再現しない架空の設計であり、本番完成品でも認証取得手順でもない。適用前にエンジンやサービスの対応範囲、費用、影響を確認する。

ツール数ではなく、**検証済みのシグナルが責任ある対応につながる程度**で評価する。

## 参考資料

- [AWS · Incident response - Security Pillar](https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/incident-response.html)
- [AWS · Generating sample findings in GuardDuty - Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/sample_findings.html)
- [AWS · Validating CloudTrail log file integrity - AWS CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-intro.html)
