---
layout: edition
locale: en
lang: en-US
original_url: /posts/local-llm-rtx2070-qwen36-tuning/
permalink: /en/posts/local-llm-rtx2070-qwen36-tuning/
title: "Tuning a local LLM on an RTX 2070 SUPER — Qwen3.6 experiments"
description: "A practical record of context, reasoning effort and Python execution tuning on an 8 GB VRAM PC using Magnitude, OpenCode and Orca."
date: 2026-12-27 16:52:00 +0900
last_modified_at: 2026-12-31
topic: ai
series: local-llm-lab
series_order: 3
categories: [AI]
tags: [Qwen3.6, Magnitude, Orca, OpenCode, Local LLM, Python, RTX 2070 SUPER]
---

[Part 1](/en/posts/local-llm-magnitude-mac/) explored how Magnitude works around memory limitations, and [part 2](/en/posts/local-llm-qwen4-muse-glimmer/) compared models and runtime choices. This time the experiment uses a real Windows PC and changes the coding agent's workflow rather than replacing the already installed Qwen3.6 with Qwen4.

Could an older GPU solve coding problems as well as a cloud developer bot? In this experiment, the largest change appeared when the agent executed and checked its Python code, rather than simply increasing reasoning effort.

> Scores and times are taken from the author's own experiment notes. The original execution logs, full prompts and answers, model hashes and detailed versions are not attached. No separate inference run or independent performance measurement was conducted while preparing this article. Treat the results as an improvement case in one setup, not a formal benchmark or a guarantee for other hardware.

## 1. Test environment and architecture

| Item | Experiment setup |
| --- | --- |
| CPU | AMD Ryzen 5 5600 |
| GPU | NVIDIA RTX 2070 SUPER 8 GB |
| System RAM | 32 GB |
| OS | Windows |
| Local model | Qwen3.6-35B-A3B |
| Quantization | UD-Q2_K_XL (2-bit family) |
| Model size | 13.5 GB (recorded during experiment) |
| Inference engine | Magnitude |
| Coding agent | OpenCode |
| Agent management | Orca |
| Comparison | Antigravity developer bot |

Qwen's official model card describes 35B total and 3B active parameters. Having 3B active does not eliminate storage for the other weights. Unsloth currently lists its UD-Q2_K_XL download at 12.3 GB. The recorded 13.5 GB is retained; whether it is the same file or includes auxiliary files is unknown. Download size is not runtime memory usage.

~~~text
Orca main bot (Codex)
├── Developer bot
│   └── Antigravity
└── Local LLM bot
    └── OpenCode
        ├── Magnitude → Qwen3.6-35B-A3B
        └── Python runtime
~~~

The main bot distributes the same problems, collects answers, and compares scores and times. The diagram describes the experiment's roles, not an out-of-the-box automated benchmark feature of Orca. The exact model and version behind the developer bot were not recorded, so these are not official performance figures for a named cloud model.

In the recorded setup, the model was selected through Magnitude's Connections → OpenCode. The official integration guide also documents the following PowerShell connection command. Select the downloaded Magnitude model in OpenCode, then assign the OpenCode agent to the local bot in Orca. Model selection may differ by installed version.

~~~powershell
magnitude connections connect opencode
~~~

## 2. First test — baseline

Without special tuning, the agents received arithmetic, Python debugging and algorithm implementation tasks.

| Agent | Overall score |
| --- | ---: |
| Developer bot | 100 |
| Local LLM | 50 |

The local agent handled simple calculations but misunderstood Python object references and omitted parts of functions for algorithm tasks. Before switching models, the experiment changed the execution environment and answer workflow.

The three tasks were arithmetic (1 point), debugging a mutable Python default argument (0 points), and a contiguous-subarray implementation with a missing function (0.5 points). This gives 1.5/3, or 50 points.

## 3. Step 1 — context optimization

The default context was reduced from 256K to 32K on the 8 GB VRAM machine.

| Item | Before | After |
| --- | ---: | ---: |
| Context | 256K | 32K |
| Magnitude estimated decode speed | 11 tok/s | 15 tok/s |
| Estimated increase | — | about 36% |

Magnitude's estimated memory display also decreased from 12GB to 11.1GB; this was not measured usage.

The 36% is calculated from the estimates displayed by the app, not measured decode throughput. The official Qwen card suggests reducing context if memory runs out, but recommends at least 128K for complex tasks. The 32K setting is a hardware-constrained choice for these short coding questions.

Additional instructions asked the agent to answer each requested item, check execution order, provide complete functions, consider exceptions and complexity, and check for omissions before submission. The repeat test still scored 50. Fitting a memory budget and solving problems correctly are separate tasks.

## 4. Step 2 — High reasoning effort

The OpenCode Reasoning Effort setting was changed to High. Conditions from different questions sometimes became mixed together, so the instructions were extended to separate inputs and outputs, verify returns, boundaries, counterexamples and indentation.

| Item | Context and instructions optimized | High reasoning |
| --- | ---: | ---: |
| Overall score | 50 | 50 |
| Response time | 91 s | 128 s |

Question counts and execution conditions differed, so the times do not show that High added exactly 37 seconds to an identical workload. There was no clear accuracy improvement in this experiment. OpenCode reasoning controls depend on model and provider capabilities; a High UI label does not imply the same reasoning budget in every engine.

## 5. Step 3 — Execute and verify with Python

The biggest change was requiring the model to stop relying exclusively on its predicted outputs. Even correct code can be accompanied by an incorrect explanation of what it returns; execution can check that.

~~~text
Question → analyze conditions → write code
  → execute Python → inspect actual output → compare examples and edges
  → correct failures and rerun → final answer
~~~

For algorithm tasks, the agent compared an optimized implementation with brute force or an independent reference on small inputs. If the same model creates both the implementation and verification, both can share errors; prepare expected answers and test inputs independently where possible.

| Item | Before execution checks | After execution checks |
| --- | ---: | ---: |
| Overall score | 50 | 83 |
| Response time | 128 s | 175 s |
| Execute Python | No | Yes |
| Cross-check algorithms | No | Yes |

The recorded score rose by 33 percentage points on the same six questions. Checking and rerunning takes time too. Because prompting and verification procedures changed together, the improvement cannot be isolated as the effect of executing Python alone.

## 6. Retest on six new questions

To reduce familiarity with the original questions, both agents received six new tasks and were allowed to execute Python.

| Task | Local LLM | Developer bot |
| --- | --- | --- |
| Bus schedule calculation | Correct | Correct |
| Python lambda function error | Correct | Correct |
| Iterator behavior | Correct | Correct |
| Binary search implementation | Correct | Correct |
| Interval merging | Correct | Correct |
| Minimum coin algorithm | Partial | Correct |
| Overall score | 92 | 100 |
| Response time | 190 s | 25 s |

At one point per correct answer and half a point per partial answer, the local agent scored 5.5/6 (about 91.7%, rounded to 92). It implemented and calculated the minimum-coin task successfully, but its explanation of the principle was inaccurate, resulting in partial credit. Its completion time was 7.6 times as long. This is a score on six new tasks, not a general 92% coding accuracy figure.

## 7. Speed tuning — completion became slower

After the 92-point run, the instructions changed reasoning effort from High to Off, grouped independent Python checks where possible, retried only failed portions, shortened explanations and required reply confirmation in Orca.

| Item | High run | Off and speed tuning run |
| --- | --- | --- |
| Total completion time | 190 s | About 440 s |
| Input constraints | Mostly respected | Some omitted |
| Function implementation | Complete | Some omitted |
| Reply to main bot | Missing reply observed | Delivered |

The experiment record mentions incorrect Python paths, date/time and variable-scope errors, duplicate executions and nested shell calls. Several settings changed together, and tool execution and retries may contribute to the elapsed time. Off itself cannot be isolated as the cause of the slowdown. No numerical score was recorded for this round. Reasoning effort was restored to High.

## 8. A dedicated Python environment and Orca replies

Windows's default `python` alias pointed to the Microsoft Store; another executable was blocked by system application control. A dedicated virtual environment was created in the bot's working folder using a working Python 3.12.14 interpreter. Do not bypass the blocking policy.

~~~text
Local LLM bot/
├── SOUL.md
├── MEMORY.md
└── .venv/
    ├── Scripts/python.exe
    └── Lib/
~~~

This PowerShell reproduction example omits personal paths. Specify the working installed interpreter and run it from the bot's working folder.

~~~powershell
$python = "C:\path\to\python.exe"
& $python -m venv --without-pip .venv
& .\.venv\Scripts\python.exe -I -B -X utf8 -c "print(6*7)"
~~~

The recorded output was `42`. Invoke the virtual environment's interpreter directly without activation. `--without-pip` skips pip installation; `-I` reduces the influence of environment variables and user package paths; `-B` suppresses bytecode file creation; `-X utf8` enables UTF-8 mode; `-c` executes supplied code. Neither a virtual environment nor isolated mode is a security sandbox. Restrict file, network and execution permissions separately.

The SOUL.md instructions also required checking the request and reply information, reporting both success and failure to the requester, confirming delivery and avoiding duplicate replies. The record used an `orca orchestration reply` command, and two tests delivered replies. The current official documentation did not confirm its exact arguments; consult the installed version's help. Two successes do not establish reliability.

## 9. Retesting the same six questions — from 92 to 42

After restoring High and adding the virtual environment, the same six questions were tested again. Python path recognition, real code execution, correction and rerun, and delivery to the main bot all succeeded. Total completion took about 438 seconds. But original input constraints were not preserved.

| Question | Observed issue | Score |
| --- | --- | ---: |
| Bus travel time | Replaced with list comprehension versus map | 0 |
| Lambda error | Request solved | 1 |
| Iterator | Used a different example instead of [0, 2, 0, 3] | 0 |
| Binary search | Used a different array and search target | 0.5 |
| Interval merging | Used different intervals | 0.5 |
| Minimum coins | Partial answer | 0.5 |
| Total | 2.5/6 | 42 points |

The unrounded score was about 41.7%. Some implementations were correct, but the model reported verification complete after running its own substituted inputs. Score tool execution, input fidelity, task acceptance and successful delivery separately.

### Example: fix inputs outside the model

For counting contiguous subarrays summing to k, a verification program can fix test inputs and a reference implementation as below. This is a reproduction example based on the experiment, not its original complete log.

~~~python
def count_subarrays(nums, k):
    prefix = count = 0
    seen = {0: 1}
    for x in nums:
        prefix += x
        count += seen.get(prefix - k, 0)
        seen[prefix] = seen.get(prefix, 0) + 1
    return count

def brute_force(nums, k):
    return sum(
        sum(nums[i:j]) == k
        for i in range(len(nums))
        for j in range(i + 1, len(nums) + 1)
    )

tests = [
    ([1, -1, 0, 1], 0), ([0, 0, 0, 0], 0),
    ([1, 2, 3], 3), ([], 0), ([5], 5),
]
for nums, k in tests:
    assert count_subarrays(nums, k) == brute_force(nums, k)
~~~

A separate local run of this pure Python example passed all five checks. No model inference or GPU speed measurement was repeated. In an actual agent, have the model submit only the function while a verifier controls the original tests and independent expected results. Passing five examples does not prove correctness for every input.

## 10. Overall record and next steps

| Round | Settings | Local LLM | Total local time |
| --- | --- | ---: | ---: |
| 1 | Baseline | 50 | — |
| 2 | 32K context and instructions | 50 | 91 s |
| 3 | High reasoning | 50 | 128 s |
| 4 | Python execution and verification | 83 | 175 s |
| 5 | New questions | 92 | 190 s |
| 6 | Off and speed tuning | Missing constraints (not scored) | About 440 s |
| 7 | Dedicated virtual environment and High restored | 42 | About 438 s |
| 8 | Fresh chat per question; same inputs and Python environment requested | 92 | 23m 59s |

Question counts and execution conditions partly differed, and timings may include loading, tool execution, retries and delivery. This is a personal-PC experiment, not a formal model benchmark. Round 7 retained Qwen3.6 UD-Q2_K_XL, 32K, High, dedicated Python, UTF-8, brute-force comparison and reply confirmation instructions. Input fidelity and speed remain unresolved; this is not a proven optimum.

Next, repeat tests with fixed conditions:

- Manage questions, original inputs and expected results outside the model; have a verifier compare them directly.
- Assign one question per ticket to prevent mixing inputs from different tasks.
- Compare 2-bit, 3/4-bit or smaller higher-precision models with fixed questions, scoring and recorded versions.
- Record first-token latency, generation tok/s, loading, Python execution, tool calls, retries, delivery time, GPU and RAM usage separately.

The overall record shows a score of 92, a subsequent fall to 42, and a return to 92 with separate chats (section 11). Repeat results and completion times matter more than a single score. Inference-environment and agent tuning, rather than weight fine-tuning, demonstrated coding-assistance potential. Practical use still requires repeatable accuracy, failure-rate measurement and input integrity. An agent that can execute code is not necessarily one that fulfills the actual request.

## 11. December 31 update — one question per fresh chat

On the same Windows PC (Ryzen 5 5600, RTX 2070 SUPER 8 GB, 32 GB RAM), I compared the 2-bit Qwen3.6-35B-A3B with the Antigravity developer bot again. Both bots were asked to use identical input files and the Python environment, with a fresh chat for each question. This is a separate round from the earlier 92-point/190-second and 42-point/438-second runs. Without the original logs, I could not independently establish that every runtime setting was identical.

| Task | Qwen3.6 | Developer bot |
| --- | ---: | ---: |
| Bus timetable calculation | Correct · 3m 40s | Correct · 17s |
| Lambda debugging | Correct · 4m 34s | Correct · 13s |
| Iterator analysis | Correct · 2m 40s | Correct · 15s |
| Binary search implementation | Correct · 2m 52s | Correct · 15s |
| Interval merging | Partial · 2m 38s | Correct · 14s |
| Minimum coin algorithm | Correct · 7m 35s | Correct · 15s |
| Total (sum of individual times) | 23m 59s | 1m 29s |
| Score | 5.5/6 (91.7%, about 92 points) | 6/6 (100 points) |
| Mean response time | About 240s | About 15s |
| Automatic replies | 6/6 | 6/6 |
| Recorded command failures | 24 | No errors observed |

The interval-merging answer gave correct results and time complexity but omitted the requested function, earning half a point. A fully correct answer earns one point. The original developer-bot notes show 1m 30s in total; the table uses the sum of the individual times (89 seconds). Times are based on chat activity, not the model's token generation rate. They represent end-to-end agent responses, and sums do not represent parallel elapsed time.

**The score returned to 92, but mean response time differed by about 16×.** All replies arrived, yet 24 command failures were recorded across Python, shell and reply operations. Log coverage differs between the bots, so their failure rates cannot be directly compared. Retry durations were not measured separately.

### Other models tested on the same PC

| Model or agent | Score | Recorded total time | Conditions |
| --- | ---: | ---: | --- |
| Antigravity developer bot | 100 | About 1m 30s | This six-question round |
| Qwen3.6 35B 2-bit | 92 | 23m 59s | This six-question round |
| Gemma 4 12B 3-bit | 75 | 10m 3s | Direct API calls |
| Nemotron 30B 4-bit | 58 | About 3h 36m | Interruptions and reply failures included |

Gemma and Nemotron had different execution methods and completion conditions; this is not a ranking or a controlled model comparison. At the time of the update, the installation notes list Qwen at 13.5 GB (running) and Gemma 4 12B 4-bit at 6.89 GB (installed). Their combined approximately 20.4 GB is file size, not runtime memory use. The 3-bit Gemma that scored 75 was removed; the installed 4-bit version previously failed to run due to insufficient VRAM and cannot inherit that score. Nemotron and Llama 70B were also removed, but old Llama connection settings remain in OpenCode and Orca for cleanup.

On this PC I would keep Qwen as the main local coding-assistance candidate and use the developer bot for urgent fixes and final review. This test did not establish document-processing quality or suitability for sensitive data. No additional API charge was reported for local inference; that does not make the overall system free or every tool offline. Next I would record input fidelity, time per failed command, retry counts and completion verification. [Part 4](/en/posts/local-llm-cost-vs-cloud/) discusses the cost implications.

## References

- [Qwen · Qwen3.6-35B-A3B model card](https://huggingface.co/Qwen/Qwen3.6-35B-A3B)
- [Unsloth · Qwen3.6-35B-A3B-GGUF](https://huggingface.co/unsloth/Qwen3.6-35B-A3B-GGUF)
- [Magnitude · Inference engine](https://magnitude.dev/)
- [Magnitude · OpenCode integration](https://docs.magnitude.dev/integrations/opencode)
- [OpenCode · Models and reasoning variants](https://opencode.ai/docs/models/)
- [OpenCode · Permissions](https://opencode.ai/docs/permissions/)
- [Orca · What is Orca?](https://orca.dev/docs)
- [Orca · Orchestration](https://orca.dev/docs/cli/orchestration)
- [Google · Antigravity documentation](https://antigravity.google/docs/overview/)
- [Python Software Foundation · Python 3.12 command line and environment](https://docs.python.org/3.12/using/cmdline.html)
- [Python Software Foundation · venv — Creation of virtual environments](https://docs.python.org/3.12/library/venv.html)
