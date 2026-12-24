# 글 분류와 이어 읽기

기존 permalink `/posts/:title/`를 유지한다. 모든 새 글의 front matter에 topic을 지정한다.

- ai: AI·자동화 (모델, 에이전트, 사내 AI)
- cloud: 클라우드·DevOps (인프라, 배포, 운영)
- security: 보안·인증 (IAM, 탐지, 보안 자동화)
- data: 데이터·추천 (CDC, 추천, 평가)
- development: 개발·인터랙션 (애플리케이션, UI, 게임)

주제는 글의 주된 질문으로 하나를 고르고 세부 기술은 기존 categories와 tags로 표시한다.
연결된 글에는 `_data/series.json`의 id를 `series`에 넣고 `series_order`를 숫자로 지정한다.
이어 읽기는 공개된 글만 표시되며 미발행 글 링크를 만들지 않는다.

예정된 사내 AI 6편은 `topic: ai`, `series: internal-ai`, `series_order: 1`부터 `6`을 지정한다.
기존 글의 본문과 URL을 변경하지 않고 주제별 탐색을 추가한다.


## 번역
새 글은 한국어 원문과 영어·일본어 번역을 함께 작성한다. en/posts/<slug>.md 및 ja/posts/<slug>.md에 layout: edition, locale: en 또는 ja, lang: en-US 또는 ja-JP, original_url: /posts/<slug>/, permalink: /en/posts/<slug>/ 또는 /ja/posts/<slug>/를 지정한다. 원문의 date, topic, series, series_order를 유지하고 제목·설명·본문과 참고자료 표시를 번역한다. 명령어와 경로는 보존하고 번역본이 있는 내부 링크만 해당 언어로 바꾼다. 원문과 각 번역의 canonical, hreflang, 목록과 공개 주소를 확인한다.

코드 블록도 검수한다. 문법·식별자·외부 API·실제 원본 파일 경로는 유지하고 예제의 주석·프롬프트·출력·표시 문구는 번역한다. 공개 페이지 확인 명령은 해당 언어의 실제 URL과 본문, 목록 링크에 맞춘다. 검색 명령 자체가 일치하지 않도록 검증한다. 번역이 없는 한국어 링크는 언어를 표시한다.
