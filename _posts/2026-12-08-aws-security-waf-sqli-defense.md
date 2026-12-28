---
title: "AWS WAF는 SQL Injection을 어떻게 방어할까?"
description: "관리형 룰과 로그 분석, 매개변수화 SQL의 역할을 구분한다."
date: 2026-12-08 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 6
categories: [Security]
tags: [AWS, WAF, SQLInjection, OWASP, ApplicationSecurity]
---

> 이 글은 2026-12-28에 작성·공개했으며, 연재 아카이브의 표시 날짜는 기존 글 사이에 배치했다. 모든 사례는 가상의 도서관을 바탕으로 독립적으로 구성했다. 실제 조직 정보나 실측 결과는 사용하지 않았다. 공식 문서 확인일: 2026-12-28.

가상의 도서관에서 제목으로 책을 검색한다. 입력을 SQL 문자열에 연결하면 쿼리의 구조가 달라질 위험이 있다. WAF를 설치해도 백엔드 코드의 문제가 해결되지는 않는다.

## 1. 방어 계층을 나눈다

| 층 | 역할 |
| --- | --- |
| AWS WAF | HTTP 요청의 위험 패턴 관측과 차단 |
| 애플리케이션 | 입력값 처리와 권한·업무 규칙 강제 |
| DB | 최소 권한과 데이터 접근 제어 |
| 감사 | 조사에 필요한 제한된 증거 확보 |

AWS 관리형 `AWSManagedRulesSQLiRuleSet`은 SQL Injection과 관련된 요청 패턴을 검사한다. 요청 구성 요소와 크기 제한, 규칙 버전·설정에 따라 범위가 다르다. 취약점 자체의 수정은 별도다.

## 2. 도서관 검색 코드

Python 표준 SQLite의 메모리 DB로 실제 서비스와 무관한 예제를 만든다.

```python
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE books (title TEXT)")
db.executemany("INSERT INTO books VALUES (?)",
               [("클라우드 안내",), ("도서관 안내",)])

def search(title):
    return db.execute(
        "SELECT title FROM books WHERE title = ?", (title,)
    ).fetchall()

assert search("클라우드 안내") == [("클라우드 안내",)]
assert search("없는 제목") == []
```

바인딩은 입력을 SQL 문법과 구분한다. SQLite의 `?` 표기는 다른 드라이버에서 다를 수 있다. 동적 컬럼명 또는 정렬 기준은 허용 목록으로 관리한다. 이 예제는 전체 애플리케이션의 안전성을 보장하지 않는다.

## 3. 관리형 규칙 도입 절차

1. Web ACL에 필요한 규칙 그룹과 우선순위를 설계한다.
2. 격리 환경에서 정상 동작을 확인하고 필요한 경우 Count로 영향 범위를 먼저 관찰한다.
3. 요청 로그의 민감 필드 처리, 보존, 접근 권한을 설계한다.
4. 승인 후 단계적으로 적용하고 정상 요청의 영향을 확인한다.
5. 개발 담당자가 코드와 데이터 권한을 검토하도록 의심 사건을 연결한다.

로그의 action과 terminating rule, 요청 유형을 함께 확인한다. 차단 건수는 공격 성공이나 침해 건수가 아니다. 차단되지 않은 요청도 안전하다고 결론 내릴 수 없다.

## 4. 검증 한계

로컬 SQLite의 정상 제목과 존재하지 않는 제목 조회만 확인했다. WAF 생성, 공격 요청 전송, 취약점 시험은 하지 않았다. 운영에서는 백엔드 수정과 정상 기능 테스트까지 확인해야 대응을 마칠 수 있다.

Python 예제는 표준 라이브러리로 로컬 실행했다. 필터·서비스 설정은 문서 및 정적 검토에 한정하며 AWS 리소스를 생성하지 않았다.

## 참고자료

- [AWS · Use-case specific rule groups](https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-use-case.html)
- [AWS · Logging AWS WAF protection pack (web ACL) traffic - AWS WAF, AWS Firewall Manager, and AWS Shield Advanced](https://docs.aws.amazon.com/waf/latest/developerguide/logging.html)
- [OWASP · SQL Injection Prevention - OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
