---
title: "데이터베이스 감사 로그에는 무엇을 기록해야 할까?"
description: "접속·DDL·DCL·DML 기록의 목적과 비용, 민감 로그 보호 및 보존 정책을 구분한다."
date: 2026-11-20 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 3
categories: [Security]
tags: [AWS, RDS, MySQL, Audit, CloudWatch]
---

> 이 글은 2026-12-28에 작성·공개했으며, 연재 아카이브의 표시 날짜는 기존 글 사이에 배치했다. 모든 사례는 가상의 도서관을 바탕으로 독립적으로 구성했다. 실제 조직 정보나 실측 결과는 사용하지 않았다. 공식 문서 확인일: 2026-12-28.

예약 시스템의 장서 테이블이 변경됐다면 누가 어떤 작업을 했는지 설명할 수 있어야 한다. API 관리 로그와 SQL 실행 기록은 서로 다르므로 RDS 감사 기능이 필요할 수 있다.

## 1. 처음부터 모든 SQL을 수집하지 않는다

| 분류 | 예 | 필요한 질문 |
| --- | --- | --- |
| CONNECT | 성공·실패·연결 종료 | 누가 접근했는가 |
| DDL | CREATE, ALTER, DROP | 구조가 바뀌었는가 |
| DCL | GRANT, REVOKE | 권한이 바뀌었는가 |
| DML | SELECT, INSERT, UPDATE | 어떤 데이터 작업을 했는가 |

RDS for MySQL은 MariaDB Audit Plugin 기반 옵션을 제공한다. 공식 문서의 `SERVER_AUDIT_EVENTS`에는 `CONNECT`, `QUERY_DDL`, `QUERY_DCL`, `QUERY_DML` 등의 선택지가 있다. Aurora나 PostgreSQL은 동일한 설정을 복사하지 말고 엔진별 기능을 확인한다.

## 2. 모의 감사 정책

가상의 도서관에서 승인된 변경 작업을 구분하기 위한 설계 메모다. 그대로 적용하는 Terraform 또는 AWS API 요청은 아니다.

```yaml
audit_policy:
  engine: mysql
  events:
    - CONNECT
    - QUERY_DDL
    - QUERY_DCL
  retention: "review-required"
  restricted_raw_access: true
```

지원 버전과 옵션 그룹, 로그 출력 설정, CloudWatch export 여부를 확인한다. RDS 자체 로그 회전 정책과 CloudWatch Logs 보존 설정은 별개의 수명주기다. 삭제 정책은 감사 목적·보관 비용·법적 요구·조사 기간을 기준으로 결정한다. 위 이벤트 조합은 모든 SELECT를 기록하지 않으므로 대량 읽기 탐지의 근거가 충분하지 않다.

## 3. 감사 로그도 보호해야 한다

SQL 문장 안에 민감 값이 섞일 수 있다. 감사 도구가 모든 종류의 구문을 마스킹한다고 가정하지 않는다. 특히 권한 변경 작업과 실패 기록은 입력값 처리 특성이 엔진 및 버전에 따라 다를 수 있다.

원본에 대한 접근 권한을 제한하고 일반 알림에는 최소 필드만 전달한다. 아래와 같은 allowlist 방식의 투영은 SQL 문자열 전체를 제거하는 예다.

```python
def notification(event):
    return {k: event[k] for k in ("actor", "operation", "result")}
```

모의 객체에 `statement`가 있더라도 위 결과에는 들어가지 않는다. 이것은 원본 로그의 마스킹이나 비식별화가 아니라 별도 알림 payload 최소화다. 사용자 식별자 역시 공개 채널로 전달하지 않는다.

## 4. 검증할 때 놓치지 않을 것

격리된 시험 환경에서 정상 연결, 연결 실패, 승인된 스키마 변경 및 권한 변경의 예상 기록을 비교한다. 실제 운영 DB에서는 위험한 변경을 시험하지 않는다. DDL은 개별 키워드만 보지 말고 파서의 정확도, 여러 문장 처리와 승인 맥락을 검토한다. 로그 전달이 끊겨도 알아차릴 수 있는지 별도로 확인한다.

이 설정은 교육용 설계이며 실제 플러그인 설치와 DB 변경은 하지 않았다. 다음 편에서는 읽기 활동의 탐지에 필요한 데이터가 무엇인지 다룬다.

Python 예제는 표준 라이브러리로 로컬 실행했다. 필터·서비스 설정은 문서 및 정적 검토에 한정하며 AWS 리소스를 생성하지 않았다.

## 참고자료

- [AWS · MariaDB Audit Plugin support for MySQL - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Appendix.MySQL.Options.AuditPlugin.html)
- [AWS · Overview of RDS for MySQL database logs - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_LogAccess.MySQL.LogFileSize.html)
- [AWS · Working with log groups and log streams - Amazon CloudWatch Logs](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Working-with-log-groups-and-streams.html)
