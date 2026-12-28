---
title: "정상적인 DB 접속과 비정상적인 접근 구분하기"
description: "사람·서비스 계정, 접속 경로, 대량 읽기 탐지와 집계 데이터의 한계를 다룬다."
date: 2026-11-26 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 4
categories: [Security]
tags: [AWS, RDS, IAM, DatabaseSecurity, LeastPrivilege]
---

> 이 글은 2026-12-28에 작성·공개했으며, 연재 아카이브의 표시 날짜는 기존 글 사이에 배치했다. 모든 사례는 가상의 도서관을 바탕으로 독립적으로 구성했다. 실제 조직 정보나 실측 결과는 사용하지 않았다. 공식 문서 확인일: 2026-12-28.

도서관 직원이 예약 내역 한 건을 확인하는 것과 통계 서비스가 여러 장서를 읽는 것은 정상이라도 활동 패턴이 다르다. 같은 SELECT 횟수로 둘을 판단하면 경보의 품질이 낮아진다.

## 1. 접근을 세 층으로 나눈다

| 층 | 질문 |
| --- | --- |
| 인증 | 어떤 식별자가 로그인하는가? |
| 네트워크 | 허용된 경로로 도달하는가? |
| 데이터 권한 | 어떤 테이블과 행에 어떤 작업을 할 수 있는가? |

RDS IAM DB 인증은 지원 엔진과 버전에서 IAM 기반 인증 토큰으로 로그인할 수 있게 한다. DB 내부 권한 부여의 대체는 아니다. 시스템 관리자 접근에 Session Manager 등을 사용할 때도 네트워크 경로 및 DB 권한을 별도로 검토한다. 세션 로깅이 포트 포워딩을 통해 전달되는 SQL 전체를 기록한다고 가정해서는 안 된다.

## 2. 접속과 읽기량을 구분한다

성공 연결 횟수를 알아도 몇 행이 반환됐는지는 알 수 없다. DB 감사 SQL 텍스트, 지원되는 엔진 통계, 애플리케이션의 조회·내보내기 감사 이벤트를 목적에 따라 조합한다. 성능 모니터링의 집계·샘플 지표는 완전한 사용자별 감사 원장이 아니다.

가상 도서관의 설계 예에서는 예약 내보내기 서비스가 반환된 행 수와 승인된 업무 범위를 기록한다고 가정한다. 이 값은 실제 DB 로그가 아니라 별도로 개발한 관측 데이터다.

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

숫자는 코드 동작을 설명하기 위한 작은 임의 값이다. 운영 임계값이 아니며, 여러 경로로 이루어지는 읽기를 이 함수 하나로 파악할 수 없다.

## 3. 적용할 때 체크할 것

- 서비스 계정은 목적별 최소 권한을 사용하고 사람이 공유하지 않도록 한다.
- 사람의 고위험 작업은 승인과 개인 식별을 가능한 범위에서 연계한다.
- 누락되는 로그를 정상으로 보지 않는다. 근거 없음은 별도 상태다.
- 통계용 대량 처리와 사람의 예외적 내보내기는 다른 기준으로 검토한다.
- DB와 애플리케이션의 시간 기준 및 세션 연결 가능성을 확인한다.

접속 경보가 줄었다고 데이터 접근까지 통제됐다고 결론 내리지 않는다. 다음 편에서는 탐지 후 조사 가능한 경보를 만드는 방법을 다룬다.

Python 예제는 표준 라이브러리로 로컬 실행했다. 필터·서비스 설정은 문서 및 정적 검토에 한정하며 AWS 리소스를 생성하지 않았다.

## 참고자료

- [AWS · IAM database authentication for MariaDB, MySQL, and PostgreSQL - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.IAMDBAuth.html)
- [AWS · Monitoring DB load with Amazon CloudWatch Database Insights on Amazon RDS - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PerfInsights.html)
- [AWS · AWS Systems Manager Session Manager - AWS Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html)
- [AWS · Enabling and disabling session logging](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-logging.html)
