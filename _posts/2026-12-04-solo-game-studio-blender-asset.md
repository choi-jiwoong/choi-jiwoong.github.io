---
title: 'Meshy 모델을 Blender에서 게임 자산으로 다듬기 — 책 수레 GLB 검사'
description: '책 수레 GLB를 Blender로 열어 크기·원점·재질을 확인하고 개발 단계에 넘길 파일을 준비한다.'
date: 2026-12-04 00:00:00 +0900
topic: ai
series: solo-game-studio
series_order: 2
categories: [AI]
tags: [Meshy, Blender, glTF, Game Development]
---

1편의 티켓은 도서관의 책 수레를 플레이어가 발견하는 장면이었다. 이번 편에서는 게임 씬에 놓을 수레를 준비한다. 수레가 그럴듯하게 보이더라도 게임 바닥에서 뜨거나, 방향이 반대로 들어오거나, 옆의 문보다 크면 씬에 바로 쓸 수 없다. 게임에서 쓸 자산의 조건을 먼저 정하면 무엇을 생성하고 무엇을 수정할지 판단하기 쉽다.

## Meshy에서 만들 것은 책 수레 하나다

첫 모델은 나무 수레 한 개로 좁힌다. 실내 조명이나 바닥까지 생성 결과에 포함되면 씬 조명과 배치를 따로 바꾸기 어렵다. 다음처럼 한 물체의 형태와 분리 조건을 적는다.

> A single compact wooden library book cart with two shelves and four small wheels, simple readable silhouette, upright, isolated, no floor, room, text, or logos.

생성한 모델에서 바퀴와 선반이 분명한 후보를 골라 GLB로 내려받는다. 이 프롬프트는 형태를 요청하는 예시다. 크기와 원점은 파일을 열어 확인한다. 외부 배포에 쓸 자산은 생성 경로와 그 계정에 적용되는 사용 조건도 함께 기록한다.

## Blender에서 무엇을 확인할까?

Blender의 **File → Import → glTF 2.0**으로 GLB를 열고, 프로젝트에서 정해 둔 플레이어 크기와 비교한다. 소규모 게임이라면 문이나 책장처럼 이미 규격을 정한 소품 하나를 기준으로 삼아도 된다.

| 검사 | 확인할 내용 |
| --- | --- |
| 크기와 바닥 | 손잡이가 플레이어와 어울리는 높이인지, 바퀴 바닥이 기준면에 닿는지 확인한다. |
| 방향과 원점 | 수레를 회전했을 때 바닥 중앙을 기준으로 잘 도는지 확인한다. 여러 메시로 구성됐다면 수레의 부모 노드를 기준으로 삼는다. |
| 메시와 재질 | 불필요한 배경 메시, 뒤집힌 면, 빠진 텍스처가 있는지 살핀다. 삼각형 수는 같은 프로젝트의 다른 소품과 비교한다. |

배치와 크기를 조정한 뒤 편집 가능한 `.blend`를 남긴다. 내보낼 수레만 선택해 **File → Export → glTF 2.0**에서 GLB로 저장하고, 선택한 물체만 내보내도록 설정한다. 수정한 GLB를 새 씬에 다시 열어 빠진 부품이 없는지 먼저 확인한다. 엔진에 가져온 뒤에는 방향과 재질을 다시 살핀다. 회전 중심과 충돌 영역은 게임의 상호작용 방식에 맞춰 별도로 배치할 수 있다.

## 검사 결과와 승인할 파일을 함께 남긴다

로컬 스타터의 `inspect_asset.py`는 GLB를 Blender에서 열고 각 메시의 이름, 삼각형 수, Blender 단위의 크기를 JSON으로 기록한다. 이 수치는 메시별 값이다. 여러 메시로 된 수레의 전체 높이나 게임 속 가독성은 씬에서 확인한다.

```bash
mkdir -p asset-review
blender --background --factory-startup --disable-autoexec \
  --python-exit-code 1 --python inspect_asset.py -- \
  "$PWD/cart.glb" "$PWD/asset-review"
```

검사용 파일은 `asset-review/asset.blend`와 `asset-review/asset-check.json`으로 남는다. 수정이 필요하면 Blender에서 손보고 GLB를 다시 내보낸다. 스타터의 작업 큐를 이미 사용 중이라면, 자산 검토 대기 상태에서 수정본을 `pm.py revise-asset`으로 제출해 다시 검사한 후 `pm.py approve-asset`으로 승인한다.

이 글의 로컬 검증에서는 Blender 기본 도형으로 만든 선반 두 개짜리 시험 GLB를 읽고 두 메시의 검사 결과와 `.blend`를 생성했다. Meshy 생성은 독자가 따라 할 수 있는 절차로 제시했다. 다음 편에서는 이 시험 GLB와 같은 형식의 자산을 Godot 씬에 넣고 플레이어가 접근할 때 안내를 표시한다.

## 참고자료

- Meshy · [Text to 3D API와 GLB 출력](https://docs.meshy.ai/en/api/v2/text-to-3d)
- Godot Engine · [3D 씬을 가져올 수 있는 파일 형식](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/available_formats.html)
