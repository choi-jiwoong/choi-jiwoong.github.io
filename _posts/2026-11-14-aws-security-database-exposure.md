---
title: "데이터베이스 탈취 징후는 어떻게 탐지할까?"
description: "인증정보 접근과 백업 공유·내보내기·네트워크 변경을 구별하고 정상 작업과 의심 신호를 판단한다."
date: 2026-11-14 11:00:00 +0900
last_modified_at: 2026-12-28
topic: security
series: aws-security-operations
series_order: 2
categories: [Security]
tags: [AWS, RDS, SecretsManager, CloudTrail, DataProtection]
---

> 이 글은 2026-12-28에 작성·공개했으며, 연재 아카이브의 표시 날짜는 기존 글 사이에 배치했다. 모든 사례는 가상의 도서관을 바탕으로 독립적으로 구성했다. 실제 조직 정보나 실측 결과는 사용하지 않았다. 공식 문서 확인일: 2026-12-28.

가상의 도서관에서 장서 데이터는 공개 정보일 수 있어도 예약자 정보는 보호해야 한다. 데이터 유출을 탐지하려면 웹 로그인만 보는 대신 데이터의 복사본과 접근 권한도 고려해야 한다.

**민감 데이터 접근, 이동, 설정 변경은 서로 다른 사건이다. 한 가지 경보로 유출 여부를 확정할 수 없다.**

## 1. 보호 대상별로 신호를 고른다

| 보호 대상 | 관측 대상 | 판단에 필요한 맥락 |
| --- | --- | --- |
| DB 인증정보 | Secrets Manager 조회·버전 변경 | 호출 주체, 승인된 작업, 대상 시크릿 |
| 백업 | RDS 스냅샷 공유·복사 | 공유 대상의 승인 여부, 암호화와 KMS 권한 |
| 분석용 복사본 | 스냅샷 S3 export 작업 | 목적, 저장소 권한, 후속 접근 |
| 접속 경로 | DB 공개 접근 설정 및 보안 그룹 변경 | 승인 여부, 실제 네트워크 도달 가능성 |

Secrets Manager는 API 호출을 CloudTrail에 기록한다. 성공적인 조회가 실제 DB 로그인이나 데이터 반출을 의미하지는 않는다. 반대로 실패 기록이 없다고 데이터가 안전한 것도 아니다.

RDS 스냅샷 공유와 S3 export는 구분한다. export는 지원되는 조건에서 Parquet 데이터로 저장하며, 해당 파일을 그대로 DB 스냅샷처럼 복원하는 기능은 아니다. 암호화된 스냅샷 공유도 KMS 권한과 엔진별 제약을 확인해야 한다.

## 2. 모의 이벤트 분류

다음은 원본 CloudTrail 스키마가 아닌 정규화한 교육용 fixture다. 비밀값은 포함하지 않는다.

```python
def triage(event):
    if event["kind"] == "secret_read":
        return "review" if not event["approved"] else "record"
    if event["kind"] in {"backup_share", "snapshot_export"}:
        return "review" if not event["approved"] else "record"
    return "investigate"

assert triage({"kind": "secret_read", "approved": True}) == "record"
assert triage({"kind": "backup_share", "approved": False}) == "review"
```

승인 정보는 신뢰할 수 있는 변경 관리 시스템에서 받아 검증하는 값이어야 한다. 이벤트에 적힌 문자열 자체를 신뢰해서는 안 된다. 승인과 일치하더라도 실제 범위가 달라졌다면 다시 조사한다.

## 3. 탐지와 예방을 함께 적용한다

- 백업 대상 접근 권한과 인증정보 조회 권한을 최소화한다.
- 공개 접속이 불필요하면 네트워크에서 제한한다.
- 로그에는 인증정보의 값이나 실제 데이터 행을 넣지 않는다.
- 경보에는 사건 식별자와 담당자, 확인해야 할 승인 기록을 남긴다.
- 위험한 변경이 의심되면 증거를 보존하고 담당자 승인에 따라 권한 회수와 복구를 진행한다.

자동으로 계정을 차단하면 정상 서비스까지 멈출 수 있다. 조사와 차단의 승인 조건을 별도로 둔다.

## 4. 무엇을 확인했는가

이 글은 공식 문서와 위 분류 코드의 로컬 예제를 기반으로 한 설계다. 실제 자격증명 조회나 반출, AWS 리소스 변경은 수행하지 않았다. 다음 편에서는 DB 엔진 내부의 감사 기록을 살펴본다.

Python 예제는 표준 라이브러리로 로컬 실행했다. 필터·서비스 설정은 문서 및 정적 검토에 한정하며 AWS 리소스를 생성하지 않았다.

## 참고자료

- [AWS · Log AWS Secrets Manager events with AWS CloudTrail - AWS Secrets Manager](https://docs.aws.amazon.com/secretsmanager/latest/userguide/monitoring-cloudtrail.html)
- [AWS · Sharing a DB snapshot for Amazon RDS - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ShareSnapshot.html)
- [AWS · Working with a DB instance in a VPC - Amazon Relational Database Service](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_VPC.WorkingWithRDSInstanceinaVPC.html)
- [AWS · Exporting DB snapshot data to Amazon S3](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ExportSnapshot.html)
