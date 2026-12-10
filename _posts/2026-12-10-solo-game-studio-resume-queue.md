---
title: '사용량 한도에 걸린 작업은 어떻게 이어갈까 — 로컬 큐와 Ollama'
description: '책 수레 티켓으로 재시도 가능한 제한과 인증·과금 오류를 구분하고, 로컬 큐와 선택형 Ollama가 기획을 이어가는 과정을 살펴본다.'
date: 2026-12-10 19:10:00 +0900
topic: ai
series: solo-game-studio
series_order: 4
categories: [AI]
tags: [Workflow, Retry, Codex, Ollama, Game Development]
---

책 수레에 가까이 가면 안내가 뜨고, 멀어지면 사라진다. [3편의 책 수레 구현](/posts/solo-game-studio-antigravity-cart/)에서 확인한 동작이다. 이 작업을 자동으로 돌리는 날, 기획 도구가 사용량 한도에 걸렸다고 해보자. 다음 실행에서 알고 싶은 것은 두 가지다. **어느 티켓의 어느 단계에서 멈췄는가? 지금 같은 단계를 다시 시도해도 되는가?**

## 모델이 쉬는 동안에도 티켓은 남아 있어야 한다

스타터는 작업 목록과 현재 위치를 `studio-state/queue.json`에 기록한다. `index`는 작업 번호에 대응하는 목록의 위치이고, `phase`는 기획이나 개발 같은 현재 단계다. 사용량 제한에 걸리면 같은 `index`와 `phase`를 유지하면서 시도 횟수 `attempts`를 늘리고 재시도 가능 시각 `next_at`을 저장한다.

`tick`은 기존 상태를 읽고, 재시도 시각이 아직 오지 않았다면 모델을 호출하지 않고 반환한다. 이후 스케줄러나 사람이 다시 `tick`을 실행해야 재시도가 일어난다. 실제 모드의 간격은 30분, 1시간, 2시간, 최대 4시간이다. **이 시각은 프로그램이 다시 요청을 보내도 된다고 판단한 때다.** 서비스의 할당량 복구 시각은 별도로 확인한다. 현재 스타터는 실패 횟수에 따른 간격을 사용하며 제한 응답의 복구 시각을 파싱하지 않는다.

## 오류가 같아 보여도 운영 대응은 다르다

OpenAI API의 오류 문서는 인증 오류와 요청 빈도 제한, 사용 가능 크레딧 또는 지출 한도 문제를 구분한다. HTTP 429만으로 기다리면 풀릴지 판단하기 어렵다. Codex나 Antigravity CLI의 오류 출력은 환경에 따라 달라질 수 있으므로, 아래 분류는 스타터가 인식하는 문자열과 그때의 동작을 보여준다.

| 상황 | 스타터 동작 | 운영자가 할 일 |
| --- | --- | --- |
| `429`, `rate limit` 등 제한으로 인식 | 티켓과 단계는 그대로 두고 재시도 시각을 저장한다. | 제공사 화면에서 사용량을 확인한다. |
| `insufficient_quota`, `billing`, `out of credits` 등 과금 신호 | 과금 신호를 먼저 검사해 `blocked`로 전환한다. | 크레딧·사용 한도를 확인한 뒤 재개 여부를 결정한다. |
| 인증 오류 등 분류되지 않은 실패 | `blocked`로 전환하고 로그인·설정·작업 경로 확인을 안내한다. | 오류 원인을 확인하고 해결한 뒤 `python3 pm.py retry`를 실행한다. |

`retry`는 확인 대기 중이던 단계를 복원한다. 실제 실행은 다음 `tick`에서 시작한다. 개발 단계가 중단됐다면 먼저 작업 트리의 `git status --short`와 diff를 확인한다. 스타터는 개발 실행 전에 복구용 상태를 기록하지만, 에이전트가 남긴 파일 변경을 지우거나 완료된 동작을 자동으로 식별하지 않는다.

## Ollama에는 기획 초안만 맡긴다

설치해 둔 로컬 Ollama 모델이 있다면 PM을 실행하는 환경에 `STUDIO_OLLAMA_MODEL`을 지정할 수 있다. 예제는 Codex **기획 단계**에서 사용량 제한을 감지했을 때만 로컬 `127.0.0.1:11434/api/chat`으로 요청한다. 작업에 필요한 값은 Meshy용 프롬프트, 개발 티켓, 완료 조건의 세 문자열이다. Ollama의 `format`에 JSON Schema를 전달하고, 응답이 실제로 세 항목을 모두 갖췄는지 코드에서 다시 확인한다.

이 설정은 책 수레의 기획 초안을 만드는 대안이다. Blender 검사나 Antigravity 개발은 기존 단계에서 진행한다. 로컬 서버에 연결할 수 없으면 스타터는 제한 대기로 돌아간다. 명세에 맞는 초안이라도 “영역에 접근할 때만 안내가 뜬다”는 요구가 유지됐는지 사람의 확인이 필요하다.

## 네 번의 상태를 확인한다

스타터를 새 폴더에 풀고 `game-studio-pm` 폴더에서 실행한다. 아래 데모에는 계정이나 모델이 필요 없다.

~~~bash
python3 pm.py init --demo
python3 pm.py tick       # 첫 기획에 사용량 제한을 넣는다.
python3 pm.py tick       # 재시도 시각 전이라면 같은 단계로 남는다.
python3 pm.py report     # 대기 원인과 다음 재시도 가능 시각을 기록한다.
sleep 2
python3 pm.py tick       # 같은 티켓에서 기획을 이어간다.
~~~

직접 실행했을 때 첫 두 번의 `tick`에서 작업 1번은 `plan`에 머물렀다. 대기 후에는 같은 작업이 `asset_input`으로 바뀌었고 `studio-state/task-1/plan.json`에 책 수레 티켓이 생겼다. 별도로 모의 응답을 넣어 빈도 제한, 과금 신호가 섞인 429, 인증 오류의 분류를 비교하고 Ollama 요청 형식과 응답 처리를 확인했다. 클라우드 모델과 실제 Ollama 서버는 호출하지 않았다.

다음 편에서는 이 기록을 일일보고로 읽고, 검토 대기와 승인 완료를 기준으로 다음 티켓을 여는 과정을 살펴본다.

## 참고자료

- OpenAI · [API 오류 코드](https://developers.openai.com/api/docs/guides/error-codes)
- Google · [Antigravity CLI 명령과 사용량 조회](https://antigravity.google/docs/cli/reference/?app=antigravity)
- Ollama · [Chat API와 JSON 응답 형식](https://docs.ollama.com/api/chat)
