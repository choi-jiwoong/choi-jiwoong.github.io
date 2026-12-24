---
title: 'GitHub Pages로 기술 블로그 만들기 — 첫 글의 주소부터 정했다'
description: 'GitHub 웹 화면에서 Jekyll 블로그를 만들고 Markdown 첫 글을 공개한다. 제목을 고쳐도 카드뉴스에 안내한 원문 주소가 유지되도록 설정한다.'
date: 2026-12-16 17:25:00 +0900
topic: cloud
series: ai-tech-blog
series_order: 1
categories: [DevOps]
tags: [GitHub Pages, Jekyll, Markdown, Blogging]
---

요즘 뮤즈를 이용해 카드뉴스를 발행하고 있다. [도서관 책 수레를 다룬 글](/posts/solo-game-studio-daily-report/)을 카드 한 장으로 줄인다면 “수레를 승인했는데 왜 또 검토해야 할까?”라는 질문부터 꺼낼 것 같다. 자산 승인과 개발 승인의 차이는 한 장에 담을 수 있다. 하지만 직접 따라 할 독자에게는 명령어와 실행 결과를 함께 볼 수 있는 원문이 필요하다.

카드뉴스를 내보낸 다음 블로그 글의 제목을 더 쉽게 고쳤다고 하자. 이미 공유한 주소는 어떻게 될까? 이 블로그에서는 글 제목과 주소에 들어갈 이름을 따로 정한다. 첫 글을 올리면서 이 차이를 직접 확인해 보자.

## 저장소 하나에 첫 화면과 글 한 편 만들기

GitHub에 로그인해 새 공개 저장소를 만든다. 이름은 `username.github.io`에서 `username`을 본인 GitHub 사용자명으로 바꾼다. README를 추가해 첫 커밋을 만들고 기본 브랜치 이름을 확인한다. 여기서는 `main`을 사용한다. 이미 이 이름의 저장소로 사이트를 운영하고 있다면 기존 설정과 첫 화면을 덮어쓰지 않도록 주의한다.

저장소의 **Add file → Create new file**에서 아래 세 파일을 한 개씩 만들고 **Commit changes**로 저장한다. 먼저 루트에 `_config.yml`을 만든다.

~~~yaml
title: 도서관 개발 노트
timezone: Asia/Seoul
permalink: /posts/:title/
~~~

다음은 `_posts/2026-12-16-book-cart.md`다. 파일 이름 입력란에 폴더까지 함께 적는다. 날짜는 자신의 작성일로 바꾼다.

~~~markdown
---
title: "책 수레 안내가 사라지지 않는다"
date: 2026-12-16 09:00:00 +0900
---

## 재현 순서

1. 수레에서 떨어진 곳에서 시작한다.
2. 수레에 다가가 안내가 나타나는지 본다.
3. 서가 끝까지 걸어간다.

기대 결과는 수레에서 멀어지면 안내가 사라지는 것이다.
~~~

마지막으로 루트에 첫 화면인 `index.md`를 만든다. 여기서는 주소가 어떻게 이어지는지 볼 수 있도록 링크를 직접 적었다.

~~~markdown
---
title: 도서관 개발 노트
---

# 도서관 개발 노트

- [책 수레의 안내 표시를 확인하는 방법](/posts/book-cart/)
~~~

이 예제에서 첫 화면의 링크 문구는 직접 관리한다. 두 번째 글부터 목록에 자동으로 나타나게 하려면 Jekyll의 `site.posts`를 순회하면서 각 글의 `post.title`과 `post.url`을 출력하면 된다. 이 블로그의 [홈 화면 소스](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/index.html)에서 최근 글 목록을 만드는 부분을 볼 수 있다.

## 첫 배포에서 확인할 세 곳

저장소의 **Settings → Pages**로 이동한다. **Build and deployment**에서 **Deploy from a branch**를 선택하고 브랜치는 `main`, 폴더는 `/(root)`로 지정해 저장한다. GitHub Pages가 Jekyll로 사이트를 빌드하고 결과를 게시한다.

| 확인할 곳 | 확인할 내용 |
| --- | --- |
| 저장소의 Code 탭 | 선택한 브랜치의 루트에 설정 파일, 첫 화면, 글 폴더가 있는가? |
| Actions 탭 | 방금 저장한 커밋의 Pages 빌드와 배포가 모두 성공했는가? |
| Settings → Pages의 Visit site | 첫 화면에서 책 수레 링크를 누르면 재현 순서 세 단계가 보이는가? |

홈은 열리는데 글만 404라면 링크와 파일명을 먼저 대조한다. 예를 들어 파일명이 `2026-12-16-book-carts.md`라면 주소에도 마지막 `s`가 들어간다. 글에 미래 시각을 적었다면 빌드 시점에 공개 대상이었는지도 확인한다.

이 실습은 사용자 사이트가 도메인 루트에 열리는 구성이다. 프로젝트 사이트를 `username.github.io/my-blog/`에 올리는 경우에는 위의 고정 링크가 `/my-blog/`를 건너뛴다. 이때는 프로젝트 경로를 `baseurl`에 지정하고 링크에 Jekyll의 `relative_url` 필터를 적용한다.

## 제목을 바꿔 보고, 주소가 유지되는지 확인하기

책 수레 글을 열어 둔 상태에서 주소를 복사한다. 이제 Markdown 맨 위의 `title`만 “책 수레에서 멀어져도 안내가 남는 이유”로 바꾸고 다시 커밋한다. 본문에도 확인하기 쉬운 문장 한 줄을 덧붙여 보자. “다음에는 감지 영역의 크기를 확인한다.” 배포가 끝나면 복사해 둔 주소에서 새 문장을 찾아본다.

여기서 헷갈리기 쉬운 부분이 `/posts/:title/`의 `:title`이다. 이 예제처럼 별도의 주소 설정이 없는 글에서는 파일명의 날짜 뒤에 붙은 `book-cart`가 쓰인다. Markdown 상단의 한글 제목을 바꿔도 주소는 그대로다. 파일명까지 고쳐야 한다면 글 상단에 `permalink: /posts/book-cart/`를 명시해 기존 주소를 유지할 수 있다.

## 이 블로그에서는 무엇을 더 붙였을까?

실제 책 수레 글의 파일명은 `2026-12-13-solo-game-studio-daily-report.md`다. 주소는 [www.sea4.net/posts/solo-game-studio-daily-report/](https://www.sea4.net/posts/solo-game-studio-daily-report/)다. 이 글 하나가 최근 글 목록에서는 날짜순으로, [1인 3D 게임 스튜디오 시리즈](/series/#series-solo-game-studio)에서는 다섯 번째로 보인다.

이를 위해 글 상단에 다음 값을 추가했다.

~~~yaml
topic: ai
series: solo-game-studio
series_order: 5
~~~

세 값은 이 블로그의 템플릿에서 읽는 분류 정보다. 같은 연재에 속한 글을 모아 `series_order`로 정렬하면 나중에 중간 편을 보충하더라도 독자에게 보여 줄 읽기 순서를 정할 수 있다. 바로 위의 실습처럼 첫 화면에 링크를 하나씩 적는 수고도 줄어든다.

이번 연재에서는 이 구조 위에 기능을 하나씩 얹어 본다. 2편에서는 AI 이미지로 낮의 도서관과 밤의 연구소를 만든 과정을 소개한다. 3편은 글 작성과 배포 자동화, 4편은 AI가 읽기 좋은 글 쓰기와 검색·크롤링, 5편은 GA4 방문 분석과 애드센스 설정을 다룬다. 마지막 6편에서는 뮤즈로 발행하는 카드뉴스에 어떤 내용을 남기고 어떤 내용을 원문으로 연결할지 살펴본다.

## 참고자료

- GitHub Docs · [Quickstart for GitHub Pages](https://docs.github.com/en/pages/quickstart)
- GitHub Docs · [Configuring a publishing source for your GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- Jekyll · [Posts](https://jekyllrb.com/docs/posts/)
- Jekyll · [Permalinks](https://jekyllrb.com/docs/permalinks/)
