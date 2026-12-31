---
layout: edition
locale: en
lang: en-US
original_url: /posts/local-llm-cost-vs-cloud/
permalink: /en/posts/local-llm-cost-vs-cloud/
title: "Is a local LLM really economical? — Performance, cost and value versus cloud AI"
description: "Compare Qwen3.6 and Qwen4 on an RTX 2070 SUPER, then estimate API, electricity, hardware and verification costs for a local/cloud workflow."
date: 2026-12-27 18:02:16 +0900
last_modified_at: 2026-12-31
topic: ai
series: local-llm-lab
series_order: 4
categories: [AI]
tags: [Local LLM, Magnitude, Orca, API, Cost, Agent Evaluation]
---

[Part 3](/en/posts/local-llm-rtx2070-qwen36-tuning/) ran a Qwen3.6 coding agent on an RTX 2070 SUPER with 8 GB of VRAM. Without changing models, Python execution and verification raised the score from 50 to a peak of 92. But a later retest of the same six questions scored 42.

That changed the question. Running a local LLM is not the same as running it economically. With inexpensive commercial APIs available, is buying another GPU justified?

**My conclusion is to keep experimenting on existing hardware and compare cost per task against cloud APIs before buying hardware solely for coding productivity.** The latest local test gave Qwen4 2-bit a perfect score, but its memory footprint is also substantially larger. The value of local inference is not determined by score or price alone.

## 1. Revisit the part 3 experiment

| Metric | Local bot | Developer bot |
| --- | ---: | ---: |
| New six-question score | 92 | 100 |
| Total completion time | 190 s | 25 s |
| Later retest of the same six questions | 42 | Not measured |
| Later total completion time | About 438 s | Not measured |

These rows are from the earlier round before the Qwen4 test. The December 31 comparison of three local models appears separately below.

The local bot ran a 2-bit-family Qwen3.6-35B-A3B model through Magnitude and OpenCode. The comparator was an Antigravity developer bot. They scored 5.5/6 and 6/6 on the new questions, but local completion took 7.6 times as long. Later, execution and delivery succeeded while the bot substituted original inputs.

These figures come from the author's personal-PC experiment. The exact Antigravity model, version and cost were not established. No new model calls or reruns were performed for this article. We cannot conclude that every inexpensive API is more accurate than the local model, or that 92% is its general accuracy.

### December 31 update: account for waiting time

In the [additional part 3 experiment](/en/posts/local-llm-rtx2070-qwen36-tuning/), both bots were asked to use the same input files and Python environment on the 8 GB VRAM, 32 GB RAM setup, using one fresh chat per question for six questions.

| Metric | Local Qwen3.6 | Antigravity developer bot |
| --- | ---: | ---: |
| Score | 5.5/6 (91.7%) | 6/6 (100%) |
| Sum of individual response times | 23m 59s | 1m 29s |
| Mean response time | About 4m | About 15s |
| Automatic replies | 6/6 | 6/6 |

The developer-bot notes report 1m 30s in total, one second more than the sum of individual times. Using the sums, the response-time difference across six tasks was roughly 22m 30s. There were also 24 recorded local command failures. Execution methods differ from earlier rounds, so scores alone cannot establish why results improved; log coverage also differs between bots.

That difference is not necessarily human waiting time. With background tasks, I can do something else; when the next step depends on the answer, latency can become a real bottleneck. For example, if I waited through the entire difference in sequential work and *assumed* a time value of KRW 20,000 per hour, 22.5 minutes would be worth KRW 7,500. This is an illustrative calculation, not a measured fee or labor cost.

No separate API charge was reported for local inference, but electricity and maintenance still matter. The developer bot's exact model, subscription and API costs, and actual power consumption during the test were not established, so these data do not determine a break-even point. Rather than buying a new GPU immediately, I have reason to route less time-sensitive tickets locally and use the developer bot for work that needs rapid feedback.

### December 31 follow-up: Qwen4 changes the local baseline

A later test added Qwen4 35B-A3B 2-bit (Unsloth UD-Q2_K_XL) on the same PC. The three local models used a 32K context, High reasoning effort, the same benchmark-inputs.json file and one fresh chat per question.

| Local model | Score | Total time | Command errors | Memory record |
| --- | ---: | ---: | ---: | ---: |
| **Qwen4 35B-A3B 2-bit** | **100 (6/6)** | **20m 16s** | **2** | **28.6 GB distributed use** |
| Huihui Qwen3.6 3-bit | 92 (5.5/6) | 25m 33s | 3 | 18.1 GB |
| Qwen3.6 35B-A3B 2-bit | 92 (5.5/6) | 23m 59s | 24 | 13.5 GB |

Qwen4 was the only one of these three local models to answer all six questions completely, and it also had the shortest total time. It finished 3m 43s, or about 15.5%, sooner than Qwen3.6 2-bit; command errors fell by about 91.7%. However, iterator analysis took 498 seconds, showing substantial variation by task. Huihui 3-bit tied Qwen3.6 2-bit at 92 points but recorded only three command errors.

The trade-off is memory. The experiment reported 6.5 GB on the GPU, 10.2 GB in system RAM and 11.6 GB on SSD, with a reported total of 28.6 GB. The listed components add to 28.3 GB, so the 0.3 GB discrepancy should be treated as an approximate measurement. This is about 2.1 times the 13.5 GB recorded for Qwen3.6 2-bit. Qwen4 Unlock 4-bit was only a partial two-question test and is excluded from the score and ranking.

Qwen4 2-bit therefore becomes the preferred local model for coding, reasoning and tool use, while Qwen3.6 2-bit remains sensible when lower memory use and lighter always-on operation matter more. The 100-point Antigravity result came from a separate cloud test and is not merged into this same-condition local ranking. These results add completion time, command errors and memory burden to the comparison; they do not by themselves calculate total economic value.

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

## 7. What changes if I buy a 128 GB AI PC like RTX Spark?

NVIDIA RTX Spark is an Arm-based Windows 11 desktop platform. ASUS ProArt GR1X is a compact PC available in announced 64 GB and 128 GB configurations. Unlike the separate 8 GB VRAM and 32 GB system RAM in the earlier RTX 2070 SUPER experiment, its CPU and GPU share a unified memory pool.

| Item | ASUS ProArt GR1X / RTX Spark N1X |
| --- | --- |
| CPU / GPU | 20-core Grace CPU / Blackwell RTX GPU with 6,144 CUDA cores |
| Unified memory | Up to 128 GB LPDDR5X, 300 GB/s bandwidth |
| AI compute | Up to 1 PFLOP FP4 (theoretical peak) |
| Chip TDP | 140 W (not measured system consumption) |
| Size / weight | 150 × 150 × 51 mm / 1.48 kg |
| Network / OS | 10GbE / Windows 11 |

These are NVIDIA and ASUS product specifications. DGX Spark also belongs to the Grace Blackwell family, but the official 128 GB DGX Spark specifications list 273 GB/s and DGX OS. Do not interchange test results between platforms.

A 120B model's four-bit weights alone ideally occupy about 60 GB, so 128 GB can accommodate substantially larger models than an 8 GB VRAM PC. Actual files, KV cache, runtime buffers and OS memory add overhead. Memory capacity and peak FP4 compute do not guarantee speed or accuracy. Dense models read many weights per token; MoE architectures activate selected experts, potentially reducing memory traffic and computation, but routing, caching and runtime affect results.

**Manufacturer-reported evaluation (not my experiment):** NVIDIA's October 16, 2026 technical article reports 4.6 times coding-agent performance in AA-AgentPerf-local (Qwen3.8-27B), normalized against Intel Core Ultra X9 388H (Panther Lake 12Xe). This is the manufacturer's relative metric for that workload, not a measured comparison with my RTX 2070 SUPER or a cloud API. It must not be combined with my Qwen3.6 scores of 92 and 42. This article contains no personally measured RTX Spark token speed, image generation time, game compatibility or agent accuracy.

### Extra memory does not replace agent design

NVIDIA provides RTX Spark guides for Hermes Agent and ComfyUI. Microsoft's UI Automation exposes structured accessibility information; automation tools can read and operate supported controls. In a fictional library, catalog tagging and image creation can run as separate queue jobs. Image models supporting NVFP4 can reduce weight size but require compatible software.

Windows on Arm's Prism emulates user-mode x86/x64 applications, not kernel drivers. Check Arm64 support for the runtime, Python dependencies, GPU libraries, peripherals and games, and applicable security policies before purchasing. Local execution still requires control over file access, network transfers and tool permissions. Loading a model does not automatically make an existing agent work.

### Monthly cost with cache hits included

An agent may repeatedly include prior conversation and tool output, increasing cumulative input tokens. Growth is not necessarily exponential; summaries, retrieval and context limits can control it. A local KV cache consumes memory too. Cloud prompt caching has a separate pricing policy: distinguish hits, writes and expiration.

Anthropic's official price table checked on December 27, 2026 lists Claude Sonnet 5.5/5.6 at $2 for ordinary input, $0.10 for cache hits, $10 for output and $2.50 for five-minute cache writes per million tokens. The following is a hypothetical calculation, not an actual bill.

| Assumption | Calculation |
| --- | ---: |
| 20M daily input, 90% cache hits | 2M × $2 + 18M × $0.10 = $5.80 |
| 0.5M daily output | 0.5M × $10 = $5.00 |
| API, 22 days per month | $10.80 × 22 = $237.60 |
| Local average 140 W, 24 hours × 30 days | 100.8 kWh |
| Electricity $0.17/kWh | $17.136/month |
| Monthly net savings | $220.464 |
| Hypothetical purchase $4,399 | About 20.0 months |
| Hypothetical purchase $7,499 | About 34.0 months |

The two prices are scenario inputs, not verified official ASUS SKU prices. KRW 1,333.29 per USD is the supplied conversion assumption. Verify actual exchange rates, device price, tax, tiered electricity rates, idle power, cache writes, repairs, rework and remaining API calls. Defaults assume zero cache-write charges and zero other monthly costs. Measure average power at the outlet.

### Interactive break-even calculator

Adjust API type, tokens, cache hit rate, electricity and working days to compare cumulative costs and payback for both purchase prices. The model assumes equivalent quality and throughput and constant costs. If API cost minus local monthly operating cost is zero or negative, there is no finite payback. Payback can occur beyond the 60-month chart.

{% include spark-tco.html %}

Applying the lower-cost GPT-6 Luna Standard Short rates ($0.10 input, $0.01 cache hits and $0.50 output) to the same token scenario yields $13.86/month, below the example electricity bill of $17.14. The hardware would not pay for itself in that scenario. This does not establish equivalent model quality; measure pass rates and billed usage on the same tasks.

## 8. Should I buy a GPU?

My current conclusion is to keep experimenting with the RTX 2070 SUPER and existing hardware. Among the local coding models, Qwen4 2-bit gave the strongest accuracy and tool-use result, but it required about 28.6 GB of distributed memory. Qwen3.6 2-bit remains useful for lighter work, while a cloud developer bot is better suited to tasks that need rapid feedback. If a subscription and low-cost APIs already solve the task, the case for buying a dedicated GPU is weak. If repetitive volume is high or offline requirements are clear, and validated quality and measured throughput support the cost comparison, reconsider additional hardware.

I want to track cost, failure rate, accepted results and active waiting time rather than just a peak score. **A local LLM is not a tool for replacing every cloud AI; it is a tool for discovering which tasks it makes sense to run on my own computer.**

## References

- [OpenAI · API Pricing](https://developers.openai.com/api/docs/pricing)
- [Google · Gemini Developer API pricing](https://aistudio.google.com/docs/pricing)
- [Qwen · Qwen3.6-35B-A3B model card (Apache-2.0)](https://huggingface.co/Qwen/Qwen3.6-35B-A3B)
- [Qwen · Qwen4-35B-A3B model card](https://huggingface.co/Qwen/Qwen4-35B-A3B)
- [Unsloth · Qwen4-35B-A3B-GGUF (UD-Q2_K_XL)](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF/tree/main/UD-Q2_K_XL)
- [Magnitude · OpenCode integration](https://docs.magnitude.dev/integrations/opencode)
- [Orca · Orchestration](https://orca.dev/docs/cli/orchestration)
- [NVIDIA · RTX Spark N1X Laptop & Desktop Specifications](https://www.nvidia.com/en-us/products/rtx-spark/specifications/)
- [ASUS · ProArt GR1X Tech Specs](https://www.asus.com/us/displays-desktops/mini-pcs/proart-mini-pc-series/proart-gr1x-mini-pc/techspec/)
- [NVIDIA · DGX Spark Specifications](https://www.nvidia.com/en-us/products/workstations/dgx-spark/)
- [NVIDIA · Code, Test, and Deploy on One Machine with NVIDIA RTX Spark (2026-10-16)](https://developer.nvidia.com/blog/code-test-and-deploy-on-one-machine-with-nvidia-rtx-spark/)
- [NVIDIA · Create with an AI Agent](https://build.nvidia.com/rtx-spark/agents-for-creators/local-creative-models)
- [Microsoft · How emulation works on Arm](https://learn.microsoft.com/en-us/windows/arm/apps-on-arm-x86-emulation)
- [Microsoft · UI Automation Overview](https://learn.microsoft.com/en-us/windows/win32/winauto/uiauto-uiautomationoverview)
- [Anthropic · Prompt caching (Pricing)](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
