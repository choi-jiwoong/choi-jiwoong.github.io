---
title: "GA4와 AdSense — 책 수레 글에 독자가 들어왔을까?"
description: "공개 HTML과 ads.txt를 대조하고, 첫 방문 페이지와 광고 수익을 각 보고서에서 읽는 방법을 정리한다."
date: 2026-12-30 19:00:00 +0900
topic: data
series: ai-tech-blog
series_order: 5
categories: [Data, DevOps]
tags: [GA4, AdSense, Jekyll, Privacy]
---

[지난 글](/posts/blog-ai-readable-writing/)에서는 책 수레의 ‘완료’가 어디까지인지 문장에 남겼다. 이 글을 카드뉴스로 소개하면 질문이 하나 더 생긴다. 카드를 본 사람이 원문으로 들어왔을까?

여기서 먼저 정할 것은 ‘들어왔다’의 뜻이다. 다른 글을 읽다가 책 수레 링크를 누른 독자도 조회수를 늘린다. **카드에서 원문으로 바로 들어온 방문**을 보려면 세션이 시작된 페이지와 유입 경로를 함께 봐야 한다.

## 블로그에 실제로 들어간 코드

2026년 12월 30일 저장소의 `_layouts/default.html`과 공개된 4편의 한국어·영어·일본어 HTML을 대조했다. 세 페이지의 head에 Google 태그 로더, GA4 설정 호출, AdSense 스크립트가 각각 한 번씩 있었다. 광고 코드의 `ca-pub-…`에서 `ca-`를 뺀 값은 [루트 ads.txt](/ads.txt)의 Google 직접 판매자 행과 일치했다.

아래 명령은 Python 3으로 공개 파일을 읽고 식별자를 출력하지 않은 채 대조한다. 본문에 예제 코드가 있어도 점검에 섞이지 않도록 head만 읽는다.

```python
import re
from urllib.request import urlopen

def read(path):
    with urlopen("https://www.sea4.net" + path, timeout=20) as r:
        return r.read().decode("utf-8")

head = read("/posts/blog-ai-readable-writing/").split("</head>")[0]
ga = re.findall(r"gtag/js\?id=(G-[A-Z0-9]+)", head)
assert len(ga) == 1 and head.count("gtag('config', '" + ga[0] + "')") == 1
ads = re.findall(r"adsbygoogle\.js\?client=ca-(pub-\d+)", head)
assert len(ads) == 1
rows = [[v.strip() for v in line.split(",")] for line in read("/ads.txt").splitlines()]
assert ["google.com", ads[0], "DIRECT", "f08c47fec0942fa0"] in rows
print("태그와 판매자 정보 일치")
```

이 검사는 이 블로그의 현재 태그 표기 방식에 맞췄다. 실패하면 먼저 응답 주소와 HTML 표기가 바뀌었는지 확인한다. 통과해도 브라우저가 스크립트를 실행했는지, GA4가 이벤트를 받았는지, 광고가 노출됐는지는 알 수 없다. ads.txt는 판매 권한을 알리는 파일이다. 사이트 승인 상태는 AdSense의 사이트 화면에서 따로 확인한다.

## 같은 글을 두 보고서에서 읽는 법

GA4는 기본 설정에서 페이지를 불러올 때 `page_view`를 보낸다. 직접 같은 이벤트를 보내는 코드를 더했다면 한 번의 이동이 중복 집계되는지 먼저 점검한다.

1. 측정이 허용된 테스트 브라우저에서 원문을 한 번 열고 GA4 실시간 보고서에서 해당 페이지의 이벤트를 확인한다. 보이지 않으면 동의 상태, 차단 확장 기능, 측정 대상 속성을 차례로 점검한다.
2. 방문 페이지 보고서에서 이 글이 시작점인 세션을 찾는다. 보조 측정기준으로 ‘세션 소스/매체’를 추가한다. 트래픽 획득 보고서에서는 반대로 소스/매체를 먼저 고르고 방문 페이지와 쿼리 문자열을 붙인다.
3. 한국어·영어·일본어 경로를 나눠 본다. 캠페인 값만 다른 주소는 같은 글로 묶되 원래 유입 구분은 보존한다.

가령 독자가 카드 링크로 4편을 열고 바로 3편으로 이동했다면 한 세션에서 두 글에 조회가 생길 수 있다. 이때 방문 페이지는 4편이다. 3편 조회를 카드에서 바로 들어온 방문으로 더하면 유입을 과대 해석한다. 개인별로 누가 카드를 봤는지도 이 자료만으로 알 수 없다.

## 조회수와 광고 수익을 대조할 때

AdSense 보고서에서 같은 사이트와 기간을 선택하고 시간대도 맞춘다. 페이지 조회수, 광고 노출수, 예상 수입을 구분한다. 한 페이지에 여러 광고가 표시되거나 광고가 전혀 표시되지 않을 수 있다.

**페이지 RPM = AdSense 예상 수입 ÷ AdSense 페이지 조회수 × 1,000**

분모에 GA4 세션을 넣으면 다른 지표가 된다. 조회수가 0이면 계산을 보류한다. 사이트 전체 RPM을 책 수레 글에 곱해 그 글의 실적으로 기록하지 않는다. 페이지별 근거가 없다면 글별 수입은 미확인으로 둔다.

## 동의 버튼을 누르기 전에도 점검한다

공통 레이아웃에서 명시적인 `gtag('consent', …)` 호출은 찾지 못했다. 외부에서 로드되는 동의 관리 도구의 실행 여부는 정적 HTML만으로 판단할 수 없다.

- 제목, URL, 캠페인 값과 이벤트 매개변수에 이메일이나 회원 번호를 넣지 않는다. 검색어가 주소에 남는다면 전송 전에 제거하거나 수집 범위를 줄인다.
- 개인정보 안내에 분석·광고 목적, 사용하는 도구, 선택 변경 방법을 적는다. 동의 모드는 선택을 태그에 전달한다. 선택을 받는 화면과 절차는 별도로 준비한다.
- 기본 동의 상태를 측정 설정보다 먼저 정하고 선택이 바뀌면 페이지 이동 전에 갱신한다. 새 브라우저 환경에서 선택 전·거부·허용·철회 각각의 네트워크 요청과 저장된 쿠키를 비교한다. 고급 동의 모드에서는 거부해도 쿠키 없는 신호가 전송될 수 있다.
- 유럽경제지역·영국·스위스 이용자에게 개인 맞춤 광고를 제공할 때는 Google의 인증 CMP와 IAB TCF 연동 요건을 확인한다.

이번에 확인한 범위는 공개 파일과 코드다. 계정 보고서, 실제 수익, 승인 상태와 브라우저별 동의 동작은 확인하지 않았다. 다음 편에서는 뮤즈로 만든 카드에서 책 수레 원문으로 이어지는 링크를 설계한다.

## 참고자료

- [Google · Measure pageviews](https://developers.google.com/analytics/devguides/collection/ga4/views)
- [Google · GA4 Landing page report](https://support.google.com/analytics/answer/12931766?hl=en)
- [Google · Traffic acquisition report](https://support.google.com/analytics/answer/12923437?hl=en)
- [Google · Ads.txt guide](https://support.google.com/adsense/answer/7532444?hl=en)
- [Google · Page RPM](https://support.google.com/adsense/answer/112030?hl=en)
- [Google · Best practices to avoid sending Personally Identifiable Information (PII)](https://support.google.com/analytics/answer/6366371?hl=en)
- [Google · Set up consent mode on websites](https://developers.google.com/tag-platform/security/guides/consent)
- [Google · Google consent management requirements for serving ads in the EEA, the UK, and Switzerland (for publishers)](https://support.google.com/adsense/answer/13554116?hl=en)
