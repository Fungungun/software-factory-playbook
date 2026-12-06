---
status: draft
generated: 2026-12-02
review: needs author review
channel: blog
suggested_publish_date: 2026-12-14
evidence_checked: 2026-12-02
main_source: research/literature-review/reports/AI software factories for legacy modernization.md
---
**English** · [简体中文](2026-12-14-86-defective-translations-their-checks-accepted.zh-CN.md) <!-- lang-switch -->

# 86 Defective Translations Their Own Checks Accepted: Lessons from the C→Rust Re-Test

*Evidence grades: **B** = primary public source; **C** = secondary relay; **D** = my inference or forecast.*

In November 2026 a small, seven-page paper did something the field had mostly skipped. It took published LLM-based C→Rust translators at their word, re-ran their released outputs against the original C, and counted how often the systems' own correctness checks had been wrong ([Hassnain et al., "Re-Testing LLM-Based C-to-Rust Translations Against Their Original C", arXiv 2611.23839](https://arxiv.org/abs/2611.23839); B, independent group).

The answer: the checks had accepted **86 defective translations**. For **81 of those 86**, the check never ran an input that could have exposed the defect.

If you are building a migration factory, this is the most useful failure analysis published this year. It is not about bad models. It is about checks nobody tested.

## The numbers

- The authors surveyed **34** LLM-based C→Rust translators. Only **one** reported testing its own correctness check.
- **Eleven** released the original C and their Rust in runnable form. All eleven were re-tested: VERT, Flourine, Syzygy, C2SaferRust, SACTOR, RustMap, RustAssure, PtrTrans, His2Trans, AdaTrans and ACTOR.
- **All eleven shipped defective translations.** In total, **160 defects in 126 translations**. **93** were outright wrong outputs or crashes on ordinary inputs; **54** more appeared only on edge inputs. Divergences were counted only where the C had no undefined behaviour, so these are real behaviour changes, not C weirdness.
- The systems' own checks **accepted 86** defective translations, 56 of them with an outright error.
- For **81 of 86**, the released check never exercised an exposing input. For 3 of the remaining 5, it ran one but **compared only part of the output**.
- Under mutation analysis (planting bugs and seeing whether the harness notices), harness strength ranged from **20%** of planted bugs caught (C2SaferRust) to **91%** (PtrTrans).

Some per-system counts of defective/tested translations: VERT 48 of 305, ACTOR 36 of 149, RustMap 14 of 94, AdaTrans 9 of 100, Flourine 6 of 286, SACTOR 5 of 34, Syzygy 1 of 1 (all from [arXiv 2611.23839](https://arxiv.org/abs/2611.23839); B).

These are small programs, not legacy estates. That is exactly why it matters: if self-checks fail at this scale, they will not get better by themselves at a million lines.

## Three failure modes worth memorizing

**1. The inputs never reached the bug.** Syzygy's harness generated a million random inputs. All of them had at least 10 characters, so an empty-input divergence was never exercised. A million tests is not a strong oracle if they all live in the same region of the input space.

**2. The check looked at part of the output.** In three cases the harness did run an exposing input but compared only some of the output. A check that compares return codes and not stdout, or row counts and not row contents, will pass broken code every day.

**3. What shipped was not what the check accepted.** Flourine is a useful nuance. Its fuzzer actually *rejected* every defective file the re-test found. But its released artifact shipped **20 of 286** files that its own logs rejected (the first candidate of an experiment, not the accepted one); the 6 defective files were among them. The check was fine. The release process did not respect it.

None of these is an AI failure. All three are ordinary test-engineering failures that become far more expensive when a machine produces thousands of candidates a day and the check is the only thing deciding which ones land.

## The paper's recommendations, turned into a checklist

The authors recommend four practices. I add two from adjacent 2026 sources. Together they make a checklist you can run against any migration harness, including your own.

| # | Check your check | How to run it | Source |
|---|---|---|---|
| 1 | Compare every output with the legacy system's, on inputs the repair loop **never saw** | Keep a held-out input tranche, generated separately, never shown to agents | Re-test (B); Microsoft's held-out tests (B) |
| 2 | Confirm the verifier **reaches its assertion** | Instrument the harness: log assertion hits per test; fail the run if zero | Re-test (B) |
| 3 | **Release exactly what the check accepted** | Store the hash of the accepted artifact; CI refuses to ship any other hash | Re-test (B) |
| 4 | **Report how the check was tested** | Publish its mutation score alongside pass rates | Re-test (B) |
| 5 | The judge **passes on the original and fails on deliberately broken code** | Run the oracle on the legacy build (must pass) and on mutants (must fail) | [Anthropic migration guidance](https://claude.com/blog/ai-code-migration) (B) |
| 6 | Compare the **whole** output, normalized | Diff full stdout/stderr, return codes, files written, DB rows; normalize only known noise (timestamps, ordering) | D, from failure mode 2 |

For JVM estates, row 5 is cheap to start: [PIT](https://pitest.org/) runs mutation testing with Maven or Gradle. Budget for attrition. In Meta's mutation-guided test generation (ACH), 31,677 generated mutants became 9,095 that built and passed, then 4,660 judged non-equivalent, then **571** useful tests ([arXiv 2501.12862](https://arxiv.org/abs/2501.12862); B). Most raw mutants are noise; the survivors are where your migration can regress unnoticed.

## Where this sits in a factory

```mermaid
flowchart TB
    subgraph Agents["Agent side (can write)"]
        I[Implementer agent<br/>own worktree]
    end
    subgraph Oracle["Oracle side (agents cannot write)"]
        L[Legacy build<br/>reference behaviour]
        V[Visible test set]
        H[Held-out input tranche]
        M[Mutation suite<br/>tests the check]
    end
    I -->|candidate| V
    V -->|pass| H
    L -->|expected outputs| V
    L -->|expected outputs| H
    M -.->|periodically scores| V
    M -.->|periodically scores| H
    H -->|pass + artifact hash| R[Release gate:<br/>ship only accepted hash]
```

*Reading the diagram: the implementer only ever touches the left box. Expected outputs come from the legacy build, not from the new code. The mutation suite is how you find out whether the right-hand box is worth trusting.*

## What generated tests can and cannot do here

It is tempting to have agents generate the missing tests. That can work, with a filter. Meta's TestGen-LLM had **73%** of its recommendations accepted, but only after execution-based filtering ([arXiv 2402.09171](https://arxiv.org/abs/2402.09171); B). For migration, there is a trap: tests generated from the **new** code encode the new code's behaviour, bugs included. My rule (D): a generated test is admitted to the oracle only if it **passes on the legacy build first**. Anything else is a test of the port, not of equivalence.

LLM-judged equivalence is triage, not a verdict. MatchFixAgent reached a verdict on 99.2% of 2,219 function pairs but agreed with prior tools on only **72.8%** ([arXiv 2509.16187](https://arxiv.org/abs/2509.16187); B). Use it to decide where to look, not to decide what ships.

## The bigger point

For two decades, migration research measured how much a system could generate. The re-test, along with DARPA TRACTOR's first neutral evaluation (static-analysis translators more correct, LLM translators more idiomatic; [TRACTOR Round 1](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf); B), marks the point where the field started measuring how often a system's judgment of its own success is wrong. The answer is "often enough that self-reported pass rates are not evidence on their own."

Apply that to vendors and to yourself. When someone shows you a pass rate, ask what tested the test.

[AUTHOR NOTE: optional anonymized example of a check that looked strong and was not. Only if it is generic and non-identifying; otherwise delete.]

## What to do Monday

1. **Run the legacy-pass test.** Take the harness you plan to use as your migration oracle and run it, unmodified, against the legacy build. Record every failure. Those tests are not oracles yet.
2. **Measure harness strength.** Run PIT (JVM) or another mutation tool on one representative legacy module. Write down the kill rate. If it is near the bottom of the 20–91% range, the harness is not ready to gate agent output.
3. **Create a held-out tranche.** Generate or record a separate set of inputs, store them where agents cannot read them, and run them only in the release gate.
4. **Add assertion-reach logging.** Fail any test run where the verifier's comparison step executed zero times.
5. **Pin the artifact.** Make the release gate ship only the artifact hash that passed the oracle.
6. **Audit output comparison.** For each check, list exactly which outputs it compares. Anything not on the list is unverified.

Next post: reading the Bun and GitHub 800k-line ports properly: what was measured, what was estimated, and what transfers to a legacy estate.
