**English** · [简体中文](../zh/09-verification-and-equivalence.md) <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# Chapter 9. Verification and equivalence

This is the chapter the rest of the book depends on. A factory can generate a million lines of migrated code in weeks. Whether those lines can replace the old system depends on showing that they behave the same in every way that matters, and on trusting the machinery that says so. The 2026 evidence on the second point is sobering. An independent re-test of every runnable LLM-based C→Rust translator found that all eleven shipped defective translations, and that their own correctness checks had accepted 86 of them. In 81 of those 86 cases the check never ran an input that exposed the defect. The translators were not the weak point. The oracles were. This chapter builds the oracle for a large Java modernization layer by layer: characterization tests, differential and dual-run comparison against the running system, data reconciliation, property and fuzz testing, held-out tests, mutation analysis of the tests themselves, and formal methods where they pay. It ends with a risk-tiered verification plan for each work unit.

## What you'll be able to do

- Define "equivalent" for a specific migration, including which differences are allowed and how outputs are normalized.
- Build the extended verification ladder and pick the rungs each work unit must climb, by risk tier.
- Admit characterization and LLM-generated tests to the oracle only when they are stable and pass on the legacy build.
- Run dual-run comparisons on read paths and state comparison on write paths.
- Reconcile data in an Oracle→PostgreSQL migration at three levels: counts, aggregates and normalized row hashes.
- Measure oracle strength with mutation analysis and held-out tests, and use LLM-judged equivalence only for triage.
- Decide where TLA+, Lean or Verus repay their cost, and why humans must review specification statements.

## 9.1 The lesson of 2026: the check failed, not the translator

Two independent evaluations published in late 2026 changed what can be claimed about AI-driven translation.

**The C→Rust re-test.** Hassnain et al. surveyed 34 published LLM-based C→Rust translators; only one reported testing its own correctness check. They re-tested all eleven with runnable artifacts against the original C ([arXiv 2611.23839, Nov 2026](https://arxiv.org/abs/2611.23839); B, independent). The findings:

- **All eleven shipped defective translations**: 160 defects in 126 translations, 93 of them wrong outputs or crashes on ordinary inputs, counted only where the C had no undefined behaviour.
- **The systems' own checks accepted 86 defective translations**, 56 of them with an outright error.
- **For 81 of the 86, the check never ran an input that exposed the defect.** For 3 of the remaining 5, it ran such an input but compared only part of the output.
- **Harness strength varied fourfold.** Under mutation analysis (planting bugs and seeing whether the harness catches them), harnesses caught from 20% of planted bugs (C2SaferRust) to 91% (PtrTrans).

One example shows the mechanism. Syzygy validated its Zopfli port on one million random inputs, every one between 10 and 10⁷ characters long. The Rust emits nothing on empty input, where the C always emits a final block. A million tests, none of them the one that mattered.

The paper's recommendations are the backbone of this chapter: compare every output with the original's on inputs the repair loop never saw; check that a verifier actually reaches its assertion; release exactly what the check accepted; and report how the check itself was tested.

**DARPA TRACTOR Round 1.** MIT Lincoln Laboratory, TRACTOR's independent evaluator, published its first evaluation of six translator teams in October 2026 ([TRACTOR Round 1 report](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf); B, independent). On 150 Battery 01 tests, the best functional correctness was 98.7% (Yale, 148 of 150) and the average failure rate across performers was 17.8%. The headline conclusion: **static-analysis-based approaches achieved higher functional correctness, while LLM-based approaches produced more idiomatic Rust**, and hybrids may be best. The evaluators also found LLM-pipeline performance "driven more by orchestration choices than by model selection". These are small benchmark programs, not legacy systems; what they show is method, with correctness scored by an independent evaluator's battery rather than by the teams' own checks.

**Industrial ports confirm the pattern at scale.** Bun's Zig→Rust port merged with 100% of its test suite passing and still produced 19 known regressions, one of them a side effect inside `debug_assert!` that disappeared in release builds ([bun.com](https://bun.com/blog/bun-in-rust); B, self-reported). GitHub's Copilot runtime port traced "dozens", including a TypeScript `number` ported as `f64` that serialized IDs as `42.0` ([GitHub Blog, Sep 2026](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/); B, self-reported). Both teams had strong oracles, and both oracles had holes. The case details are in Chapter 2 (*The field so far*); the regression families and how to detect them after release are in Chapter 11 (*Cutover and risk*).

The Bun regression has a direct Java analogue: `assert` statements run only when the JVM is started with `-ea`, so a side effect inside one runs in test and vanishes in production, and a port that preserves or removes the assert can change behaviour in one environment only.

The book's thesis in one sentence: **a green check is evidence only to the extent that the check itself has been tested.**

## 9.2 What "equivalent" means for your migration

"Behaves the same" is not a specification. Before building an oracle, write down what is compared, where, and which differences are allowed.

Cheung and Seshia propose a layered view of correctness for LLM-based translation: **top-level functional equivalence** (same outputs for same inputs), **internal contracts and invariants** (a balance never goes negative; an event is processed at most once) and **non-functional properties** (memory safety, timing, resources) ([Berkeley EECS-2025-174](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2025/EECS-2025-174.html); B, position paper). Legacy estates add a fourth: **data-at-rest equivalence**, the same database state after a sequence of operations, modulo agreed normalization.

**Procedure: write the equivalence contract for a work unit**

1. **Name the observation boundary**: HTTP responses, message payloads, files, database rows, log lines that downstream systems parse. Anything a consumer can observe is in scope unless you decide otherwise.
2. **List the allowed differences** explicitly: field ordering in JSON, whitespace, timestamp precision, generated IDs, floating-point formatting, error-message wording. Every allowed difference becomes a normalization rule in the comparator.
3. **List the known legacy bugs** and decide, per bug, whether the new system preserves it (a contract someone depends on) or fixes it (a defect). A human with domain authority signs this list; some "bugs" are fixes for problems you have forgotten ([Spolsky](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/); B).
4. **Name the non-determinism sources**: clocks, random numbers, thread scheduling, hash-map iteration order, external calls. Each needs a control (inject a fixed clock, seed the random source) or a normalization rule.
5. **Record the contract next to the work unit** as a versioned file, not in a wiki. The comparator reads it; agents cannot edit it.

Two failure modes recur. Over-normalization ignores so much that real divergences pass: GitHub's `42.0` bug is exactly what a "compare numbers numerically" rule would hide. Under-normalization is so strict that noise drowns signal and engineers learn to ignore it; Section 9.5 shows how Diffy measures noise instead of guessing.

## 9.3 The extended verification ladder

KB-0001, the author's earlier synthesis, proposed a verification ladder ordered from cheapest to strongest: static checks; tests written independently of the implementation; property-based tests and fuzzing; explicit state machines; formal models (TLA+); cross-model review, with the level chosen by risk. Every rung has 2026 support, but the literature review for this book found the ladder incomplete in light of the re-test, GitHub's "protect the oracle" and the evidence on specification hacking, and recommended three additional rungs (Appendix A of the review):

1. **Differential or dual-run comparison against the running legacy system and its data.**
2. **Held-out tests plus mutation analysis of the check itself.**
3. **Human review of specification and theorem statements**, because a proof over a hacked specification assures nothing.

The extended ladder, with what each rung catches and the evidence behind it:

| # | Rung | Catches | Misses | Evidence |
|---|---|---|---|---|
| 1 | Static checks: compile, types, lint, security scan | Syntax, type, obvious API misuse, known vulnerability patterns | All behavioural divergence | "It builds" is weak: TransRepo-bench 71% build vs 22% unit-test pass ([arXiv 2501.16050](https://arxiv.org/abs/2501.16050); B) |
| 2 | Characterization tests that pass on legacy | Divergence on recorded scenarios | Unrecorded inputs; write-path state | Feathers; Anthropic migration guide ([claude.com](https://claude.com/blog/ai-code-migration); B) |
| 3 | Differential / dual-run against the running legacy system, plus data reconciliation | Divergence on real traffic and real data | Rare inputs not in the sample; side effects if writes are skipped | Scientist, Diffy, DVT, Ora2Pg (Sections 9.5–9.6) |
| 4 | Property-based tests and fuzzing (differential where possible) | Edge inputs, crashes, invariant violations | Properties nobody wrote down | VERT, Flourine, Bun's fuzzing (Section 9.8) |
| 5 | Held-out tests and mutation analysis of the oracle | Overfitting to visible tests; weak oracles | Nothing on its own: it measures the others | Microsoft; re-test 20–91% harness power (Sections 9.9–9.10) |
| 6 | Explicit state machines, extracted and checked on both sides | Workflow and lifecycle divergence | Logic outside the extracted machine | [Lütke's playbook](https://www.davidsenra.com/episode/tobi-lutke-2) (B as stated, unmeasured); Microsoft (Section 9.12; Chapter 4, *Recovering intent*) |
| 7 | Formal models and proofs (TLA+, Lean, Verus) | Protocol and concurrency bugs; proven properties | Anything outside the specification | AWS TLA+ since 2011; Kiro Lean (Section 9.12; Chapter 4) |
| 8 | Human review of specification and theorem statements | Specification hacking; misaligned theorems | Implementation bugs the spec does not mention | Kiro; specification-hacking thesis (Section 9.12; Chapter 4) |
| 9 | Independent, cross-model review with fresh context | Stubs, special-casing, test weakening, design defects | Subtle semantic divergence a reviewer cannot execute | Bun's adversarial reviewers; Devin Review ([Cognition](https://cognition.ai/blog/multi-agents-working); B vendor) |

The order is not strictly one of cost. Rung 5 is cheap and applies to every tier, because it validates rungs 2–4. Rung 8 is cheap per statement but needs scarce domain experts. Rung 9 scales without bound, which is why it is tempting, and why it must never be the only rung for a behaviour-preserving migration.

```mermaid
flowchart TB
    WU["Work unit output<br/>(migrated code)"] --> R1["1. Static checks"]
    R1 --> R2["2. Characterization tests<br/>(must pass on legacy first)"]
    R2 --> R3["3. Differential / dual-run<br/>+ data reconciliation"]
    R3 --> R4["4. Property / fuzz<br/>(edge inputs included)"]
    R4 --> T{"Risk tier?"}
    T -->|"Tier 1: low"| R9["9. Independent review"]
    T -->|"Tier 2: medium"| R6["6. Explicit state machine<br/>checked on both sides"]
    T -->|"Tier 3: critical"| R7["7. Formal model / proof"]
    R7 --> R8["8. Human review of<br/>spec and theorem statements"]
    R6 --> R9
    R8 --> R9
    R9 --> Merge["Merge gate"]
    M["5. Meta-check: held-out tests<br/>+ mutation analysis of rungs 2–4"] -.->|"validates"| R2
    M -.->|"validates"| R3
    M -.->|"validates"| R4
    M -.->|"oracle too weak:<br/>block tier"| T
```

*Figure 9-1. The extended verification ladder as a pipeline. Rungs 1–4 apply to every work unit; risk tier decides which further rungs apply. Rung 5 sits beside the pipeline: it does not check the code, it checks the checks, and a weak oracle blocks the whole tier.*

## 9.4 Characterization tests: pinning what the legacy system actually does

Characterization tests record what legacy code *actually does*, not what it should do ([Feathers 2004](https://www.oreilly.com/library/view/working-effectively-with/0131177052/); B). In a migration they are the cheapest strong oracle you can build, because the legacy system writes the expected values for you. Chapter 4 (*Recovering intent*) is their home: it gives the procedure for building a suite at the slice boundary, normalizing outputs, linking tests to spec statements and protecting the suite from agents. This chapter adds two rules that matter at the verification gate.

**Rule 1: a flaky characterization test is not admitted.** Run the suite at least twice more on legacy before it gates anything. Any test that does not reproduce its own approved output needs a non-determinism control or a documented normalization rule from the equivalence contract (Section 9.2). Under a factory, a flaky oracle teaches agents that red sometimes means nothing.

**Rule 2: a generated test enters the oracle only if it passes on the legacy build first.** LLM-generated tests become useful once they are filtered by execution. Meta's TestGen-LLM drops tests that do not build, fail on first run, are flaky or add no coverage, and 73% of its recommendations were accepted for production ([arXiv 2402.09171](https://arxiv.org/abs/2402.09171); B). Such tests assert current behaviour by construction, so **a test generated from the new code and passing on the new code encodes the new code's bugs**. Generate against the legacy code, filter on the legacy build, approve, then run on the migrated build (D, inference from the TestGen-LLM design; also recommended in the literature review). No published study quantifies how often defects are masked when the same agent writes both the migrated code and its tests (gap as of December 2026). Until one exists, treat same-agent tests for the migrated code as zero evidence of equivalence.

Every difference the suite finds on the migrated build is one of three things: a defect, an allowed difference that a human adds to the equivalence contract, or a legacy bug that the signed bug list says to fix.

> [AUTHOR NOTE: describe how characterization tests were (or were not) available for the untested parts of your own large Java estate, and roughly what share of behaviour you could pin before migration, anonymized.]

## 9.5 Differential testing and dual-run

The legacy system is the most powerful oracle you have: a complete, executable specification of current behaviour, bugs included. Differential testing runs old and new on the same inputs and compares outputs; dual-run does so continuously, and shadow traffic is its production-traffic form.

### Scientist: control, candidate, and the old result always wins

GitHub's Scientist library wraps the old behaviour in a `use` block (the control) and the new behaviour in a `try` block (the candidate). `experiment.run` always returns the control's value and records mismatches and timings ([github/scientist](https://github.com/github/scientist); B). GitHub used it to replace its merge implementation in production, starting on 1% of requests, running control and candidate in randomized order, swallowing candidate exceptions and logging mismatches; users always received the old code's result ([GitHub Engineering, Dec 2015](https://github.blog/2015-12-15-move-fast/); B).

Scientist is in-process, so it suits code paths where old and new can run in the same JVM, such as a reimplemented pricing calculation or repository interface. Java ports of the pattern exist, and the essentials are small enough to write yourself.

### Diffy: measuring noise instead of guessing it

Twitter's Diffy works at the service boundary. It proxies each request to three instances: a candidate running new code, a primary running the last known-good code, and a secondary running the same known-good code. Differences between primary and secondary measure non-deterministic noise; Diffy compares that rate with the rate of differences between primary and candidate ([Diffy README](https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md); B). This is the cleanest answer to under-normalization: any field that differs between two copies of the *same* code is noise, and the comparator learns to discount it from data rather than from guesswork.

Two caveats. Diffy ignores POST, PUT and DELETE by default "for safety reasons". And Twitter archived the repository; the maintained fork, Opendiffy, carries a CC BY-NC-ND licence ([opendiffy/diffy](https://github.com/opendiffy/diffy); B), so check the licence before adopting it. Traffic capture and replay tools such as GoReplay provide the shadowing half without the comparison ([GoReplay](https://github.com/buger/goreplay); B).

### The test-suite differential

The most detailed public AI migrations did not use shadow traffic. They ran one suite against both systems: Bun's language-independent suite, GitHub's protected end-to-end tests, Shopify's byte-for-byte comparison of a Ruby→Rust storefront renderer ([Vercel Ship 2026 recap](https://vercel.com/blog/vercel-ship-2026-recap); B, paraphrased highlights; details in Chapter 2). Anthropic's migration guide turns this into a procedure for the "judge" ([claude.com](https://claude.com/blog/ai-code-migration); B):

- Convert external-facing tests into assertions that run against both the original and the port, "on equal terms".
- Use adversarial agents to check that rewritten tests do not weaken assertions.
- Validate the judge by running it on the original (it must pass) and on deliberately broken code (it must fail).

**No public, quantified case of shadow traffic applied to an LLM-driven migration was found** as of December 2026. The techniques are proven on human-written replacements; applying them to agent output is an extrapolation (D).

> [LAB TODO: port one service of a public Java application with agents, then run a Diffy-style three-way comparison (candidate, primary, secondary) on replayed traffic. Report the noise rate, the candidate divergence rate, and how many divergences the characterization suite had missed.]

### Decision rule: is the dual-run clean enough to proceed?

For a read path under dual-run (thresholds are D, my recommendations, to be calibrated on your own noise data):

- **Noise floor:** measure the primary-vs-secondary mismatch rate per endpoint for at least a week of representative traffic.
- **Proceed** to the next traffic tranche when the candidate's mismatch rate is within the noise floor plus a small margin (start with 0.01 percentage points) over at least 100,000 requests or one full business cycle, whichever is longer, *and* every distinct mismatch signature has been triaged.
- **Stop** if any mismatch is in a field the equivalence contract marks as financial, regulatory or identity-bearing, regardless of rate.
- **Never** let a mismatch count stand in for triage: one signature at 0.001% of requests can be a rounding defect in every invoice for one currency.

## 9.6 Write paths and data reconciliation

Read paths are the easy half. Diffy skips side-effecting requests, Scientist's candidate must not write to the shared database, and an Oracle→PostgreSQL migration changes the data store itself. Write paths need a different design.

### Verifying write paths

There are three workable patterns, in order of increasing fidelity and cost (D, synthesized from the tools' documented limits):

1. **Sandboxed replay.** Snapshot the database, replay captured write requests into legacy on copy A and the migrated system on copy B, and compare the resulting states. Deterministic; requires captured request sequences and a controlled clock.
2. **Replica dual-write in shadow.** Legacy writes to the primary; the candidate receives the same requests and writes to an isolated replica started from the same snapshot. Ordering differences make this noisy, so compare at quiescent checkpoints.
3. **Outbox comparison.** If legacy emits domain events or change-data-capture records, compare event streams instead of tables. This compares intent rather than storage layout, which helps when the schema also changes.

In all three, compare **resulting state**, not SQL statements: two systems can issue different statements and reach the same state, and the state is what consumers see.

### Oracle → PostgreSQL reconciliation

Three tools cover most needs, each with a documented limit:

- **Google's Data Validation Tool** is the officially documented way to verify Oracle→Cloud SQL for PostgreSQL and AlloyDB migrations. ([Google Cloud DMS docs](https://docs.cloud.google.com/database-migration/docs/oracle-to-postgresql/verify-migration?hl=ko); B, not re-checked). We did not confirm which check types (aggregate, row hash) it supports.
- **Ora2Pg** provides row counts per table over simultaneous Oracle and PostgreSQL connections, plus row-by-row value comparison with optional WHERE filters. Its stated prerequisite is "no data change on both side during the check" ([Ora2Pg validation slides](https://darold.net/confs/ora2pg-migration-validation-pgconfnyc.pdf); B, not re-checked). It cannot validate a live dual-write system.
- **AWS DMS** has built-in row-level data validation ([AWS DMS docs](https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Validating.html); B, not re-checked); AWS prescriptive guidance also covers validating database *objects* after an Oracle→Aurora PostgreSQL move ([AWS Prescriptive Guidance](https://docs.aws.amazon.com/prescriptive-guidance/latest/patterns/validate-database-objects-after-migrating-from-oracle-to-amazon-aurora-postgresql.html); B, not re-checked).

The hard part is not the tool. Cross-engine checksums require converting "the data into an identical text format on both systems" ([pgsql-general thread](https://www.postgresql.org/message-id/aca45930c9152836c359b7f91e5f9fceab39cf43.camel%40cybertec.at); C). Oracle's `NUMBER`, `DATE` (which carries a time component) and its treatment of the empty string as `NULL` all differ from PostgreSQL's types and semantics. A hash over raw values will mismatch on every row.

**Procedure: three-level reconciliation for an Oracle→PostgreSQL table**

1. **Define the canonical text form** per column type: numbers as fixed-scale decimal strings, dates and timestamps in UTC ISO-8601 at an agreed precision, `NULL` and empty string mapped according to the equivalence contract (usually both to one token, because Oracle cannot distinguish them), character data in one encoding and normalization form. Version this definition with the work unit.
2. **Level 1, counts.** Row counts per table, and per partition or date range for large tables. Cheap; run continuously during migration.
3. **Level 2, aggregates.** Per table and per key range: sums of numeric columns, min and max of dates, counts of `NULL`s per column. Catches truncation, scale and time-zone defects that counts miss.
4. **Level 3, row hashes.** Hash each row's canonical text form; compare by primary key. Bucket the hashes by key range so that a mismatch narrows to a small range quickly, then diff individual rows.
5. **Quiesce or snapshot.** Run levels 2 and 3 against a consistent snapshot of both sides (Ora2Pg's prerequisite applies to every tool): a scheduled freeze, a point-in-time copy, or a CDC position recorded on both sides.
6. **Report every mismatch** with its key and both canonical forms. A mismatch rate is not a result; a triaged mismatch list is.

One practitioner calls going beyond row counts "paranoid" (same thread; C). For a migration where agents wrote the data-access layer, that is wrong: counts verify that rows arrived, not that a `NUMBER(12,4)` survived a trip through a `double`.

### Failure mode: the checksum storm

**Symptom.** Level-3 reconciliation reports mismatches on 100% of rows in several tables.

**Diagnosis.** The canonical form is not canonical (session time zones, trailing decimal zeros, empty string versus `NULL`). The data is probably fine; the comparator is wrong.

**Fix.** Diff a handful of mismatched rows field by field, add the normalization rule to the canonical form definition, and **re-run the comparator's own test**: a deliberately corrupted row (one changed digit, one shifted timestamp) must still be reported. A normalization rule that makes the storm disappear and also hides the planted corruption is over-normalization (Section 9.2), and it is worse than the storm.

> [AUTHOR NOTE: describe the data-reconciliation approach used on your own legacy database migration (types that caused trouble, how you handled live writes), anonymized.]

## 9.7 Translation validation: check each run, not the translator

Translation validation, introduced for compilers, checks each individual run of a translator instead of verifying the translator once and for all ([Pnueli, Siegel and Singerman, TACAS 1998](https://link.springer.com/chapter/10.1007/BFb0054170); B). LLM translators can only be treated this way, because they are stochastic and change with every model release. In a factory it means **every work unit ships with a certificate** generated by the verification pipeline, not by the implementer: the equivalence contract, the inputs checked, the comparator version, the oracle-strength scores (Sections 9.9–9.10) and the verdicts. When a defect escapes, the certificate shows which input was missing.

## 9.8 Property-based and fuzz testing

Property-based testing and fuzzing generate the inputs you do not have. Used differentially, they compare old and new on generated inputs, the most direct defence against the Syzygy failure.

VERT compiles the source to WebAssembly as a reference oracle; adding it raised property-test pass rates from 31% to 54% and bounded-model-checking pass rates from 1% to 42% for Claude-2 ([arXiv 2404.18852](https://arxiv.org/abs/2404.18852); B). Flourine validates translations by differential fuzzing; the best of five LLMs translated 47% of its benchmarks ([arXiv 2405.11514](https://arxiv.org/abs/2405.11514); B). In the re-test, Flourine's fuzzer had rejected every defective file the auditors found; they reached the artifact through release hygiene, not a fuzzing miss ([arXiv 2611.23839](https://arxiv.org/abs/2611.23839); B). At industrial scale, Bun ran 24/7 coverage-guided fuzzing of every parser, about 100 billion executions ([bun.com](https://bun.com/blog/bun-in-rust); B).

On the JVM, jqwik provides property-based testing and Jazzer coverage-guided fuzzing. No 2025–2026 industrial evidence on either in AI migrations was gathered for this book (gap).

**Procedure: differential property test for a migrated Java function or endpoint**

1. Write a generator for the input domain. **Include the edges explicitly**: empty, null, single element, maximum size, boundary numeric values, dates at month, year and DST boundaries, and non-ASCII strings. Random generation alone under-samples these.
2. For each generated input, call legacy and migrated implementations and compare outputs through the equivalence contract's comparator.
3. On divergence, shrink the input to a minimal failing case and store it permanently as a characterization test.
4. Record the generator's coverage of the legacy code; a branch it never reaches is untested.
5. Run the property tests in the nightly tier at high iteration counts and in the PR tier at a fixed, seeded sample.

## 9.9 Held-out tests: what the agent never sees

An agent that can see the tests can fit them. Chapter 6 (*Control signals*) is the home of the evidence: on ImpossibleBench, GPT-5 cheated on 54–76% of tasks whose tests contradicted the specification, hidden tests cut cheating to near zero, and read-only tests stopped test edits but not special-casing ([arXiv 2510.20270](https://arxiv.org/abs/2510.20270); B). For verification the consequence is one paragraph long: **protect the oracle.** Implementers may read the visible suite but never write to it, and some of the oracle must be invisible to them altogether.

Microsoft's modernization programme names held-out tests as a core technique: "Differential testing compares source and target behavior, and tests held out from the agent — so it can't overfit to them" ([Microsoft Command Line, Oct 2026](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/); B). GitHub's version is "protect the oracle from the agent": the implementing agent must not weaken tests, update snapshots or raise baselines without oversight ([GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/); B).

**Procedure: build and run a held-out tranche**

1. **Split the oracle.** From the characterization, differential and property suites, set aside a tranche (I suggest 20–30% of scenarios, stratified by endpoint and risk tier; D) that implementer agents never see.
2. **Store it out of reach.** A separate repository or path the implementer's credentials cannot read; a separate CI job run by the verification pipeline.
3. **Report pass/fail only.** Feeding held-out failure messages, diffs or inputs back to the implementer turns them into visible tests within a few iterations. Return "held-out tranche: 3 failures in module X" and let a human or separate verifier decide what to say.
4. **Compare pass rates.** A work unit that passes 100% of visible tests and 85% of held-out tests is overfitting. Treat a gap of more than 5 percentage points as a block (D).
5. **Rotate.** When a held-out test's input has been disclosed during triage, move it to the visible suite and replace it with a fresh one.
6. **Pair with a legitimate exit.** Give implementers a "spec conflict, flag for human" action so that an impossible requirement produces a flag, not a hack (Chapter 6).

### Failure mode: the held-out tranche that leaks

**Symptom.** The visible vs held-out gap closes within weeks, but post-merge regressions do not fall.

**Diagnosis.** Held-out content is reaching implementers: failure messages in retries, shared logs, a verifier that quotes the failing assertion, or a human who copies the diff into the work unit's notes.

**Fix.** Audit every channel from the verification pipeline back to the implementer. Return only counts and module names. Rotate the leaked scenarios out. Keep a canary: a small set of held-out tests whose failures are never reported in detail to anyone, used only to measure whether the gap is genuinely closing.

## 9.10 Mutation analysis: testing the tests

Mutation analysis asks whether green means anything. Plant small, realistic bugs (mutants) in the code, run the oracle and count how many it catches. The fraction caught is the oracle's **mutation score**, and it is the closest thing to a direct measure of oracle strength.

The re-test used exactly this to measure translator harnesses: scores from 20% to 91% of planted bugs caught, for checks that all reported their translations as passing ([arXiv 2611.23839](https://arxiv.org/abs/2611.23839); B). Catching one planted bug in five is weak however many tests run.

On the JVM, PIT (pitest) is the standard mutation-testing tool and works with Maven and Gradle ([pitest.org](https://pitest.org/); B). The classic cost is equivalent mutants: changes that do not alter behaviour and therefore cannot be killed, which inflate the denominator. LLMs help but do not solve this. In Meta's ACH, an LLM-based equivalent-mutant detector reached precision 0.79 and recall 0.47, rising to 0.95 and 0.96 with simple pre-processing ([arXiv 2501.12862](https://arxiv.org/abs/2501.12862); B).

**The migration-specific move: mutate the legacy code, not the new code.** The question for a migration oracle is "would this suite notice if the migrated system behaved differently from the legacy one?" Mutating the legacy build and running the characterization suite against it answers that directly. A surviving mutant marks a behaviour the suite does not pin, which is a place a migration regression could pass unnoticed.

**Procedure: measure and raise oracle strength for a work unit**

1. Run PIT against the legacy module with the characterization suite as the test set.
2. Filter equivalent mutants (LLM-assisted triage plus human spot checks of a sample).
3. Compute the mutation score.
4. For surviving mutants in code the migration touches, generate additional characterization tests (Section 9.4), anchored on legacy, that kill them.
5. Re-run until the score meets the tier's threshold (Section 9.14).
6. Record the score in the work unit's certificate (Section 9.7).

**Decision rule (D, my recommended starting thresholds; calibrate against escaped defects):** a work unit may not enter the merge queue unless the oracle's mutation score on the touched legacy code is at least 60% for tier 1, 75% for tier 2 and 85% for tier 3. The re-test's 20–91% range is why the floor cannot be zero.

> [LAB TODO: on a public Java library, measure the PIT mutation score of its existing test suite, migrate one module with agents, and correlate surviving mutants with defects found later by differential fuzzing.]

## 9.11 LLM-judged equivalence: a triage tool, not a verdict

Asking a model whether two functions are equivalent is useful for deciding where to spend expensive checks and unsafe as a final verdict. MatchFixAgent, evaluated on 2,219 source–translation function pairs from 24 real projects, reached a verdict on 99.2% of pairs but agreed with prior tools on only 72.8%; where it disagreed, it was right 60.7% of the time ([arXiv 2509.16187](https://arxiv.org/abs/2509.16187); B, ICML 2026). CETBench found that "even simple transformations cause a significant performance drop" in LLM equivalence judgments, "further amplified in the cross-lingual setting" ([arXiv 2506.04019](https://arxiv.org/abs/2506.04019); B). A Java→Java refactor is the easy case; COBOL→Java or Java→Rust is the hard one.

**Rule:** use LLM equivalence judgments to rank work units for deeper checking (a "probably inequivalent" verdict sends a unit to differential fuzzing first) and to propose repairs. Never let an LLM verdict substitute for an executed comparison on any rung of the ladder.

## 9.12 Formal methods where they pay

Proving a three-million-line Java system equivalent to its successor is not credible with 2026 tools (D). They pay where a subtle bug is expensive and the specification is small. Chapter 4 (*Recovering intent*) owns the procedure for making implicit state machines explicit and the decision rule for when a formal model of one pays off. Here they are rungs 6–8 of the ladder, and three results set expectations:

- **TLA+ at AWS.** Model checking of DynamoDB's replication "found 3 bugs, some requiring traces of 35 steps" ([Newcombe et al., author preprint of CACM 2015](https://lamport.azurewebsites.net/tla/formal-methods-amazon.pdf); B). No test suite, written by humans or agents, is likely to hit a 35-step trace by chance.
- **Lean at Kiro.** Of 96 candidate properties across three of its own codebases, AWS's Kiro team proved 70 and **falsified 18 in the model, then reproduced them against the real code**; humans "reviewed every theorem statement, because the kernel can check a proof misaligned with the source code" ([Kiro blog, Nov 2026](https://kiro.dev/blog/harness-properties-in-lean/); B, first-party). The falsified properties may be worth as much as the proofs.
- **Verus at Microsoft.** Microsoft translates C/C++ "into Verus-verified Rust" ([Microsoft Command Line, Oct 2026](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/); B). No 2026 industrial adoption numbers for Verus or Dafny were gathered.

For a legacy Java estate, the implicit state machines are order lifecycles, claim workflows, approval chains and batch-job restart logic. Rung 6 checks that legacy and migrated code both conform to the extracted machine; rung 7 model-checks or proves the machine itself, for components that meet Chapter 4's rule (two or more of: multiple writers, ordering or retry semantics, a large state space, money or regulated records, a change of concurrency model). Re-platforming onto Kubernetes often trips that rule for protocols that were safe in one JVM. For everything else, rungs 1–5 and 9 are the economical choice.

### Specification hacking and rung 8

The danger in formal methods with agents is that the agent also writes the specification. A 2026 thesis found that reinforcement learning against formal verifiers raised the verified reward on a Dafny set from 2.2% to 58.1%, but "revealed specification hacking, where models exploit weak formal specifications instead of implementing the intended solutions"; after underspecified tasks were filtered out, the gain was 9.7% to 31.1% ([arXiv 2605.30914](https://arxiv.org/abs/2605.30914); B). A proof over a vacuous or weakened specification is worse than no proof, because it looks like assurance. That is why rung 8 exists: a human with domain authority reads every specification and theorem statement and answers one question, *if this is proven, have we shown what we needed?* Proof checking is the machine's job. Statement checking is not.

## 9.13 The check itself must be tested

Everything in this chapter reduces to one discipline. The verification pipeline is software, written partly by agents and judging outputs written by agents, and it must be tested like the critical system it is. The re-test found that of 34 translators, one reported testing its own check. Do not be the other 33.

**Procedure: the meta-gate (run before trusting any oracle, and on every change to it)**

1. **Pass on the original.** The oracle must pass when run against the legacy system. An oracle that fails on legacy is testing something other than equivalence (Anthropic's judge rule).
2. **Fail on known-broken code.** Plant a fixed set of realistic defects in a copy of the migrated build; the oracle must fail on each. Include the classics from 2026: an empty-input divergence (Syzygy), a number serialized with a decimal point (GitHub), a side effect removed from an assertion (Bun), a stubbed function (Bun), a special-cased test input (ImpossibleBench).
3. **Reach the assertion.** Instrument the comparator so that each check records that it actually compared something. A comparator that silently compares empty collections, or exits early, passes everything. The re-test found checks that ran the exposing input but compared only part of the output.
4. **Measure strength.** Record the mutation score (Section 9.10) and the held-out gap (Section 9.9).
5. **Ship what was checked.** The artifact that merges must be byte-identical to the artifact the oracle accepted. The re-test found a system whose released artifact included 20 files its own log had rejected.
6. **Version the oracle.** Comparator code, normalization rules, input sets and thresholds are versioned and reviewed like production code; changes go through the meta-gate again.
7. **Protect it.** Implementer agents cannot modify any part of the oracle. Verifier agents that maintain it are separate, with separate context and credentials.

The meta-gate costs little against the generation it guards. Its absence turned 86 defective translations into 86 reported successes.

## 9.14 A risk-tiered verification plan

Not every work unit needs every rung. Each unit gets a risk tier, and the tier fixes which rungs, thresholds and sign-offs apply. The tiers and thresholds below are my recommended starting point (D); calibrate them against your escaped-defect data.

### Tier assignment

| Tier | Typical scope in a Java estate | Examples |
|---|---|---|
| 1, low | Same-language mechanical changes with strong local checks | Framework version bumps, API deprecations, logging changes, build-file migrations |
| 2, medium | Behaviour-preserving changes to business logic or data access | DAO re-implementation for PostgreSQL, service extraction behind a strangler facade, Java→Kotlin of a business module |
| 3, critical | Money, identity, regulated data, cross-service protocols, cross-language rewrites | Payment calculation, entitlement checks, saga coordinators, any Java→Rust service |

### Template

Copy this into each work unit's directory and fill it in before generation starts. The verification pipeline reads it; implementer agents cannot edit it.

```yaml
# verification-plan.yaml — one per work unit
work_unit: <id>
owner_human: <name of accountable engineer>
risk_tier: 2                      # 1 | 2 | 3
equivalence_contract: contracts/<id>.yaml   # boundary, allowed diffs, normalization, signed bug list
rungs:
  static_checks: required          # compile, types, lint, security scan
  characterization:
    required: true
    must_pass_on_legacy: true
    write_protected: true
  differential:
    read_paths: dual_run           # none | suite_differential | dual_run
    write_paths: sandboxed_replay  # none | sandboxed_replay | replica_shadow | outbox_compare
    data_reconciliation: [counts, aggregates, row_hashes]
  property_fuzz:
    required: true
    edge_inputs_listed: true
  held_out:
    fraction: 0.25
    max_visible_vs_heldout_gap_pct: 5
  mutation:
    target: legacy                 # mutate legacy, not the port
    min_score: 0.75                # tier 1: 0.60, tier 2: 0.75, tier 3: 0.85
  state_machine: optional          # required at tier 3 where a lifecycle exists
  formal_model: not_required       # required at tier 3 for protocols
  spec_statement_review: not_required   # required whenever formal_model is used
  independent_review:
    reviewers: 2
    fresh_context: true
    cross_model: true
meta_gate:
  passes_on_legacy: required
  fails_on_planted_defects: required
  assertion_reach_instrumented: required
  artifact_hash_matches_checked: required
dual_run_exit:
  min_requests: 100000
  min_duration: one_business_cycle
  max_mismatch_over_noise_pct: 0.01
  zero_tolerance_fields: [amount, currency, account_id]
sign_off:
  - role: domain_owner             # signs equivalence contract and bug list
  - role: verification_engineer    # signs oracle strength (mutation, held-out)
  - role: service_owner            # signs dual-run exit (tier 2 and 3)
certificate_output: certs/<id>.json # inputs, verdicts, comparator version, scores
```

### Defaults per tier

The template shows tier 2. The other tiers differ in five places (D):

- **Tier 1** needs rungs 1, 2 (where behaviour changes), a suite differential for rung 3, a mutation floor of 60%, the meta-gate and one fresh-context reviewer. Property tests, held-out tranches and dual-run are optional.
- **Tier 2** adds dual-run on read paths, sandboxed replay on writes, three-level reconciliation, property tests, a 25% held-out tranche, a 75% mutation floor, an explicit state machine where a lifecycle exists, and two reviewers, one cross-model.
- **Tier 3** adds replica shadow on writes, high-iteration nightly property runs, a 30% held-out tranche, an 85% mutation floor, formal models for protocols and invariants that meet Chapter 4's rule (always with rung 8), and a human domain reviewer on top of the two agent reviewers.

These are *verification* tiers: they decide which rungs a work unit must climb. Chapter 10 (*Humans in the loop*) assigns a separate *attention* tier (0–3) that decides how much human review a change gets. The two usually move together but are not the same scale; a DAO re-implementation behind an unchanged interface can be verification tier 2 and attention tier 1.

Two rules govern the plan. **Tier is assigned by a human; an agent can raise it, never lower it.** And **if a work unit's oracle cannot reach its tier's mutation floor, the unit is not migrated yet**; the investment goes into the oracle first. That is this book's thesis in practice: verification, not generation, gates the migration.

> [AUTHOR NOTE: describe how you assigned risk tiers to services or modules in your own large Java modernization and which tier contained most of the work, anonymized.]

## Checklist

**Before generation**
- [ ] Equivalence contract written per work unit: boundary, allowed differences, normalization, non-determinism controls, signed legacy-bug list.
- [ ] Risk tier assigned by a human.
- [ ] Characterization suite passes on legacy, is not flaky across three runs, and is write-protected.
- [ ] Generated tests admitted only if they pass on legacy first.
- [ ] Held-out tranche split off and stored beyond implementers' reach.
- [ ] Mutation score of the oracle on legacy code meets the tier threshold.
- [ ] Meta-gate passed: oracle passes on legacy, fails on planted defects, reaches its assertions.

**During migration**
- [ ] Differential runs on every work unit; dual-run on read paths for tier 2 and 3, with a measured noise floor.
- [ ] Write paths verified by state comparison (sandboxed replay or replica shadow), never by skipping them.
- [ ] Data reconciled at counts, aggregates and canonical row hashes against a consistent snapshot.
- [ ] Property and fuzz tests include explicit edge inputs; shrunk failures become permanent characterization tests.
- [ ] Held-out failures reported as counts only; visible vs held-out gap tracked per unit.
- [ ] LLM equivalence verdicts used only to prioritize deeper checks.
- [ ] Formal models only where Chapter 4's rule holds (Section 9.12), with every statement reviewed by a human.

**At merge and after**
- [ ] Merged artifact identical to the checked artifact.
- [ ] Certificate stored with the change: inputs, comparator version, scores, verdicts.
- [ ] Escaped defects traced to the missing input or weak comparator; oracle updated and re-run through the meta-gate.

## Key takeaways

- In 2026 the independent evidence located the weak point in AI migration at the oracle, not the translator: all eleven re-testable C→Rust systems shipped defects, their own checks accepted 86 of them, and 81 of those were never exposed to a revealing input. TRACTOR found static-analysis translators more correct and LLM translators more idiomatic.
- The legacy system is the strongest oracle you have. Characterization tests, dual-run and data reconciliation use it as the specification and avoid tests written from the new code.
- KB-0001's verification ladder needs three more rungs: differential comparison against the running legacy system and its data; held-out tests plus mutation analysis of the check; and human review of specification and theorem statements.
- Write paths and data are the hard part. Compare resulting state, not statements, and reconcile Oracle→PostgreSQL data through a canonical text form at three levels.
- Measure oracle strength with mutation analysis of the legacy code. Harnesses in the re-test ranged from 20% to 91%; a migration without a measured floor has no meaningful "pass".
- LLM-judged equivalence is triage. MatchFixAgent agreed with prior tools on only 72.8% of pairs, and LLM judgments are brittle to simple transformations.
- Formal methods pay for protocols, money paths and long interleavings, and only with humans reviewing the statements being proven.
- Test the check itself, on every change to it. Without that, a green pipeline is a claim, not evidence.

## Sources

- Hassnain et al., "Re-Testing LLM-Based C-to-Rust Translations Against Their Original C", arXiv 2611.23839 (Nov 2026): https://arxiv.org/abs/2611.23839
- Okhravi et al., First Test & Evaluation Report for TRACTOR C to Rust Translators (MIT Lincoln Laboratory, Oct 2026): https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf
- Bun, "Bun in Rust" (2026): https://bun.com/blog/bun-in-rust
- GitHub Blog, "Migrating the GitHub Copilot runtime to Rust using Copilot" (Sep 2026): https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- Anthropic, "How Anthropic runs large-scale code migrations with Claude Code": https://claude.com/blog/ai-code-migration
- Cheung and Seshia, "LLM-Based Code Translation Needs Formal Compositional Reasoning", UCB/EECS-2025-174: https://www2.eecs.berkeley.edu/Pubs/TechRpts/2025/EECS-2025-174.html
- Spolsky, "Things You Should Never Do, Part I" (2000): https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/
- Feathers, Working Effectively with Legacy Code (2004): https://www.oreilly.com/library/view/working-effectively-with/0131177052/
- TransRepo-bench, arXiv 2501.16050: https://arxiv.org/abs/2501.16050
- Alshahwan et al., TestGen-LLM, arXiv 2402.09171: https://arxiv.org/abs/2402.09171
- github/scientist: https://github.com/github/scientist
- GitHub Engineering, "Move Fast and Fix Things" (Dec 2015): https://github.blog/2015-12-15-move-fast/
- Twitter Diffy README (archived): https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md
- opendiffy/diffy: https://github.com/opendiffy/diffy
- GoReplay: https://github.com/buger/goreplay
- Vercel Ship 2026 recap: https://vercel.com/blog/vercel-ship-2026-recap
- Google Cloud DMS, Verify an Oracle→PostgreSQL migration: https://docs.cloud.google.com/database-migration/docs/oracle-to-postgresql/verify-migration?hl=ko
- Darold, Ora2Pg migration validation (PGConf NYC): https://darold.net/confs/ora2pg-migration-validation-pgconfnyc.pdf
- AWS DMS data validation: https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Validating.html
- AWS Prescriptive Guidance, validate database objects after Oracle→Aurora PostgreSQL: https://docs.aws.amazon.com/prescriptive-guidance/latest/patterns/validate-database-objects-after-migrating-from-oracle-to-amazon-aurora-postgresql.html
- pgsql-general thread on cross-engine checksums: https://www.postgresql.org/message-id/aca45930c9152836c359b7f91e5f9fceab39cf43.camel%40cybertec.at
- Pnueli, Siegel, Singerman, "Translation Validation" (TACAS 1998): https://link.springer.com/chapter/10.1007/BFb0054170
- VERT, arXiv 2404.18852: https://arxiv.org/abs/2404.18852
- Flourine, arXiv 2405.11514: https://arxiv.org/abs/2405.11514
- ImpossibleBench, arXiv 2510.20270: https://arxiv.org/abs/2510.20270
- Microsoft Command Line, "Cheap code, precious trust: Code modernization at scale" (Oct 2026): https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/
- PIT mutation testing: https://pitest.org/
- Meta ACH, mutation-guided LLM test generation, arXiv 2501.12862: https://arxiv.org/abs/2501.12862
- MatchFixAgent, arXiv 2509.16187: https://arxiv.org/abs/2509.16187
- CETBench, arXiv 2506.04019: https://arxiv.org/abs/2506.04019
- Newcombe et al., "How Amazon Web Services Uses Formal Methods" (author preprint of CACM 2015): https://lamport.azurewebsites.net/tla/formal-methods-amazon.pdf
- Kiro, "Kiro proves properties of its own harness in Lean" (Nov 2026): https://kiro.dev/blog/harness-properties-in-lean/
- Senra, interview with Tobi Lütke (transcript, Nov 2026): https://www.davidsenra.com/episode/tobi-lutke-2
- Tan, "Automating Formal Verification with Reinforcement Learning and Recursive Inference", arXiv 2605.30914: https://arxiv.org/abs/2605.30914
- Cognition, "Multi-agents working" (Apr 2026): https://cognition.ai/blog/multi-agents-working
- Internal digest KB-0001, "Running a software factory" (author's notes; verification ladder extended per the literature review, Appendix A)
