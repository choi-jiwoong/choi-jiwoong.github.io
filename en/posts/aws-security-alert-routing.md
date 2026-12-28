---
layout: edition
locale: en
lang: en-US
original_url: /posts/aws-security-alert-routing/
permalink: /en/posts/aws-security-alert-routing/
title: "Unifying security alerts into one response channel"
description: "Design an incident format, ownership, deduplication and delivery failure handling."
date: 2026-12-14 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 7
categories: [Security]
tags: [AWS, EventBridge, GuardDuty, Alertmanager, IncidentResponse]
---

> Written and published on 2026-12-28; the displayed date places this installment within the archive. All examples are independently designed for a fictional library, with no real organizational data or measurements. Official documentation checked on 2026-12-28.

CloudWatch alarms and GuardDuty findings arrive in different formats. In a fictional library, responders may struggle to determine whether they belong to one incident. **Unification defines a common format and ownership.**

## 1. Logical architecture

```mermaid
flowchart TD
    A["CloudWatch alarm"] --> B["EventBridge"]
    G["GuardDuty finding"] --> B
    B --> C["Validate and normalize"]
    C --> D["Incident store"]
    D --> E["Alertmanager or notification router"]
    E --> F["Owner"]
    B --> X["Delivery failure storage"]
```

GuardDuty delivers finding-related events to EventBridge. CloudWatch alarm state changes can also be consumed. Map severity and states explicitly because semantics differ.

## 2. Common schema

This is an educational example, not native GuardDuty or Alertmanager API payload.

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

A real integration manages trusted source identifiers, observation time and restricted resource references. Do not send secrets, rows or full raw events in notifications.

Group duplicates into one incident without discarding new observations or state changes. Alertmanager supports grouping, routing, inhibition and silences; it is not a persistent incident or investigation ledger.

## 3. Handle delivery failure

EventBridge target delivery may retry. Configure a target DLQ where needed; it covers failure at that target rather than downstream success. Separate adapter persistence from delivery and use an idempotent key. Confirm intended receipt beyond an HTTP response.

## 4. Test matrix

| Mock condition | Expected action |
| --- | --- |
| New incident | Store and route |
| Replayed event | Avoid duplicate sends |
| State change | Update incident |
| Destination failure | Record, retry and use DLQ where needed |
| Invalid input | Reject without exposing raw sensitive data |

Only design and static review were performed. No notifications were sent to AWS, Alertmanager or chat channels.

## References

- [AWS · Processing GuardDuty findings with Amazon EventBridge - Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings_eventbridge.html)
- [AWS · Using dead-letter queues to process undelivered events in EventBridge - Amazon EventBridge](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-dlq.html)
- [Prometheus · Configuration | Prometheus](https://prometheus.io/docs/alerting/latest/configuration/)
- [AWS · Alarm events and EventBridge](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch-and-eventbridge.html)
