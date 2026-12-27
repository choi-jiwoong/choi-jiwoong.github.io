---
layout: edition
locale: en
lang: en-US
original_url: /posts/local-llm-cost-vs-cloud/
permalink: /en/posts/local-llm-cost-vs-cloud/
title: "Is a local LLM really economical? — Performance, cost and value versus cloud AI"
description: "Revisit the RTX 2070 SUPER experiment, calculate API, electricity, hardware and verification costs, and design a hybrid workflow."
date: 2026-12-27 18:02:16 +0900
topic: ai
series: local-llm-lab
series_order: 4
categories: [AI]
tags: [Local LLM, Magnitude, Orca, API, Cost, Agent Evaluation]
---

[Part 3](/en/posts/local-llm-rtx2070-qwen36-tuning/) ran a Qwen3.6 coding agent on an RTX 2070 SUPER with 8 GB of VRAM. Without changing models, Python execution and verification raised the score from 50 to a peak of 92. But a later retest of the same six questions scored 42.

That changed the question. Running a local LLM is not the same as running it economically. With inexpensive commercial APIs available, is buying another GPU justified?

**My conclusion is to keep experimenting on existing hardware and compare cost per task against cloud APIs before buying hardware solely for coding productivity.** The value of local inference is not just its price.

## 1. Revisit the part 3 experiment

| Metric | Local bot | Developer bot |
| --- | ---: | ---: |
| New six-question score | 92 | 100 |
| Total completion time | 190 s | 25 s |
| Later retest of the same six questions | 42 | Not measured |
| Later total completion time | About 438 s | Not measured |

The local bot ran a 2-bit-family Qwen3.6-35B-A3B model through Magnitude and OpenCode. The comparator was an Antigravity developer bot. They scored 5.5/6 and 6/6 on the new questions, but local completion took 7.6 times as long. Later, execution and delivery succeeded while the bot substituted original inputs.

These figures come from the author's personal-PC experiment. The exact Antigravity model, version and cost were not established. No new model calls or reruns were performed for this article. We cannot conclude that every inexpensive API is more accurate than the local model, or that 92% is its general accuracy.

## 2. How inexpensive are low-cost APIs?

Subscription usage limits and metered APIs are separate. If you already subscribe, extra work within the included allowance may incur no additional charge, but that does not mean unlimited execution. API bills depend on inputs, outputs, caching, tools and other factors.

Here are two examples from the official price lists checked on December 27, 2026. They are standard paid text input and output prices in US dollars per million tokens, not an exhaustive cheapest-model ranking or a comparison of equivalent quality.

| API model | Input / million tokens | Output / million tokens |
| --- | ---: | ---: |
| OpenAI GPT-6 Luna (Standard, Short) | $0.10 | $0.50 |
| Google Gemini 3.1 Flash-Lite (Standard) | $0.25 | $1.50 |

Imagine 1,000 classification tasks for fictional library book descriptions, each billed for 5,000 input and 1,000 output tokens. These are assumptions, not measured agent usage.

- Total: 5 million input and 1 million output tokens.
- GPT-6 Luna: 5 × $0.10 + 1 × $0.50 = $1.00.
- Gemini 3.1 Flash-Lite: 5 × $0.25 + 1 × $1.50 = $2.75.

At an illustrative exchange rate of KRW 1,400 per US dollar, these amount to KRW 1,400 and 3,850. Actual exchange rates, taxes, caching, search tools, retries, reasoning tokens and service tiers are not included. Gemini's output rate includes thinking tokens. Actual billed quantities depend on the model tokenizer and call pattern. Consult the official lists for current prices and terms.

## 3. A free model still costs money to run

Downloading weights and running inference locally can avoid a provider's per-token inference charges. The Qwen3.6 model card displays the Apache-2.0 license. Check licenses and network behavior of runtimes, other models and distributions separately.

Divide local costs into three categories:

- Hardware: additional purchase, useful life, alternative uses.
- Operation: power draw, electricity, disk, cooling, maintenance.
- People: setup, recovery, quality review and rework.

The following assumptions illustrate the cost structure. They are not measured RTX 2070 SUPER system power or actual electricity bills.

| Assumption | Value |
| --- | ---: |
| Monthly tasks | 1,000 |
| PC power attributable to work | 200 W |
| Time drawing that power | 60 hours/month |
| Electricity rate | KRW 200/kWh |
| New hardware purchase | KRW 1,000,000 |
| Cost allocation period | 36 months |

Energy is 0.2 kW × 60 hours = 12 kWh, costing KRW 2,400. Allocating new hardware evenly over 36 months adds about KRW 27,778 monthly. With an existing PC and no new purchase, this item can be zero in a short-run incremental calculation; wear and alternative uses still matter for total economic cost.

| Simplified monthly cost for 1,000 tasks | KRW |
| --- | ---: |
| GPT-6 Luna API | 1,400 |
| Gemini 3.1 Flash-Lite API | 3,850 |
| Existing local PC (electricity only) | 2,400 |
| New local hardware (electricity and allocation) | About 30,178 |

This assumes equivalent quality and no ancillary costs. Even here, an existing local PC is not always cheapest; new hardware is harder to justify.

### Calculate the break-even point

Let A be the API cost per task, V the local variable cost per task, and F the additional monthly fixed cost. The monthly break-even volume is F / (A - V). If A is no greater than V, no positive break-even volume exists in this simple model.

In this example, local variable cost is KRW 2.4 per task. The Luna API costs KRW 1.4, so there is no break-even point even before hardware allocation. The Gemini API costs KRW 3.85, requiring around 19,158 tasks per month. But at the assumed processing time, this would require about 1,149 hours, more hours than a month contains. A single sequential PC cannot reach it. Concurrency or faster hardware requires new power and throughput measurements.

## 4. Cost per accepted ticket matters more than tokens

The earlier experiment took 190 seconds locally versus 25 seconds for the developer bot. The difference is 165 seconds, but we do not know how much of this was active human waiting. Asynchronous work may have little waiting cost; interactive coding that repeatedly blocks a person can have much greater cost.

For example, if a batch costs KRW 1,000 and 80 tickets pass defined checks, cost per accepted ticket is KRW 12.5. If another costs KRW 1,200 and 100 pass, it costs KRW 12 per accepted ticket. Higher total spending can still yield lower cost per accepted result. These are illustrative numbers, not probabilities inferred from part 3's scores.

For the next experiment, keep original inputs and independent acceptance criteria fixed and record:

| Metric | What to record |
| --- | --- |
| Quality | Requirements and input fidelity, test passes, rework |
| Performance | Total duration, generation rate, first-token latency |
| Cost | Billed tokens, cumulative kWh, hardware cost |
| Operations | Errors, retries, missing replies, human review time |

## 5. When local inference still has value

- Data that should not go to an external model: keeping inference, embeddings, tools and logs local can reduce external transfers. Network connections, telemetry and plugins must be checked separately. Local execution does not automatically provide security.
- Repetitive tasks: classification, tagging, format conversion and summary drafts with bounded inputs and outputs and clear validation. Include rework due to poor quality.
- Offline operation or service limits: supported local inference can continue once the model is ready. Functions requiring external search cannot work offline.
- Research and learning: hands-on insight into model size, quantization, memory, tool use and orchestration has educational value.

For complex designs, long code changes or incident diagnosis where errors are costly, use models and verification systems with demonstrated quality. Commercial models can also make mistakes.

## 6. Divide work between two kinds of AI in Orca

Imagine a fictional library organizing book descriptions and generating search tags. The Orca, OpenCode and Magnitude connections from the earlier article can be reused. This is a proposed design, not a deployed system.

~~~text
Orca / task manager
  ├─ Cloud agent: task specification and complex exceptions
  ├─ Local OpenCode + Magnitude: classification and drafts
  └─ Python verifier: original IDs, allowed tags, output format
          ├─ Pass → pending approval or save
          └─ Fail → bounded retry or review queue
~~~

Keep book IDs and allowed tags outside the model. The local model generates tag candidates only; Python checks ID fidelity and allowed values. Assess semantic relevance on a separate sample. Repeated validation failures must not be marked complete. Send only data approved for external transfer to a cloud model; keep prohibited data in a human review queue. When cloud limits or authentication or billing errors occur, persist task state and use the operator-defined resume conditions rather than retrying indefinitely.

Magnitude's official OpenCode integration and Orca's orchestration documentation describe how to connect agents. The policy and verifier still require separate implementation. Connecting tools does not automatically guarantee work allocation or security.

## 7. Should I buy a GPU?

My current conclusion is to continue inexpensive experiments on the RTX 2070 SUPER and existing hardware. If a subscription and low-cost APIs already solve the task, the case for buying a dedicated GPU is weak. If repetitive volume is high or offline requirements are clear, and validated quality and measured throughput support the cost comparison, reconsider additional hardware.

I want to track cost, failure rate, accepted results and active waiting time rather than just a peak score. **A local LLM is not a tool for replacing every cloud AI; it is a tool for discovering which tasks it makes sense to run on my own computer.**

## References

- [OpenAI · API Pricing](https://developers.openai.com/api/docs/pricing)
- [Google · Gemini Developer API pricing](https://aistudio.google.com/docs/pricing)
- [Qwen · Qwen3.6-35B-A3B model card (Apache-2.0)](https://huggingface.co/Qwen/Qwen3.6-35B-A3B)
- [Magnitude · OpenCode integration](https://docs.magnitude.dev/integrations/opencode)
- [Orca · Orchestration](https://orca.dev/docs/cli/orchestration)
