---
title: "같은 30B급인데 왜 다를까? — Qwen4와 Muse Glimmer 1.5 로컬 LLM 선택법"
description: "MoE와 Dense의 차이, 실제 GGUF 파일 크기, 24·32·64GB 맥과 VRAM 8GB PC에서 시작할 설정을 살펴보고 실무 검증 기준을 만든다."
date: 2026-12-27 16:42:00 +0900
last_modified_at: 2026-12-27 19:11:00 +0900
topic: ai
series: local-llm-lab
series_order: 2
categories: [AI]
tags: [Qwen4, Muse Glimmer, Local LLM, GGUF, MoE, Magnitude, Orca]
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
| Windows RTX 8GB + RAM 32GB | 기존 Magnitude Qwen3.6 또는 호환 모델 확인 후 Qwen4 검토 | 4K |

위 표는 실측 권장 사양이 아니라 **실패 가능성을 고려한 시작 후보**다. 같은 RAM이라도 칩과 메모리 대역폭, 다른 앱의 사용량이 달라진다. 특히 24GB에서는 편집기, 브라우저, 게임 엔진을 같이 쓰므로 Glimmer조차 작은 문맥에서 메모리 압력을 먼저 확인해야 한다. 64GB에서도 Q8 파일에 모든 메모리를 써 버리는 것보다 실제 테스트를 통과하는 Q4로 작업 여유를 남기는 편이 낫다.

## 3. RTX 8GB + RAM 32GB에서 사용할 실행 환경

Windows PC에서는 운영체제의 앱 제어 정책으로 직접 서버를 실행할 수 없는 구성을 실습 대상에서 제외한다. 보안 정책을 변경하거나 우회하지 않는다. 대신 [3편 실험](/posts/local-llm-rtx2070-qwen36-tuning/)에서 동작을 확인한 Magnitude와 OpenCode의 기존 연결을 사용한다.

Qwen4 자체는 이 8GB PC에서 직접 검증하지 않았다. Magnitude의 모델 목록에서 호환 여부를 먼저 확인하고, 지원되는 양자화가 있다면 짧은 문맥부터 시작하며 GPU·RAM·디스크 사용량과 작업 완료 여부를 확인한다. 지원되지 않거나 메모리가 부족하면 기존 Qwen3.6 또는 더 작은 모델을 선택한다. 8GB 환경에서 초당 20~27토큰이나 64K 문맥을 보장할 수 없다.

## 4. 맥에서 Glimmer 1.5 시작하기

Meta의 공식 시작 안내에 따르면 Glimmer 1.5의 엔진별 지원 여부와 필요한 버전을 먼저 확인해야 한다. 모델 파일만 있다고 실행이 보장되는 것은 아니다. 직접 서버 실행 명령 대신 [Meta의 muse-inference](https://github.com/meta-models/muse-inference) 공식 설치 안내를 참고한다. 지원되는 Mac 환경에서 검토할 수 있는 별도 경로이며, 이 글에서 직접 실행하지 않았다.

24GB 맥에서 메모리 압력이나 스왑이 크게 늘면 작은 양자화나 작은 모델로 바꾼다. 공식 카드의 reasoning effort 설정과 화면에 표시되는 설명을 숨기는 기능은 구분한다. 이미지와 차트 검증에는 호환되는 비전 구성도 필요하다.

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

가령 위 테스트를 통과한 Qwen4가 빠른 문서 검색에 적합하다면 Orca의 작업 티켓 중 검색·초안에 맡긴다. Glimmer가 코드 회귀 검증에서 더 좋은 결과를 낸다면 검토 후보로 둔다. Hermes나 OpenCode는 선택한 실행 엔진의 공식 연동 안내를 따라 실제 모델 ID와 도구 호출 호환성을 확인한다. API 호환만으로 도구 실행과 에이전트 정확성을 보장하지 않는다.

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
- [Magnitude · Benchmarks](https://magnitude.dev/benchmarks)
