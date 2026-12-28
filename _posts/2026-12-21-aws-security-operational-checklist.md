---
title: "보안 시스템을 구축한 뒤에는 무엇을 해야 할까?"
description: "수집·탐지·전달·대응의 점검, 로그 무결성, 안전한 훈련으로 연재를 마무리한다."
date: 2026-12-21 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 8
categories: [Security]
tags: [AWS, SecurityOperations, IncidentResponse, GuardDuty, CloudTrail]
---

> 이 글은 2026-12-28에 작성·공개했으며, 연재 아카이브의 표시 날짜는 기존 글 사이에 배치했다. 모든 사례는 가상의 도서관을 바탕으로 독립적으로 구성했다. 실제 조직 정보나 실측 결과는 사용하지 않았다. 공식 문서 확인일: 2026-12-28.

도서관의 보안 경보가 한 번도 울리지 않았다면 성공일까? 사건이 없었을 수도 있고 수집이나 전달이 끊겼을 수도 있다.

**완료 기준은 도구 활성화가 아니라 수집·탐지·대응이 반복적으로 검증 가능한 상태다.**

## 1. 네 가지 운영 점검

| 영역 | 증거 |
| --- | --- |
| 수집 | 소스별 최신 이벤트와 수집 상태 |
| 탐지 | 정상·이상 fixture 결과 |
| 전달 | 시험 알림 수신과 실패 처리 |
| 대응 | 담당자, 조사 기록, 후속 조치 |

점검 주기는 데이터 중요도와 대응 요구사항을 기준으로 결정한다. 모든 환경에 동일한 주기를 강제하지 않는다. 보호 계획의 범위와 비용도 재검토한다.

## 2. 안전한 테스트

GuardDuty는 sample finding 기능을 제공한다. 승인된 격리 환경에서는 테스트 표시 finding으로 전달 경로를 확인할 수 있다. 실제 위협 탐지 정확도를 측정하는 실험은 아니다. 경보 시험을 위해 실제 공격을 발생시킬 필요는 없다.

| 모의 시험 | 통과 조건 |
| --- | --- |
| 정상 fixture | 의도하지 않은 사건으로 분류되지 않음 |
| 의심 fixture | 조사 대상으로 기록 |
| 알림 목적지 장애 | 실패 기록과 복구 가능 |
| 수집 중단 | 별도 상태 경보 확인 |
| 룰 되돌리기 | 승인된 이전 버전과 시험 결과 확인 |

## 3. 로그 무결성과 대응

CloudTrail 로그 파일 무결성 검증은 전달된 로그의 변경·삭제 여부 확인을 돕는다. digest 전달 설정 자체가 검증을 수행하는 것은 아니다. 보존, 접근 제어, 정기 검증이 필요하며 수집되지 않은 행위를 모두 알아내는 기능도 아니다.

사건이 발생하면 영향 범위를 확인하고 근거를 보호한다. 담당자에게 연결하고 승인된 격리·복구 후 정상 기능을 확인한다. 원인과 개선책을 기록하고 탐지 규칙을 재검증한다. 자동화가 승인 없이 넓은 범위의 차단이나 증거 삭제를 수행하지 않도록 한다.

## 4. 여덟 편을 마무리하며

CloudTrail과 GuardDuty부터 DB 보호 대상, 감사, 접근 분석, 오탐, WAF, 통합 알림, 운영 확인까지 다뤘다. 특정 조직의 실제 구성을 재현하지 않는 가상의 설계이며 완성된 운영 솔루션이나 인증 취득 절차가 아니다. 실제 적용 전 엔진과 서비스 지원 범위, 비용 및 영향을 확인한다.

보안은 도구 수가 아니라 **검증된 신호가 책임 있는 대응으로 이어지는 정도**로 평가해야 한다.

## 참고자료

- [AWS · Incident response - Security Pillar](https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/incident-response.html)
- [AWS · Generating sample findings in GuardDuty - Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/sample_findings.html)
- [AWS · Validating CloudTrail log file integrity - AWS CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-intro.html)
