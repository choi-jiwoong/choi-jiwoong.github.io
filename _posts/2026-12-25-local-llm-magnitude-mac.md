---
title: "24GB 맥에서 249GB 모델을 돌릴 수 있을까? — Magnitude와 로컬 LLM 도구 4가지"
description: "SSD에서 전문가 가중치를 읽는 방식과 작은 모델을 메모리에 올리는 방식을 비교한다. M2 맥에서 코드 리뷰를 맡기기 전 확인할 세 가지도 정리했다."
date: 2026-12-25 15:00:00 +0900
topic: ai
series: local-llm-lab
series_order: 1
categories: [AI]
tags: [Magnitude, Ollama, MLX, llama.cpp, MoE, Apple Silicon]
---

도서관 게임에서 책 수레 옆을 지나가면 안내 문구가 나타난다. 문제는 수레에서 멀어져도 글자가 남는다는 것이다. 이 버그를 찾는 데 249GB짜리 모델이 필요할까?

[Magnitude 공식 홈페이지](https://magnitude.dev/)는 GPU·RAM·SSD에 모델을 나누어 실행하는 추론 엔진을 소개한다. 이 방식으로 작은 맥에 얼마나 큰 모델을 올릴 수 있을까? 그런데 코드 한 줄을 고치는 동안 매번 답을 기다린다고 생각하면 기준이 달라진다. **M2 맥북 프로 24GB라면 작은 모델로 버그를 재현할 질문부터 만들고, 그 모델이 놓치는 문제가 생겼을 때 큰 모델을 비교하겠다.**

여기서 로컬 LLM을 만든다는 말은 이미 학습된 가중치를 내려받아 내 컴퓨터에서 답을 생성하는 환경을 꾸린다는 뜻이다. 아래 수치는 공개 자료에서 확인했다. 이 맥에서 모델을 실행하거나 속도를 측정하지 않았다.

## 초당 31토큰이라는 숫자에서 빠진 것

Magnitude의 [벤치마크 표](https://magnitude.dev/benchmarks)에서 DeepSeek V4.1 Flash를 찾아보자. 배포 파일은 249GB이고, DSpark가 다음 토큰 후보를 제안하는 구성이다.

| 장비 | 저장장치 | 출력 생성 속도 |
| --- | --- | --- |
| RTX 5090 32GB와 시스템 RAM 64GB | PCIe 5.0 SSD | 초당 31토큰 |
| Mac mini M2 Pro 통합 메모리 32GB | 내장 SSD | 초당 4토큰 |

속도가 일정하다고 가정하고 출력 200토큰을 나눠 보면 약 6.5초와 50초다. 모델을 여는 시간과 긴 코드를 읽고 첫 글자를 내놓기까지의 시간은 이 계산에서 빠져 있다. 두 장비는 칩과 메모리까지 달라서 차이를 SSD 하나로 설명할 수도 없다. 이 표로 **M2 24GB에서 같은 모델이 실행되는지**는 알 수 없다.

### GPU 사양이 낮아도 쓸 수 있을까?

Magnitude는 CPU만으로도 추론을 지원한다. 다만 응답 속도를 가늠하려면 장비와 모델을 짝지어 봐야 한다. 같은 공식 표에서 RTX 3060 12GB, RAM 32GB, PCIe 4.0 SSD 구성은 Qwen 4 35B A3B에서 초당 77토큰, DeepSeek V4.1 Flash에서 초당 6토큰을 기록했다. 200토큰을 생성하는 데만 각각 약 2.6초와 33초다. 모델마다 후보 토큰을 만드는 방식도 달라 이 차이를 모델 크기 하나로 설명할 수 없다.

낮은 사양에서 코딩 보조가 목적이라면 짧은 함수 하나로 시작해 보자. 첫 답이 나오기까지 걸린 시간과 수정안이 맞는지를 함께 기록한 뒤, 같은 질문에 파일 하나를 추가해 보자. 모델이 열리더라도 편집기가 버벅거리면 더 작은 모델을 먼저 시도할 이유가 충분하다.

## 수레에 책을 모두 싣지 않아도 되는 이유

도서관에서 매번 필요한 대출 대장과 오늘 요청받은 책만 수레에 싣는다고 해 보자. 다음 독자가 같은 책을 찾으면 바로 건네면 된다. 매번 다른 서가로 가야 한다면 가벼운 수레로도 오래 걸린다.

MoE(Mixture of Experts) 모델에는 입력에 따라 선택되는 여러 계산 모듈, 즉 전문가가 있다. 라우터가 각 층에서 쓸 전문가를 고른다. Magnitude는 전문가 가중치를 RAM과 SSD에서 읽어 온다. 자주 쓰는 가중치가 메모리에 남아 있다면 디스크를 다시 읽는 일을 줄일 수 있다.

위 모델의 공식 표에는 전체 552B 중 16B 활성, 전문가 384개 중 토큰당 6개라고 적혀 있다. 하나는 파라미터 수, 다른 하나는 전문가 수다. 어느 비율도 필요한 메모리의 비율로 바로 쓸 수 없다. 공통으로 쓰는 가중치와 대화 문맥을 보관하는 KV 캐시에도 공간이 든다. 애플 실리콘에서는 CPU와 GPU가 같은 통합 메모리를 쓰므로 24GB에 별도 그래픽 메모리를 더해 계산하면 안 된다.

## Magnitude 말고 무엇을 써볼까?

| 도구 | 고르는 상황 | 먼저 확인할 제약 |
| --- | --- | --- |
| Magnitude | 앱에서 큰 MoE를 고르고 Hermes 같은 에이전트에 연결하고 싶다 | 모델별 지원 장비와 디스크 여유 |
| mlx-moe-offload | 맥에서 선택한 전문가만 SSD에서 읽는 과정을 코드로 보고 싶다 | 별도 실험 프로젝트다. 지원하는 모델 구조를 확인한다 |
| llama.cpp | GGUF 모델에서 CPU와 GPU에 맡길 부분을 조절하고 싶다 | `--cpu-moe`는 전문가 가중치를 CPU 쪽에 둔다. SSD에서 미리 읽는 기능과는 다르다 |
| MLX LM | 맥에서 Python으로 입력 처리와 메모리 사용을 조절하고 싶다 | `--prefill-step-size`를 줄이면 긴 입력의 최대 메모리 사용량을 낮출 수 있지만 처리 시간이 늘 수 있다 |
| Ollama | 터미널에서 작은 모델로 질문을 반복하고 싶다 | 로컬 모델인지 확인하고 문맥 길이를 정한다 |

원리가 가장 가까운 도구는 **mlx-moe-offload**다. 이 프로젝트의 Inkling 2비트 예시에서는 늘 메모리에 두는 부분만 약 35GB다. SSD에 약 270GB를 남겨도 24GB 맥에는 상주 부분부터 들어가지 않는다. 모델을 받기 전 가장 먼저 찾아볼 숫자다.

## 작은 모델에 코드 리뷰 한 건 맡겨 보기

[Ollama 시작 안내](https://docs.ollama.com/quickstart)에 따라 설치하고 앱을 연 뒤 터미널에서 실행한다. 모델 목록의 다운로드 크기는 약 2.5GB다. 실행 중 메모리 사용량은 이보다 커질 수 있다.

~~~bash
ollama run qwen3:4b
~~~

대화창에서 다음 설정을 먼저 입력한다. 4096은 짧은 실습을 위한 시작값이다.

~~~text
/set parameter num_ctx 4096
~~~

이어서 아래 질문을 보낸다. 매 프레임 같은 함수를 호출한다는 전제가 중요하다.

~~~text
매 프레임 아래 함수를 호출한다. 처음에 visible은 False다.
거리가 3 → 1 → 3일 때 매번 반환되는 값과
마지막에 안내가 남는 이유를 설명해 줘.
함수 한 줄로 고치고 거리 2에서 기대할 결과도 써 줘.

def update(distance, visible):
    if distance < 2:
        visible = True
    return visible
~~~

직접 따라가면 답은 `False → True → True`다. 멀어졌을 때 이전 값을 그대로 돌려준다. 함수 본문을 `return distance < 2`로 바꾸면 마지막은 False가 되고, 정확히 2일 때도 False다. 이 기준은 코드를 읽어 얻은 기대값이다. 모델이 실제로 낸 답은 아니다.

다른 터미널에서 `ollama ps`로 로드된 모델을 확인하고, 맥의 활성 상태 보기에서 메모리 탭을 연다. 같은 질문을 다시 할 때와 관련 파일을 더 붙일 때 다음 세 가지를 기록해 보자.

1. **정확성** — 기존 동작과 수정 후 동작을 구분하고 경계값 2까지 맞혔는가?
2. **대기 시간** — 처음 실행할 때와 두 번째 질문에서 답이 시작되기까지 각각 얼마나 걸렸는가?
3. **작업 여유** — 편집기를 켠 채 메모리 압력이 올라가거나 스왑 사용량이 계속 늘어나는가?

첫 질문부터 틀리면 더 나은 모델과 비교할 근거가 생긴다. 짧은 질문은 맞히는데 파일을 추가할 때만 느려지면, 먼저 관련 함수와 호출부만 남겨 본다. 이때 바꾸는 조건은 한 번에 하나다.

## 에이전트에 연결하기 전

[책 수레 작업 큐](/posts/solo-game-studio-resume-queue/)에 붙인다면 첫 임무는 수정안 작성까지만 맡기겠다. 코드 실행과 파일 변경은 별도로 승인한다. 모델이 로컬에서 돌아가도 에이전트가 웹 검색이나 원격 도구를 호출할 수 있다. Ollama의 로컬 전용 설정인 `OLLAMA_NO_CLOUD=1`도 다른 프로그램의 통신까지 막아 주지는 않는다.

Magnitude 엔진은 Apache-2.0으로 공개돼 있다. 모델 가중치에는 각 모델의 이용 조건이 적용된다. 로컬 추론에는 호출당 API 요금이 없어도 저장 공간과 전력, 답을 기다리는 시간은 든다. 작은 모델로 해결되는 일과 큰 모델이 필요한 일을 구분하면 그 비용을 어디에 쓸지도 보인다.

## Orca에서 두 에이전트에게 같은 버그를 맡긴다면

최근 [Orca](https://orca.dev/docs)를 설치해 여러 코딩 에이전트를 연결해서 개발하고 있다. 앞에서 고른 엔진은 모델이 답을 만드는 곳이다. Orca는 작업별로 Git 워크트리와 터미널을 나누고 Codex, Claude Code, Gemini CLI 같은 에이전트를 한 화면에서 다루는 개발 도구다. 같은 저장소를 서로 다른 작업 폴더에 펼쳐 두니 한쪽의 수정이 끝날 때까지 다른 쪽에서 파일을 되돌릴 필요가 없다.

책 수레로 돌아가 보자. 다음은 실제 작업 로그 대신 독자가 따라 해 볼 수 있도록 구성한 예시다. Orca에서 같은 커밋을 출발점으로 작업 두 개를 연다. 두 에이전트 모두에게 “거리 2 미만에서만 안내를 표시한다”는 규칙을 준다.

| 작업 | 에이전트에게 줄 요청 |
| --- | --- |
| `cart-fix` | 표시 함수만 고쳐 줘. 호출부와 테스트 파일은 그대로 둬. |
| `cart-test` | 구현은 건드리지 말고 3 → 1 → 3과 1 → 2를 차례로 넣는 테스트를 써 줘. |

두 번째 테스트는 왜 2에서 시작하지 않을까? 처음부터 안내가 꺼져 있으면 기존 코드도 거리 2에서 False를 돌려준다. 한 번 켜진 뒤 정확히 2로 돌아와야 버그를 잡는다. 테스트 쪽에서 원래 코드로 실패하는지 확인하고, 같은 테스트를 수정본에 적용해 통과하는지 살펴본다. 마지막 병합은 두 변경을 함께 검토한 뒤 결정한다.

워크트리가 나누는 것은 작업 파일이다. 같은 맥에서 로컬 모델 두 개를 띄우면 메모리를 함께 쓴다. 원격 모델을 쓰는 에이전트라면 해당 서비스의 사용량 한도도 그대로 적용된다.

## Orca에서 Magnitude에 받은 모델로 테스트 작성하기

앞의 `cart-test`만 로컬 모델에 맡겨 보자. **Orca에서 작업 폴더를 열고, 그 안에서 실행한 OpenCode가 Magnitude에 추론을 요청한다.** 기존 Codex 연결을 그대로 두고 로컬 작업을 하나 추가하기 좋은 구성이다. 아래는 공식 문서를 조합한 설정 예시다. 이 조합으로 실제 연동 테스트를 하지는 않았다.

1. 같은 맥에 OpenCode를 설치하고 Magnitude에서 호환 모델 하나를 내려받는다. 앞서 Ollama로 받은 모델이 자동으로 표시된다고 가정하지 않는다.
2. Magnitude 앱의 **Connections → OpenCode → Connect**를 누른다. 연결 카드에서 내려받은 모델을 선택하고 표시된 명령을 복사한다. OpenCode 버전에 따라 실행 옵션이 다르다.
3. Orca에서 `cart-test` 작업의 터미널을 열고 `pwd`로 작업 폴더를 확인한 뒤 복사한 명령을 실행한다. Magnitude는 계속 켜 둔다.
4. OpenCode의 모델 선택창에서 공급자가 Magnitude이고 모델이 방금 선택한 항목인지 확인한다. 먼저 “파일을 수정하지 말고 거리 1 → 2에서 원래 함수가 반환하는 값을 설명해 줘”라고 요청한다. 답과 모델 선택을 각각 확인한 뒤 테스트 작성을 맡긴다.

### 클라우드 사용량이 소진되면?

예를 들어 Codex는 클라우드에서 `cart-fix`를 구현하고 Claude Code는 변경 사항을 검토한다. 로컬 OpenCode는 테스트를 작성하고, 필요하면 Hermes를 Magnitude에 별도로 연결해 일일보고 초안을 맡긴다. 24GB 맥에서는 로컬 작업을 한 번에 하나씩 시작하겠다.

클라우드 한도에 걸려도 독립적인 로컬 테스트 작성은 계속할 수 있다. 중단된 세션이 자동으로 넘어가지는 않는다. 마지막 커밋, 아직 커밋하지 않은 변경 사항, 실패한 테스트와 다음 할 일을 기록해 두자. 다른 워크트리에서는 저장 전이거나 커밋하지 않은 수정이 보이지 않으므로 필요한 변경을 먼저 전달한다.

### Codex 자체를 로컬 모델로 쓰려면

대안으로 **Connections → Codex → Connect**에서 모델을 선택하고 Orca 터미널에서 아래 형식으로 실행한다. `MODEL_ID`에는 표시 이름 대신 연결 카드의 정확한 ID를 넣는다.

~~~bash
codex -c model_provider=magnitude --model magnitude-local/MODEL_ID
~~~

이 설정은 Codex의 게이트웨이와 모델 목록을 바꾼다. 연결 중에는 클라우드 모델 요청도 Magnitude를 거쳐 제공자에게 전달되므로 사용량 한도가 사라지지 않는다. 기존 방식으로 돌아가려면 Magnitude에서 연결을 해제한 뒤 Codex를 재시작한다.

## 참고자료

- [Magnitude · Official website](https://magnitude.dev/)
- [Magnitude · Magnitude](https://github.com/magnitudedev/magnitude)
- [huckiyang · mlx-moe-offload](https://github.com/huckiyang/mlx-moe-offload)
- [ggml-org · llama.cpp](https://github.com/ggml-org/llama.cpp)
- [MLX · MLX LM](https://github.com/ml-explore/mlx-lm)
- [Ollama · Quickstart](https://docs.ollama.com/quickstart)
- [Ollama · qwen3:4b](https://ollama.com/library/qwen3:4b)
- [Ollama · Local FAQ](https://docs.ollama.com/faq)
- [Apple · View memory usage in Activity Monitor on Mac](https://support.apple.com/guide/activity-monitor/view-memory-usage-actmntr1004/mac)
- [Magnitude · Benchmarks](https://magnitude.dev/benchmarks)
- [ggml-org · llama.cpp CLI](https://github.com/ggml-org/llama.cpp/blob/master/tools/cli/README.md)
- [Orca · What is Orca?](https://orca.dev/docs)
- [Stably · Orca](https://github.com/stablyai/orca)
- [Git · git-worktree](https://git-scm.com/docs/git-worktree)
- [Magnitude · OpenCode](https://docs.magnitude.dev/integrations/opencode)
- [Magnitude · Codex](https://docs.magnitude.dev/integrations/codex)
- [Magnitude · Hermes](https://docs.magnitude.dev/integrations/hermes)
