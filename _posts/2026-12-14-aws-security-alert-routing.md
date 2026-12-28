---
title: "여러 보안 경보를 하나의 채널로 통합하기"
description: "사건 형식과 담당자, 중복·전달 실패 관리를 설계한다."
date: 2026-12-14 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 7
categories: [Security]
tags: [AWS, EventBridge, GuardDuty, Alertmanager, IncidentResponse]
---

> 이 글은 2026-12-28에 작성·공개했으며, 연재 아카이브의 표시 날짜는 기존 글 사이에 배치했다. 모든 사례는 가상의 도서관을 바탕으로 독립적으로 구성했다. 실제 조직 정보나 실측 결과는 사용하지 않았다. 공식 문서 확인일: 2026-12-28.

도서관의 CloudWatch 경보와 GuardDuty finding이 서로 다른 모양으로 도착하면 한 사건인지 판단하기 어렵다. **통합은 공통 사건 형식과 책임을 정하는 일이다.**

## 1. 논리적 아키텍처

```mermaid
flowchart TD
    A["CloudWatch 경보"] --> B["EventBridge"]
    G["GuardDuty finding"] --> B
    B --> C["검증·정규화"]
    C --> D["사건 저장소"]
    D --> E["Alertmanager 또는 알림 라우터"]
    E --> F["담당자"]
    B --> X["전달 실패 보관"]
```

GuardDuty finding 관련 이벤트가 EventBridge에 전달된다. CloudWatch 경보의 상태 변경 이벤트도 활용할 수 있다. 의미가 다르므로 severity와 상태 변환을 명확하게 정의한다.

## 2. 공통 스키마

실제 GuardDuty 원본이나 Alertmanager API payload가 아닌 교육용 예다.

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

실제 연동에서는 신뢰 가능한 원본 식별자, 관측 시각, 제한된 리소스 참조를 관리한다. 비밀번호, 데이터 행, 원본 전체를 알림에 넣지 않는다.

중복 이벤트를 같은 사건으로 묶되 새로운 관측이나 상태 변경을 버리지 않는다. Alertmanager는 grouping, routing, inhibition, silence를 지원하지만 영속 사건 저장소나 조사 기록 서비스는 아니다.

## 3. 전달 실패 처리

EventBridge 대상 전달은 재시도될 수 있다. 필요한 경우 대상 DLQ를 둔다. DLQ는 해당 대상까지의 실패를 다루므로 다운스트림 성공까지 보장하지 않는다. 어댑터의 기록과 전송을 구별하고 멱등성 있는 키를 사용한다. HTTP 응답 외에도 실제 목적지 수신 여부를 확인한다.

## 4. 시험표

| 모의 상황 | 기대 동작 |
| --- | --- |
| 새 사건 | 저장 및 전달 |
| 동일 이벤트 다시 도착 | 중복 전송 방지 |
| 상태 변경 | 기존 사건 갱신 |
| 목적지 장애 | 실패 기록, 재시도, 필요시 DLQ |
| 잘못된 입력 | 거부, 민감 원문 비공개 |

이 예제는 설계·정적 검토만 수행했다. AWS, Alertmanager, 채팅 채널에 실제 알림을 전송하지 않았다.

## 참고자료

- [AWS · Processing GuardDuty findings with Amazon EventBridge - Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings_eventbridge.html)
- [AWS · Using dead-letter queues to process undelivered events in EventBridge - Amazon EventBridge](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-dlq.html)
- [Prometheus · Configuration | Prometheus](https://prometheus.io/docs/alerting/latest/configuration/)
- [AWS · Alarm events and EventBridge](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch-and-eventbridge.html)
