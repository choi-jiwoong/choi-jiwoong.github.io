---
layout: edition
locale: en
lang: en-US
original_url: /posts/local-llm-rtx2070-qwen36-tuning/
permalink: /en/posts/local-llm-rtx2070-qwen36-tuning/
title: "Tuning a local LLM on an RTX 2070 SUPER — Qwen3.6 experiments"
description: "A practical record of context, reasoning effort and Python execution tuning on an 8 GB VRAM PC using Magnitude, OpenCode and Orca."
date: 2026-12-27 16:52:00 +0900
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
Orca main bot
├── Developer bot
│   └── Antigravity
└── Local LLM bot
    └── OpenCode
        ├── Magnitude → Qwen3.6-35B-A3B
        └── Python runtime
~~~

The main bot distributes the same problems, collects answers, and compares scores and times. The diagram describes the experiment's roles, not an out-of-the-box automated benchmark feature of Orca. The exact model and version behind the developer bot were not recorded, so these are not official performance figures for a named cloud model.

## 2. First test — baseline

Without special tuning, the agents received arithmetic, Python debugging and algorithm implementation tasks.

| Agent | Overall score |
| --- | ---: |
| Developer bot | 100 |
| Local LLM | 50 |

The local agent handled simple calculations but misunderstood Python object references and omitted parts of functions for algorithm tasks. Before switching models, the experiment changed the execution environment and answer workflow.

## 3. Step 1 — context optimization

The default context was reduced from 256K to 32K on the 8 GB VRAM machine.

| Item | Before | After |
| --- | ---: | ---: |
| Context | 256K | 32K |
| Magnitude estimated decode speed | 11 tok/s | 15 tok/s |
| Estimated increase | — | about 36% |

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

## 7. Additional tuning — speed and reliable replies (retest pending)

The execution record identified three more areas for improvement. Combined post-change results are not yet available.

### Python executable path

On Windows, the default `python` command sometimes invoked a Microsoft Store alias and failed. The instructions were changed to use the absolute path to a working Python 3.12.14 interpreter. The following PowerShell example uses a placeholder rather than revealing the actual personal path. Substitute your installation path.

~~~powershell
$python = "C:\path\to\python.exe"
& $python -I -B -X utf8 -c "print(sum([1, 2, 3]))"
~~~

- `-I`: isolated mode reduces interference from Python environment variables and user package paths.
- `-B`: prevents writing bytecode cache files when importing source modules.
- `-X utf8`: enables UTF-8 mode.
- `-c`: executes code supplied as an argument.

This is a simple reproduction example, not an original benchmark problem. `-I` is not a security sandbox. Restrict the agent's execution permissions, network access and working-directory access separately, and execute only trusted tests.

### Reduce unnecessary reasoning and executions

Change High to Off and batch independent Python checks where possible. Correct and rerun only failed tasks, minimizing repeated explanation. Verify how the backend actually applies Off in the model settings and request. Accuracy could fall even if time improves; the effect remains untested.

### Confirm Orca replies

Sometimes the local bot generated an answer but exited without delivering it to the main bot. The instructions were changed to issue the Orca reply command explicitly and verify delivery success. Orca's official orchestration documentation explains inter-agent messaging and task coordination. The exact experimental command is not in the published record, so consult the installed version's help when reproducing it.

Recording task IDs, answers to score, execution results, failures and reply status would help distinguish response generation from delivery. Use a retry limit instead of retrying delivery indefinitely.

## 8. Overall record and interpretation

| Stage | Local LLM | Developer bot | Local response time |
| --- | ---: | ---: | ---: |
| Baseline | 50 | 100 | — |
| Context optimization | 50 | 100 | 91 s |
| High reasoning | 50 | 100 | 128 s |
| Execute Python | 83 | 100 | 175 s |
| New questions | 92 | 100 | 190 s |
| Speed and reliability tuning | Pending | — | — |

Most changes used the same hardware and model. However, question composition changed, and reasoning controls, tool use and prompts changed together at some stages. The differences should not be treated as rigorous causal effects. In a follow-up, separate repeated questions from new questions, fix model version, context, generation limits and scoring, and repeat measurements. Separate load time, time to first token, generation time, Python verification time and reply time to identify the actual bottleneck.

## 9. Conclusion

This record demonstrates the possibility of solving small coding tasks with an RTX 2070 SUPER 8 GB. The most notable improvement came not from training weights or buying a new GPU but from adding execution and verification procedures. This is **inference-environment optimization and agent behavior tuning**, not model fine-tuning.

The local bot approached the developer bot's score on the new questions, but latency and reliable delivery remain challenges. Let ordinary code perform exact calculations, and verify implementations, explanations and tool outputs separately. The next goal is to see whether Off, batched checks and reply confirmation reduce completion time without sacrificing accuracy.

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
