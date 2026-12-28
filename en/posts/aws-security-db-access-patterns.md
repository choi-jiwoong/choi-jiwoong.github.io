---
layout: edition
locale: en
lang: en-US
original_url: /posts/aws-security-db-access-patterns/
permalink: /en/posts/aws-security-db-access-patterns/
title: "Distinguishing normal and suspicious database access"
description: "Separate human and service identities, network paths and bulk-read detection from their evidence limits."
date: 2026-11-26 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 4
categories: [Security]
tags: [AWS, RDS, IAM, DatabaseSecurity, LeastPrivilege]
---

> Written and published on 2026-12-28; the displayed date places this installment within the archive. All examples are independently designed for a fictional library, with no real organizational data or measurements. Official documentation checked on 2026-12-28.

A library employee viewing one reservation and a reporting service reading many catalog records may both be legitimate. Judging them by one SELECT count reduces alert quality.

## 1. Divide access into three layers

| Layer | Question |
| --- | --- |
| Authentication | Which identity logs in? |
| Network | Is the destination reached through an approved path? |
| Data authorization | Which operations on which tables or rows are allowed? |

RDS IAM database authentication supports IAM-based login tokens for supported engines and versions. It does not replace database-level grants. When administrators use Session Manager or similar tools, separately review network paths and database permissions. Do not assume session logging records every SQL statement carried through port forwarding.

## 2. Distinguish connections from read volume

Connection counts do not reveal returned rows. Combine audit SQL text, supported engine statistics, and application-level read/export audit events according to purpose. Aggregate or sampled performance metrics are not a complete per-user audit ledger.

In this fictional design, the library export service records returned rows and the approved scope. This is custom telemetry rather than a native database log.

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

These small arbitrary numbers explain the code, not production thresholds. One function cannot observe reads across every path.

## 3. Deployment checks

- Use purpose-specific, least-privilege service identities; do not share them with people.
- Link high-risk human actions with approval and individual identities where possible.
- Treat missing logs as a distinct evidence state, not normality.
- Review bulk reporting and exceptional human exports with different criteria.
- Check time bases and whether sessions can be correlated across the DB and application.

Fewer connection alerts do not prove that data access is controlled. Next we make alerts useful for investigation.

Python examples were run locally with the standard library. Filters and service settings were reviewed against documentation and statically; no AWS resources were created.

## References

- [AWS · IAM database authentication for MariaDB, MySQL, and PostgreSQL - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.IAMDBAuth.html)
- [AWS · Monitoring DB load with Amazon CloudWatch Database Insights on Amazon RDS - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PerfInsights.html)
- [AWS · AWS Systems Manager Session Manager - AWS Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html)
- [AWS · Enabling and disabling session logging](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-logging.html)
