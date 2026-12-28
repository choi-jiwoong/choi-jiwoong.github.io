---
layout: edition
locale: en
lang: en-US
original_url: /posts/aws-security-alert-tuning/
permalink: /en/posts/aws-security-alert-tuning/
title: "How should noisy security alerts be tuned?"
description: "Classify false positives, expire exceptions and verify delivery."
date: 2026-12-02 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 5
categories: [Security]
tags: [AWS, CloudWatch, GuardDuty, Alerting]
---

> Written and published on 2026-12-28; the displayed date places this installment within the archive. All examples are independently designed for a fictional library, with no real organizational data or measurements. Official documentation checked on 2026-12-28.

Repeated authorized catalog synchronization in a fictional library can produce alert fatigue. But muting an entire service also changes detection coverage.

**Define investigation value and intended coverage before optimizing alert counts.**

## 1. Classify events

| Type | Treatment |
| --- | --- |
| Authorized activity | Verify scope and record |
| Misclassification | Repair parser and rule |
| Repeated events | Group incidents, retain originals |
| Missing evidence | Gather context |

Correctly detecting legitimate activity is not necessarily a technical false positive. Grouping and reprioritizing can reduce noise.

## 2. Keep exceptions narrow

This mock assumes approval and expiry have already been verified.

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

In production verify trusted identity, target resource, approval scope and expiry. Matching part of a display name is not authorization. The code omits the approval source and persistence.

GuardDuty suppression rules automatically archive matching findings. This differs from muting chat notifications; assess impact on investigations and controls first.

## 3. Does silence mean health?

CloudWatch allows configuration of missing metric data handling. Metrics emitted only on an event and continually reported health metrics require different handling. Check collection, rule execution and delivery independently.

## 4. Completion criteria

Record the rationale, exception lifetime, benign and suspicious fixtures, anticipated impact and rollback. Measure actionable alert share and acknowledgment time along with count. Only the local code was verified; no operational alerts or statistics were used.

[Managing rules as code (Korean)](/posts/detection-as-code-siem-rules-git/)

Python examples were run locally with the standard library. Filters and service settings were reviewed against documentation and statically; no AWS resources were created.

## References

- [AWS · Using Amazon CloudWatch alarms - Amazon CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html)
- [AWS · Suppression rules in GuardDuty - Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/findings_suppression-rule.html)
- [AWS · Configuring how CloudWatch alarms treat missing data](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarms-and-missing-data.html)
