---
layout: edition
locale: ja
lang: ja-JP
original_url: /posts/aws-security-database-exposure/
permalink: /ja/posts/aws-security-database-exposure/
title: "データベース流出の兆候をどう検知するか"
description: "認証情報アクセス、バックアップ共有・エクスポート、ネットワーク変更を区別して判断する。"
date: 2026-11-14 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 2
categories: [Security]
tags: [AWS, RDS, SecretsManager, CloudTrail, DataProtection]
---

> 2026-12-28 に執筆・公開し、表示日は既存のアーカイブの空白に配置した。すべて架空の図書館を題材とした独自例であり、実組織の情報や実測結果は使用していない。公式文書確認日：2026-12-28。

架空の図書館では蔵書情報が公開情報でも予約者情報は保護する必要がある。Web ログインだけでなくデータのコピーとアクセス権も観察する。

**アクセス、移動、設定変更は異なるイベントだ。一つの通知で流出を確定できない。**

## 1. 資産ごとにシグナルを選ぶ

| 資産 | 観測対象 | 判断に必要な情報 |
| --- | --- | --- |
| DB 認証情報 | Secrets Manager の参照・バージョン変更 | 呼び出し主体、承認作業、対象 |
| バックアップ | RDS スナップショット共有・コピー | 承認された共有先、暗号化、KMS 権限 |
| 分析用コピー | S3 へのスナップショット export | 目的、保存先権限、後続アクセス |
| 接続経路 | 公開アクセス設定・セキュリティグループ変更 | 承認、実際のネットワーク到達性 |

Secrets Manager の API 操作は CloudTrail に記録される。参照成功は DB ログインやデータ移動の証拠ではない。失敗記録がなくても安全とは限らない。

スナップショット共有と S3 export は別機能だ。対応条件下で export は Parquet データを生成し、RDS スナップショットのように直接復元できるわけではない。暗号化された共有も KMS 権限とエンジンの制約を確認する。

## 2. 模擬イベントの分類

次は CloudTrail 原本ではなく、教育用の正規化 fixture だ。秘密値を含まない。

```python
def triage(event):
    if event["kind"] == "secret_read":
        return "review" if not event["approved"] else "record"
    if event["kind"] in {"backup_share", "snapshot_export"}:
        return "review" if not event["approved"] else "record"
    return "investigate"

assert triage({"kind": "secret_read", "approved": True}) == "record"
assert triage({"kind": "backup_share", "approved": False}) == "review"
```

承認情報は信頼できる変更管理システムから取得し検証する。イベント内のラベルをそのまま信用しない。承認と実際の範囲が異なれば再調査する。

## 3. 検知と予防を組み合わせる

- バックアップと認証情報への権限を最小化する。
- 不要な公開接続をネットワークで制限する。
- ログに秘密値や実データの行を入れない。
- 通知にはイベント識別子、担当者、確認すべき承認記録を含める。
- 不審な変更では証拠を保全し、承認された封じ込めと復旧手順に従う。

自動的なアカウント遮断は正常サービスも停止させ得る。調査と封じ込めの承認条件を分ける。

## 4. 検証範囲

公式文書とローカル分類例に基づく設計であり、実際の認証情報取得、データ反出、クラウド変更は行っていない。次回は DB エンジン内部の監査を見る。

Python 例は標準ライブラリでローカル実行した。フィルターとサービス設定は文書・静的確認のみで、AWS リソースは作成していない。

## 参考資料

- [AWS · Log AWS Secrets Manager events with AWS CloudTrail - AWS Secrets Manager](https://docs.aws.amazon.com/secretsmanager/latest/userguide/monitoring-cloudtrail.html)
- [AWS · Sharing a DB snapshot for Amazon RDS - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ShareSnapshot.html)
- [AWS · Working with a DB instance in a VPC - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_VPC.WorkingWithRDSInstanceinaVPC.html)
- [AWS · Exporting DB snapshot data to Amazon S3](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ExportSnapshot.html)
