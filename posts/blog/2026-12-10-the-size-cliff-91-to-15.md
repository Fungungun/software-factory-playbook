---
status: draft
generated: 2026-12-02
review: needs author review
channel: blog
suggested_publish_date: 2026-12-10
evidence_checked: 2026-12-02
main_source: research/literature-review/reports/AI software factories for legacy modernization.md
---
**English** · [简体中文](2026-12-10-the-size-cliff-91-to-15.zh-CN.md) <!-- lang-switch -->

# The 91% → 15% Cliff: Why Agents Fail as Projects Grow, and How to Slice Around It

*Evidence grades: **B** = primary public source; **C** = secondary relay; **D** = my inference or forecast. Tool and model results are [as of 2026-12].*

Here is the single benchmark number I would show anyone planning an AI-driven migration of a large codebase.

On **RepoMod-Bench**, coding agents had to re-implement real repositories so that hidden, implementation-agnostic tests pass. Average pass rates were **91.3% on projects under 10K lines** and **15.3% on projects above 50K lines** ([arXiv 2602.22518, Feb 2026](https://arxiv.org/abs/2602.22518); B).

Same agents, same benchmark, same kind of task. The only thing that changed was size. Your legacy estate is not 50K lines. It is tens or hundreds of times that.

This post explains what the benchmark measured, what other evidence says the same thing, and the slicing rule I take from it.

## What RepoMod-Bench actually measured

The details matter, because they are what make this number more trustworthy than most leaderboard results.

- **21 real repositories across 8 languages**, 1.6M lines in total, **11,616 tests**. Repository sizes run from 14 to 211K lines.
- **All tests are hidden from the agents** and are implementation-agnostic: they test behaviour, not the internal structure of a particular port. That removes the two classic ways an agent inflates its score, which are editing the tests and overfitting to visible ones.
- Best overall result: **48.2%**, from Claude Code with Opus 4.5.

Two caveats. First, 21 repositories split across size buckets means each bucket is small, so treat 91% and 15% as the shape of a curve rather than precise constants. Second, the paper is from February 2026 and models have moved since. Neither caveat changes the direction of the finding, and the other benchmarks below point the same way.

## Five other measurements of the same cliff

| Benchmark | What was measured | Result | What it says |
|---|---|---|---|
| ClassEval-T | Class-level vs function-level translation | Method-level accuracy drops **51–79%**; ~27% class-level computational accuracy | Context collapse starts well before "repository" scale ([arXiv 2411.06145](https://arxiv.org/abs/2411.06145); B) |
| RepoTransBench v2 | 1,897 repositories, 13 language pairs | **32.8%** overall; dynamic→static typing **below 10%** | Direction matters; Python/JS → Java/Rust is the hard way ([arXiv 2412.17744](https://arxiv.org/abs/2412.17744); B) |
| CRUST-Bench | 100 C repositories → safe Rust | **13–22%** one-shot; **32–48%** with a repair loop | Repair loops help a lot, but start low ([arXiv 2504.15254](https://arxiv.org/abs/2504.15254); B) |
| MigrationBench | Java 8→17, 300-repo subset | Maximal criterion **27.33% (2025) → 53.33% (May 2026)**; compile-only 91% | Fast model gains, but compile ≠ correct ([arXiv 2505.09569](https://arxiv.org/abs/2505.09569); B) |
| Academic C→Rust systems | Largest reported translations | RustMap's largest program: ~7,000-line bzip2; Rustine: 23 programs up to 13,200 lines | Published systems top out at tens of thousands of lines ([arXiv 2503.17741](https://arxiv.org/abs/2503.17741); [arXiv 2511.20617](https://arxiv.org/abs/2511.20617); B) |

The C-compiler experiment at Anthropic shows the same effect from inside a factory. While there were many independent failing tests, sixteen parallel agents worked well. When the goal became one monolithic task, compiling the Linux kernel, "all agents hit the same kernel bug at once and overwrote each other's fixes, so 16 agents gave no speedup" ([Anthropic, Feb 2026](https://www.anthropic.com/engineering/building-c-compiler); B).

## Why bigger is so much worse (my reading, D)

I do not think the cliff is mainly about context windows any more. Three mechanisms are more likely:

1. **Error compounding.** A 50K-line project has many more interfaces. A small misreading of one contract (GitHub's TypeScript `number` ported as `f64`, so IDs serialized as `42.0`) propagates to every caller. In a 5K-line project there are few callers to propagate to.
2. **Weaker signal per failure.** In a small project a failing hidden test points at a few files. In a large one it points at a call chain. The agent's feedback gets vaguer as the project grows, so repair loops converge more slowly.
3. **Coordination.** Parallel agents on a single large target collide on shared files, as the C-compiler run showed. Cursor measured the same thing: "Twenty agents would slow down to the effective throughput of two or three" under lock-based coordination ([Cursor, Jan 2026](https://cursor.com/blog/scaling-agents); B).

All three mechanisms are about the *verification surface*, not the number of lines the model can read.

## The fix that worked: make the big problem look like many small ones

The C-compiler team did not solve the kernel problem with a smarter model. They used **GCC as an oracle**: compile most kernel files with GCC and a random subset with the new compiler, so each agent got a distinct failing file. Delta debugging then isolated pairs of files that failed together ([Anthropic](https://www.anthropic.com/engineering/building-c-compiler); B).

A 2026 study of an industrial **51K-line Java→Kotlin** system shows the same effect in a migration setting. Dependency-batched translation reached **100% compile and test success**, against **38% and 9%** for file-by-file translation ([DepWareTrans, arXiv 2608.14128](https://arxiv.org/abs/2608.14128); B, abstract only). Microsoft reports that "migrating feature by feature works better than translating a component line by line" ([Microsoft Command Line](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/); B).

```mermaid
flowchart LR
    A[Legacy service<br/>e.g. 400K lines] --> B{Can this unit be<br/>judged pass/fail<br/>on its own?}
    B -- no --> C[Build a seam:<br/>contract tests, golden I/O,<br/>or a GCC-style reference oracle]
    C --> B
    B -- yes --> D{Verification scope<br/>under ~10K lines?}
    D -- no --> E[Split along call graph /<br/>strangler boundary]
    E --> B
    D -- yes --> F[Agent task:<br/>single writer, own worktree]
    F --> G[Verdict from oracle<br/>agent cannot edit]
```

*Reading the diagram: the loop only exits into agent work when a unit has its own verdict and a small verification scope. The 10K threshold is borrowed from the RepoMod-Bench bucket boundary and is a D-grade starting point, not a law.*

The rule I take from this: **the unit of parallel work is defined by the availability of an independent pass/fail signal, not by module boundaries.** A module with no seam is not a unit; it is a risk.

## What this does not mean

It does not mean agents cannot touch large codebases. Google's 500M+ line Ads ID migration worked because each change was small and locally checkable by build, tests and review ([arXiv 2501.06972](https://arxiv.org/abs/2501.06972); B). Uber reports 250+ automated migrations covering 9M lines ([AI Engineer talk page](https://ai.engineer/talks/agentic-sdlc-at-uber-building-blocks-for-uber-s-software-factory); B, talk abstract). Size of the *codebase* is not the problem. Size of the *unit being verified at once* is.

It also does not mean the cliff is permanent. MigrationBench's maximal score nearly doubled in a year, and METR's November 2026 update estimates the task-length horizon doubling every **3.61 months** on its combined suite, with frontier models reaching "up to 27 hours" on auto-verifiable tasks ([METR Q4 2026](https://metr.org/blog/2026-11-20-q4-2026-capability-update/); B). Note the qualifier, though: the fast curve is on the *auto-verifiable* subset. My inference (D) is that migrations with strong oracles will ride the fast curve and legacy code without tests will ride the slow one. Slicing by verifier is how you move your estate onto the fast curve.

[AUTHOR NOTE: optional anonymized observation about how service size or coupling looked on a large estate you have worked on. Orders of magnitude only.]

## What to do Monday

1. **Measure your size distribution.** Run `cloc` (or `tokei`) per deployable unit. Count units under 10K, 10–50K and over 50K lines. Most planning decks skip this.
2. **Mark seams.** For each unit over 50K lines, list existing seams where behaviour can be judged independently: public APIs, message contracts, batch file outputs, database tables.
3. **Adopt a provisional rule:** no agent task whose verification scope exceeds ~10K lines unless it has its own oracle. Write it down so you can revise it with data.
4. **Pilot across buckets.** Pick one small, one medium and one large unit and run the same agent setup on each. Record pass rate against hidden tests per bucket. That is your own version of the RepoMod-Bench curve, on your code.
5. **Batch by dependency, not by file.** When you translate, order work by the dependency graph (leaves first) and verify each batch, as DepWareTrans and AlphaTrans did.

Next post: an independent re-test found 86 defective translations that their own checks had accepted. What went wrong, and the six checks you should run on your own checker.
