---
title: 'AI로 쓴 글은 언제 발행된 걸까? — 초안부터 GitHub Pages 배포 확인까지'
description: 'AI에 넘길 근거와 사람이 검토할 문장을 나누고, 커밋 이후 실제 글과 시리즈 목록까지 확인하는 과정을 따라간다.'
date: 2026-12-23 19:00:00 +0900
topic: ai
series: ai-tech-blog
series_order: 3
categories: [AI, DevOps]
tags: [GitHub Pages, Jekyll, Automation]
---

“책 수레 테스트를 통과했다.”

이 문장을 그대로 발행해도 될까? [게임 스튜디오 마지막 편](/posts/solo-game-studio-daily-report/)의 실행 기록에는 분명히 대기열이 완료됐다고 나온다. 그런데 그때 Blender에 넣은 물체는 기본 큐브였다. 개발 단계는 데모 모드라서 바로 반환됐다. 게임에서 수레 옆을 걸어 본 독자가 기대하는 테스트와 범위가 다르다.

이런 차이는 맞춤법 검사로 잡기 어렵다. AI에 글 작성을 맡길 때는 초안보다 먼저 **무엇을 확인했고 무엇을 확인하지 않았는지** 적어 둔다.

## 초안에 들어갈 근거부터 고른다

책 수레 사례를 다시 쓴다면 다음처럼 요청할 수 있다.

~~~text
독자는 Blender를 설치하고 로컬 데모를 처음 실행하는 개발자다.
질문은 “complete가 되면 게임 동작도 검증된 걸까?”다.

확인한 사실
- 시험용 큐브 GLB에서 삼각형 12개가 기록됐다.
- 두 티켓을 승인한 뒤 큐 상태가 complete로 바뀌었다.

확인하지 않은 범위
- 실제 책 수레 모델의 크기와 바퀴 위치
- 플레이어가 접근하고 이탈할 때 안내가 바뀌는지 여부

첫 문단에서 질문에 답하고, 확인하지 않은 항목은 독자의 다음 점검 절차로 써 줘.
~~~

이렇게 범위를 정하면 첫 문장을 “두 티켓의 승인 절차를 확인했다. 수레에서 멀어질 때 안내가 사라지는지는 게임에서 따로 확인해야 한다”로 고칠 수 있다. 독자가 다음에 할 일까지 남는다.

## 글 한 편을 파일 하나로 만든다

[1편](/posts/blog-github-pages/)에서 주소를 정했고 [2편](/posts/blog-ai-theme/)에서 화면을 바꿨다. 이제 같은 블로그에 글을 추가할 때마다 홈 화면을 다시 편집할 필요는 없다. 이번 글의 파일명은 `_posts/2026-12-23-blog-publishing-workflow.md`다. 파일 맨 위에서 다음 세 줄을 살펴보자.

~~~yaml
topic: ai
series: ai-tech-blog
series_order: 3
~~~

`topic`은 주제 목록을 정하고 나머지 두 값은 연재와 읽는 순서를 정한다. 이 저장소에서 새 연재를 시작할 때는 `_data/series.json`에 이름과 설명을 한 번 등록한다. 이후 글은 같은 ID를 사용한다.

자동 발행에서 특히 주의할 때는 앞선 실행이 중간에 끊겼을 때다. 예를 들어 커밋은 성공했는데 배포 확인 도중 연결이 끊겼다고 하자. 새 파일부터 만들면 같은 3편이 두 개 생길 수 있다. 먼저 최신 main에서 같은 회차를 찾는다.

~~~bash
git fetch origin main
git grep -l '^series: ai-tech-blog$' origin/main -- _posts |
while IFS= read -r path; do
  git show "$path" | grep -qx 'series_order: 3' && echo "$path"
done
~~~

이 예시는 위에 적은 형식 그대로 저장한 글을 찾는다. 따옴표나 공백을 다르게 쓰는 저장소라면 YAML을 파싱해 앞부분의 필드만 비교하는 편이 안전하다. 같은 회차가 있다면 해당 커밋의 배포 상태부터 확인한다.

## 예약 실행과 사이트 빌드 사이

이 블로그에서는 예약된 작업이 작성할 회차를 확인하고 원고를 만들어 GitHub에 반영한다. 그다음 GitHub Pages가 사이트를 빌드한다. 두 단계의 결과는 각각 확인할 수 있다.

| 보이는 현상 | 먼저 확인할 곳 |
| --- | --- |
| 예약 시간이 지났는데 파일이 없다 | 예약 실행 기록과 저장소 쓰기 권한 |
| 파일은 있는데 사이트가 예전 상태다 | Actions에서 해당 커밋의 Pages 빌드와 배포 결과 |
| 글 주소는 열리지만 연재 목록에 없다 | 글의 시리즈 ID와 목록에 등록된 ID |
| 주소는 맞지만 본문이 예전 내용이다 | 공개된 본문과 커밋에 넣은 고유 문장 |

여기서 날짜를 구분해 두면 좋다. 글에 표시하는 날짜와 저장소에 반영한 시각은 다를 수 있다. 이 연재도 글 사이의 간격을 맞추기 위해 1~3편의 표시 날짜를 조정했다. 배포 시점이 궁금하면 커밋과 Actions 기록을 보는 편이 정확하다.

## 마지막으로 독자가 보는 문장을 확인한다

다음은 배포가 끝난 뒤 터미널에서 실행할 수 있는 간단한 확인 방법이다.

~~~bash
base=https://www.sea4.net
path=/posts/blog-publishing-workflow/
curl -fsSL "$base$path" | grep -F '시험용 큐브 GLB'
curl -fsSL "$base/series/" | grep -F "href=\"$path\""
~~~

첫 줄의 검색 결과는 본문에 넣은 사례를, 두 번째는 목록에서 본문으로 가는 길을 보여 준다. 둘 다 확인돼도 큐브로 어디까지 검증했는지는 사람이 원래 기록과 대조해야 한다. 자동으로 확인하기 좋은 것은 문장이 도착했는지 여부다.

다음 편에서는 같은 사례를 AI가 읽을 때에도 ‘승인 완료’와 ‘게임 검증 완료’를 혼동할 여지가 적도록 질문과 근거를 배치해 본다.

## 참고자료

- Jekyll · [Front Matter](https://jekyllrb.com/docs/front-matter/)
- GitHub Docs · [Configuring a publishing source for your GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- 최지웅 · [JIWOONG.dev 홈의 글 목록 구성](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/index.html)
