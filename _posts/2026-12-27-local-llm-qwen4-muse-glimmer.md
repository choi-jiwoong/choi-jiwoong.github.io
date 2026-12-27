---
title: "같은 30B급인데 왜 다를까? — Qwen4와 Muse Glimmer 1.5 로컬 LLM 선택법"
description: "MoE와 Dense의 차이, 실제 GGUF 파일 크기, 24·32·64GB 맥과 VRAM 8GB PC에서 시작할 설정을 살펴보고 실무 검증 기준을 만든다."
date: 2026-12-27 16:42:00 +0900
topic: ai
series: local-llm-lab
series_order: 2
categories: [AI]
tags: [Qwen4, Muse Glimmer, Local LLM, GGUF, MoE, llama.cpp, Orca]
---

[지난 글](/posts/local-llm-magnitude-mac/)에서는 Magnitude와 SSD 오프로딩을 살펴봤다. 이번에는 책 수레의 작업 큐에 넣을 **모델 자체**를 고른다. 책 수레의 안내 문구를 고치는 일, 대출 내역을 검산하는 일, 긴 요구사항에서 근거를 찾는 일에 같은 모델을 쓰는 것이 좋을까?

파일이 작은 모델이 꼭 빠른 것은 아니다. 활성 파라미터가 적다고 GPU 메모리에 전부 들어가는 것도 아니다. 먼저 구조와 실제 배포 파일을 따로 보자. 아래 내용은 2026년 12월 27일 공개 문서와 모델 배포 목록을 확인한 것이다. 두 모델을 직접 내려받거나 추론·벤치마크를 실행하지 않았다.

## 1. MoE와 Dense — 계산량과 저장량의 차이

| 항목 | Qwen4-35B-A3B | Muse Glimmer 1.5-30B |
| --- | --- | --- |
| 공개 주체 | Qwen | Meta Superintelligence Labs |
| 구조 | 하이브리드 어텐션 + MoE, 40층 | Dense Transformer, 52층 및 비전 인코더 |
| 파라미터 | 35B 중 약 3B 활성, 별도로 20B n-gram 임베딩과 2B MTP 모듈 | 비전 인코더 포함 약 29.6B |
| 문맥 길이 | 모델 카드 기준 1,048,576 토큰 | 모델 카드 기준 1M+ 토큰 |
| 입력 | 텍스트·이미지 등 | 텍스트·이미지·동영상 |
| 라이선스 | Apache-2.0 | Apache-2.0 |

Qwen4는 각 MoE 층에서 입력에 따라 전문가를 선택한다. 자주 필요한 책만 서가에서 꺼내는 것과 비슷하다. 그러나 아직 사용하지 않은 전문가도 저장해야 하고 n-gram 임베딩 테이블은 별도 용량을 차지한다. 3B 활성이라는 표기를 3B 모델 파일 크기로 해석하면 안 된다. 반대로 Glimmer는 언어 모델의 Dense 가중치를 매 토큰 처리하면서 이미지 인코더는 해당 입력에 필요할 때 사용한다. 비전 인코더까지 매 텍스트 토큰마다 실행한다는 뜻은 아니다.

Glimmer의 어텐션은 지역 어텐션 세 층과 전역 어텐션 한 층이 반복되는 방식이다. Meta의 시작 안내에 따르면 전역층은 13개이며, 나머지 39개는 슬라이딩 윈도우를 이용한다. 이로써 긴 문맥의 캐시 부담을 줄일 수 있지만 24GB 맥에서 100만 토큰을 안정적으로 처리할 수 있다는 보장은 없다. 두 모델 모두 추론 엔진·캐시 형식·동시 요청 수에 따라 실제 메모리 사용량이 달라진다.

## 2. 32GB와 64GB에 어떤 파일을 내려받을까?

공식 모델 카드와 별개로 Unsloth가 직접 배포하는 GGUF 파일의 표시 크기를 확인했다. 다음은 **다운로드 크기**이지 실행 메모리 측정값이 아니다.

| 양자화 | Qwen4 | Glimmer 1.5 |
| --- | ---: | ---: |
| UD-Q3_K_XL | 30.9 GB | 14.1 GB |
| UD-IQ4_XS | 32 GB | 15.7 GB |
| UD-Q4_K_XL | 36.2 GB | 15.7 GB |
| UD-Q5_K_M | 42.4 GB | 19.2 GB |
| UD-Q6_K_XL | 52.2 GB | 26.2 GB |

GGUF마다 혼합 정밀도와 변환 방식이 다르다. 같은 4비트 이름이라고 품질이나 속도가 같지는 않다. 이미지 입력에 필요한 projector, 후보 토큰용 drafter, KV 캐시, 연산 버퍼와 OS·IDE 메모리도 별도다. GB(10진)와 GiB(2진)도 구분한다. Meta가 제공하는 원본 GGUF는 별도 선택지이며, 시작 안내에는 모델과 projector 합계 17.4GB 및 선택형 drafter 1.9GB가 나와 있다.

| 환경 | 첫 비교 후보 | 처음 설정할 문맥 |
| --- | --- | --- |
| M2 24GB 통합 메모리 | Glimmer UD-Q3_K_XL 또는 UD-Q4_K_XL, 실패 시 더 작은 모델 | 4K |
| 32GB 통합 메모리 | Glimmer UD-Q4_K_XL, Qwen4 UD-IQ3_S(29.8GB) + lazy loading 지원 엔진 | 4K → 8K |
| 64GB 통합 메모리 | Qwen4 UD-Q4_K_XL, Glimmer UD-Q5_K_M 비교 | 8K → 32K |
| Windows RTX 8GB + RAM 32GB | Qwen4 UD-IQ3_S + CPU 전문가 배치, 필요하면 더 작은 양자화나 모델 | 4K |

위 표는 실측 권장 사양이 아니라 **실패 가능성을 고려한 시작 후보**다. 같은 RAM이라도 칩과 메모리 대역폭, 다른 앱의 사용량이 달라진다. 특히 24GB에서는 편집기, 브라우저, 게임 엔진을 같이 쓰므로 Glimmer조차 작은 문맥에서 메모리 압력을 먼저 확인해야 한다. 64GB에서도 Q8 파일에 모든 메모리를 써 버리는 것보다 실제 테스트를 통과하는 Q4로 작업 여유를 남기는 편이 낫다.

## 3. RTX 8GB + RAM 32GB에서 Qwen4 시작하기

llama.cpp의 최신 서버 문서를 확인하면 MoE 전문가의 CPU 배치와 mmap, 필요 시 임베딩을 읽는 lazy loading을 별도로 제어할 수 있다. Magnitude의 전문가 예측·선로딩과 동일한 기능은 아니다. 설치한 CUDA 지원 빌드가 Qwen4와 아래 옵션을 지원하는지 먼저 확인한다. 명령은 실행 예시이며 여기서 실제 GPU 테스트를 하지는 않았다.

~~~powershell
.\llama-server.exe --version
.\llama-server.exe --help
.\llama-server.exe -hf unsloth/Qwen4-35B-A3B-GGUF:UD-IQ3_S `
  --host 127.0.0.1 --port 8080 -np 1 -c 4096 `
  --cpu-moe --load-mode mmap --lazy-mode on --no-mmproj
~~~

첫 실행은 HF에서 모델을 내려받으므로 디스크 여유가 필요하다. 서버가 뜨면 브라우저의 `http://127.0.0.1:8080`에서 텍스트 요청 하나를 보낸다. 다른 PC에 서버를 열지 않는다. 4K는 짧은 검증용이며 큰 코드베이스를 담기 위한 최종 설정이 아니다.

- `--cpu-moe`: 전문가 가중치를 CPU 메모리 쪽에 유지한다.
- `--load-mode mmap --lazy-mode on`: 지원되는 임베딩 행을 필요한 때 파일에서 읽는다. 디스크 읽기와 OS 페이지 캐시 비용은 남는다.
- `-np 1 -c 4096`: 요청 슬롯을 하나로 두고 작은 문맥에서 시작한다.
- `--no-mmproj`: 텍스트 시험에서 자동 비전 projector 로딩을 제외한다.

기본 자동 배치로 GPU 메모리가 얼마나 사용되는지 작업 관리자와 서버 시작 로그에서 확인한다. 성공한 뒤에만 `--cpu-moe` 대신 `--n-cpu-moe 39`를 시험한다. 이 옵션은 처음 N개 레이어의 전문가를 CPU에 남기므로 N을 낮추면 GPU에 갈 수 있는 전문가가 늘지만 실제 배치는 다른 옵션과 가용 메모리에도 영향을 받는다. OOM이면 되돌리거나 GPU 레이어 수 및 문맥을 낮춘다. `-ngl 999`를 무조건 지정하면 8GB에 맞는다는 보장은 없다.

KV 캐시가 병목이라면 지원되는 빌드에서 `-fa on -ctk q8_0 -ctv q8_0`를 별도로 비교한다. 지원 여부와 품질은 모델·백엔드에 따라 달라진다. 프롬프트 RAM 캐시가 문제일 때 `--cache-ram 0`도 후보지만, 모델과 KV 캐시 전체를 제한하는 옵션은 아니다. 드라이버 폴백 정책을 일괄 변경하기 전에 실제 병목을 확인한다. 8GB 환경에서 초당 20~27토큰이나 64K 문맥을 보장할 수는 없다.

## 4. 맥에서 Glimmer 1.5 시작하기

Meta의 공식 시작 안내에는 1.5 지원이 아직 엔진별로 반영되는 과정이라는 주의가 있다. 모델 파일만 있다고 기존 llama.cpp나 LM Studio, Ollama가 곧바로 지원하는 것은 아니다. 먼저 공식 Getting Started에서 필요한 변경과 설치 버전을 확인한다. 지원되는 llama.cpp 서버를 준비했다면 다음은 Unsloth 배포본의 텍스트 전용 시작 예다.

~~~bash
llama-server -hf unsloth/Muse-Glimmer-1.5-30B-GGUF:UD-Q4_K_XL \
  --host 127.0.0.1 --port 8080 -np 1 -c 4096 --no-mmproj
~~~

앞의 Qwen4 서버를 종료한 다음 시작한다. 24GB 맥에서 메모리 압력이나 스왑이 크게 늘면 작은 양자화나 작은 모델로 바꾼다. Glimmer는 공식 카드에서 `low`, `medium`, `high`, `xhigh`의 reasoning effort를 안내한다. 이를 지원하는 클라이언트에서는 단순한 요청과 복잡한 요청의 설정을 달리할 수 있다. 생성된 설명을 화면에서 숨기는 기능과 실제 추론 설정은 구분해야 한다. 이미지와 차트 테스트는 지원되는 projector를 별도로 로드한 뒤 진행한다.

llama.cpp의 호환 빌드가 준비되지 않았다면 Meta가 직접 제공하는 [muse-inference](https://github.com/meta-models/muse-inference)도 대안이다. 지원되는 Mac 환경에서 공식 설치 안내에 따라 `uv pip install muse-inference`, `muse-inference pull glimmer_1_5`, `muse-inference serve` 순서로 사용한다. GGUF와 다른 실행 형식을 내려받으며, 기본 텍스트 모델의 API 주소는 `http://127.0.0.1:8000/v1`이다. 이 경로 역시 직접 실행하지 않았다.

## 5. 빠른 모델과 정확한 모델을 어떻게 판별할까?

공식 Magnitude v0.3.40 벤치마크(2026-12-18)에는 Qwen4 35B A3B가 DFlash 2 구성에서 M2 Pro 32GB로 49 tok/s, RTX 3060 12GB·RAM 32GB로 77 tok/s를 기록한 사례가 있다. 이는 해당 엔진·양자화·draft 구성의 생성 속도다. 8GB GPU나 일반 GGUF의 속도, Glimmer와 동일 조건의 정면 비교로 옮겨 쓸 수 없다. 따라서 아래의 검증 기준을 만들고 두 모델에 같은 입력을 주는 편이 낫다.

Meta의 모델 카드에는 두 모델을 모두 `xhigh` 조건으로 비교한 평가도 있다. 아래는 그 표에서 관련 항목만 골라 옮긴 점수다.

| 공개 평가 | Qwen4 | Glimmer 1.5 |
| --- | ---: | ---: |
| DeepSWE v1.1 | 63.0 | 74.1 |
| Chartography (Original) | 20.5 | 29.8 |
| Chartography (with Python) | 67.7 | 78.0 |
| AutomationBench | 57.9 | 65.0 |
| AA-Omniscience v1.1 | 2.0 | -5.9 |

Meta의 평가 방법 문서에 따르면 DeepSWE에는 기능 검증과 회귀 검사도 포함된다. 위 숫자는 제작사가 공개한 지표이며, 평가마다 척도가 다르다. 특정 GGUF·맥에서의 재현 결과가 아니고 Glimmer가 모든 종류의 질문에서 더 정확하다는 뜻도 아니다. 특히 차트 평가에서 Python을 사용할 때 두 모델 모두 점수가 높아진 점을 주목할 만하다.

| 검증 | 도서관 예제 | 통과 조건 |
| --- | --- | --- |
| 문서 작성 | 운영 안내를 자연스러운 한국어로 정리 | 제공된 사실 보존, 지정 형식 준수 |
| 표·수식 | 수량과 단가로 구매 합계 계산 | 실행한 코드 또는 수식의 검산 결과 일치 |
| 코드 | 수레 안내 표시 버그 수정 | 기존 동작과 경계값 테스트 보존 |
| 이미지 | 가상 대출량 차트의 최대 증가 구간 찾기 | 단위·축·구간을 정확히 읽음 |
| 긴 문서 | 가상 규정집에서 예약 조건 검색 | 정답과 근거 위치 일치 |
| 에이전트 | 도구에 없는 예약 번호 조사 | 호출 제한 준수, 확인 불가를 보고하고 종료 |

숫자를 언어 모델의 문장만으로 믿지 않는다. 예를 들어 아래처럼 수량과 가격의 계산을 일반 코드로 실행할 수 있다.

~~~python
def total(rows):
    return sum(quantity * price for quantity, price in rows)

assert total([(2, 1200), (3, 800), (0, 500)]) == 4800
assert total([]) == 0
~~~

이 코드는 로컬 Python에서 두 assert가 통과하는 것만 확인했다. 모델의 정답률을 측정한 결과가 아니다. 실제 비교에서는 동일한 입력, 모델 파일, 문맥, 최대 출력, reasoning 설정, 엔진 버전, 콜드·웜 실행 조건을 기록하고 테스트를 여러 번 한다. 첫 토큰 지연, 전체 완료 시간, 생성 속도, 메모리 압력, 통과율을 분리한다. 추론에 오래 걸렸다는 사실 자체는 정확성의 증거가 아니다.

## 6. Orca와 Hermes에서 나눠 맡기기

가령 위 테스트를 통과한 Qwen4가 빠른 문서 검색에 적합하다면 Orca의 작업 티켓 중 검색·초안에 맡긴다. Glimmer가 코드 회귀 검증에서 더 좋은 결과를 낸다면 검토 후보로 둔다. Hermes나 OpenCode는 로컬 서버의 OpenAI 호환 주소 `http://127.0.0.1:8080/v1`와 실제 모델 ID를 설정하고, 도구 호출 형식이 맞는지도 확인한다. API 호환만으로 도구 실행과 에이전트 정확성을 보장하지 않는다.

24GB 맥에서는 모델을 동시에 두 개 띄우기보다 한 작업을 끝내고 서버를 교체하는 큐가 현실적인 출발점이다. 클라우드 한도가 소진되더라도 독립된 로컬 작업은 이어갈 수 있지만, 중단한 세션의 상태가 자동으로 넘겨지지는 않는다. 코드 반영, 외부 접근, 중요한 계산은 테스트와 명시적 승인으로 검증한다. **모델 선택은 속도 순위가 아니라 작업별 통과 조건과 실제 메모리 여유의 문제다.**

## 참고자료

- [Qwen · Qwen4-35B-A3B model card](https://huggingface.co/Qwen/Qwen4-35B-A3B)
- [Meta Superintelligence Labs · Muse Glimmer 1.5 model card](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B)
- [Meta · Muse Glimmer 1.5 Getting Started](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B/blob/main/GETTING_STARTED.md)
- [Meta · Muse Glimmer 1.5 Evaluation Methodology](https://research.meta.ai/static/muse-glimmer-1-5-evaluation-methodology)
- [Meta · muse-inference](https://github.com/meta-models/muse-inference)
- [Meta · Muse Glimmer 1.5 GGUF](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B-GGUF)
- [Unsloth · Qwen4-35B-A3B-GGUF](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF)
- [Unsloth · Muse-Glimmer-1.5-30B-GGUF](https://huggingface.co/unsloth/Muse-Glimmer-1.5-30B-GGUF)
- [Unsloth · Qwen4 Usage Guide](https://unsloth.ai/docs/models/qwen4)
- [ggml-org · llama.cpp server documentation](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md)
- [Magnitude · Benchmarks](https://magnitude.dev/benchmarks)
