---
title: 'AI 제작팀에서 누가 일을 시킬까? — 책 수레 티켓 한 장으로 시작하기'
description: '가상의 도서관 3D 게임을 예제로 사람, AI, 로컬 작업 큐가 기획과 실행을 어떻게 나누는지 살펴본다.'
date: 2026-12-01 00:00:00 +0900
topic: ai
series: solo-game-studio
series_order: 1
categories: [AI]
tags: [Hermes Agent, Codex, Antigravity, Blender, Game Development]
---

지난 글에서는 도서관 예약에 필요한 도서와 지점이 확정되면, 일반 코드가 그 값으로 예약을 처리하도록 설계했다. 이번에는 같은 가상의 도서관을 3D 게임으로 만들어 본다. 첫 기능은 책 수레 하나다. 플레이어가 가까이 가면 안내가 나타나고, 멀어지면 사라진다.

이 작은 기능에도 기획, 모델링, 개발, 검토가 들어간다. 어느 AI에게 무엇을 맡길지는 비교적 정하기 쉽다. 더 어려운 질문은 **누가 다음 작업을 시작하고, 중간에 멈췄을 때 어디서 이어가느냐**다. [모든 단계에 LLM이 필요할까 — 판단과 실행 분리하기](/posts/agent-design-deterministic-execution/)

## 첫 지시는 사람이 내린다

제작자인 내가 “도서관 첫 씬에서 책 수레를 발견하는 경험을 만든다”고 정한다. Codex에는 이 문장을 바탕으로 Meshy용 영어 프롬프트와 개발 티켓 초안을 작성하게 한다. 내가 검토할 항목은 작업 범위와 완료 조건이다. 책 수레 하나를 배치하는 일에 인벤토리나 저장 기능까지 넣으면, 어떤 변화가 잘됐는지 확인하기 어려워진다.

| 항목 | 책 수레 티켓 |
| --- | --- |
| 목표 | 첫 도서관 씬에서 책 수레를 발견하면 안내를 표시한다. |
| 모델 자산 | 나무 책 수레 한 개를 GLB로 준비하고, Blender에서 크기와 바닥 위치를 확인한다. |
| 개발 범위 | 첫 씬에 수레를 배치하고 접근·이탈에 따라 안내 표시를 바꾼다. |
| 완료 조건 | 멀리서 안내가 숨겨져 있고, 접근하면 나타나며, 다시 멀어지면 사라진다. 같은 동작을 두 번 반복해 확인한다. |
| 최종 승인 | 제작자가 게임 엔진에서 직접 확인한 뒤 닫는다. |

이 티켓을 기획 문서, 자산 전달, 개발 확인에 공통으로 쓴다. 예를 들어 수레가 바닥에 뜬다면 Blender에서 내보낸 GLB의 문제인지, 게임 씬에서 지정한 위치의 문제인지 각각 확인할 수 있다.

## 사람의 판단과 작업 배정 코드를 연결한다

| 담당 | 맡은 일 | 다음 단계에 넘기는 것 |
| --- | --- | --- |
| 제작자 | 목표와 완료 조건을 정하고 자산·개발 결과를 승인한다. | 목표, 승인 |
| Hermes Agent | 원하면 자연어로 요청을 정리하고 운영 명령을 안내한다. | 티켓 초안이나 확인할 항목 |
| Codex | 제작 티켓과 Meshy 프롬프트 초안을 만든다. | `plan.json` |
| Meshy와 Blender | Meshy에서 모델을 만들고, Blender에서 메시와 크기를 확인하고 필요하면 손본다. | 승인할 GLB, `.blend`, 검사 결과 |
| Antigravity | 승인된 GLB를 게임 작업 트리에 넣고 티켓을 구현한다. | Git 변경 사항, 검토할 기능 |
| Python 작업 큐 | 현재 단계, 승인 여부, 재시도 시각을 저장하고 다음 작업을 꺼낸다. | 작업 상태와 일일보고 |

Hermes는 연결한 모델로 동작한다. 예를 들어 Hermes에서 Codex 계정으로 로그인하고 별도 Codex CLI도 같은 사용량 한도를 공유한다면, 두 도구 모두 같은 시기에 멈출 수 있다. 그래서 이 예제에서는 스케줄러가 주기적으로 Python 프로그램을 실행한다. 프로그램은 대기 시각이 지났는지와 사용자가 승인했는지를 읽고 다음 단계로 넘어간다. 원한다면 Codex에 사용량 제한이 걸렸을 때 로컬 Ollama가 기획 초안을 이어받도록 설정할 수 있다. Antigravity 개발과 Meshy 모델 생성은 각각의 단계에 남는다.

## 모델 없이 대기와 재개를 확인한다

실습 스타터를 푼 폴더에서 아래 명령을 실행한다. 첫 `tick`은 사용량 제한을 재현하고, `report`는 그 상태를 보고서에 적는다. 잠시 뒤 다시 `tick`을 실행하면 같은 티켓이 이어진다.

```bash
python3 pm.py init --demo
python3 pm.py tick
python3 pm.py report
sleep 2
python3 pm.py tick
```

`studio-state/report-YYYY-MM-DD.md`에는 사용량 제한과 재시도 가능 시각이 남는다. 두 번째 `tick` 뒤에는 `studio-state/task-1/plan.json`이 생기고 작업 상태가 `asset_input`으로 바뀐다. 이때 PM은 GLB가 제출되기를 기다린다. 실서비스에서 기록하는 재시도 시각은 다시 요청해 볼 때이며 실제 할당량 복구 시각은 각 서비스에서 확인한다. 로그인이나 결제를 확인해야 하는 실패는 사람이 살펴본 뒤 재개한다.

이 글에서 확인한 것은 로컬 모의 실행에서 대기 보고서가 만들어지고 같은 티켓이 재개되는 과정이다. 책 수레의 게임 속 동작은 구현한 뒤 엔진에서 별도로 확인한다. 다음 편에서는 GLB를 Blender로 열어 크기와 피벗을 확인하고, 수정한 자산을 개발 단계에 넘기는 흐름을 다룬다.

## 참고자료

- Hermes Agent 프로젝트 · [AI Providers 원본 문서](https://github.com/hermes-agent-org/hermes/blob/main/website/docs/integrations/providers.md)
- OpenAI · [Codex CLI 명령줄 옵션](https://learn.chatgpt.com/docs/cli/reference)
- Google · [Antigravity CLI 명령 참조](https://antigravity.google/docs/cli/reference/?app=antigravity)
- Meshy · [Text to 3D API와 GLB 결과](https://docs.meshy.ai/en/api/v2/text-to-3d)
- Ollama · [Chat API](https://docs.ollama.com/api/chat)
