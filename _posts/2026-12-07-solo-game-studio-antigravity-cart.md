---
title: 'Antigravity로 책 수레 상호작용 구현하기 — 티켓에서 게임 씬까지'
description: '승인된 GLB를 별도 Git 작업 트리에 넣고 Godot 4에서 접근·이탈에 따라 안내를 표시한다.'
date: 2026-12-07 00:00:00 +0900
topic: ai
series: solo-game-studio
series_order: 3
categories: [AI]
tags: [Antigravity, Godot, Git, Game Development]
---

2편에서 책 수레 모델의 크기와 방향을 검토하고 GLB로 넘겼다. 이제 첫 도서관 씬에 수레를 배치한다. 이번 티켓의 완료 조건은 간단하다. **멀리서는 안내가 숨겨져 있고, 접근하면 표시되며, 벗어나면 다시 숨겨진다.** 이 편에서는 예제 엔진으로 Godot 4를 사용한다.

## 작업 트리와 개발 티켓을 준비한다

게임 저장소에서 티켓 전용 Git 작업 트리를 만든다. 작업 트리 경로와 승인된 GLB를 Antigravity에 알려준다.

```bash
git worktree add -b feature/book-cart ../game-book-cart
cd ../game-book-cart
git status --short
```

Antigravity에서 `game-book-cart` 폴더를 열고 아래 요청을 전달한다. 기존 씬이나 이동 코드가 있다면 그 구조 안에서 수정한다.

> 도서관 시작 씬에 승인된 `cart.glb`를 배치한다. Godot 4의 `Area3D`로 플레이어의 진입과 이탈을 감지하고 ‘책 수레’ 안내 표시를 바꾼다. 플레이어만 반응해야 한다. 멀리 있음 → 접근 → 이탈을 두 번 확인하고, 변경한 파일과 확인 결과를 적는다. 게임 규칙·인벤토리·저장 로직은 수정하지 않는다. 검토까지 작업 트리에 남겨 둔다.

GLB는 수레의 외형을 담당한다. 감지 영역은 수레 주변에 따로 만든다. 그러면 수레 모델을 교체해도 안내가 나타나는 거리를 씬에서 조정할 수 있다.

## Godot에서 플레이어가 들어오고 나가는지 연결한다

`Area3D` 아래에 `CollisionShape3D`를 두고 `BoxShape3D`의 크기를 수레 주변으로 맞춘다. `Area3D`의 감지 마스크에는 플레이어의 충돌 레이어가 포함되어야 한다. 플레이어 본체를 `player` 그룹에 넣고, 스크립트의 `prompt` 속성에는 화면의 `Label`을 지정한다. 아래 예제는 로컬 플레이어 한 명이 영역에 출입하는 경우다.


```gdscript
extends Area3D

@export var prompt: Label

func _ready() -> void:
    prompt.hide()
    body_entered.connect(_on_body_entered)
    body_exited.connect(_on_body_exited)

func _on_body_entered(body: Node3D) -> void:
    if body.is_in_group("player"):
        prompt.show()

func _on_body_exited(body: Node3D) -> void:
    if body.is_in_group("player"):
        prompt.hide()
```

충돌 레이어는 어떤 물체를 감지할지 정한다. 그룹 검사는 같은 레이어에 있는 다른 물체가 안내를 바꾸는 일을 막는다. 게임 흐름에 따라 플레이어가 감지 영역 안에서 시작하는 경우도 따로 확인한다.

## 에이전트의 요약과 엔진 확인을 함께 본다

작업 트리에서 `git status --short`와 `git diff --check`를 먼저 읽는다. 새 파일은 기본 `git diff`에 나타나지 않으므로 파일 목록에서 확인해 씬과 스크립트도 직접 검토한다. 엔진에서는 감지 영역 밖에서 씬을 시작해 수레 쪽으로 걸어갔다가 다시 나오는 동작을 두 번 수행한다. 안내가 예상보다 일찍 보인다면 모델 위치와 감지 영역의 위치·크기를 확인한다.

| 확인 항목 | 기대 결과 |
| --- | --- |
| 시작할 때 플레이어가 영역 밖에 있음 | 안내가 숨겨져 있다. |
| 플레이어가 접근하거나 이탈함 | 접근하면 나타나고 이탈하면 사라진다. 두 번째에도 같다. |
| 플레이어 그룹이 아닌 물체가 영역에 있음 | 안내 상태가 바뀌지 않는다. |

로컬 검증에서는 Blender로 만든 시험 GLB를 Godot 4에 가져오고, 창 없이 엔진을 실행해 충돌 신호와 안내 상태를 확인했다. 플레이어를 이동시켰을 때 안내 상태는 `숨김 → 표시 → 숨김 → 표시 → 숨김` 순서였다. Antigravity 계정으로 직접 실행하거나 사람이 창을 띄워 플레이하는 검증은 이 실습 범위에 포함되지 않았다. 실제 프로젝트에 적용하면 검토를 통과한 결과를 승인하고, 다음 편의 작업 큐에 넘긴다.

## 참고자료

- Google · [Antigravity CLI 명령 참조](https://antigravity.google/docs/cli/reference/?app=antigravity)
- Git 프로젝트 · [git-worktree](https://git-scm.com/docs/git-worktree)
- Godot Engine · [Area3D](https://docs.godotengine.org/en/stable/classes/class_area3d.html)
- Godot Engine · [명령줄에서 프로젝트 실행하기](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html)
