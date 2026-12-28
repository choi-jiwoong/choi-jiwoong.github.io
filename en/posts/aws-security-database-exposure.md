---
layout: edition
locale: en
lang: en-US
original_url: /posts/aws-security-database-exposure/
permalink: /en/posts/aws-security-database-exposure/
title: "Detecting signs of database exposure"
description: "Distinguish credential access, backup sharing, export and network changes from ordinary operations."
date: 2026-11-14 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 2
categories: [Security]
tags: [AWS, RDS, SecretsManager, CloudTrail, DataProtection]
---

> Written and published on 2026-12-28; the displayed date places this installment within the archive. All examples are independently designed for a fictional library, with no real organizational data or measurements. Official documentation checked on 2026-12-28.

Catalog data in a fictional library may be public, while reservation data must be protected. Watching web logins is insufficient; copies and access rights also matter.

**Access, movement and configuration changes are distinct events. One alert cannot prove exfiltration.**

## 1. Select signals for each asset

| Asset | Signal | Context needed |
| --- | --- | --- |
| DB credentials | Secrets Manager reads and version changes | Caller, authorized work and secret |
| Backups | RDS snapshot sharing and copying | Approved recipients, encryption and KMS rights |
| Analytical copies | Snapshot export to S3 | Purpose, destination permissions and subsequent access |
| Connection path | Public accessibility and security group changes | Approval and actual network reachability |

Secrets Manager records API calls through CloudTrail. A successful read is not evidence of a database login or data transfer. Conversely, the absence of failed requests does not establish safety.

Snapshot sharing differs from S3 export. Under supported conditions export produces Parquet data, not a snapshot directly restorable as an RDS database. Encrypted snapshot sharing also depends on KMS rights and engine restrictions.

## 2. Classify mock events

These normalized fixtures are educational, not native CloudTrail records. They contain no secret values.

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

Approval must come from a trusted change-management system and be verified. Do not trust an arbitrary label inside an event. Investigate again if actual scope differs from approval.

## 3. Combine detection and prevention

- Minimize permissions for backup and secret access.
- Restrict unnecessary public connectivity at the network layer.
- Keep credentials and real database rows out of logs.
- Include an event identifier, owner and approval record to verify.
- Preserve evidence and follow approved containment and recovery procedures for suspicious changes.

Automatic account blocking may interrupt legitimate services. Keep investigation separate from authorization to contain.

## 4. Verification scope

This is a design based on official documentation and a local classification example. No real credentials were retrieved, data exported or cloud resources changed. Next we look inside the database engine.

Python examples were run locally with the standard library. Filters and service settings were reviewed against documentation and statically; no AWS resources were created.

## References

- [AWS · Log AWS Secrets Manager events with AWS CloudTrail - AWS Secrets Manager](https://docs.aws.amazon.com/secretsmanager/latest/userguide/monitoring-cloudtrail.html)
- [AWS · Sharing a DB snapshot for Amazon RDS - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ShareSnapshot.html)
- [AWS · Working with a DB instance in a VPC - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_VPC.WorkingWithRDSInstanceinaVPC.html)
- [AWS · Exporting DB snapshot data to Amazon S3](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ExportSnapshot.html)
