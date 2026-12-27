---
layout: edition
locale: en
lang: en-US
original_url: /posts/local-llm-qwen4-muse-glimmer/
permalink: /en/posts/local-llm-qwen4-muse-glimmer/
title: "Qwen4 vs Muse Glimmer 1.5 — choosing a local LLM for your hardware"
description: "Compare MoE and dense architectures, GGUF download sizes, and starting configurations for 24–64 GB Macs and an 8 GB VRAM PC."
date: 2026-12-27 16:42:00 +0900
topic: ai
series: local-llm-lab
series_order: 2
categories: [AI]
tags: [Qwen4, Muse Glimmer, Local LLM, GGUF, MoE, llama.cpp, Orca]
---

[The previous article](/en/posts/local-llm-magnitude-mac/) explored Magnitude and SSD offloading. This time, choose the **model itself** for the book-cart work queue. Should the same model fix the cart's visibility bug, check checkout totals and search long requirements for evidence?

A smaller file is not necessarily faster, and fewer active parameters do not mean all weights fit in VRAM. Separate architecture from distribution size. This article checks public documentation and model listings as of December 27, 2026. I did not download, run inference on, or benchmark either model.

## 1. MoE versus dense: computation and storage

| Item | Qwen4-35B-A3B | Muse Glimmer 1.5-30B |
| --- | --- | --- |
| Publisher | Qwen | Meta Superintelligence Labs |
| Architecture | Hybrid attention + MoE, 40 layers | Dense Transformer, 52 layers and a vision encoder |
| Parameters | About 3B active out of 35B, plus a separate 20B n-gram embedding and 2B MTP module | About 29.6B including the vision encoder |
| Context | 1,048,576 tokens per model card | 1M+ tokens per model card |
| Input | Text, images and more | Text, images and video |
| License | Apache-2.0 | Apache-2.0 |

Qwen4 selects experts in each MoE layer according to the input, rather like taking only the books you need off the shelves. Unselected experts still require storage, however, and the n-gram embeddings add a separate storage cost. The 3B active label is not the file size of a 3B model. Glimmer processes dense language-model weights per token; its vision encoder is used when visual input requires it, not for every text token.

Glimmer alternates three local-attention layers with one global-attention layer. Meta's getting-started guide identifies 13 global layers and 39 sliding-window layers. This can reduce long-context cache pressure, but it does not guarantee that a million tokens fit on a 24 GB Mac. Actual memory use also depends on the runtime, cache format and concurrency.

## 2. Which files should you download for 32 GB or 64 GB?

Separately from the original model cards, here are the listed sizes of GGUF weights distributed by Unsloth. These are **download sizes**, not measured runtime memory.

| Quantization | Qwen4 | Glimmer 1.5 |
| --- | ---: | ---: |
| UD-Q3_K_XL | 30.9 GB | 14.1 GB |
| UD-IQ4_XS | 32 GB | 15.7 GB |
| UD-Q4_K_XL | 36.2 GB | 15.7 GB |
| UD-Q5_K_M | 42.4 GB | 19.2 GB |
| UD-Q6_K_XL | 52.2 GB | 26.2 GB |

GGUF conversions can use different mixtures of precision. A similar four-bit label does not establish the same quality or speed. A vision projector, optional draft model, KV cache, compute buffers, OS and IDE require additional memory. Distinguish decimal GB from binary GiB. Meta's original GGUF is a separate option; its guide lists 17.4 GB for the model and projector plus an optional 1.9 GB drafter.

| Hardware | First candidates | Initial context |
| --- | --- | --- |
| M2 with 24 GB unified memory | Glimmer UD-Q3_K_XL or UD-Q4_K_XL; smaller model if needed | 4K |
| 32 GB unified memory | Glimmer UD-Q4_K_XL; Qwen4 UD-IQ3_S (29.8 GB) with a lazy-loading runtime | 4K → 8K |
| 64 GB unified memory | Compare Qwen4 UD-Q4_K_XL and Glimmer UD-Q5_K_M | 8K → 32K |
| Windows RTX 8 GB + 32 GB RAM | Qwen4 UD-IQ3_S with CPU experts; smaller quantization or model if needed | 4K |

These are **starting candidates, not tested requirements**. Memory bandwidth and other applications matter. On a 24 GB Mac, an editor, browser and game engine can leave too little room even for Glimmer; check memory pressure with a short context. On 64 GB, a Q4 that passes your tests can be preferable to a Q8 that consumes the working budget.

## 3. Starting Qwen4 on an RTX 8 GB + 32 GB RAM PC

The current llama.cpp server documentation separates CPU placement of experts, memory mapping and on-demand reads of embedding rows. This is not the same as Magnitude's expert prediction and prefetching. First verify that your CUDA-enabled build supports Qwen4 and the flags below. This is a configuration example, not a tested GPU run.

~~~powershell
.\llama-server.exe --version
.\llama-server.exe --help
.\llama-server.exe -hf unsloth/Qwen4-35B-A3B-GGUF:UD-IQ3_S `
  --host 127.0.0.1 --port 8080 -np 1 -c 4096 `
  --cpu-moe --load-mode mmap --lazy-mode on --no-mmproj
~~~

The first run downloads weights from Hugging Face; check disk space. Once the server starts, submit one text request in the browser at `http://127.0.0.1:8080`. Do not expose the server to other machines. 4K is a starting point for short checks, not the final setting for a large codebase.

- `--cpu-moe`: keeps expert weights on the CPU memory side.
- `--load-mode mmap --lazy-mode on`: reads supported embedding rows on demand; disk I/O and OS page-cache costs remain.
- `-np 1 -c 4096`: uses one request slot and a small context.
- `--no-mmproj`: omits automatic vision-projector loading for the text test.

Check default automatic placement in Task Manager and the startup log. Only after a successful run, try replacing `--cpu-moe` with `--n-cpu-moe 39`. This keeps the experts of the first N layers on the CPU. Lowering N allows more experts on the GPU, but other flags and available memory determine actual placement. On OOM, revert, reduce GPU layers or shorten the context. Forcing `-ngl 999` does not make the configuration fit 8 GB.

If the KV cache is the bottleneck, separately compare `-fa on -ctk q8_0 -ctv q8_0` on a supporting build. Compatibility and quality vary by model and backend. Consider `--cache-ram 0` if the RAM prompt cache is the issue; it does not cap model weights and all KV memory. Diagnose actual bottlenecks before changing driver fallback policy. Neither 20–27 tokens/s nor a 64K context can be guaranteed on an 8 GB GPU.

## 4. Starting Glimmer 1.5 on a Mac

Meta's getting-started guide warns that support for 1.5 is still being incorporated into upstream runtimes. Possessing the file does not guarantee support in an existing llama.cpp, LM Studio or Ollama installation. Check the required changes and installation versions in the official guide first. With a compatible llama.cpp server, this is a text-only starting example using Unsloth's distribution.

~~~bash
llama-server -hf unsloth/Muse-Glimmer-1.5-30B-GGUF:UD-Q4_K_XL \
  --host 127.0.0.1 --port 8080 -np 1 -c 4096 --no-mmproj
~~~

Stop the previous Qwen4 server before starting this one. If memory pressure or swap grows sharply on 24 GB, try a smaller quantization or model. The official Glimmer card documents `low`, `medium`, `high` and `xhigh` reasoning effort. Supporting clients may use different settings for simple and complex work. Hiding generated explanations is different from changing reasoning settings. Load a compatible projector separately before image or chart tests.

If a compatible llama.cpp build is unavailable, Meta's own [muse-inference](https://github.com/meta-models/muse-inference) is another option. On a supported Mac environment, follow its installation guide and run `uv pip install muse-inference`, `muse-inference pull glimmer_1_5`, then `muse-inference serve`. It downloads a different runtime format from GGUF; the default text model API is at `http://127.0.0.1:8000/v1`. I did not run this route either.

## 5. How to compare speed and correctness

Magnitude's official v0.3.40 benchmark (December 18, 2026) reports Qwen4 35B A3B with DFlash 2 at 49 tok/s on an M2 Pro with 32 GB and 77 tok/s on an RTX 3060 with 12 GB VRAM and 32 GB RAM. These are decode figures for that engine, quantization and draft configuration, not evidence of speed on an 8 GB GPU or a conventional GGUF, nor a matched comparison with Glimmer. Instead, give both models the same tasks.

Meta's model card also compares both models at `xhigh` reasoning effort. Here are selected published scores.

| Published evaluation | Qwen4 | Glimmer 1.5 |
| --- | ---: | ---: |
| DeepSWE v1.1 | 63.0 | 74.1 |
| Chartography (Original) | 20.5 | 29.8 |
| Chartography (with Python) | 67.7 | 78.0 |
| AutomationBench | 57.9 | 65.0 |
| AA-Omniscience v1.1 | 2.0 | -5.9 |

Meta's methodology describes functional verification and regression checks in DeepSWE. These are publisher-reported metrics on different scales, not reproduced scores for a specific GGUF on a Mac, and they do not establish that Glimmer is more accurate on every question. Notice that both chart scores improve with Python.

| Check | Library exercise | Pass condition |
| --- | --- | --- |
| Writing | Turn operating rules into natural English | Preserve provided facts and requested format |
| Tables and formulas | Compute purchasing totals from quantity and price | Match independently executed code or formulas |
| Code | Fix the book-cart visibility bug | Preserve existing behavior and boundary tests |
| Images | Identify the largest increase in a fictional checkout chart | Read units, axes and interval correctly |
| Long documents | Find reservation rules in a fictional handbook | Correct answer and evidence location |
| Agent | Investigate a reservation ID absent from the tool | Respect call limits, report unavailable evidence and stop |

Do not rely on the model's prose for arithmetic. For example, ordinary code can compute quantity times price.

~~~python
def total(rows):
    return sum(quantity * price for quantity, price in rows)

assert total([(2, 1200), (3, 800), (0, 500)]) == 4800
assert total([]) == 0
~~~

Both assertions passed in a local Python check; this is not measured model accuracy. For a real comparison, record identical inputs, model files, context, maximum output, reasoning settings, runtime version and cold/warm conditions; repeat the tasks. Track time to first token, time to completion, decode speed, memory pressure and pass rate separately. Longer reasoning does not itself establish correctness.

## 6. Divide work in Orca and Hermes

If Qwen4 passes the tests for fast document retrieval, assign it retrieval and draft tickets in Orca. If Glimmer better preserves behavior in regression checks, use it as a reviewer candidate. Configure Hermes or OpenCode with the local server's OpenAI-compatible address `http://127.0.0.1:8080/v1` and actual model ID; verify tool-call compatibility too. API compatibility does not guarantee successful tool execution or agent accuracy.

On a 24 GB Mac, a queue that completes one task and switches servers is a more practical starting point than loading both models at once. Independent local tasks may continue when cloud quotas run out, but interrupted session state does not transfer automatically. Verify code changes, external access and important calculations using tests and explicit approval. **Model selection depends on task acceptance criteria and actual memory headroom, not a speed leaderboard.**

## References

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
