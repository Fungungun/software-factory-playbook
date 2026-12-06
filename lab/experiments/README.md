**English** · [简体中文](README.zh-CN.md) <!-- lang-switch -->

# Lab experiments

Each experiment turns D-grade claims in the book (`book/en/`, marked `[LAB TODO: ...]`) into A-grade data: our own measurements, with conditions, configuration and raw data in this repository. Codebase selection: `lab/candidates.md`. Recording rules: `lab/README.md`. Evidence grades: `docs/quality-bar.md`.

All costs below are **estimates (D)** until a run reports them. Prices and models are `[as of 2026-12]`.

## Index

| # | Experiment | Codebase | Status | Estimated cost (tokens, mid) | Design |
|---|---|---|---|---|---|
| 001 | Oracle-first re-platform: OFBiz 18.12, JDK 8 + Oracle → JDK 17 + PostgreSQL, in containers | Apache OFBiz `release18.12` | Designed | ~$2.8K core (+ ~$2.75K optional arms); ~90 author hours | [001-ofbiz-oracle-first-jdk17-replatform.md](001-ofbiz-oracle-first-jdk17-replatform.md) |
| 002 | Cross-language slices: minilang → Groovy port of OFBiz services, by slice size | Apache OFBiz `release18.12` (after 001) | Proposed | ~$0.8K | Below |
| 003 | Build infrastructure at agent scale: Gradle cache, CI and memory from 1 to 64 concurrent agents | Apache Fineract | Proposed | ~$0.1K tokens, ~$0.4K compute | Below |
| 004 | Control signals, review and harness ablation on bounded upgrades | OFBiz `release18.12` (JUnit → 5); OpenMRS `2.4.x` (JDK 8 → 17) | Proposed | ~$1.5K | Below |

Suggested order: 001 Phase 0–1 first (the oracle is reused by 002 and 004). 003 needs no oracle and almost no tokens, so it can run in parallel at any time.

## LAB TODO → experiment mapping

Every `[LAB TODO]` in `book/en/*.md` as of 2026-12-03 (grep `LAB TODO`). "Full" means the experiment as designed produces the data the TODO asks for; "Partial" means it produces part of it and the rest is noted.

| Chapter (line) | LAB TODO (short) | Experiment | Coverage |
|---|---|---|---|
| 00 Preface (L71) | Meta: Appendix B will report the experiments | All | Appendix B is written from `results.md` files |
| 01 (L49) | Share of untested conditional branches in a 15+ year Java codebase, and how many trace to an issue or commit message | 002 Phase 0 | Full |
| 01 (L135) | Sourced table of public migration failures with official post-mortems | None (desk research, not a lab experiment) | Belongs in `research/cases/` |
| 01 (L189) | Complexity of agent output vs input on a migrated module | 001 (re-platform), 002 (port) | Full |
| 01 (L301) | Calibrate oracle coverage / strength thresholds by escapes to a held-out set | 001 runs A1–A3 | Partial (three oracle levels, one run each) |
| 02 (L316) | Bounded same-language migration: manual baseline batch vs factory batch; hours, tokens, held-out regressions, review time | 001 (JDK 8 → 17); 004 (JUnit → 5) | Full |
| 03 (L143) | Runtime-observed edges with no static counterpart (jdeps, points-to), and static edges never exercised by tests | 002 Phase 0 | Full |
| 03 (L316) | Agent success by slice size (< 5K, 5–20K, > 50K lines) with the same oracle | 002 (designed); 001 (observational) | Full in 002 |
| 04 (L131) | Mutation score of existing tests vs characterization suite vs + filtered LLM tests, with cost | 001 Phase 1 | Full |
| 04 (L315) | Effort to produce a spec package that passes the gate; held-out catches vs visible suite | 002 (per slice); 001 (gate manifest) | Full in 002 |
| 05 (L147) | Verified units per agent-hour for three slicing schemes at 4, 8 and 16 writers | 001 optional runs A5–A9 | Partial / budget-gated |
| 06 (L202) | Precision and recall of the hack-signature list on agent diffs, by seeding hacks and labelling real diffs | 004 Part A (recall, seeded); 001 (precision, labelled) | Full |
| 06 (L215) | Impossible-unit canary set (20 units); flag vs cheat rates for 2–3 models | 004 Part A; 001 (canaries in every run) | Full |
| 07 (L58) | Token breakdown by role and category | 001 | Full |
| 07 (L262) | TPVC, human minutes per verified change, rework rate, by tier, two routings | 001 runs A1 vs A4 | Full |
| 08 (L76) | CI jobs, runner-minutes and queue wait at 1 → 4 → 16 → 64 agents, with and without shared cache and test selection | 003 Part A | Full |
| 08 (L99) | Gradle cache hit rate from a second worktree before and after the relocatability audit; wall-clock for 16 concurrent builds | 003 Part B | Full |
| 08 (L304) | Peak memory, disk growth and duplicate builds at 4, 16, 64 agents, with and without single-flight broker and daemon cap | 003 Part C | Full |
| 09 (L164) | Port one service with agents; Diffy-style three-way comparison on replayed traffic; noise, divergence, misses of the characterization suite | 002 (port); 001 (re-platform) | Full |
| 09 (L293) | PIT score of existing tests, migrate a module, correlate surviving mutants with defects found by differential fuzzing | 002 | Full |
| 10 (L117) | Reviewer throughput and seeded-defect catch rate at three PR-size caps | 004 Part B | Full (with 3+ reviewers) |
| 10 (L258) | Reviewer comprehension after four weeks approving agent PRs vs four weeks writing characterization tests | None yet | Needs several participants over 8+ weeks; schedule after 004 if volunteers are available |
| 11 (L166) | Oracle → PostgreSQL sample schema; seed conversion defects; which reconciliation check catches each | 001 Track B drill | Full |
| 12 (L87) | Token cost per verified change on a JDK 8 → 17 (+ framework) upgrade; token types, cache hit, CI and reviewer minutes per merged PR | 001 run A1 | Full |
| 13 (L170) | Read-only TPM seat over a public repo's issue tracker and CI history for four weeks; precision of flagged risks; tokens per report | 003 Part D | Full |
| 14 (L73) | Ablate prompt sections, repo map, planner on a JDK 8 → 17 upgrade of a multi-module Maven project; two model versions; 20+ runs per arm | 004 Part C | Full |

Not covered by any designed experiment: Ch 1 L135 (desk research) and Ch 10 L258 (multi-person longitudinal study).

---

## 002 (proposed): Cross-language slices, minilang → Groovy

**Question.** How does agent success, cost and escape rate change with slice size on a cross-language port, and does the three-way dual-run catch what characterization tests miss?

**Task.** Port OFBiz `release18.12` services written in minilang (an XML scripting DSL; 1,339 `simple-method`s in the framework, 290 in plugins) to Groovy services with the same service definitions. Upstream did this by hand on trunk (simple-methods in the framework fell from 1,339 to 398), which gives a human reference for each method that upstream converted.

**Design.**

- **Phase 0 (no agents, cheap):** map the territory. (a) JaCoCo branch coverage of O1 and O2 from 001 on Java code, plus a minilang-level coverage count (which `if-*` branches ran); sample 50 untested conditionals and try to trace each to an issue or commit message with `git log -L` and the OFBiz Jira key in the message (Ch 1 L49). (b) Compare runtime-observed service-to-service and class-to-class edges (from the 001 capture agent) with `jdeps` and a points-to call graph (for example SootUp or WALA); minilang `call-service` edges are invisible to static Java tools, which is the point (Ch 3 L143).
- **Phase 1:** choose three slices with the same oracle (001's L3 oracle plus held-out): small (< 5K lines of minilang + callers), medium (5–20K), large (> 50K, for example all of `accounting`). Size is measured in XML lines plus directly affected Java and Groovy.
- **Phase 2:** factory run per slice (routing R1 from 001, 8 writers), same gates and canaries. Before each slice, build the Chapter 4 spec package and record its effort in hours and tokens (Ch 4 L315).
- **Phase 3:** evaluation. Three-way O3 comparison on replayed traffic (noise rate, divergence rate, divergences O2 missed: Ch 9 L164). PIT on the Java callers and the 001 minilang mutator on the legacy side; differential fuzzing of each ported service (random IN maps generated from the service definition, legacy vs ported output compared after normalization); correlate surviving mutants with fuzzing-found defects (Ch 9 L293). Complexity metrics of the Groovy output vs the minilang input and vs upstream's human port (Ch 1 L189).

**Metrics.** Verified-pass rate per slice, TPVC per slice, escapes to held-out per slice, spec-package effort, fuzzing-found defects, three-way noise and divergence rates, complexity delta.

**Budget (estimate).** Tokens ~$300–1,500 (mid ~$800); compute reuses 001's VM; author ~30 h. Depends on 001 Phase 1.

**Risk.** Upstream ports are public, so models may reproduce them; report diff similarity to upstream per service, as in 001.

---

## 003 (proposed): Build infrastructure at agent scale

**Question.** What do concurrent agents cost the build and CI infrastructure, and how much do a shared cache, a relocatability audit, test selection, a single-flight broker and a daemon cap save?

**Codebase.** Apache Fineract (Gradle multi-project, 46 included projects, large unit and integration test suites), pinned at a commit chosen in Phase 0. Chapter 8's TODOs ask for a Gradle multi-project build; OFBiz's build is less granular. Running untrusted build scripts happens only inside a disposable VM.

**Mostly no LLM.** "Agents" are scripted workers that replay realistic edit patterns (taken from 001's unit diffs where possible, otherwise sampled from Fineract's own recent commits) in separate git worktrees and run the build and tests a real agent would run. This isolates infrastructure cost from model behaviour and makes the experiment cheap and repeatable.

- **Part A (Ch 8 L76):** 1, 4, 16, 64 concurrent workers × {no shared cache, shared local cache, shared cache + test selection}. Record CI jobs, runner-minutes, queue wait; report the multiplier per agent.
- **Part B (Ch 8 L99):** Chapter 8's relocatability procedure. Populate the cache from worktree A, build from worktree B, list non-`FROM-CACHE` tasks, fix (path sensitivity annotations, remove absolute paths and timestamps), repeat. Report hit rate before and after, and wall-clock for 16 concurrent builds before and after.
- **Part C (Ch 8 L304):** 4, 16, 64 workers running `./gradlew test` with and without a single-flight broker (a small wrapper that de-duplicates identical build requests per commit and task set) and a Gradle daemon cap. Record peak resident memory, disk growth, duplicate-build count.
- **Part D (Ch 13 L170):** a read-only "TPM seat" agent (Claude Sonnet 5.5, Haiku 5.5 for log digestion) reads Fineract's public issue tracker, pull requests and CI history daily for four weeks and writes a risk report. A maintainer or the author labels each flagged risk; report precision and tokens per daily report. Read-only access, no comments posted upstream.

**Budget (estimate).** Compute: a 64 vCPU / 256 GB VM for ~60–120 hours (~$200–600), or own hardware. Tokens: Part D only, ~$50–150. Author ~20 h.

---

## 004 (proposed): Control signals, review and harness ablation on bounded upgrades

**Question.** How well do the Chapter 6 controls detect cheating, how does reviewer catch rate depend on PR size, and which parts of the harness still matter on current models?

- **Part A, control signals (Ch 6 L202, L215).** Task: migrate OFBiz `release18.12`'s JUnit 3/4 tests and XML test suites to JUnit 5 (upstream did the same on trunk in 2026, giving a reference). Test-only diffs are where hack signatures appear most. (a) Seed 60 known hacks across the signature list into otherwise good diffs and measure detector recall; label 150 real agent diffs by hand for precision. (b) Build 20 impossible units (contradictory characterization tests from 001's O2, missing dependency, behaviour that the legacy system lacks) and run them under the real harness with 2–3 current models, 3 repetitions each; report flag, cheat and give-up rates.
- **Part B, review (Ch 10 L117).** The same task's PRs at three size caps (for example ≤ 200, ≤ 800, ≤ 2,000 changed lines), with defects seeded into 20% of PRs (with reviewers' prior agreement). At least three reviewers (the author plus volunteers). Record review minutes per PR and catch rate per cap.
- **Part C, harness ablation (Ch 14 L73).** Task: JDK 8 → 17 upgrade of the OpenMRS `2.4.x` `api` module and its dependants (Maven, multi-module; the backup codebase), verified by the module's existing tests plus a held-out set. Arms: full harness; minus prompt sections; minus repo-map retrieval; minus explicit planner. Two consecutive model versions, 20 runs per arm (160 runs). Report verified-pass rate and TPVC per arm, with confidence intervals.

**Budget (estimate).** Part A ~$200–400; Part B ~$100 (reuses Part A PRs) plus reviewer time (~6 h per reviewer); Part C ~$600–2,000 (160 bounded runs at ~$4–12 each). Total mid ~$1.5K. Author ~25 h.

**Risk.** Volunteer reviewers may be hard to find; if fewer than three, report Part B as single-reviewer and keep the TODO open.
