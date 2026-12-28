---
title: "AWS 보안 탐지 체계는 어디서부터 구축할까?"
description: "CloudTrail과 GuardDuty의 역할을 나누고 로그 수집, CIS 점검, 경보 전달을 검증하는 출발점을 설계한다."
date: 2026-11-10 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 1
categories: [Security]
tags: [AWS, CloudTrail, CloudWatch, GuardDuty, CIS]
---

> 이 글은 2026-12-28에 작성·공개했으며, 연재 아카이브의 표시 날짜는 기존 글 사이에 배치했다. 모든 사례는 가상의 도서관을 바탕으로 독립적으로 구성했다. 실제 조직 정보나 실측 결과는 사용하지 않았다. 공식 문서 확인일: 2026-12-28.

도서관의 대출 예약 시스템이 AWS에서 동작한다고 가정하자. 관리자가 설정을 바꾸면 시스템에는 어떤 기록이 남을까? 서비스가 정상 응답하더라도 권한 변경이나 로그 중단을 알아차릴 수 있어야 한다.

**첫 단계는 탐지 제품을 모두 설치하는 것이 아니라 보호 대상과 관측 가능한 사건을 연결하는 것이다.**

## 1. 로그, 규칙, 관리형 탐지를 분리한다

| 계층 | 역할 | 확인할 사항 |
| --- | --- | --- |
| CloudTrail | AWS API 활동 기록 | 대상 계정·리전·이벤트 종류 |
| CloudWatch Logs | 로그 검색·필터·지표 변환 | 전달 지연, 보존, 접근 권한 |
| CloudWatch Alarm | 지표 상태에 따른 알림 | 누락 데이터 처리, 전달 경로 |
| GuardDuty | 관리형 위협 탐지와 finding | 보호 계획·지원 리전·탐지 범위 |
| Security Hub CSPM | CIS 등 기준에 대한 설정 점검 | 적용 버전, 통제 상태와 예외 |

CloudTrail trail이 수집하는 이벤트만 그 trail의 CloudWatch Logs 전달 대상이 된다. 관리 이벤트와 데이터 이벤트를 구분하고 필요한 데이터 이벤트는 비용과 범위를 검토한다. GuardDuty의 기본 보호는 자체 데이터 소스를 사용하므로 사용자 trail 또는 VPC Flow Logs 저장 설정을 선행 조건으로 단정할 필요가 없다. 추가 보호 계획은 별도로 확인한다.

CIS AWS Foundations Benchmark는 점검 기준이다. Security Hub의 특정 버전에서 통과했다고 모든 공격이 탐지되는 것은 아니다. 통제의 적용 범위와 증거를 남기자.

## 2. 첫 탐지 규칙을 작게 만든다

도서관 관리 계정의 실패한 로그 조회를 예로 든다. 아래는 CloudWatch Logs JSON 필터 문법을 참고한 교육용 규칙이다.

```text
{ ($.eventSource = "logs.amazonaws.com") && ($.errorCode = "AccessDenied") }
```

아래는 실제 로그가 아닌 최소 fixture다. 규칙은 첫 줄을 선택하고 둘째 줄을 제외해야 한다.

```json
{"eventSource":"logs.amazonaws.com","errorCode":"AccessDenied"}
{"eventSource":"logs.amazonaws.com","eventName":"DescribeLogGroups"}
```

필터를 지표로 변환한 뒤 경보를 만들고, 담당자가 수신하는지 확인한다. 실제 CloudTrail의 오류 코드 표현과 로그 전달 형태는 먼저 표본으로 확인해야 한다. 이 예제는 모든 권한 오류를 포괄하는 CIS 규칙이 아니다.

## 3. 배포 전 확인 순서

1. 관리 이벤트가 필요한 범위에서 수집되는지 확인한다.
2. 보관용 원본과 단기 탐지용 상대적으로 비용이 높은 검색 경로를 구분한다.
3. 필터의 정상·이상 fixture를 함께 작성한다.
4. 임의의 실제 권한 변경 대신 검증용 이벤트로 알림 라우팅을 시험한다.
5. 로그가 끊긴 상태를 정상적인 무경보와 구분하는 별도 상태 지표를 둔다.

운영 규모가 커지면 기존 SIEM 설계처럼 정규화와 분석 저장소를 추가할 수 있다. 처음부터 전부 구축하는 것과 기본 경로의 완결성을 확인하는 것은 다른 문제다.

## 4. 다음 편으로

관리 API 기록만으로 실제 데이터베이스 쿼리의 내용을 알 수는 없다. 다음 편에서는 비밀 정보와 백업이라는 보호 대상으로 시선을 좁힌다.

[기존 SIEM 소개](/posts/what-is-siem/)

## 참고자료

- [AWS · Sending events to CloudWatch Logs - AWS CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/send-cloudtrail-events-to-cloudwatch-logs.html)
- [AWS · What is Amazon GuardDuty? - Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html)
- [AWS · CIS AWS Foundations Benchmark in Security Hub CSPM - AWS Security Hub](https://docs.aws.amazon.com/securityhub/latest/userguide/cis-aws-foundations-benchmark.html)
- [AWS · Filter pattern syntax](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/FilterAndPatternSyntax.html)
