---
layout: edition
locale: en
lang: en-US
original_url: /posts/local-llm-magnitude-mac/
permalink: /en/posts/local-llm-magnitude-mac/
title: "Can a 24 GB Mac run a 249 GB model? Magnitude and four local LLM tools"
description: "Compare streaming MoE experts from SSD with keeping a smaller model in memory. Try a code review with a predictable answer on an M2 Mac."
date: 2026-12-25 15:00:00 +0900
topic: ai
series: local-llm-lab
series_order: 1
categories: [AI]
tags: [Magnitude, Ollama, MLX, llama.cpp, MoE, Apple Silicon]
---

In a library game, a prompt appears when you approach the book cart. Walk away and it stays on screen. Do you need a 249 GB model to find that bug?

[Magnitude’s official website](https://magnitude.dev/) describes an inference engine that distributes models across GPU memory, RAM and SSD. How large a model could a small Mac load this way? Waiting for an answer after every edit changes the question. **On a 24 GB M2 MacBook Pro, I would start with a reproducible bug and a small model. A missed case gives me a reason to compare a larger one.**

Here, building a local LLM setup means downloading pretrained weights and generating answers on your machine. The numbers below come from published documentation. I did not run or benchmark these models on this Mac.

## What 31 tokens per second leaves out

Find DeepSeek V4.1 Flash in [Magnitude’s benchmarks](https://magnitude.dev/benchmarks). The model download is 249 GB. The setup uses DSpark to propose candidate tokens.

| Machine | Storage | Decode speed |
| --- | --- | --- |
| RTX 5090 with 32 GB VRAM and 64 GB system RAM | PCIe 5.0 SSD | 31 tokens/s |
| Mac mini M2 Pro with 32 GB unified memory | Internal SSD | 4 tokens/s |

At constant rates, generating 200 tokens would take about 6.5 and 50 seconds respectively. That calculation excludes loading the model and processing a long code sample before the first token appears. The machines also differ in compute and memory, so the SSD alone cannot explain the gap. The table leaves open whether this model runs on a 24 GB M2.

### Is a modest GPU enough?

Magnitude supports CPU-only inference. For an idea of speed, match the machine to the model. On an RTX 3060 with 12 GB VRAM, 32 GB system RAM and a PCIe 4.0 SSD, Magnitude reports 77 tokens/s for Qwen 4 35B A3B and 6 tokens/s for DeepSeek V4.1 Flash. Generating 200 tokens alone would take roughly 2.6 and 33 seconds respectively. The draft models also differ, so model size alone cannot explain the gap.

For coding on modest hardware, start with one short function. Record time to first output and whether the fix works. Add one file to the same question. If the editor becomes sluggish even though the model loads, try a smaller model.

## What goes on the cart?

Imagine carrying the checkout register and just the books readers requested. When the next reader wants the same book, you can hand it over immediately. A trip to a different shelf for every request will slow down even a light cart.

A mixture-of-experts (MoE) model has modules called experts. A router selects which experts to use at each MoE layer. Magnitude streams expert weights from RAM and SSD. Keeping frequently used weights in memory can save repeated disk reads.

The table lists 16B active parameters out of 552B and six experts per token out of 384. Those ratios count different things. Neither tells you what fraction of the file must fit in memory. Shared weights and the key/value cache for context also take space. Apple silicon shares unified memory between CPU and GPU. You cannot add a separate VRAM allowance to those 24 GB.

## Choosing a tool

| Tool | When to try it | Check first |
| --- | --- | --- |
| Magnitude | Pick a large MoE in an app and connect an agent such as Hermes | Hardware support for that model and free disk space |
| mlx-moe-offload | Inspect how a Mac pages selected experts from SSD | This independent experiment targets particular model architectures |
| llama.cpp | Control how a GGUF model uses CPU and GPU | `--cpu-moe` keeps expert weights on the CPU side. It does not specify SSD prefetching |
| MLX LM | Tune prompt processing in Python on a Mac | Smaller `--prefill-step-size` can lower peak memory during long prompts at the cost of processing time |
| Ollama | Repeat a small test from the terminal | Choose a local model and set the context size |

**mlx-moe-offload** is the closest match in approach. Its two-bit Inkling example needs about 35 GB for the resident portion alone. Keeping roughly 270 GB on disk still leaves more than a 24 GB Mac can hold. Look for the resident size before starting a download.

## Give a small model one review

Follow the [Ollama quickstart](https://docs.ollama.com/quickstart), open the app and run this command. The listed download is about 2.5 GB. Runtime memory can be higher.

~~~bash
ollama run qwen3:4b
~~~

In the chat, set a starting context size for this short exercise.

~~~text
/set parameter num_ctx 4096
~~~

Then send this prompt.

~~~text
This function runs every frame. Initially visible is False.
For distances 3 → 1 → 3, list each return value and explain
why the prompt remains visible. Replace the body with one line
and give the expected result at distance 2.

def update(distance, visible):
    if distance < 2:
        visible = True
    return visible
~~~

Tracing the original gives `False → True → True`. Walking away preserves the previous value. With `return distance < 2`, the final result becomes False and exactly 2 also gives False. This is the expected answer from reading the code, not a recorded model response.

Run `ollama ps` in another terminal and open the Memory tab in Activity Monitor. Repeat the prompt, then add relevant files. Record three things.

1. **Correctness.** Does it distinguish the original and fixed behavior and handle exactly 2?
2. **Latency.** How long before output starts on the first and second requests?
3. **Headroom.** With the editor open, does memory pressure rise or swap usage keep growing?

A wrong answer on the short case gives you a reason to compare models. If the answer is correct but adding files stalls generation, keep just the function and its caller first. Change one variable at a time.

## Before connecting an agent

For the [book cart queue (Korean)](/posts/solo-game-studio-resume-queue/), I would start with a proposed patch and require separate approval for file edits and execution. An agent can still use web search or remote tools. Ollama’s `OLLAMA_NO_CLOUD=1` setting cannot block other programs from making network requests.

Magnitude releases its engine under Apache-2.0. Each model has its own terms. Local inference can avoid per-call API fees while still consuming disk space, power and time. Knowing which bugs the small model handles tells you when a larger one is worth the wait.

## Two agents, one bug in Orca

I recently installed [Orca](https://orca.dev/docs) and have been developing with several coding agents connected. An inference engine generates answers. Orca organizes work. Its desktop IDE gives tasks separate Git worktrees and terminals, with agents such as Codex, Claude Code and Gemini CLI side by side. Each task has its own checkout, so I can leave unfinished edits in place while another task proceeds.

Here is a proposed exercise with the book cart. Start two tasks from the same commit. Give both agents one rule. Show the prompt only at distances strictly below 2.

| Task | Request |
| --- | --- |
| `cart-fix` | Change only the visibility function. Leave callers and tests alone. |
| `cart-test` | Leave the implementation alone. Write tests for the sequences 3 → 1 → 3 and 1 → 2. |

Why start the second test at 1? If the prompt starts hidden, even the buggy function returns False at 2. You must first make it visible and then move to exactly 2 to catch the error. Check that the tests fail against the original, apply the same tests to the fix and check that they pass. Review the combined changes before merging.

Worktrees separate files. Two local models still share the Mac’s memory, and remote agents remain subject to provider quotas.

## Writing tests in Orca with a model downloaded in Magnitude

Try moving just `cart-test` to a local model. **Orca opens the worktree. OpenCode runs inside it and sends inference requests to Magnitude.** This leaves the existing Codex connection alone. The steps combine official instructions. I have not tested the integration end to end.

1. Install OpenCode on the same Mac and download a compatible model in Magnitude. Do not assume the earlier Ollama download will appear here.
2. In the Magnitude app, choose **Connections → OpenCode → Connect**. Select the downloaded model on the card and copy the command shown. Launch options vary by OpenCode version.
3. In Orca, open the terminal for `cart-test`. Check the directory with `pwd`, then run the copied command. Keep Magnitude running.
4. In OpenCode’s model picker, verify both the Magnitude provider and the selected model. Ask “Without editing files, explain what the original function returns for distances 1 → 2.” Check the answer separately from the model selection, then request tests.

### What if the cloud quota runs out?

One possible split is to use cloud Codex for `cart-fix`, Claude Code for review and local OpenCode for tests. Optionally connect Hermes to Magnitude separately to draft a daily report. On a 24 GB Mac, I would start with one local task at a time.

Independent local work can continue during a cloud limit. The interrupted session will not transfer automatically. Record the last commit, pending edits, failing tests and next action. Share any required changes explicitly because another worktree cannot see unsaved or uncommitted edits.

### Using Codex with a local model instead

Choose **Connections → Codex → Connect**, select a model and run the command in Orca’s terminal. Replace `MODEL_ID` with the exact ID from the card, rather than the display name.

~~~bash
codex -c model_provider=magnitude --model magnitude-local/MODEL_ID
~~~

Connecting changes the Codex gateway and model catalog. Hosted requests also pass through Magnitude to the provider, so quotas still apply. Disconnect in Magnitude and restart Codex to resume independent use.

## References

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
