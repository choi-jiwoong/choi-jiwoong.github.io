---
title: "AI가 읽기 좋은 글 만들기 — 책 수레의 ‘완료’는 어디까지일까?"
description: "책 수레 실습을 한 문단으로 다시 쓰고, SEO와 GEO 관점에서 robots.txt, 사이트맵, llms 두 파일이 실제로 하는 일을 확인한다."
date: 2026-12-26 18:57:00 +0900
topic: ai
series: ai-tech-blog
series_order: 4
categories: [AI, DevOps]
tags: [SEO, GEO, Jekyll, robots.txt, Sitemap, llms.txt]
---

“책 수레는 게임에 넣어도 되나요?”

[지난 글](/posts/blog-publishing-workflow/)에서 배포한 문장이 독자에게 도착했는지 확인했다. 이번에는 독자가 검색 결과에서 딱 한 문장만 읽고 다음 행동을 정한다고 가정해 보자. 그 문장이 “테스트를 통과했다”라면 누군가는 게임에서 수레를 밀어 봤다고 생각할 수 있다.

## 수정 전 — 무엇이 끝났는지 빠졌다

> 책 수레 테스트를 마쳤다. 보고서에도 `complete`가 찍혔다. 이제 다음 작업으로 넘어가면 된다.

이 문장은 설명을 위해 만든 초안이다. ‘보고서’라는 단서가 있어도 테스트 대상이 수레인지, 승인 절차인지 알기 어렵다. 더구나 첫 티켓을 승인한 직후와 마지막 티켓을 승인한 직후의 상태가 다르다. 문장을 고치기 전에 [당시 일일보고 글](/posts/solo-game-studio-daily-report/)부터 다시 폈다.

## 수정 후 — 이 부분만 잘라 읽어 보자

> **질문**　보고서에 `complete`가 나오면 책 수레의 게임 동작도 검증된 걸까?
>
> **짧은 결론**　두 티켓의 승인 절차가 끝났다. 게임에서 수레를 떠날 때 안내가 사라지는지는 아직 확인하지 않았다.
>
> **적용 조건**　로컬 PM 스타터를 새 폴더에 풀고 `init --demo`로 시작했다. Blender 4.3.2의 기본 큐브를 GLB로 내보내 시험용 자산으로 썼다.
>
> **재현 절차**　데모에서 큐브를 제출하고 검사 결과를 본다. 자산을 승인하고 개발 검토 단계까지 진행한다. 각 티켓에서 개발 검토가 끝나면 아래 두 명령을 순서대로 실행하고 두 보고서를 비교한다.
>
> **검증 결과**　이전 실습 기록에는 큐브의 삼각형이 12개로 나왔다. 첫 개발 승인 뒤에는 두 번째 작업의 `plan`으로 이동한다. 마지막 개발 승인 뒤에야 큐가 `complete`가 된다.
>
> **한계**　실제 수레의 바퀴 위치와 게임 안의 안내 표시는 이 기록으로 판정할 수 없다.
>
> **근거**　[책 수레는 완성됐을까? — 일일보고를 읽고 다음 티켓 열기](/posts/solo-game-studio-daily-report/)

~~~bash
python3 pm.py approve-dev
python3 pm.py report
~~~

첫 명령은 상태를 바꾼다. 실습용 복사본에서 개발 검토를 마쳤을 때만 실행한다. 기존 상태를 읽기만 하려면 두 번째 명령으로 충분하다. 위 결과는 앞선 글의 기록을 대조한 것이며 이번에 게임을 실행하지는 않았다.

여기서 한 줄만 남긴다면 **“큐브로 두 티켓의 승인 절차를 확인했고, 수레에서 멀어졌을 때의 안내 표시는 미확인이다”**를 고르겠다. ‘미확인’을 글 맨 아래 주의사항으로 밀어내면 요약 과정에서 결론과 떨어져 나가기 쉽다.

직접 쓴 글에서도 같은 점검을 해 볼 수 있다. 결론 한 문장만 복사하고 “무엇을 시험했나? 지금 배포해도 되나?”라고 물어보자. 첫 질문에 ‘큐브로 승인 절차를’, 두 번째에 ‘이 기록만으로는 판단할 수 없다’고 답할 수 있도록 결론에 시험 대상도 남겨 두자.

## 검색에 발견되는 일과 답변에 인용되는 일

검색엔진 최적화(SEO) 관점에서는 검색기가 이 글의 주소를 찾아 본문을 읽을 수 있는지 살핀다. 생성형 엔진 최적화(GEO) 관점에서는 답변에 일부만 쓰였을 때도 근거와 한계가 함께 남는지 살펴본다. 이 글에서 쓰는 편집 기준이다. 특정 서비스의 인용 순위를 계산하는 공식은 아니다.

OpenAI의 경우 검색용 `OAI-SearchBot`과 학습에 사용될 수 있는 콘텐츠를 수집하는 `GPTBot`을 구분한다. 검색 로봇의 방문 기록으로 학습 여부를 알 수 없다. 인용을 확인하려면 해당 질문의 실제 답변에서 출처 링크를 열고, 연결된 문단이 답변의 주장을 뒷받침하는지 읽어야 한다. 링크가 있어도 “게임 검증 완료”라고 썼다면 이 사례에서는 오답이다.

## 이 블로그의 네 파일을 열어 보면

| 공개 파일 | 이 사이트가 내보내는 내용 | 여기서 알 수 없는 것 |
| --- | --- | --- |
| [robots.txt](/robots.txt) | 모든 사용자 에이전트에 `Allow: /`를 주고 사이트맵 주소를 명시한다 | 실제 방문 여부. 비공개 자료를 지키는 접근 제어 기능도 없다 |
| [sitemap.xml](/sitemap.xml) | Jekyll이 `site.posts`와 `original_url`이 있는 번역 페이지 등을 순회해 주소를 만든다 | 구글이 각 주소를 색인했는지 |
| [llms.txt](/llms.txt) | 한국어 글의 제목·주소·날짜·설명과 언어별 번역 링크를 모은다 | 답변 서비스가 이 목차를 읽는지 |
| [llms-full.txt](/llms-full.txt) | 원문과 `edition` 번역의 Markdown을 한 파일에 모은다 | 모델이 전체를 읽었는지, 어떤 대목을 인용할지 |

[전체 본문 템플릿](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/llms-full.txt)은 `include_relative`로 파일을 읽고 앞부분의 메타데이터를 제거한다. 이어서 `](/`로 시작하는 링크 표기를 절대 주소로 바꾼다. 단순 문자열 치환이라 코드 예시 안의 같은 표기까지 바뀔 수 있다. 그대로 복사할 명령은 개별 글과 대조하는 편이 좋다.

`llms.txt`는 공개 제안이고 전체 본문 묶음은 이 블로그가 제공하는 편의 기능이다. 구글은 생성형 검색 기능에 노출되기 위해 별도 AI용 파일을 만들 필요가 없다고 설명한다. 파일 하나를 더 만드는 것보다 위의 ‘완료’ 한 문장을 먼저 고친 이유다.

## 배포 후 주소 확인하기

아래 예시는 Bash에서 실행한다. 사이트맵 선언과 세 파일 안의 이 글 주소를 찾는다.

~~~bash
set -eo pipefail
base=https://www.sea4.net
article="$base/posts/blog-ai-readable-writing/"
curl -fsSL "$base/robots.txt" | grep -Fx "Sitemap: $base/sitemap.xml"
for file in sitemap.xml llms.txt llms-full.txt; do
  curl -fsSL "$base/$file" | grep -F "$article" >/dev/null
  echo "OK $file"
done
~~~

세 줄에 `OK`가 나와도 주소가 들어 있다는 뜻까지만 읽자. 전체 본문 파일에서 이 글 제목을 찾아 바로 아래의 결론까지 읽어 보면 목차만 실린 경우도 구별할 수 있다. 다음 편에서는 실제로 링크를 따라 들어온 방문과 광고 실적을 어떻게 구분할지 살펴본다.

## 참고자료

- [Google Search Central · Robots.txt Introduction and Guide](https://developers.google.com/search/docs/crawling-indexing/robots/intro)
- [Google Search Central · What Is a Sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview)
- [Google Search Central · Google’s Guide to Optimizing for Generative AI Features on Google Search](https://developers.google.com/search/docs/appearance/ai-features)
- [OpenAI · Overview of OpenAI Crawlers](https://developers.openai.com/api/docs/bots)
- [Jeremy Howard · The /llms.txt file, v2.1](https://llmstxt.org/)
