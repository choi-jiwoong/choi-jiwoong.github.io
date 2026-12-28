---
layout: edition
locale: en
lang: en-US
original_url: /posts/aws-security-waf-sqli-defense/
permalink: /en/posts/aws-security-waf-sqli-defense/
title: "How does AWS WAF defend against SQL injection?"
description: "Separate managed rules, log analysis and parameterized queries."
date: 2026-12-08 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 6
categories: [Security]
tags: [AWS, WAF, SQLInjection, OWASP, ApplicationSecurity]
---

> Written and published on 2026-12-28; the displayed date places this installment within the archive. All examples are independently designed for a fictional library, with no real organizational data or measurements. Official documentation checked on 2026-12-28.

The fictional library searches by book title. Concatenating input into SQL can change the query structure. Installing a WAF does not fix backend code.

## 1. Separate defense layers

| Layer | Role |
| --- | --- |
| AWS WAF | Observe and block dangerous HTTP request patterns |
| Application | Treat input as values and enforce authorization and business rules |
| Database | Least privilege and access control |
| Audit | Collect limited investigative evidence |

The AWS managed group `AWSManagedRulesSQLiRuleSet` inspects SQL injection-related patterns. Inspected request parts, size limits, version and configuration affect coverage. Fix vulnerabilities independently.

## 2. Library search

Create a tiny independent example using Python's in-memory SQLite.

```python
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE books (title TEXT)")
db.executemany("INSERT INTO books VALUES (?)",
               [("Cloud guide",), ("Library guide",)])

def search(title):
    return db.execute(
        "SELECT title FROM books WHERE title = ?", (title,)
    ).fetchall()

assert search("Cloud guide") == [("Cloud guide",)]
assert search("Unknown title") == []
```

Binding separates values from SQL syntax. SQLite's `?` may differ in other drivers. Use allowlists for dynamic column or sort names. This example does not guarantee overall application security.

## 3. Managed rule rollout

1. Design the needed rule groups and priorities in the web ACL.
2. Verify normal behavior in isolation, observing impact in Count where appropriate.
3. Design sensitive-field handling, retention and log access.
4. Roll out gradually after approval and check legitimate request impact.
5. Link suspicious incidents to developers reviewing code and privileges.

Inspect action, terminating rule and request category together. Block counts are neither successful attack counts nor incident counts. Unblocked requests are not necessarily safe.

## 4. Verification limit

Only local SQLite searches for present and absent titles were checked. No WAF creation, attack requests or vulnerability tests occurred. Operational closure requires application remediation and normal-function tests.

Python examples were run locally with the standard library. Filters and service settings were reviewed against documentation and statically; no AWS resources were created.

## References

- [AWS · Use-case specific rule groups](https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-use-case.html)
- [AWS · Logging AWS WAF protection pack (web ACL) traffic - AWS WAF, AWS Firewall Manager, and AWS Shield Advanced](https://docs.aws.amazon.com/waf/latest/developerguide/logging.html)
- [OWASP · SQL Injection Prevention - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
