---
layout: edition
locale: en
lang: en-US
original_url: /posts/aws-security-detection-baseline/
permalink: /en/posts/aws-security-detection-baseline/
title: "Where should AWS security detection begin?"
description: "Separate CloudTrail, GuardDuty, CIS checks and alert delivery, then design a verifiable baseline."
date: 2026-11-10 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 1
categories: [Security]
tags: [AWS, CloudTrail, CloudWatch, GuardDuty, CIS]
---

> Written and published on 2026-12-28; the displayed date places this installment within the archive. All examples are independently designed for a fictional library, with no real organizational data or measurements. Official documentation checked on 2026-12-28.

Imagine a library reservation system running on AWS. It must remain observable when an administrator changes a setting, even if the application keeps answering requests.

**Start by connecting protected assets to observable events, not by installing every detection product.**

## 1. Separate logs, rules and managed detection

| Layer | Responsibility | Check |
| --- | --- | --- |
| CloudTrail | AWS API activity | Accounts, Regions and event types |
| CloudWatch Logs | Search, filtering, metric transformation | Delivery, retention and access |
| CloudWatch Alarm | Metric-based notifications | Missing data and routing |
| GuardDuty | Managed threat detection and findings | Protection plans, Regions and coverage |
| Security Hub CSPM | Configuration checks against standards such as CIS | Version, controls and exceptions |

A trail delivers only events selected by its configuration to CloudWatch Logs. Distinguish management and data events; review scope and cost before enabling additional data events. GuardDuty foundational protection consumes its own data sources, so a customer trail or customer-managed VPC Flow Logs storage is not a prerequisite. Check additional protection plans separately.

The CIS AWS Foundations Benchmark is a configuration benchmark. Passing the controls supported by a particular Security Hub version does not ensure all attacks are detected. Record scope and evidence.

## 2. Start with a small detection rule

Consider failed log access in the fictional library. This educational pattern uses CloudWatch Logs JSON filter syntax.

```text
{ ($.eventSource = "logs.amazonaws.com") && ($.errorCode = "AccessDenied") }
```

These minimal fixtures are invented, not real logs. The first should match; the second should not.

```json
{"eventSource":"logs.amazonaws.com","errorCode":"AccessDenied"}
{"eventSource":"logs.amazonaws.com","eventName":"DescribeLogGroups"}
```

Transform matches into a metric, configure an alarm and verify delivery to its owner. Inspect samples for actual error-code and log-delivery formats first. This is not a complete CIS authorization-error rule.

## 3. Verification sequence before rollout

1. Check management-event coverage.
2. Separate raw archival storage from the relatively expensive short-term search path.
3. Prepare both matching and non-matching fixtures.
4. Exercise notification routing with test events, not arbitrary real permission changes.
5. Monitor collection health separately from the absence of security findings.

At larger scale, add normalization and analytical storage as in a SIEM. Building every component up front is different from proving the basic path works.

## 4. Next

Management API records cannot tell us what every database query did. Next, narrow the focus to credentials and backups.

[Background: SIEM introduction (Korean)](/posts/what-is-siem/)

## References

- [AWS · Sending events to CloudWatch Logs - AWS CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/send-cloudtrail-events-to-cloudwatch-logs.html)
- [AWS · What is Amazon GuardDuty? - Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html)
- [AWS · CIS AWS Foundations Benchmark in Security Hub CSPM - AWS Security Hub](https://docs.aws.amazon.com/securityhub/latest/userguide/cis-aws-foundations-benchmark.html)
- [AWS · Filter pattern syntax](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/FilterAndPatternSyntax.html)
