---
title: 'AI 이미지로 블로그 꾸미기 — 낮에는 도서관, 밤에는 연구소'
description: 'AI가 만든 시안에서 그림만 분리해 두 가지 테마로 구현했다. SEA4 홈에서 로봇과 다섯 아이콘을 바꾸는 CSS를 살펴본다.'
date: 2026-12-19 19:00:00 +0900
topic: development
series: ai-tech-blog
series_order: 2
categories: [AI, Development]
tags: [WebP, CSS, Jekyll, Dark Mode]
---

[블로그 첫 화면](/)에서 오른쪽 위 스위치를 눌러 보자. 책 수레 옆에서 책을 읽던 로봇이 어두운 작업실에서 서버를 들여다본다. 아래의 구름과 자물쇠도 조명이 바뀐다. 그동안 “최근 글 보기” 버튼은 같은 자리에 남는다.

AI로 만든 첫 시안에는 로봇과 제목, 메뉴, 버튼이 한 장에 들어 있었다. 이대로 사이트에 올리면 390픽셀 화면에서 로봇과 함께 글자도 작아진다. 글 제목을 바꿀 때마다 그림도 고쳐야 한다. 그래서 시안을 보고 가장 먼저 한 일은 **그림에서 글자를 빼는 것**이었다.

## 한 장에 무엇을 담을까

[지난 게임 연재](/series/#series-solo-game-studio)에서 쓰던 책 수레를 가져왔다. 낮에는 독자가 책을 찾는 공간, 밤에는 읽은 것을 만들어 보는 공간으로 잡았다. 두 장의 그림을 따로 요청하더라도 같은 위치에 같은 종류의 물체가 오도록 지시했다.

아래는 작업 지시를 다시 정리한 예시다.

> 가로 3, 세로 2 비율의 그림 한 장을 만든다. 위쪽에는 나무 서가와 수레, 책 읽는 작은 로봇을 놓는다. 아래 한 줄에는 로봇, 구름 서버, 자물쇠, 데이터베이스, 노트북을 같은 간격으로 놓는다. 글자와 카드 테두리는 빼고 물체 사이에 여백을 둔다.

밤 그림에서는 위쪽 장면과 조명만 바꾸고 아이콘 순서를 유지했다. 실제 [낮 그림](/assets/images/day.webp)과 [밤 그림](/assets/images/night.webp)을 열어 보면 아래쪽에 아이콘이 나란히 붙어 있다. 이렇게 여러 그림을 한 파일로 묶고 필요한 부분만 보여 주는 방법을 CSS 스프라이트라고 한다.

## 구름을 보여 주려면 배경을 얼마나 옮겨야 할까?

이 블로그의 원본 한 장은 1536 × 1024픽셀이다. 가로 280픽셀만 보이는 창을 두고 그 뒤에서 그림을 왼쪽으로 밀면 원하는 아이콘을 꺼낼 수 있다. 아래는 실제 스타일에서 구름 카드에 필요한 값만 추린 코드다.

~~~css
html[data-theme="light"] { --art: url("/assets/images/day.webp"); }
html[data-theme="dark"]  { --art: url("/assets/images/night.webp"); }

.topic-cloud .studio-icon {
  width: 144px;
  aspect-ratio: 1;
  background: var(--art) 26.5% 90% / 548.57% auto no-repeat;
}
~~~

배경 너비는 1536을 280으로 나눈 약 5.486배다. 그래서 창의 너비를 100%로 놓으면 그림은 548.57%가 된다. 여기서 헷갈리는 값은 가로 위치 26.5%다. CSS는 배경과 창의 너비 차이에 이 비율을 적용한다. 원본 좌표로 계산하면 왼쪽에서 약 333픽셀 지점부터 보인다.

~~~text
(1536 - 280) × 0.265 ≈ 333
보이는 범위는 약 333~613px
~~~

아이콘이 빗나갔다면 개발자 도구에서 가로 위치를 1%씩 움직여 본다. 이 그림에서는 1%만 바꿔도 원본 기준으로 약 13픽셀이 이동한다. 새 그림을 만들 때 물체의 순서가 같아도 좌표까지 같지는 않다. 한쪽 테마에서만 잘린다면 그 테마의 좌표만 따로 지정하면 된다.

## 첫 방문과 두 번째 방문

처음 방문할 때는 운영체제의 색상 선호를 읽는다. 독자가 스위치를 누르면 브라우저에 선택을 저장한다. [공통 레이아웃](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/_layouts/default.html)은 본문을 그리기 전에 저장값을 확인하고, [테마 스크립트](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/assets/js/theme.js)는 직접 선택한 값이 없을 때만 시스템 변경을 따라간다.

같은 동작을 확인하려면 새 브라우저 프로필에서 시작하는 편이 쉽다.

1. 운영체제의 모드를 바꿔 홈 그림도 바뀌는지 확인한다.
2. 블로그 스위치로 반대 테마를 고른 뒤 [1편](/posts/blog-github-pages/)을 열고 새로고침한다.
3. 홈으로 돌아와 테마가 유지되는지, 구름 그림을 누르면 클라우드 글 목록이 열리는지 확인한다.

그림은 장식으로 두고 카드 이름과 링크는 HTML에 남겼다. 그림이 늦게 도착해도 독자는 “클라우드 · DevOps”를 읽고 이동할 수 있다. 대신 이 방식에는 비용도 있다. 구름 하나만 수정해도 해당 테마의 WebP 전체를 다시 배포해야 한다. 자주 바뀌는 게시글 썸네일까지 같은 파일에 묶지 않은 이유다.

다음 편에서는 그림을 바꾸지 않고 Markdown 한 파일을 추가했을 때 글 목록과 공개 주소가 어떻게 갱신되는지 따라간다.

## 참고자료

- MDN Web Docs · [background-position](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/background-position)
- MDN Web Docs · [prefers-color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme)
- 최지웅 · [JIWOONG.dev 테마 CSS](https://github.com/choi-jiwoong/choi-jiwoong.github.io/blob/main/assets/css/module-play.css)
