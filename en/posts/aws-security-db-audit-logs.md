---
layout: edition
locale: en
lang: en-US
original_url: /posts/aws-security-db-audit-logs/
permalink: /en/posts/aws-security-db-audit-logs/
title: "What should database audit logs record?"
description: "Distinguish connection, DDL, DCL and DML auditing, sensitive log protection and retention."
date: 2026-11-20 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 3
categories: [Security]
tags: [AWS, RDS, MySQL, Audit, CloudWatch]
---

> Written and published on 2026-12-28; the displayed date places this installment within the archive. All examples are independently designed for a fictional library, with no real organizational data or measurements. Official documentation checked on 2026-12-28.

If the catalog schema changes, a library should be able to explain who did what. AWS management API records differ from SQL activity, so database-specific auditing may be needed.

## 1. Do not collect every SQL statement by default

| Category | Examples | Question |
| --- | --- | --- |
| CONNECT | Successful/failed connections and disconnects | Who accessed the database? |
| DDL | CREATE, ALTER, DROP | Did the schema change? |
| DCL | GRANT, REVOKE | Did privileges change? |
| DML | SELECT, INSERT, UPDATE | What data operations occurred? |

RDS for MySQL has an option based on the MariaDB Audit Plugin. Its documented `SERVER_AUDIT_EVENTS` choices include `CONNECT`, `QUERY_DDL`, `QUERY_DCL` and `QUERY_DML`. For Aurora or PostgreSQL, check engine-specific capabilities rather than copying these settings.

## 2. Mock audit policy

This design note describes the distinction between authorized changes in a fictional library. It is not Terraform or an AWS API request.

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

Check supported versions, option groups, log output and CloudWatch export. RDS log rotation and CloudWatch Logs retention are separate lifecycles. Determine deletion policy from audit purpose, cost, applicable legal requirements and investigation needs. This event selection does not record all SELECT statements; it alone cannot support bulk-read detection.

## 3. Protect audit logs themselves

SQL text can contain sensitive values. Do not assume auditing tools mask every statement form. Privilege changes and failed operations may handle inputs differently depending on the engine and version.

Restrict raw access. Send only necessary fields to notifications. The following allowlisted projection omits the entire SQL statement.

```python
def notification(event):
    return {k: event[k] for k in ("actor", "operation", "result")}
```

Even if the mock object has a `statement` field, it will not appear in the result. This minimizes a separate notification payload; it does not mask or anonymize the original log. Do not disclose user identifiers in public channels either.

## 4. Verification checklist

In an isolated test environment, compare expected successful connections, failures, authorized schema and privilege changes with recorded events. Do not test hazardous changes on operational databases. For DDL, check parser accuracy, multiple statements and approval context, not just keywords. Verify that delivery interruptions are visible.

This is an educational design; no plugin was installed and no database changed. Next we examine what evidence is needed for read-activity detection.

Python examples were run locally with the standard library. Filters and service settings were reviewed against documentation and statically; no AWS resources were created.

## References

- [AWS · MariaDB Audit Plugin support for MySQL - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Appendix.MySQL.Options.AuditPlugin.html)
- [AWS · Overview of RDS for MySQL database logs - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_LogAccess.MySQL.LogFileSize.html)
- [AWS · Working with log groups and log streams - Amazon CloudWatch Logs](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Working-with-log-groups-and-streams.html)
