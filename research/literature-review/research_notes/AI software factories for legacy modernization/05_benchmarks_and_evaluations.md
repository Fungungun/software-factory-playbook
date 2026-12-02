# Benchmarks and Empirical Evaluations for AI Agents in Large-Scale Code Migration and Modernization (as of 2 Dec 2026)

**Method note (read first):** In this session, arxiv.org, metr.org and openai.com did not resolve, so the full texts could not be fetched. Every finding below comes from web-search result text, which quotes or summarizes the primary page. Grades:
- **B** = the cited URL is the primary source (paper, official blog or official leaderboard). The claim was seen only as search-extracted text, not read in full.
- **C** = secondary relay (aggregator, press, blog).
- **D** = speculation or my own inference.

The report writer should treat exact decimals as needing a check against the PDF where flagged. Many leaderboard aggregators (llm-stats, morphllm, modelmenu, vals) report vendor or harness-specific numbers that conflict with each other. Those numbers are noted, but they are not authoritative.

---

## 1. Issue-resolution and agentic coding benchmarks (SWE-bench family, Terminal-Bench, METR time horizons)

### Takeaway
By late 2026, SWE-bench Verified is saturated and judged contaminated: OpenAI stopped reporting it, and vendor scores are 80–97%. The field has moved to SWE-bench Pro and Terminal-Bench 2.0. On Scale's standardized SWE-bench Pro public set, the best score is still only about 61.5% (Nov 2026), up from 23.3% for GPT-5 in Sep 2025. METR's time horizons keep growing exponentially: the doubling time was about 7 months in the 2025 paper and about 3.6 months on the combined suite in the Nov 2026 update. However, these tasks are much shorter and cleaner than multi-month migrations of real systems.

### Cited Findings
**SWE-bench (original) and Verified, trend 2023→2026**
- Original SWE-bench launched Oct 2023. Lineage pages frame state of the art as moving from "1.96% → 87.6%". Attributing the 1.96% to Claude 2 was not confirmed in the retrieved text. (Grade C) — [Codesota SWE-bench](https://www.codesota.com/benchmark/swe-bench)
- Verified timeline from the same aggregator (Grade C) — [Codesota SWE-bench Verified](https://www.codesota.com/benchmark/swe-bench-verified):
  - Claude 3.5 Sonnet: 27% (Aug 2024)
  - Claude 3.5 Sonnet v2: 49%
  - Claude Opus 4: 55.2%
  - Claude Opus 4.5: 78%
  - Claude Opus 4.7: 87.6% (Apr 2026)
- Anthropic's own post (late 2024) gives 49% on Verified for upgraded Claude 3.5 Sonnet. (Grade B) — [Anthropic Engineering: SWE-bench Sonnet](https://www.anthropic.com/engineering/swe-bench-sonnet)
- Vals.ai lists Claude Opus 5 with mini-SWE-agent at 97.00% on Verified, which conflicts with Codesota's 87.6% "SOTA". The two use different harnesses and dates. (Grade C) — [Vals.ai SWE-bench](https://www.vals.ai/benchmarks/swebench); [Codesota](https://www.codesota.com/benchmark/swe-bench-verified)
- **OpenAI, "Why we no longer evaluate SWE-bench Verified"** (dated 23 Feb 2026; Grade B, search text only) — [OpenAI](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/):
  - Verified is "increasingly contaminated", and score gains reflect exposure to the benchmark during training.
  - OpenAI audited 138 problems that o3 did not consistently solve across 64 runs, each reviewed by at least six engineers. It found tests that were too narrow or too wide, and task descriptions that did not match the PR tests.
  - State of the art rose only from 74.9% to 80.9% in the preceding 6 months.
  - OpenAI recommends reporting SWE-bench Pro instead.
  - **Date conflict:** Codesota says OpenAI stopped "as of Sept 2025". The OpenAI page itself is dated Feb 2026. (Grade C) — [Codesota](https://www.codesota.com/benchmark/swe-bench-verified)
- **SWE-Bench+** (Oct 2024, arXiv 2410.06992; Grade B) — [SWE-Bench+](https://arxiv.org/html/2410.06992v2):
  - The paper is the classic critique of solution leakage (the fix appears in the issue text) and weak tests.
  - After filtering out suspicious fixes, scores collapsed: SWE-Agent+GPT-4 fell from 3.97% to 0.55%, and AutoCodeRover+GPT-4o fell to 3.83%.
- Later audits find that test-based success rates are inflated: SWE-ABS (arXiv 2603.00520, 2026) on adversarial test strengthening, and TestJack (arXiv 2610.10619, 2026) on auditing benchmark evaluators. Their figures were not retrieved. (Grade B, title-level only) — [SWE-ABS](https://arxiv.org/pdf/2603.00520); [TestJack](https://arxiv.org/pdf/2610.10619)
- SWE-bench-Live (arXiv 2505.23419) is a continuously refreshed, contamination-resistant variant. (Grade B, title-level) — [SWE-bench Goes Live!](https://arxiv.org/pdf/2505.23419)

**SWE-bench Pro (Scale AI)**
- Paper by Deng, Da et al., arXiv 2509.16941 (Sep 2025), later in PMLR v306 (Grade B) — [arXiv](https://arxiv.org/abs/2509.16941v1); [PMLR](https://proceedings.mlr.press/v306/deng26f.html):
  - 1,865 problems from 41 actively maintained repositories, split into public, held-out and commercial sets.
  - The commercial set comes from 18 proprietary startup repositories.
  - Tasks "may require hours to days" for a professional engineer.
- Results in v1 (Sep 2025): all models were below 25% pass@1, with GPT-5 highest at 23.3%. Commercial-set scores were 17.8% or lower. (Grade B) — [arXiv v1](https://arxiv.org/html/2509.16941v1); [Scale leaderboard](https://labs.scale.com/leaderboard/swe_bench_pro_public)
- Search text for the v2 abstract says "below 45%". This is unverified and may be a version update. (Grade B, flagged) — [arXiv v2](https://arxiv.org/html/2509.16941v2)
- Scale public-set leader on 5 Nov 2026: Muse Spark 1.1 at 61.50% ± 3.10, with GPT-5.4 (xHigh) at 59.1%. (Grade C, relayed by aggregators of Scale's board) — [benchleader](https://www.benchleader.com/benchmarks/scale_swe_bench_pro_private); [morphllm](https://www.morphllm.com/swe-bench-pro)
- Vendor-reported Pro scores are much higher: Claude Fable 5.2 at 93.0% and Claude Opus 5.5 at 89.9%. One site shows "SWE-bench Pro v2 full" at 99.4% for Claude Opus 5. These are not comparable with Scale's standardized runs. (Grade C) — [llm-stats](https://llm-stats.com/benchmarks/swe-bench-pro); [llmbenchmark.ai](https://llmbenchmark.ai/benchmarks/swe-bench-pro)

**Multi-SWE-bench, SWE-bench Multimodal/Multilingual, SWE-Lancer**
- In a 2025 paper, the best method on Multi-SWE-bench (multi-language issue resolution) reached only 19.32% resolved. This is a historical figure; a current leaderboard was not retrieved. (Grade C, cited in passing in search results)
- No 2026 figures were retrieved for SWE-Lancer, SWE-bench Multimodal or SWE-bench Multilingual. See Gaps.

**Terminal-Bench 2.0**
- Leaders differ by snapshot and harness:
  - llm-stats: GPT-5.5 at 82.7%, Claude Mythos Preview at 82.0%. (Grade C) — [llm-stats TB2](https://llm-stats.com/benchmarks/terminal-bench-2)
  - Vals.ai: Mythos Preview at 82.0%, GPT-5.5 high at 73.2%. (Grade C) — [benchmarklist/vals](https://benchmarklist.com/benchmarks/vals_terminal_bench_2/)
  - An arXiv audit (Dec 2026) puts NexAU-AHE running GPT-5.5 at 84.7%, and argues that harness choice can change which model appears to lead. (Grade B) — [arXiv 2612.00693](https://arxiv.org/pdf/2612.00693)

**METR time horizons**
- Original paper (Mar 2025, arXiv 2503.14499; Grade B) — [arXiv](https://arxiv.org/html/2503.14499v1); [METR blog](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/):
  - 170-task suite.
  - Claude 3.7 Sonnet had a 50% horizon of about 50 minutes.
  - Horizons doubled roughly every 7 months from 2019 to 2025.
- v3 revision (Feb 2026) puts o3 at about 110 minutes and warns about external validity when extrapolating. (Grade B) — [arXiv v3](https://arxiv.org/html/2503.14499v3)
- Time Horizon 1.1 (Jan 2026) gives a post-2023 doubling time of about 130.8 days. (Grade C) — [Wikipedia: METR](https://en.wikipedia.org/wiki/METR)
- METR Q4 2026 update (20 Nov 2026; Grade B, search text only) — [METR](https://metr.org/blog/2026-11-20-q4-2026-capability-update/):
  - On the combined TH1.1 and TH2 suites, the doubling time is about 3.6 months. The 95% CI of about 2.1–4.9 months comes from secondary relay. (Grade C) — [AI 2027 Tracker](https://ai2027-tracker.com/predictions/metr-doubling/)
  - On the automatically verifiable TH2 subset alone, doubling is about 1.65 months.
  - Naive extrapolation on that subset reaches the suite's roughly 200-hour task ceiling around July 2027.
  - METR says capabilities are "getting harder to measure".
- Per-model 2026 horizon values were not retrieved. Several secondary sites quote model names that could not be verified.

### Inferences
- (D) Scale's standardized Pro runs (about 60%) and vendor-reported Pro numbers (about 90%) differ by roughly 30 points. Harness, scaffolding and self-reporting are therefore first-order variables, and buyers should require evaluations on their own code.
- (D) METR's fastest doubling is on auto-verifiable tasks. Migrations with strong test oracles may track that faster curve; migrations with weak oracles (legacy systems without tests) likely track the slower "messy" curve. Even a 50% horizon of tens of hours is far short of the person-years in a large mainframe or monolith migration. Reliable completion (80%+) horizons are typically several times shorter than 50% horizons.
- (D) Issue-resolution benchmarks measure localized patches in well-tested Python and JS repositories. They do not measure the cross-cutting, whole-system semantic preservation that migration requires.

### Gaps
- Exact per-model METR horizons for 2026 models (metr.org was unreachable).
- Current figures for SWE-Lancer, Multi-SWE-bench, SWE-bench Multimodal and SWE-bench Multilingual.
- The v2 SWE-bench Pro abstract (45% vs 25%) was not verified.

---

## 2. Code translation and migration benchmarks

### Takeaway
Function-level translation benchmarks are largely saturated or contaminated. At repository scale, published success rates are moderate at best:
- RepoTransBench: 32.8% for the best agent.
- CRUST-Bench C→safe Rust: 32% with an agent loop (2025).
- MigrationBench Java 8→17: 62% minimal / 27% maximal (2025).
- FreshBrew Java→JDK17: about 52–56% (2025).
- COBOL: no standard benchmark exists.

New 2026 repo-scale benchmarks (RepoMod-Bench, XStack, T2J-Bench) use hidden, implementation-agnostic tests and show wide spread between agents.

### Cited Findings
**Repository-level translation**
- **RepoTransBench** (arXiv 2412.17744; IEEE TSE 2026; Grade B) — [arXiv v2](https://arxiv.org/html/2412.17744v2); [TSE](https://www.computer.org/csdl/journal/ts/2026/02/11303152/2cwBQ9zdFG8); [v1](https://arxiv.org/html/2412.17744v1):
  - v2: 1,897 repository samples, 13 language pairs, 7 languages, executable tests.
  - RepoTransAgent's best success rate is 32.8%.
  - Translating from dynamic to static languages is much harder than the reverse.
  - The earlier v1 (Dec 2024) reported Claude-3.5-Sonnet best at Success@1 7.33% and Success@3 12%. Search text also gave GPT-4o 21%/34%, which is internally inconsistent with Claude being "top". **Verify before citing.**
- **TransRepo-bench** (Java→C#, from the Skeleton-Guided-Translation paper, arXiv 2501.16050) has repositories with C# skeletons, unit tests and build configurations, and scores at test-case granularity. Headline scores were not retrieved. (Grade B) — [arXiv](https://arxiv.org/html/2501.16050v1)
- **ClassEval-T** is a class-level Python/C++/Java benchmark extended from ClassEval, scored on computational accuracy and compile success. Scores were not retrieved. (Grade B) — [arXiv 2411.06145](https://arxiv.org/pdf/2411.06145v3)
- **CRUST-Bench** (C→safe Rust, 2025; Grade C via ResearchGate copy) — [ResearchGate](https://www.researchgate.net/publication/390990855_CRUST-Bench_A_Comprehensive_Benchmark_for_C-to-safe-Rust_Transpilation):
  - Claude 3.7 Sonnet pass@1 was 13%; an SWE-agent pipeline raised it to 32%.
  - Compiler-guided repair cut borrow-checker errors by 75% and trait errors by 90%.
- **RepoMod-Bench** (arXiv 2602.22518, Feb 2026) is cross-language modernization in Docker with implementation-agnostic hidden tests. Repositories range from minimal REST APIs to 211K-line CLI tools. Headline scores were not retrieved. (Grade B) — [arXiv](https://arxiv.org/pdf/2602.22518)
- **XStack** (arXiv 2611.08472, Nov 2026) has 20 ML repositories to migrate from PyTorch/GPU to JAX/TPU. Reported pass rates: Claude Opus 5 at 75%, GPT-5.6-sol at 45%, and no other agent above 40%. This is a single source. (Grade B) — [arXiv](https://arxiv.org/html/2611.08472)
- **T2J-Bench** (arXiv 2605.29054, 2026) has 63 whole-repository PyTorch→JAX tasks, and checkpoint conversion is part of the deliverable. Scores were not retrieved. (Grade B) — [arXiv](https://arxiv.org/pdf/2605.29054)
- Related 2026 work: GPU→TPU agent cost/failure study (arXiv 2610.34422); documentation-guided C→Rust codebase migration (arXiv 2605.14634); ReCodeAgent multi-agent repo translation (arXiv 2604.07341); DepWareTrans incremental migration (arXiv 2608.14128). (Grade B, title-level) — [2610.34422](https://arxiv.org/pdf/2610.34422); [2605.14634](https://arxiv.org/pdf/2605.14634); [2604.07341](https://arxiv.org/pdf/2604.07341); [2608.14128](https://arxiv.org/pdf/2608.14128)

**Java version upgrade**
- **MigrationBench** (Amazon, arXiv 2505.09569, May 2025; KDD 2026; Grade B) — [arXiv v2](https://arxiv.org/pdf/2505.09569v2.pdf); [AWS blog](https://aws.amazon.com/blogs/devops/amazon-introduces-two-benchmark-datasets-for-evaluating-ai-agents-ability-on-code-migration):
  - Task: Java 8→17 (21 also supported).
  - Success criteria: "minimal" requires `mvn clean verify` to pass on Java 17 with Java 17 bytecode. "Maximal" also requires dependencies to be upgraded to latest versions.
  - SD-Feedback with Claude-3.5-Sonnet-v2 reached 62.33% minimal and 27.33% maximal pass@1 on the selected subset. One aggregator lists 27.00%.
  - A relayed summary says a compile-only check gives about 91% minimal efficacy, so the test requirement drives much of the gap. (Grade C) — [liner review](https://liner.com/review/migrationbench-repositorylevel-code-migration-benchmark-from-java-8)
  - Full and selected repository counts were not retrieved.
- **FreshBrew** (Google, arXiv 2510.04852; NeurIPS 2025 / ICSE 2026; Grade B) — [arXiv](https://arxiv.org/html/2510.04852v1); [ICSE](https://conf.researchr.org/details/icse-2026/icse-2026-research-track/172/FreshBrew-A-Benchmark-for-Evaluating-AI-Agents-on-Java-Code-Migration); [Google Research](https://research.google/pubs/freshbrew-a-benchmark-for-evaluating-ai-agents-on-java-code-migration-2/):
  - 228 repositories; task is migration to JDK 17.
  - The best model is Gemini 2.5 Flash, reported variously at 52.3%, 54.3% and 56.5% across versions. DeepSeek-V3 is lowest at 10.7%.
  - The benchmark guards against "reward hacking", such as deleting tests.
- A Nov 2026 survey notes that MigrationBench and FreshBrew cannot be combined into one success rate because their tasks and acceptance criteria differ. (Grade B) — [arXiv 2611.29942](https://arxiv.org/html/2611.29942v1)

**COBOL**
- **COBOL-JavaTrans** (COBOL-Coder paper, arXiv 2604.03986, Apr 2026) has 143 pairs derived from HumanEval and covers both directions. A domain-adapted model is competitive but not dominant on COBOL→Java. Java→COBOL is much harder, with most models near zero. (Grade B) — [arXiv](https://arxiv.org/pdf/2604.03986)
- IBM Research (SANER 2026) evaluates on a CodeNet subset (727 samples) and an enterprise set (571 samples). Adding natural-language summaries plus routing gives an 8.75% quality gain on the enterprise set. (Grade B) — [IBM Research](https://research.ibm.com/publications/refining-llm-based-cobol-to-java-translation-via-natural-language-summary-augmentation)
- Other ACM studies: 326 COBOL programs comparing a general LLM, a fine-tuned LLM and a rule-based translator; and program-analysis-augmented translation on GenAPP using LLM-as-judge. Scores were not retrieved. (Grade B) — [ACM 3843775](https://dl.acm.org/doi/pdf/10.1145/3843775.3844547); [ACM 3786583](https://dl.acm.org/doi/full/10.1145/3786583.3786915)
- No agreed public COBOL benchmark exists, and metrics (tests, LLM-judge, style) are not comparable across papers. (Grade C, search synthesis of the above)

**Older function-level benchmarks** (CodeXGLUE translation, TransCoder test sets, AVATAR, xCodeEval, G-TransEval)
- No 2026 scores were retrieved. See Gaps.

### Inferences
- (D) Success rates drop as task scope widens: from function or class translation, to repository translation (about 30%), to repository translation that requires dependency modernization (MigrationBench maximal, about 27%). Compile-only success (about 91%) far exceeds test-verified success (about 62%), so "it builds" is a poor proxy.
- (D) Most migration benchmark headline scores date from 2025-era models. Applying late-2026 frontier agents would likely raise them, as XStack's 75% suggests, but no standardized re-runs were found.

### Gaps
- Late-2026 leaderboards for MigrationBench, FreshBrew, CRUST-Bench and RepoTransBench.
- Headline numbers for RepoMod-Bench, T2J-Bench, ClassEval-T and TransRepo-bench.
- Scores for CodeXGLUE, TransCoder, AVATAR, xCodeEval and G-TransEval (not searched within the budget; these are known to be contaminated, Grade D).

---

## 3. Long-horizon and large-codebase evaluations

### Takeaway
Building large systems end-to-end is possible when a strong oracle exists. The flagship example is 16 Claude Opus 4.6 agents building a C compiler of roughly 100K lines over about 2 weeks for about $20K, differentially tested against GCC. Without such an oracle, from-scratch generation benchmarks like Commit0 show low unit-test pass rates (6–26% in late 2024).

### Cited Findings
- **Anthropic C compiler experiment** (Feb 2026; Grade C relays; the original Anthropic engineering post was not retrieved) — [InfoQ](https://www.infoq.com/news/2026/02/claude-built-c-compiler/); [The Register](https://www.theregister.com/2026/02/13/anthropic_c_compiler/); [WebProNews](https://www.webpronews.com/anthropics-20000-experiment-how-16-parallel-ai-agents-built-a-100000-line-c-compiler-from-scratch-in-rust/):
  - What was built: Nicholas Carlini used 16 parallel Opus 4.6 agents to write a Rust C compiler that builds Linux 6.9 on x86, ARM and RISC-V.
  - Effort: about 2,000 sessions and about $20K in API costs.
  - Key lesson: parallel agents got stuck on the same bug until GCC was used as an online known-good oracle.
  - Critiques:
    - It lacks 16-bit real-mode support.
    - The test and validation material was likely in training data.
    - A human still defined what "correct" meant.
- **Commit0** (arXiv 2412.01769, Dec 2024; Grade B) — [arXiv](https://arxiv.org/html/2412.01769v1):
  - The task is to generate a library from scratch against a spec and unit tests.
  - With no feedback, the best LLM passed 17% of tests on the easier libraries and 6% across all libraries. Using test feedback raised the easier-library rate to 26%.
- The "Cursor browser agents" experiment and ProjectEval were not retrieved within the budget.

### Inferences
- (D) For migration, the existing legacy system is itself a differential-testing oracle, playing the role GCC did for the compiler. That makes migration better suited to agent swarms than greenfield work, but only if the legacy system can be run and its behaviour captured.

### Gaps
- Systematic studies of agent success versus repository size, beyond RepoMod-Bench's size range.
- ProjectEval results.
- The Cursor long-running browser-agent experiment.
- Anthropic's primary post for the compiler numbers.

---

## 4. Methodological issues

### Takeaway
Passing tests is not proof of equivalence. Contamination, harness effects and self-reporting dominate headline numbers, and cost is rarely normalized.

### Cited Findings
- Weak tests and solution leakage inflate scores; filtering them dramatically lowered 2024 scores (SWE-Bench+). (Grade B) — [SWE-Bench+](https://arxiv.org/html/2410.06992v2)
- OpenAI found contamination and flawed tests in SWE-bench Verified and abandoned it. (Grade B) — [OpenAI](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)
- Harness advantages confound model rankings on Terminal-Bench and SWE-bench. (Grade B) — [arXiv 2612.00693](https://arxiv.org/pdf/2612.00693)
- Leaderboard reliability is limited, and adding more tasks does not always fix it. (Grade B, title-level) — [arXiv 2610.00651](https://arxiv.org/pdf/2610.00651)
- Migration benchmarks address "reward hacking" (FreshBrew) and hidden implementation-agnostic tests (RepoMod-Bench). (Grade B) — [FreshBrew](https://arxiv.org/html/2510.04852v1); [RepoMod-Bench](https://arxiv.org/pdf/2602.22518)
- MigrationBench success depends on the iteration budget (about 80 API calls). (Grade C) — [liner review](https://liner.com/review/migrationbench-repositorylevel-code-migration-benchmark-from-java-8)
- Some aggregators publish price per point. (Grade C) — [morphllm](https://www.morphllm.com/swe-bench-pro)
- METR's Nov 2026 update pairs time horizons with evaluation "lifecycle cost". (Grade C) — [Pebblous](https://blog.pebblous.ai/report/metr-time-horizon-eval-cost-2026-11/en/)

### Inferences
- (D) For modernization procurement, the evidence supports three practices:
  - Hold out proprietary, uncontaminated code, as SWE-bench Pro's commercial split does.
  - Use differential and behavioural equivalence testing against the legacy system.
  - Report cost and iterations alongside success rate.

### Gaps
- No formal equivalence-verification benchmark for migration was found.
- No standardized cost-normalized migration leaderboard was found.
