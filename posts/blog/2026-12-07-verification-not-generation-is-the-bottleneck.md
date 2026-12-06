---
status: draft
generated: 2026-12-02
review: needs author review
channel: blog
suggested_publish_date: 2026-12-07
evidence_checked: 2026-12-02
main_source: research/literature-review/reports/AI software factories for legacy modernization.md
---
**English** · [简体中文](2026-12-07-verification-not-generation-is-the-bottleneck.zh-CN.md) <!-- lang-switch -->

# Generation Is Cheap Now. Proving Equivalence Is Not.

*Evidence grades used in this post: **B** = primary public source (paper, first-party engineering post, transcript); **C** = secondary relay (press, aggregator); **D** = my inference or forecast. A B grade on a company's own case study means the company said it. It does not mean anyone independently audited it.*

[AUTHOR NOTE: optional one- or two-sentence opener from your own experience, fully anonymized ("a ~30-year Java estate with hundreds of services"). Delete if not used.]

In 2026 two teams ported roughly 800,000 lines of production code to Rust with AI agents.

- Bun moved 535,496 lines of Zig to about 780,000 lines of Rust in **11 days to merge**, for about **$165,000** of tokens at API prices ([bun.com, Jul 2026](https://bun.com/blog/bun-in-rust); B, self-reported).
- GitHub moved its Copilot runtime from TypeScript to **832,378 lines** of production Rust over about **14.5 weeks**, for about **$120,000** of tokens ([GitHub Blog, Sep 2026](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/); B, self-reported).

Those are the numbers people quote. The numbers that explain *why* the ports worked are different. Bun had a language-independent test suite with about **a million assertions**. GitHub had **174,675 lines of end-to-end tests** that the agent was not allowed to rewrite. GitHub's author says it plainly: end-to-end tests "can't themselves be re-written during the porting, or else you lose your oracle."

Here is the argument of this post. For large legacy modernization, writing the new code is no longer the step that decides whether you finish. The deciding step is having an **executable judgment of "same behaviour"** that the agents cannot edit, plus enough build capacity and human attention to run it. If you are planning a modernization budget in 2027, most of it belongs there.

## Every generation of migration tooling moved the bottleneck. None removed it.

Automated migration is fifty years old. Each generation solved one problem and handed the next one on.

| Generation | Period | What it solved | What it left open |
|---|---|---|---|
| Rule engines (DMS, TXL, Stratego, Rascal) | 1980s–2010s | Exact, repeatable syntactic translation | Hand-built rules per language pair; literal, non-idiomatic output |
| Statistical / neural (SMT, TransCoder) | 2013–2022 | Cost of writing rules; introduced "does it pass tests?" as the metric | Correctness; function-scale benchmarks only |
| LLM + neuro-symbolic scaffolding | 2023–2025 | Fluency, idiom, repository-level decomposition | Evidence of equivalence beyond tens of thousands of lines |
| Agentic factories | 2025–2026 | Throughput: hundreds of thousands of lines in days or weeks | Oracle strength, CI load, review bandwidth, overclaiming |

Source: synthesis of the main literature review; individual citations in the sections below (B for each cited system; the framing is D).

The lesson from the older generations is still useful. Phrase-based SMT for Java→C# scored BLEU above 81% while **49.5–58.6% of translated methods did not even parse** ([ml4code summary of Nguyen et al., FSE 2013](https://ml4code.github.io/publications/nguyen2013lexical/); B). Similarity to a reference was never correctness. TransCoder (2020) fixed the metric by asking whether the translation passes unit tests, and TransCoder-ST (2022) used generated tests to *filter* its own training data for **+12.6 points** ([arXiv 2110.06773](https://arxiv.org/pdf/2110.06773); B). "Tests as oracle and as filter" is the idea every serious system since has inherited.

What changed in 2025–2026 is that throughput stopped being scarce. What did not change is that someone still has to decide, by execution, whether the new system does what the old one did.

## Evidence 1: every credible cross-language rewrite started with an oracle it did not have to build

Look at the public cross-language ports of 2026 and ask one question: what decided "done"?

- **Bun:** a language-independent test suite (~1M assertions), 24/7 coverage-guided fuzzing of every parser (100 billion executions), and adversarial review. The author merged only once "100% of Bun's test suite passed in CI on all platforms", and says he manually verified the tests "were in fact running and not being skipped" ([bun.com](https://bun.com/blog/bun-in-rust); B).
- **GitHub:** 174,675 lines of E2E TypeScript tests, "protected from the agent". The agent must not weaken tests, update snapshots or raise baselines without oversight ([GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/); B).
- **Microsoft research:** "Differential testing compares source and target behavior, and tests held out from the agent — so it can't overfit to them" ([Microsoft Command Line, Oct 2026](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/); B).
- **Shopify:** a byte-for-byte comparison of a Ruby→Rust storefront renderer ([Vercel Ship 2026 recap](https://vercel.com/blog/vercel-ship-2026-recap); B, paraphrased highlights).

The same-language successes fit too. Google's 500M+ line Ads ID migration had the build, the tests and human review of every change ([arXiv 2501.06972](https://arxiv.org/abs/2501.06972); B). Meta converted "tens of millions of lines" of Java to Kotlin with a **rule-based** pipeline of about 50 preprocessing steps, IntelliJ's J2K converter and about 150 postprocessing steps ([Engineering at Meta, Dec 2024](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/); B). In both cases the oracle (compiler, type checker, existing tests) came for free.

Nobody in this list started by generating code and then asked how to check it.

## Evidence 2: when someone audits the checks, the checks fail

The most important paper of late 2026 for anyone planning a migration is not a new translator. It is a re-test of old ones. Researchers surveyed **34** LLM-based C→Rust translators and found that only **one** reported testing its own correctness check. They re-ran all **eleven** that released runnable artifacts. Every one shipped defective translations: **160 defects in 126 translations**, 93 of them wrong outputs or crashes on ordinary inputs. The systems' own checks had accepted **86** defective translations, and for **81 of those 86 the check never ran an input that exposed the defect** ([arXiv 2611.23839, Nov 2026](https://arxiv.org/abs/2611.23839); B, independent group).

DARPA's first neutral TRACTOR evaluation (MIT Lincoln Laboratory, October 2026) found **static-analysis translators more correct and LLM translators more idiomatic**. The best team reached 98.7% functional correctness on 150 tests; the average failure rate across performers was 17.8% ([TRACTOR Round 1 report](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf); B).

Benchmarks say the same thing in a different way. "It compiles" is a weak proxy:

- TransRepo-bench, Java→C#: **71%** build success vs **22%** unit-test pass ([arXiv 2501.16050](https://arxiv.org/abs/2501.16050); B).
- MigrationBench, Java 8→17: **91%** compile-only vs **53.33%** on the maximal success criterion for the best 2026 model ([arXiv 2505.09569](https://arxiv.org/abs/2505.09569); B).

The gap between "the pipeline says done" and "it is done" is where migrations go to die. Generation quality has improved fast. The ability of a pipeline to judge its own output has not improved by itself; it improves only when someone builds and tests the judge.

## Evidence 3: tokens are now the cheap part of the bill

Here are the public large runs, with cost per line computed by me (D):

| Run | Cost at API prices | Output | Per line (D) |
|---|---|---|---|
| Anthropic C compiler | just under $20,000 | ~100k lines of Rust | ~$0.20 |
| Bun Zig→Rust | ~$165,000 | 535,496 source lines ported | ~$0.31 |
| GitHub runtime TS→Rust | ~$120,000 | 832,378 lines of Rust | ~$0.14 |

Sources: [Anthropic, Feb 2026](https://www.anthropic.com/engineering/building-c-compiler); [bun.com](https://bun.com/blog/bun-in-rust); [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) (all B, self-reported).

Naively, a 5M-line port at those rates is **$0.7–1.6M of tokens** (D). That is a rounding error next to a hundred engineers for a year. It also leaves out everything that actually took the time in these projects: building or strengthening the test suite, CI capacity, human review, and stabilization after merge. Bun merged in 11 days; its first Rust release, v1.4.0, came about three months later ([bun.com](https://bun.com/blog/bun-in-rust); B).

Microsoft's research team published the most honest timeline: Rust that "didn't compile" in January 2025, working translations of ~30,000 lines "with manual guidance" by September 2025, and large codebases modernized "with significant automation" from February 2026 ([Microsoft Command Line](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/); B). That is about **13 months** from non-compiling output to large-scale automation, and the team that did it centres its method on differential and held-out tests.

## The decision rule

Before an agent writes a line of migrated code for a service, you should be able to answer four questions with a yes:

1. **Is there an executable check of "same behaviour"** that does not depend on the new implementation (E2E tests, golden I/O, recorded traffic, data reconciliation)?
2. **Does it pass on the legacy build?** A check that has never passed on the original is a guess, not an oracle.
3. **Is it write-protected from the agents?** If the implementing agent can edit it, you have no oracle (GitHub's lesson).
4. **Has the check itself been tested?** For example, by mutation analysis: plant bugs in the legacy code and count how many the check catches. In the C→Rust re-test, harness strength ranged from **20% to 91%** of planted bugs caught ([arXiv 2611.23839](https://arxiv.org/abs/2611.23839); B).

If any answer is no, the next dollar goes into the oracle, not into more agents. This is a D-grade rule synthesised from the B sources above; I have not seen it falsified by any public case.

## The honest counterpoint

This argument is weakest where the oracle is already cheap. Same-language framework upgrades inside a strong build system (Google's migrations, Brex's Micronaut 3→4 upgrade across 180 services) did not need a new oracle; the compiler and existing tests were enough ([Brex, Jul 2026](https://www.brex.com/journal/agent-automations-for-big-migrations); B). If your work looks like that, generation and review throughput may well be your bottleneck. The argument bites hardest exactly where most 30-year estates live: cross-language or cross-platform moves, untested business logic, write paths and live data.

[AUTHOR NOTE: if appropriate, one anonymized sentence on whether you have seen the same pattern on a large real estate. No names, no internal figures.]

## What to do Monday

1. **Make an oracle inventory.** For your ten highest-priority services, write one line each: which executable check would tell you the migrated service behaves the same? Mark it *none*, *unit tests only*, *E2E/contract tests*, *golden I/O or recorded traffic*, or *data reconciliation*.
2. **Run the check against the legacy build.** Anything that does not pass on the original today is not an oracle yet.
3. **Measure one oracle's strength.** On one JVM service, run [PIT](https://pitest.org/) (mutation testing) against the legacy code and record the kill rate. That number is your first real baseline.
4. **Protect the oracle.** Put test and fixture directories behind CODEOWNERS or branch protection so any agent PR that touches them needs a named human.
5. **Split the budget line.** In the modernization plan, give "oracle construction and validation" its own line item and owner, separate from "testing".

Next post: why agent pass rates fall from 91% to 15% as projects grow, and what that means for how you slice a large estate.
