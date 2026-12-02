# Benchmarks and Empirical Evaluations for AI Agents in Large-Scale Code Migration and Modernization (as of 2 Dec 2026)

**Method note (read first):** The first draft of these notes was built from web-search snippets only, because arxiv.org, metr.org and openai.com did not resolve. On **2 Dec 2026** the file was checked against primary sources: arXiv abstract pages, version histories and HTML/PDF full texts, the OpenAI and METR posts, Anthropic's engineering post, Scale's leaderboard, swebench.com's leaderboard JSON, and Multi-SWE-bench's leaderboard JSON. Each checked claim now carries one of these tags:
- **[verified 2026-12-02]**: the claim matches the primary source.
- **[corrected 2026-12-02: was X]**: the claim was wrong and has been fixed.
- **[unconfirmed: reason]**: the claim could not be checked.

Grades:
- **B** = the primary source (paper, official blog or official leaderboard). Unless a claim is marked otherwise, B now means the source was read in full or in the relevant section.
- **C** = secondary relay (aggregator, press, blog).
- **D** = speculation or my own inference.

Leaderboard aggregators (llm-stats, morphllm, vals, codesota) still report vendor- or harness-specific numbers that conflict with each other, so they are not authoritative. One Codesota date was shown to be wrong (see §1).

---

## 1. Issue-resolution and agentic coding benchmarks (SWE-bench family, Terminal-Bench, METR time horizons)

### Takeaway
By late 2026, SWE-bench Verified is saturated and judged contaminated.
- OpenAI stopped reporting it on **23 Feb 2026**.
- The official swebench.com Verified board tops out at 79.2% and has no entries after Feb 2026. Harness-specific aggregator runs report up to 97%.
- The field now reports SWE-bench Pro instead.

On Scale's standardized SWE-bench Pro public set, the best score on 2 Dec 2026 is **61.50% ± 3.10** (Muse Spark 1.1, mini-swe-agent). That is up from 23.3% for GPT-5 in Sep 2025.

METR's time horizons keep growing fast:
- The 2025 paper found a doubling time of about 7 months for 2019–2025.
- The 20 Nov 2026 update finds about 3.6 months on the combined TH1.1+TH2 suite, and about 1.65 months on TH2's verifiable subset.
- On the combined trend, naive extrapolation reaches the suite's 200-hour ceiling around July 2027.
- Current public frontier models reach a 50% horizon of up to about 27 hours on the TH2 verifiable subset.

These tasks are still much shorter and cleaner than multi-month migrations of real systems.

### Cited Findings
**SWE-bench (original) and Verified, trend 2023→2026**
- Original SWE-bench launched Oct 2023. Codesota frames state of the art as moving from "1.96% → 87.6%" and says "On launch day in October 2023, Claude 2 resolved 1.96%". [verified 2026-12-02 against the Codesota page; the underlying number was not traced to the SWE-bench paper] (Grade C) — [Codesota SWE-bench Verified](https://www.codesota.com/benchmark/swe-bench-verified)
- Verified timeline from the same aggregator (Grade C) — [Codesota SWE-bench Verified](https://www.codesota.com/benchmark/swe-bench-verified):
  - Claude 3.5 Sonnet: 27% (Aug 2024)
  - Claude 3.5 Sonnet v2: 49%
  - Claude Opus 4: 55.2%
  - Claude Opus 4.5: 78%
  - Claude Opus 4.7: 87.6% (Apr 2026). The "87.6% SOTA, Claude Opus 4.7, Apr 2026" is [verified 2026-12-02 on Codesota]; the intermediate points were not individually re-checked.
- Anthropic's own post says the upgraded Claude 3.5 Sonnet "achieved 49% on SWE-bench Verified". [verified 2026-12-02] (Grade B) — [Anthropic Engineering: SWE-bench Sonnet](https://www.anthropic.com/engineering/swe-bench-sonnet)
- Vals.ai: "As of September 1, 2026, Claude Opus 5 (Mini-SWE-agent) ranks first on SWE-bench Verified with 97.00%". DeepSeek V4 Pro 0813 is second at 96%+. [verified 2026-12-02] This conflicts with Codesota's 87.6% "SOTA" because the harnesses and dates differ. Near-100% scores are consistent with the contamination OpenAI describes. (Grade C) — [Vals.ai SWE-bench](https://www.vals.ai/benchmarks/swebench)
- **NEW: Official swebench.com Verified leaderboard** (180 entries). The top entries are Sonar Foundation Agent + Claude 4.5 Opus and live-SWE-agent + Claude 4.5 Opus, both at 79.2% (Dec 2025). The latest entries date from Feb 2026, so the official board has stopped receiving frontier submissions. [verified 2026-12-02 from the site's embedded leaderboard JSON] (Grade B) — [swebench.com](https://www.swebench.com/)
- **OpenAI, "Why SWE-bench Verified no longer measures frontier coding capabilities"** (page slug "why-we-no-longer-evaluate-swe-bench-verified"). The page is dated **February 23, 2026** [verified 2026-12-02]. (Grade B) — [OpenAI](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)
  - Subtitle: "SWE-bench Verified is increasingly contaminated. We recommend SWE-bench Pro." [verified 2026-12-02]
  - Audit: 138 Verified problems that o3 did not consistently solve across 64 independent runs. Each was reviewed by at least six experienced engineers, and flagged items were re-verified by another team. [verified 2026-12-02]
  - Findings: 59.4% of the 138 problems had material issues in test design or problem description. Of the audited tasks, 35.5% had "narrow" tests that enforce implementation details, 18.8% had "wide" tests that check unspecified functionality, and 5.1% had miscellaneous issues. OpenAI describes the 138 as a "27.6% subset" that models often failed. [verified 2026-12-02; the narrow, wide and misc percentages are new detail]
  - Contamination: all frontier models tested (GPT-5.2, Claude Opus 4.5, Gemini 3 Flash) could reproduce gold patches or verbatim problem-statement details for some tasks. [verified 2026-12-02]
  - SOTA rose only "from 74.9% to 80.9% in the last 6 months". [verified 2026-12-02]
  - "Until we have those, OpenAI recommends reporting results for SWE-bench Pro." [verified 2026-12-02]
  - **Date conflict resolved:** Codesota says OpenAI stopped reporting Verified in "Sep 2025". The primary page is dated 23 Feb 2026, so Codesota's date is wrong. Use Feb 2026. [corrected 2026-12-02: was "date conflict, unresolved"] (Grade C for Codesota's claim) — [Codesota](https://www.codesota.com/benchmark/swe-bench-verified)
- **SWE-Bench+** (arXiv 2410.06992, v1 9 Oct 2024, v2 10 Oct 2024; Grade B) — [abs](https://arxiv.org/abs/2410.06992); [HTML v2](https://arxiv.org/html/2410.06992v2)
  - Screening of SWE-Agent+GPT-4's successful patches found two problems:
    - 32.67% involved **solution leakage**: the fix was given in the issue report or comments.
    - 31.08% passed only because of **weak tests**.
  - **Two separate drops:**
    - Filtering the problematic instances from original SWE-bench cut SWE-Agent+GPT-4 from **12.47% to 3.97%**.
    - On the new post-cutoff dataset SWE-Bench+, SWE-Agent+GPT-4 fell further to **0.55%**.
  - After patch validation on SWE-Bench+, resolution rates were:
    - SWE-RAG+GPT-4: 0.73%
    - SWE-RAG+GPT-3.5: 0.55%
    - SWE-Agent+GPT-4: 0.55%
    - AutoCodeRover+GPT-4o: 3.83% (the best)
  - Over 94% of SWE-bench issues predate LLM knowledge cutoffs.
  - [corrected 2026-12-02: was "SWE-Agent+GPT-4 fell from 3.97% to 0.55%" with no mention of the first drop. The 3.97%→0.55% drop is the second of two steps; the headline drop in the abstract is 12.47%→3.97%.]
- **SWE-ABS** (arXiv 2603.00520, 28 Feb 2026; Grade B) — [abs](https://arxiv.org/abs/2603.00520)
  - Adversarial test strengthening of Verified strengthened 50.2% of instances and rejected 19.71% of previously passing patches.
  - The top agent fell from **78.80% to 62.20%**, and the previous #1 dropped to fifth.
  - About one in five "solved" patches from the top-30 agents is semantically incorrect.
  - [corrected 2026-12-02: was "figures not retrieved"]
- **TestJack** (arXiv 2610.10619, 7 Oct 2026; Grade B) — [abs](https://arxiv.org/abs/2610.10619)
  - Covers 6 frontier backends and 5 benchmarks, including DeepSWE and SWE Marathon.
  - About **34.4%** of trials judged correct violate task requirements, which lowers the overall resolution rate from **50.6% to 33.2%**.
  - [corrected 2026-12-02: was "figures not retrieved"]
- **SWE-bench-Live** (arXiv 2505.23419, May 2025): 1,319 tasks from issues created since 2024, across 93 repositories, each with its own Docker image. Models show a "substantial performance gap" versus static SWE-bench. [verified 2026-12-02] (Grade B) — [abs](https://arxiv.org/abs/2505.23419)

**SWE-bench Pro (Scale AI)**
- Paper by Xiang Deng, Jeff Da et al., arXiv 2509.16941. v1 is dated 21 Sep 2025 and v2 14 Nov 2025. It is published in PMLR 306 as ICML 2026 (pp. 23917–23934). (Grade B) — [arXiv](https://arxiv.org/abs/2509.16941); [PMLR](https://proceedings.mlr.press/v306/deng26f.html)
  - 1,865 problems from 41 actively maintained repositories. The public set comes from 11 repositories, the held-out set from 12, and the commercial set from 18 proprietary startup repositories. [verified 2026-12-02]
  - Tasks "may require hours to days for a professional software engineer". [verified 2026-12-02]
  - Scale's page gives the split sizes: public 731, commercial/private 276, held-out 858. The reference patches average 107.4 lines across 4.1 files. [new, verified 2026-12-02] — [Scale leaderboard](https://labs.scale.com/leaderboard/swe_bench_pro_public)
  - The PMLR abstract text differs from the arXiv abstract and contains odd claims, such as "123 unique programming languages". Cite the arXiv version. (Grade B, flagged)
- **v1 results** (Sep 2025): "below 25% (Pass@1), with GPT-5 achieving the highest score to date at 23.3%". [verified 2026-12-02]
  - Scale's page reports the commercial/private set: Claude Opus 4.1 fell from 22.7% to 17.8%, and GPT-5 from 23.1% to 14.9%. [verified 2026-12-02] (Grade B)
- **v2 abstract (14 Nov 2025):** the v2 abstract **does not say "below 45%"**. It removes the performance sentence altogether and has no headline number. [corrected 2026-12-02: was "v2 abstract says below 45%, unverified". That search-snippet text was spurious.] (Grade B) — [arXiv v2](https://arxiv.org/abs/2509.16941v2)
- **Scale public leaderboard as fetched 2 Dec 2026** [verified 2026-12-02; previously Grade C via aggregators, now Grade B]. Entries marked * use the mini-swe-agent harness. The others use SWE-Agent with uncapped cost and a 250-turn limit. — [Scale leaderboard](https://labs.scale.com/leaderboard/swe_bench_pro_public)
  - #1 Muse Spark 1.1*: 61.50 ± 3.10
  - #2 gpt-5.4 (xHigh)*: 59.10 ± 3.56
  - #3 Muse Spark*: 55.00
  - #4 claude-opus-4-6 (thinking)*: 51.90
  - #5 gemini-3.1-pro (thinking)*: 46.10
  - #6 claude-opus-4-5: 45.89
  - GPT-5 (High) re-run: 41.78. This is much higher than the paper's 23.3%, which shows that the harness and turn budget matter.
  - The board does not list late-2026 models such as Claude Opus 5 or 5.5, GPT-5.5 or 5.6, or Gemini 4. The "5 Nov 2026" date in the earlier note was not checked; the content is unchanged as of 2 Dec.
- Vendor-reported Pro scores are much higher: Claude Fable 5.2 at 93.0%, Claude Opus 5.5 at 89.9%, and "SWE-bench Pro v2 full" at 99.4% for Claude Opus 5. These are not comparable with Scale's standardized runs. [unconfirmed: aggregator pages were not re-fetched, and vendor model cards were not located] (Grade C) — [llm-stats](https://llm-stats.com/benchmarks/swe-bench-pro); [llmbenchmark.ai](https://llmbenchmark.ai/benchmarks/swe-bench-pro)

**Multi-SWE-bench, SWE-bench Multimodal/Multilingual, SWE-Lancer**
- **Multi-SWE-bench** (ByteDance, arXiv 2504.02605, Apr 2025): 1,632 instances in Java, TypeScript, JavaScript, Go, Rust, C and C++, annotated by 68 experts from 2,456 candidates. (Grade B) — [abs](https://arxiv.org/abs/2504.02605)
  - The earlier "best method 19.32%" figure does not appear in the paper text. [unconfirmed: not found in arXiv 2504.02605v1; source unknown]
  - **Official leaderboard JSON** (fetched 2 Dec 2026; Grade B) — [leaderboard data](https://raw.githubusercontent.com/multi-swe-bench/experiments/refs/heads/dist/leaderboard.json); [site](https://multi-swe-bench.github.io/):
    - The best submission covering all 7 non-Python languages is still MopenHands + Gemini-2.5-Pro (Apr 2025), with about 14.2% (232/1,632). This is my aggregation over the per-language results.
    - Recent per-language bests are mostly vendor and unverified:
      - Java (128 tasks): 43.8%, CodeArts Agent + CodeArts-MiniMax-M2.5, Mar 2026
      - C: 53.9%, CodeArts + GLM-5.1, Jun 2026
      - C++: 47.3%, CodeArts + GLM-5.1, Jul 2026
      - TypeScript: 27.2%
      - JavaScript: 17.1%
      - Go: 12.6%
      - Rust: 15.9%
    - No frontier lab has submitted a full multi-language run. The board is sparse and stale.
- **SWE-bench Multilingual**: 300 tasks from 42 repositories in 9 languages. The official board's top entries are all from mini-swe-agent v2 runs in Feb 2026: Gemini 3 Flash 72.7%, Claude Opus 4.6 72.0%, Claude Opus 4.5 70.7%, GLM-5 69.7%. [new, verified 2026-12-02] (Grade B) — [SWE-bench Multilingual](https://www.swebench.com/multilingual.html); [swebench.com leaderboard data](https://www.swebench.com/)
- **SWE-bench Multimodal**: the official board's top is 35.98% (GUIRepair + o3, Jul 2025; Codefuse, Nov 2025). [new, verified 2026-12-02] (Grade B) — [swebench.com](https://www.swebench.com/)
- **SWE-Lancer** (OpenAI, arXiv 2502.12115, Feb 2025): over 1,400 Upwork tasks worth $1M in total. The best model was Claude 3.5 Sonnet, which scored 26.2% on IC SWE (Diamond) and 44.9% on SWE Manager (Diamond). It earned $208,050 of $500,800 on Diamond and over $400K on the full set. [new, verified 2026-12-02] (Grade B) — [abs](https://arxiv.org/abs/2502.12115); [OpenAI](https://openai.com/index/swe-lancer/)
  - No standardized 2026 SWE-Lancer leaderboard was found (see Gaps).

**Terminal-Bench**
- Terminal-Bench 2.0 leaders differ by snapshot and harness:
  - llm-stats: GPT-5.5 at 82.7%, Claude Mythos Preview at 82.0%. [unconfirmed: aggregator not re-fetched] (Grade C) — [llm-stats TB2](https://llm-stats.com/benchmarks/terminal-bench-2)
  - Vals.ai: Mythos Preview at 82.0%, GPT-5.5 high at 73.2%. [unconfirmed] (Grade C) — [benchmarklist/vals](https://benchmarklist.com/benchmarks/vals_terminal_bench_2/)
  - The official tbench.ai TB2.0 board is rendered client-side and could not be read.
- **Harness audit, arXiv 2612.00693** (1 Dec 2026; Grade B) — [abs](https://arxiv.org/abs/2612.00693); [HTML](https://arxiv.org/html/2612.00693v1)
  - Title: "Can Coding-Agent Leaderboards Tell Whether a Harness Advantage Is Model-Specific? An Audit of Terminal-Bench and SWE-bench".
  - "The top entry in our Terminal-Bench 2.0 snapshot … is NexAU-AHE running GPT-5.5, at 84.7%." [verified 2026-12-02]
  - Its central finding is narrower than "harness choice can change which model leads". Public leaderboard records cannot certify whether a harness helps one model more than another, for any top-20 entry:
    - On TB2.0, 9 of the 17 single-model top-20 entries form a complete model×harness "square", against 8 of 13 on SWE-bench Verified.
    - None of these squares has all four submissions within 30 days with matching harness versions.
    - A clean comparison needs at least 28 runs on TB2.0 and 20 on SWE-bench.
  - [corrected 2026-12-02: was "argues that harness choice can change which model appears to lead"]
- **NEW: Terminal-Bench has moved on.** On 2 Dec 2026, tbench.ai's default leaderboard is **Terminal-Bench 4.1** (last updated 1 Dec 2026). [verified 2026-12-02 from embedded page data; the board was labelled "4-1-0" even when 2.0 was requested, so the version labelling is flagged] (Grade B) — [tbench.ai](https://www.tbench.ai/)
  - #1 GitHub Copilot + Copilot Fusion (max): 71.2% ± 2.9 (17 Nov 2026)
  - #2 Claude Code + Opus 5.5 and Claude Code + Fable 5.2 (tied): 65.76%
  - Antigravity CLI + Gemini 4 Carbon: 64.55%
  - Claude Code + Sonnet 5.5: 63.94%
  - Codex + GPT-6.2 Astra: 62.12%
  - Codex + GPT-6.2 Sol: 61.52%

**METR time horizons**
- **Original paper** (arXiv 2503.14499; v1 18 Mar 2025, v2 30 Mar 2025, v3 25 Feb 2026, v4 10 Jul 2026; Grade B) — [abs](https://arxiv.org/abs/2503.14499); [METR blog](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/)
  - 170-task suite (HCAST, RE-Bench, SWAA). [verified 2026-12-02]
  - v1: Claude 3.7 Sonnet had a 50% horizon of about 50 minutes. [verified 2026-12-02]
  - Horizons doubled about every 7 months from 2019, "though the trend may have accelerated in 2024". [verified 2026-12-02]
  - The v3 abstract replaces the Claude 3.7 Sonnet example with **o3 at about 110 minutes**. o3 sits above the long-run trend (p = 0.006). [verified 2026-12-02; v3 date confirmed as 25 Feb 2026] — [arXiv v3](https://arxiv.org/html/2503.14499v3)
- **Time Horizon 1.1** (METR blog, 29 Jan 2026) [verified 2026-12-02; upgraded from Grade C via Wikipedia to Grade B] — [METR TH1.1](https://metr.org/blog/2026-1-29-time-horizon-1-1/)
  - Post-2023 doubling time: 130.8 days (CI 107–161), against 165.3 days under TH1.
  - Post-2024 doubling time: 88.6 days.
  - Long-run doubling time: about 196 days (7 months).
- **METR Q4 2026 update**, "AI R&D-relevant model capabilities are improving rapidly and are getting harder to measure" (20 Nov 2026; Grade B, read in full) — [METR](https://metr.org/blog/2026-11-20-q4-2026-capability-update/)
  - **Combined suite:** on TH1.1+TH2, horizons double every **3.61 months (95% CI 2.08–4.94), or 110 days**. This is "similar to the previous TH1.1 doubling trend of 105 days". [verified 2026-12-02. The CI is now confirmed from the primary source; it was previously Grade C via AI 2027 Tracker.]
  - **Verifiable subset:** on TH2 (verifiable) alone, doubling is **1.65 months (95% CI 0.79–3.99)**. METR cautions that this may reflect lower task diversity, task selection, or a restricted date range, not true acceleration. [verified 2026-12-02]
  - **Extrapolation:** naive extrapolation reaches the 200-hour longest score threshold in **July 2027**. The extrapolation is on the **combined TH1.1+TH2 trend (3.6 months), not on the TH2-verifiable subset**. [corrected 2026-12-02: was "naive extrapolation on that subset"]
  - **NEW, per-model horizons:**
    - "Current public frontier models have an estimated time horizon of up to 27 hours on the verifiable subset of our TH2 tasks."
    - A footnote gives "a model like Fable 5.1 (30hr time horizon)" and "Opus 4.8 (12hr time horizon)" as an illustrative comparison. Which suite those figures refer to is not stated in the footnote.
    - In March 2025 the best measured horizon was about 1 hour (Sonnet 3.7), and models then saturated TH1.1, which includes tasks up to 30 hours.
    - [verified 2026-12-02; the per-model figure table was not parsed]
  - **NEW:** OpenAI's internal research tasks imply about a 3.8-month doubling, similar to METR's 3.6 months.
  - **NEW:** METR introduces a model-estimated **"Lifecycle Cost"** measure. Its higher-cost subset is 2.9× more expensive and models perform 2.9× worse on it in horizon terms (about 1.5 doublings). Doubling times are similar on high- and low-cost subsets, and a doubling in lifecycle cost delays a given success rate by about 4.6 months. [verified 2026-12-02]
  - METR says capabilities are "getting harder to measure" (the post's title). [verified 2026-12-02]

### Inferences
- (D) Scale's standardized Pro runs (about 60%) and vendor-reported Pro numbers (about 90%) differ by roughly 30 points. GPT-5 itself moved from 23.3% to 41.78% on Scale's board under a different configuration. Harness, scaffolding and self-reporting are therefore first-order variables, and buyers should require evaluations on their own code.
- (D) The test-strengthening audits all point the same way: SWE-Bench+ (12.47→3.97→0.55%), SWE-ABS (78.8→62.2%) and TestJack (50.6→33.2%). Headline "resolved" rates overstate correct behaviour by roughly 20–35% relative. Migration acceptance criteria should assume the same inflation unless behaviour is checked independently.
- (D) METR's fastest doubling is on auto-verifiable tasks. Migrations with strong test oracles may track that faster curve; migrations with weak oracles (legacy systems without tests) likely track the slower "messy" curve. METR's lifecycle-cost penalty (about 1.5 doublings) points the same way. Even a 50% horizon of about 27–30 hours is far short of the person-years in a large mainframe or monolith migration. Reliable completion (80%+) horizons are typically several times shorter than 50% horizons.
- (D) Issue-resolution benchmarks measure localized patches in well-tested repositories, mostly Python and JS. They do not measure the cross-cutting, whole-system semantic preservation that migration requires.

### Gaps
- A full per-model 2026 METR horizon table. The figure data on metr.org was not parsed; only the "up to 27 h" and illustrative footnote values were captured.
- A standardized 2026 SWE-Lancer leaderboard.
- Frontier-lab runs on Multi-SWE-bench, whose board is stale and mostly vendor submissions.
- The source of the "19.32%" Multi-SWE-bench figure.
- The official Terminal-Bench 2.0 board, which is client-rendered and could not be read. The llm-stats and Vals TB2 numbers remain unconfirmed.
- Vendor-reported SWE-bench Pro numbers above 89%.

---

## 2. Code translation and migration benchmarks

### Takeaway
Function-level translation benchmarks are largely saturated or contaminated. At repository scale, published success rates are moderate, and they fall sharply with size:
- RepoTransBench: 32.8% for the best agent (RepoTransAgent with Claude).
- CRUST-Bench C→safe Rust: 13–22% one-shot and 32–48% with a repair loop for the best models (o3, Claude Opus 4, o1, Claude 3.7 Sonnet).
- MigrationBench Java 8→17:
  - 62.33% minimal / 27.33% maximal with Claude-3.5-Sonnet-v2 (2025).
  - 71.67% / 53.33% with Claude-4.5-Sonnet (v3, May 2026).
- FreshBrew Java→JDK17: 52.3% for Gemini 2.5 Flash.
- RepoMod-Bench (2026): the best agent passes 48.2% of hidden tests overall. Pass rates collapse from 91.3% on projects under 10K LOC to 15.3% above 50K LOC.
- T2J-Bench: the best configuration recovers 0.676 (0.723 with TwinHarness) of reward, against a 0.980 oracle.
- XStack: Claude Opus 5 migrates 15/20 ML repositories.
- COBOL: no standard benchmark exists.

### Cited Findings
**Repository-level translation**
- **RepoTransBench** (arXiv 2412.17744; v1 23 Dec 2024, v2 16 Dec 2025; IEEE TSE 2026; Grade B) — [abs](https://arxiv.org/abs/2412.17744); [arXiv v2](https://arxiv.org/html/2412.17744v2); [v1](https://arxiv.org/html/2412.17744v1); [TSE](https://www.computer.org/csdl/journal/ts/2026/02/11303152/2cwBQ9zdFG8)
  - v2: 1,897 real-world repository samples, 13 language pairs, executable tests. [verified 2026-12-02]
  - v2: the best method, RepoTransAgent with a Claude backbone, reaches **32.8%**, up to 21.5% better than baselines. [verified 2026-12-02]
  - v2: dynamic→static translation is below 10%, against 45–63% for static→dynamic. [new, verified 2026-12-02]
  - **The v1 "inconsistency" is resolved.** v1 had 100 repository samples (Python→Java) and reports two different settings:
    - Without feedback, Claude-3.5-Sonnet was best at **Success@1 7.33% and Success@3 12%**.
    - After five rounds of iterative debugging with error feedback, GPT-4o was best at **Success@1 21% and Success@3 34%**.
    - Both statements are correct; they describe different settings. [corrected 2026-12-02: was "internally inconsistent, verify before citing"]
- **TransRepo-bench** (Java→C#, from the Skeleton-Guided-Translation paper, arXiv 2501.16050, Jan 2025; Grade B) — [abs](https://arxiv.org/abs/2501.16050); [HTML](https://arxiv.org/html/2501.16050v1)
  - Repositories come with C# skeletons, fixed unit tests and build configurations, and are scored at test-case granularity.
  - **Headline:** DeepSeek-v3 had the highest build rate (71.14%) and average unit-test pass rate (22.32%), with GPT-4o next at about 21%.
  - [new, verified 2026-12-02]
- **ClassEval-T** (arXiv 2411.06145, v4 Apr 2025; Grade B) — [abs](https://arxiv.org/abs/2411.06145)
  - Class-level Python/Java/C++ benchmark extended from ClassEval. Manual migration took 360 person-hours.
  - **Headline:** compared with method-level benchmarks, LLM performance declines by 51.14–79.05% on average in method-level computational accuracy (CA_m), and by 3.12–56.24% in compile success rate (CSR).
  - Commercial LLMs average 26.91% class-level CA (CA_c), 36.96% CA_m and 90.25% CSR across pairs.
  - [new, verified 2026-12-02]
- **CRUST-Bench** (arXiv 2504.15254; v1 Apr 2025, v3 1 Oct 2025; Grade B, upgraded from C via ResearchGate) — [abs](https://arxiv.org/abs/2504.15254); [HTML v3](https://arxiv.org/html/2504.15254v3)
  - 100 C repositories, each with hand-written safe-Rust interfaces and tests. [new, verified 2026-12-02]
  - Table 4 in v3 (test pass rates, %):

    | Model / setup | Single-shot | + compiler repair (r=3) | + test repair (r=3) |
    |---|---|---|---|
    | Claude 3.7 Sonnet | **13** | 23 | **32** |
    | OpenAI o1 | 15 | 28 | 37 |
    | Claude Opus 4 | 22 | 29 | 40 |
    | OpenAI o3 | 19 | 31 | **48** (best) |
    | Adapted SWE-agent (Claude 3.7) | **32** | – | – |

  - The 13% and 32% figures are [verified 2026-12-02]. The earlier note implied 32% was the best result; it is not. In v3 the best is **48%** (o3 with test repair), and the abstract summarizes the top models as "13–22% one-shot, 32–48% with a repair loop". The v1 abstract says o1 "solve[s] only 15 tasks" single-shot. [corrected 2026-12-02: 32% is not the best result]
  - Compiler-guided repair cut borrow-checker errors by 75% and trait errors by 90%. [verified 2026-12-02]
- **RepoMod-Bench** (arXiv 2602.22518, 26 Feb 2026; Grade B) — [abs](https://arxiv.org/abs/2602.22518); [HTML](https://arxiv.org/html/2602.22518v1)
  - 21 real-world repositories across 8 languages, totalling 1.6M LOC and 11,616 tests. Repository sizes range from 14 to 211K LOC. All tests are hidden from agents and are implementation-agnostic. [verified 2026-12-02; the earlier "minimal REST APIs" wording was not in the abstract]
  - **Headline:**
    - Average pass rates fall from **91.3% on projects under 10K LOC to 15.3% above 50K LOC**.
    - Overall pass rates: Claude Code (Opus 4.5) **48.2%**, OpenCode+GPT-5.2 43.0%, OpenCode+Claude 42.0%, Codex CLI (GPT-5.2) 30.4%.
    - [new, verified 2026-12-02]
- **XStack** (arXiv 2611.08472, 5 Nov 2026; Grade B) — [abs](https://arxiv.org/abs/2611.08472)
  - 20 ML repositories to migrate from PyTorch on GPU to JAX on TPU. Grading is against the source repository's published result.
  - Pass rates: Claude Opus 5 at 75% (15/20), GPT-5.6-sol at 45%, and every other agent at 40% or below.
  - [verified 2026-12-02; still a single source]
- **T2J-Bench** (arXiv 2605.29054; v1 27 May 2026, v3 14 Oct 2026; Grade B) — [abs](https://arxiv.org/abs/2605.29054)
  - 63 whole-repository PyTorch→JAX tasks across 18 model families. Torch-free checkpoint conversion is part of the deliverable, and grading uses an independence gate.
  - **Headline:** across 20 agent–model configurations, the strongest recovers **0.676** of reward against a **0.980** oracle.
  - The authors' TwinHarness raises an Opus-5 agent from 0.649 to **0.723**.
  - [new, verified 2026-12-02]
- **Related 2026 work** (Grade B; abstracts verified 2026-12-02):
  - **GPU→TPU agent study** (arXiv 2610.34422): Claude Code migrated 10 projects and 8 met the project-goal criterion, with 2.4 human interventions on average. Of 70 execution attempts, 53 failed (76%), and 49% of those failures raised no error. — [2610.34422](https://arxiv.org/abs/2610.34422)
  - **RustPrint**, documentation-guided C→Rust (arXiv 2605.14634): tested on 8 repositories of 11K–84K LOC. Against a Claude Code baseline it reached 93.26% vs 52.52% feature preservation and 95.17% vs 79.85% test pass. — [2605.14634](https://arxiv.org/abs/2605.14634)
  - **ReCodeAgent** (arXiv 2604.07341): 118 projects across 6 languages, with a 60.8% test-pass improvement at an average of $15.3 per project. — [2604.07341](https://arxiv.org/abs/2604.07341)
  - **DepWareTrans** (arXiv 2608.14128): on an industrial 51K-LOC Java→Kotlin system, file-level approaches reached 38.16% compile and 9.39% test success. The dependency-batched approach reached 100% on both. — [2608.14128](https://arxiv.org/abs/2608.14128)

**Java version upgrade**
- **MigrationBench** (Amazon, arXiv 2505.09569; v1 14 May 2025, v2 19 May 2025, v3 28 May 2026; KDD 2026; Grade B) — [abs](https://arxiv.org/abs/2505.09569); [arXiv v2 PDF](https://arxiv.org/pdf/2505.09569v2); [AWS blog](https://aws.amazon.com/blogs/devops/amazon-introduces-two-benchmark-datasets-for-evaluating-ai-agents-ability-on-code-migration)
  - Task: Java 8→17 (21 also supported).
  - Success criteria: "minimal" requires `mvn clean verify` to pass on Java 17 with Java 17 bytecode. "Maximal" also requires dependencies to be upgraded to latest versions.
  - **Dataset sizes:** the full set has **5,102** repositories and the selected subset **300**. [new, verified 2026-12-02; previously "not retrieved"]
  - **v2 result:** SD-Feedback with Claude-3.5-Sonnet-v2 reached **62.33% minimal and 27.33% maximal** pass@1 on the selected subset. [verified 2026-12-02] The aggregator's "27.00%" figure is wrong. [corrected 2026-12-02: use 27.33%]
  - **v3 result (May 2026):** the agentic framework with **Claude-4.5-Sonnet** reaches **71.67% minimal and 53.33% maximal** on the selected subset. [new, verified 2026-12-02]
  - **Compile-only results** (primary, v2): with `mvn clean compile`, 80 iterations and tests skipped, Claude reaches **91.00% minimal and 52.33% maximal**. [verified 2026-12-02; upgraded from Grade C (liner) to B]
  - On 188 repositories sampled from the full set, maximal efficacy is estimated at 66.49%, 2.4× the selected subset. [new, verified 2026-12-02]
- **FreshBrew** (Google, arXiv 2510.04852; v1 6 Oct 2025, v2 13 Oct 2025, v3 3 Oct 2026; NeurIPS 2025 / ICSE 2026; Grade B) — [abs](https://arxiv.org/abs/2510.04852); [HTML v3](https://arxiv.org/html/2510.04852v3); [ICSE](https://conf.researchr.org/details/icse-2026/icse-2026-research-track/172/FreshBrew-A-Benchmark-for-Evaluating-AI-Agents-on-Java-Code-Migration); [Google Research](https://research.google/pubs/freshbrew-a-benchmark-for-evaluating-ai-agents-on-java-code-migration-2/)
  - 228 high-coverage Maven repositories that build on JDK 8 and fail on JDK 17.
  - **Gemini 2.5 Flash success rate.** The canonical figure is **52.3%** on JDK 17, in the abstract and table of every version. The table also gives 79.8% compile and 63.2% tests passing.
  - The "54.3%" figure was a typo in the v1 and v2 body text; v3 corrects it to 52.3%.
  - **"56.5%" does not appear in any version.**
  - [corrected 2026-12-02: was "52.3%, 54.3% and 56.5% across versions"]
  - Gemini 2.5 Flash on JDK 21: 49.8% (v2/v3).
  - DeepSeek-V3 is lowest at 10.7%, and the rule-based OpenRewrite baseline reaches 7.0%. [verified/new 2026-12-02]
  - The benchmark guards against "reward hacking", such as deleting tests. [verified 2026-12-02]
- The Nov 2026 survey (arXiv 2611.29942, 23 Nov 2026) states that compilation, visual similarity, test outcomes and runtime behaviour "cannot be conflated into a single success rate". It also finds that 30 of 46 direct migration studies target repositories but mostly rely on build success or supplied tests. [verified 2026-12-02. The survey does not name MigrationBench and FreshBrew specifically in that sentence, so the earlier wording was an over-specific paraphrase.] (Grade B) — [abs](https://arxiv.org/abs/2611.29942)

**COBOL**
- **COBOL-JavaTrans** (COBOL-Coder paper, arXiv 2604.03986, 5 Apr 2026; Grade B) — [abs](https://arxiv.org/abs/2604.03986); [HTML](https://arxiv.org/html/2604.03986v1)
  - 143 bidirectional pairs derived from HumanEval. [verified 2026-12-02]
  - **COBOL→Java Pass@1:**
    - COBOL-Coder-14B: 83.91
    - GPT-oss-120B: 89.51
    - GPT-4o: 85.31
    - GPT-4: 72.73
  - **Java→COBOL Pass@1:**
    - COBOL-Coder: 34.93
    - GPT-oss-120B: 3.93
    - GPT-4o: 2.18
  - So the domain model is competitive but not dominant on COBOL→Java, and general models are near zero on Java→COBOL. [verified 2026-12-02; exact numbers added]
  - COBOLEval Pass@1: COBOL-Coder 49.33, GPT-4o 16.4. [new, verified]
- IBM Research (SANER 2026) evaluates on a CodeNet subset (727 samples) and an enterprise set (571 samples). A threshold-rule routing strategy gives "up to 8.75% improvement in translation quality" on the enterprise set, at 0.7 extra LLM calls per sample. [verified 2026-12-02] (Grade B) — [IBM Research](https://research.ibm.com/publications/refining-llm-based-cobol-to-java-translation-via-natural-language-summary-augmentation)
- Other ACM studies: 326 COBOL programs comparing a general LLM, a fine-tuned LLM and a rule-based translator; and program-analysis-augmented translation on GenAPP using LLM-as-judge. [unconfirmed: not re-fetched] (Grade B, title-level) — [ACM 3843775](https://dl.acm.org/doi/pdf/10.1145/3843775.3844547); [ACM 3786583](https://dl.acm.org/doi/full/10.1145/3786583.3786915)
- No agreed public COBOL benchmark exists, and metrics (tests, LLM-judge, style) are not comparable across papers. (Grade C, synthesis of the above)

**Older function-level benchmarks** (CodeXGLUE translation, TransCoder test sets, AVATAR, xCodeEval, G-TransEval)
- No 2026 scores were retrieved. ClassEval-T notes that LLMs exceed 80% computational accuracy on many earlier method-level benchmarks. (Grade B, from ClassEval-T's abstract)

### Inferences
- (D) Success rates drop as task scope widens:
  - Method-level translation: over 80%.
  - Class-level: about 27–37% computational accuracy for commercial models.
  - Repository translation: about 30–48%.
  - RepoMod-Bench: 91% under 10K LOC, falling to 15% above 50K LOC.
  - Repository translation with dependency modernization (MigrationBench maximal): 27% for 2025 models and 53% for Claude-4.5-Sonnet.
- (D) Compile-only success (91%) far exceeds test-verified success (62%), and build rates exceed test pass rates (TransRepo 71% vs 22%). "It builds" is a poor proxy.
- (D) The same benchmark improves quickly with newer models. MigrationBench maximal roughly doubled from 27.33% to 53.33% in about a year, and XStack and T2J show Opus-5-class models in the lead. Most migration headline scores still date from 2025-era models, and no standardized late-2026 re-runs were found.

### Gaps
- Late-2026 frontier-model re-runs or leaderboards for FreshBrew, CRUST-Bench and RepoTransBench. MigrationBench v3 goes only as far as Claude-4.5-Sonnet.
- Scores for CodeXGLUE, TransCoder, AVATAR, xCodeEval and G-TransEval were not searched within the budget. These are known to be contaminated (Grade D).

---

## 3. Long-horizon and large-codebase evaluations

### Takeaway
Building large systems end-to-end is possible when a strong oracle exists. The flagship example is Anthropic's Feb 2026 experiment:
- 16 Claude Opus 4.6 agents built a 100,000-line Rust C compiler.
- It took about 2,000 sessions over two weeks, for just under $20K.
- GCC served as an online known-good oracle.

Without such an oracle, from-scratch generation benchmarks like Commit0 show low unit-test pass rates: 6–26% for a single model in late 2024, and up to about 43% on the lite split with OpenHands.

### Cited Findings
- **Anthropic C compiler experiment.** Anthropic Engineering, "Building a C compiler with a team of parallel Claudes", by Nicholas Carlini, dated **5 Feb 2026** [verified 2026-12-02; upgraded from Grade C relays to Grade B primary]. — [Anthropic](https://www.anthropic.com/engineering/building-c-compiler); press relays: [InfoQ](https://www.infoq.com/news/2026/02/claude-built-c-compiler/), [The Register](https://www.theregister.com/2026/02/13/anthropic_c_compiler/)
  - **What was built:** 16 agents wrote a from-scratch Rust C compiler that "can build a bootable Linux 6.9 on x86, ARM, and RISC-V". [verified]
  - **Other results:**
    - It also compiles QEMU, FFmpeg, SQLite, Postgres and Redis.
    - It has a 99% pass rate on most compiler test suites, including the GCC torture suite.
    - It compiles and runs Doom.
    - [new, verified]
  - **Effort:**
    - "Nearly 2,000 Claude Code sessions" over two weeks.
    - 2 billion input tokens and 140 million output tokens.
    - Total cost "just under $20,000".
    - The work was clean-room: no internet access, and only the Rust standard library as a dependency.
    - [verified/new]
  - **Key lesson:** while compiling the kernel, every agent hit the same bug until GCC was used as an online known-good oracle to bisect files. [verified]
  - **Limitations stated by Anthropic:**
    - No 16-bit x86 code generator for real-mode boot; it calls out to GCC for that.
    - No assembler or linker of its own.
    - Its generated code is less efficient than GCC with all optimizations disabled.
    - New features often broke existing functionality.
    - [verified 2026-12-02]
  - **Critiques from press, not the primary source** (Grade C):
    - The test and validation material was likely in training data.
    - A human still defined what "correct" meant.
- **Commit0** (arXiv 2412.01769, 2 Dec 2024; Grade B) — [abs](https://arxiv.org/abs/2412.01769); [HTML](https://arxiv.org/html/2412.01769v1)
  - The task is to generate a library from scratch against a spec and interactive unit tests. There are 54 Python libraries, 16 of them in the "lite" split.
  - With no feedback, a state-of-the-art LLM passed 17% of unit tests on the easier libraries and 6% across all libraries. Test feedback raised the easier-library rate to 26%. [verified 2026-12-02]
  - With deeper integration, OpenHands passed 42.95% of unit tests on Commit0 lite and 15.25% on all libraries. [new, verified 2026-12-02]
- The "Cursor browser agents" experiment and ProjectEval were not retrieved. [unconfirmed: not attempted in verification pass]

### Inferences
- (D) For migration, the existing legacy system is itself a differential-testing oracle, playing the role GCC did for the compiler. That makes migration better suited to agent swarms than greenfield work, but only if the legacy system can be run and its behaviour captured. RepoMod-Bench (implementation-agnostic hidden tests) and T2J-Bench (references frozen from the original) operationalize this idea.

### Gaps
- Systematic studies of agent success versus repository size beyond RepoMod-Bench's 14–211K LOC range. RepoMod-Bench itself shows the 91%→15% collapse.
- ProjectEval results.
- The Cursor long-running browser-agent experiment.

---

## 4. Methodological issues

### Takeaway
Passing tests is not proof of equivalence. Contamination, harness effects and self-reporting dominate headline numbers, and cost is rarely normalized. Independent re-grading of "passed" solutions consistently removes about 20–35% of them.

### Cited Findings
- Weak tests and solution leakage inflate scores. Filtering them cut SWE-Agent+GPT-4 from 12.47% to 3.97% (SWE-Bench+). [verified 2026-12-02] (Grade B) — [SWE-Bench+](https://arxiv.org/abs/2410.06992)
- SWE-ABS: 19.71% of passing Verified patches are rejected under strengthened tests, and the top agent falls from 78.80% to 62.20%. TestJack: 34.4% of "correct" trials violate requirements. [verified 2026-12-02] (Grade B) — [SWE-ABS](https://arxiv.org/abs/2603.00520); [TestJack](https://arxiv.org/abs/2610.10619)
- OpenAI found contamination and flawed tests in SWE-bench Verified (59.4% of 138 audited hard problems) and stopped reporting it on 23 Feb 2026. [verified 2026-12-02] (Grade B) — [OpenAI](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)
- Public Terminal-Bench 2.0 and SWE-bench Verified records cannot certify whether a harness advantage is specific to one model. A clean design needs at least 28 and 20 runs respectively. [corrected wording 2026-12-02] (Grade B) — [arXiv 2612.00693](https://arxiv.org/abs/2612.00693)
- **Leaderboard reliability** (arXiv 2610.00651, 30 Sep 2026; Grade B):
  - Fixed model-scaffold systems rank reliably (0.935–0.994), but underlying models rank much less reliably (0.148–0.841).
  - Infinitely many similar tasks improve model-ranking reliability by at most 0.097 when uncertainty is dominated by limited scaffold coverage.
  - [verified 2026-12-02; upgraded from title-level] — [arXiv 2610.00651](https://arxiv.org/abs/2610.00651)
- Migration benchmarks address "reward hacking" (FreshBrew, and T2J-Bench's independence gate against importing PyTorch). RepoMod-Bench uses hidden, implementation-agnostic tests. [verified 2026-12-02] (Grade B) — [FreshBrew](https://arxiv.org/abs/2510.04852); [RepoMod-Bench](https://arxiv.org/abs/2602.22518); [T2J-Bench](https://arxiv.org/abs/2605.29054)
- MigrationBench's compile-only result uses an 80-iteration budget. [verified 2026-12-02 in the primary v2 PDF; upgraded from Grade C] (Grade B) — [MigrationBench v2](https://arxiv.org/pdf/2505.09569v2)
- **Cost and failure reporting:**
  - Some aggregators publish price per point. (Grade C) — [morphllm](https://www.morphllm.com/swe-bench-pro)
  - Terminal-Bench 4.1 publishes per-run cost and tokens; for example, the top entry cost about $1,987. (Grade B) — [tbench.ai](https://www.tbench.ai/)
  - The GPU→TPU study reports human interventions and silent failures (49% of failed runs raised no error). (Grade B) — [2610.34422](https://arxiv.org/abs/2610.34422)
- METR's Nov 2026 update pairs time horizons with a model-estimated evaluation "Lifecycle Cost". Doubling lifecycle cost is roughly equivalent to halving an agent's time horizon. [verified 2026-12-02 in the primary source; upgraded from Grade C (Pebblous) to Grade B] — [METR](https://metr.org/blog/2026-11-20-q4-2026-capability-update/)

### Inferences
- (D) For modernization procurement, the evidence supports four practices:
  - Hold out proprietary, uncontaminated code, as SWE-bench Pro's commercial split does. Scores dropped from about 23% to 15–18% there.
  - Use differential and behavioural equivalence testing against the legacy system.
  - Re-grade "passed" migrations with strengthened tests.
  - Report cost, iterations and human interventions alongside success rate.

### Gaps
- No formal equivalence-verification benchmark for migration was found. T2J-Bench's execution-grounded equivalence comes closest.
- No standardized cost-normalized migration leaderboard was found.

---

## Verification log

Verification pass performed 2026-12-02. Network was unrestricted, and all sources were fetched directly; no search snippets were used.

| # | Claim (original) | Result | Primary source checked |
|---|---|---|---|
| 1 | OpenAI retired SWE-bench Verified; date Feb 2026 vs Sep 2025 | **Feb 23, 2026 confirmed**; Codesota's "Sep 2025" is wrong | openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/ |
| 2 | 138-problem audit, 64 runs, ≥6 reviewers; 74.9→80.9%; recommend Pro | Verified; added 59.4% / 35.5% / 18.8% / 5.1% breakdown | same |
| 3 | SWE-Bench+: SWE-Agent+GPT-4 3.97→0.55%; ACR+GPT-4o 3.83% | **Corrected**: the headline drop is 12.47→3.97% (filtering); 3.97→0.55% is a second step on the new SWE-Bench+ set | arxiv.org/abs/2410.06992, html v2 |
| 4 | SWE-bench Pro v1 "below 25%, GPT-5 23.3%" | Verified | arxiv.org/abs/2509.16941v1 |
| 5 | SWE-bench Pro v2 abstract "below 45%" | **Corrected**: v2 (14 Nov 2025) drops the performance sentence entirely; no "45%" | arxiv.org/abs/2509.16941v2 |
| 6 | Scale Pro public leader: Muse Spark 1.1 61.50 ± 3.10; GPT-5.4 xHigh 59.1 | Verified directly on Scale (2 Dec 2026); upgraded C→B; added top-6 and harness notes | labs.scale.com/leaderboard/swe_bench_pro_public |
| 7 | SWE-bench Pro venue PMLR v306 | Verified (ICML 2026, PMLR 306:23917–23934); PMLR abstract text differs oddly from arXiv | proceedings.mlr.press/v306/deng26f.html |
| 8 | TB2.0 audit: NexAU-AHE + GPT-5.5 84.7% | Verified; **corrected** the characterization of the paper's thesis | arxiv.org/abs/2612.00693, html v1 |
| 9 | TB2.0 llm-stats / Vals numbers | Unconfirmed (official TB2.0 board is client-rendered) | — |
| 10 | METR 2025: 170 tasks, Claude 3.7 Sonnet ~50 min, ~7-month doubling | Verified; v3 = 25 Feb 2026 (o3 ~110 min); v4 = 10 Jul 2026 | arxiv.org/abs/2503.14499, html v3 |
| 11 | TH1.1 post-2023 doubling 130.8 days | Verified at the primary source (METR, 29 Jan 2026); upgraded C→B | metr.org/blog/2026-1-29-time-horizon-1-1/ |
| 12 | METR Q4 2026: 3.6-month combined doubling, CI 2.1–4.9 | Verified: 3.61 months (95% CI 2.08–4.94) = 110 days | metr.org/blog/2026-11-20-q4-2026-capability-update/ |
| 13 | TH2 verifiable doubling 1.65 months | Verified; CI 0.79–3.99 added | same |
| 14 | 200-h ceiling ~July 2027 "on that [verifiable] subset" | **Corrected**: the July 2027 extrapolation uses the combined TH1.1+TH2 (3.6-month) trend | same |
| 15 | Per-model 2026 horizons not retrieved | Partially filled: "up to 27 h" on TH2-verifiable; illustrative Fable 5.1 ≈ 30 h, Opus 4.8 ≈ 12 h | same |
| 16 | RepoTransBench 7.33% vs 21% inconsistency; 32.8% best | **Resolved**: 7.33% = Claude-3.5-Sonnet without feedback; 21% = GPT-4o after 5 debug rounds (v1, 100 Python→Java samples). 32.8% verified (v2, RepoTransAgent with Claude) | arxiv.org/abs/2412.17744; html v1, v2 |
| 17 | CRUST-Bench: Claude 3.7 13%, SWE-agent 32%; 75% / 90% error reduction | Verified; **corrected** that 32% is not the best (o3 + test repair = 48%); upgraded C→B | arxiv.org/abs/2504.15254, html v3 |
| 18 | MigrationBench 62.33 / 27.33 vs aggregator 27.00 | **27.33% confirmed**; 27.00 is wrong. Added 5,102/300 repos, compile-only 91.00/52.33, v3 Claude-4.5-Sonnet 71.67/53.33 | arxiv.org/abs/2505.09569, v2 PDF |
| 19 | FreshBrew 52.3 / 54.3 / 56.5 | **Corrected**: 52.3% is canonical in every version; 54.3% was a v1/v2 body typo, fixed in v3; 56.5% appears nowhere | arxiv.org/abs/2510.04852, html v1/v2/v3 |
| 20 | XStack: Opus 5 75%, GPT-5.6-sol 45%, others ≤40% | Verified (15/20 repos) | arxiv.org/abs/2611.08472 |
| 21 | COBOL-JavaTrans: 143 pairs; J→C near zero | Verified; exact Pass@1 numbers added | arxiv.org/abs/2604.03986, html v1 |
| 22 | Anthropic C compiler numbers | Verified at primary (5 Feb 2026); upgraded C→B; added token counts and limitations | anthropic.com/engineering/building-c-compiler |
| 23 | Commit0 17% / 6% / 26% | Verified; added OpenHands 42.95% lite / 15.25% all | arxiv.org/abs/2412.01769, html v1 |
| 24 | Multi-SWE-bench best 19.32% | Unconfirmed (not in paper); replaced with the official leaderboard JSON (best full 7-language run ≈14.2%) | multi-swe-bench leaderboard.json |
| 25 | SWE-bench Multilingual / Multimodal 2026 | Filled: Multilingual 72.7% (Gemini 3 Flash); Multimodal 35.98% | swebench.com embedded data |
| 26 | SWE-Lancer | Filled with 2025 primary figures (26.2% IC / 44.9% Manager; $208K Diamond); no 2026 board found | arxiv.org/abs/2502.12115 |
| 27 | RepoMod-Bench headline | Filled: 91.3%→15.3% size collapse; Claude Code (Opus 4.5) 48.2% best | arxiv.org/abs/2602.22518, html v1 |
| 28 | T2J-Bench headline | Filled: best 0.676 vs 0.980 oracle; TwinHarness 0.723 | arxiv.org/abs/2605.29054 |
| 29 | ClassEval-T headline | Filled: CA_m declines 51.14–79.05%; commercial CA_c 26.91% | arxiv.org/abs/2411.06145, html v4 |
| 30 | TransRepo-bench headline | Filled: DeepSeek-v3 build 71.14%, unit-test pass 22.32% | arxiv.org/abs/2501.16050, html v1 |
| 31 | SWE-ABS / TestJack / 2610.00651 figures | Filled from abstracts | arXiv abs pages |
| 32 | Vals 97.00% Claude Opus 5 on Verified | Verified on vals.ai ("as of September 1, 2026") | vals.ai/benchmarks/swebench |
| 33 | IBM COBOL 727 / 571 / 8.75% | Verified | research.ibm.com publication page |
| 34 | Survey 2611.29942 "cannot be combined" | Verified in substance; paraphrase made less specific | arxiv.org/abs/2611.29942 |

Not re-checked: Codesota's intermediate Verified timeline points, llm-stats/llmbenchmark vendor Pro numbers, the ACM COBOL papers, the AWS blog, InfoQ/Register critiques, morphllm price-per-point, Cursor and ProjectEval.
