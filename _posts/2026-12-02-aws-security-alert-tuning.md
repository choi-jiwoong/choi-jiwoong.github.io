---
title: "보안 경보가 너무 많으면 어떻게 해야 할까?"
description: "오탐 분류, 예외의 만료와 경보 전달 상태를 검증한다."
date: 2026-12-02 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 5
categories: [Security]
tags: [AWS, CloudWatch, GuardDuty, Alerting]
---

> 이 글은 2026-12-28에 작성·공개했으며, 연재 아카이브의 표시 날짜는 기존 글 사이에 배치했다. 모든 사례는 가상의 도서관을 바탕으로 독립적으로 구성했다. 실제 조직 정보나 실측 결과는 사용하지 않았다. 공식 문서 확인일: 2026-12-28.

가상의 도서관에서 승인된 장서 동기화가 반복된다. 같은 경보를 매번 검토하면 중요한 사건을 놓치기 쉽다. 그러나 서비스 전체의 경보를 끄면 탐지 범위도 달라진다.

**경보 수를 줄이는 것보다 먼저 조사 가치와 탐지 범위를 정의한다.**

## 1. 사건을 분류한다

| 유형 | 처리 |
| --- | --- |
| 승인된 정상 작업 | 승인 범위 확인 후 기록 |
| 잘못된 분류 | 파서와 규칙 수정 |
| 반복 이벤트 | 사건 그룹화, 원본 유지 |
| 근거 부족 | 추가 증거 확보 |

정상 작업을 정확히 탐지했다면 규칙의 기술적 오탐과는 다르다. 그룹화와 우선순위 조정으로도 알림 피로를 줄일 수 있다.

## 2. 예외 조건을 좁게 둔다

다음은 승인 및 예외 유효기간 확인이 선행됐다고 가정한 모의 로직이다.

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

실제 환경에서는 신뢰할 수 있는 주체 식별자, 대상 리소스, 승인 범위, 만료 시각까지 확인한다. 표시 이름의 일부가 같다는 사실은 권한 검증이 아니다. 코드는 승인 원천과 기록 저장을 생략했다.

GuardDuty suppression rule은 일치하는 finding을 자동 archive하는 기능이다. 채팅 알림만 줄이는 것과 다르므로 적용 전 조사와 통제에 미치는 영향을 확인한다.

## 3. 경보가 없으면 정상인가?

CloudWatch는 메트릭 누락을 어떻게 처리할지 설정할 수 있다. 사건이 발생할 때만 보고되는 지표와 계속 보고해야 하는 상태 지표는 다르게 판단해야 한다. 로그 수집, 규칙 실행, 알림 전송의 상태를 독립적으로 확인한다.

## 4. 변경의 완료 조건

변경 사유, 예외 기간, 정상·이상 fixture, 예상 영향과 되돌리기 방법을 관리한다. 경보 수뿐 아니라 조사 가능한 경보의 비율과 확인 시간을 본다. 위 코드의 로컬 동작만 검증했으며 운영 경보나 통계는 사용하지 않았다.

[Detection as Code로 규칙을 관리하는 방법](/posts/detection-as-code-siem-rules-git/)

Python 예제는 표준 라이브러리로 로컬 실행했다. 필터·서비스 설정은 문서 및 정적 검토에 한정하며 AWS 리소스를 생성하지 않았다.

## 참고자료

- [AWS · Using Amazon CloudWatch alarms - Amazon CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html)
- [AWS · Suppression rules in GuardDuty - Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/findings_suppression-rule.html)
- [AWS · Configuring how CloudWatch alarms treat missing data](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarms-and-missing-data.html)
