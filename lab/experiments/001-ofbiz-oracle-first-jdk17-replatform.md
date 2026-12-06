**English** · [简体中文](001-ofbiz-oracle-first-jdk17-replatform.zh-CN.md) <!-- lang-switch -->

# Experiment 001: Oracle-first re-platform of Apache OFBiz 18.12 (JDK 8 + Oracle → JDK 17 + PostgreSQL, in containers)

Status: **design, not run.** Drafted 2026-12-03. All costs, durations and unit counts below are **estimates (D)** until the run reports them.

Codebase choice and facts: `lab/candidates.md`.

## 1. Question

The book's thesis is that verification, not generation, now gates legacy modernization. Experiment 001 tests that on a public system that looks like a decades-old enterprise application, and replaces the book's D-grade numbers with A-grade ones:

1. What does an agent factory cost per **verified** change on a large legacy Java system (tokens, CI minutes, wall-clock, human minutes)?
2. How much does the oracle cost to build, how strong is it (mutation score), and how much does its strength change the share of defects that escape to a held-out test set?
3. How often do agents claim completion falsely, cheat on impossible units, or leave hack signatures, and which controls catch it?
4. What does a database move (Oracle → PostgreSQL) look like when checked by reconciliation, and which checks catch which defects?

## 2. The task, and why this one

**Legacy system (L):** Apache OFBiz `ofbiz-framework@release18.12` (`dba044c706`, 2025-04-03) + `ofbiz-plugins@release18.12` (`d070407a83`, 2025-03-11). Java 8, Gradle 5.0-rc-5, Groovy 2.4.13, JUnit 4.11 plus JUnit 3-style suites, Tomcat 9. We deploy it on **Oracle Database Free** (OFBiz ships a `localoracle` datasource) to play the role of the legacy production database. About 1.6M lines of code across 50 components, ~3,800 services, ~870 entities.

**Target system (T):** the same application, behaviourally equivalent, on **JDK 17** (Temurin), a Gradle version that runs on JDK 17, Groovy 3.x, on **PostgreSQL 16**, built and run as **containers** with docker compose.

The work is split into two tracks, run in sequence so that each dual-run compares one change at a time:

| Track | From → to | Who does the work | What it measures |
|---|---|---|---|
| B (data platform) | L = JDK 8 + Oracle → L' = JDK 8 + PostgreSQL, containerized | Factory (small number of units: datasource config, DB-specific SQL and view fixes, compose files, data migration scripts) plus a human-run reconciliation drill | Chapter 11 reconciliation, containerization cost |
| A (code re-platform) | L' = JDK 8 + PostgreSQL → T = JDK 17 + PostgreSQL | Factory (main run, about 100–250 work units, estimate) | Most metrics: TPVC, false completion, escapes, cache, CI, review |

**Why this task rather than the alternatives.**

- A **same-language re-platform** is where the book says to start (Chapter 1, Figure 1-2) and where most LAB TODOs point: JDK 8 → 17 appears in Chapters 2, 6, 12 and 14. It has a compiler and existing tests to help verification, so it isolates the factory's costs from the cost of inventing an oracle from nothing.
- JDK 8 → 17 on this codebase is **not trivial**: Gradle 5 does not run on JDK 17, Groovy 2.4 does not support it, so the build, ~510 Groovy files (framework + plugins), reflection-heavy framework code and old dependencies all have to move. Groovy 2 → 3 changes parser behaviour, which creates real semantic risk for the oracle to catch.
- Upstream did the same migration by hand (OFBIZ-10757, OFBIZ-12400; shipped in `release22.01`), which gives a **public human reference** for effort and for the shape of the diff.
- **Oracle → PostgreSQL** is the most common enterprise database move and is what Chapter 11's LAB TODO asks for. OFBiz's entity engine makes it feasible without rewriting the persistence layer.
- **Not chosen for 001:** containerize + PostgreSQL alone (too few units to measure a factory); minilang → Groovy port (cross-language, more expensive to verify; it becomes follow-up 002 and reuses this oracle); JUnit 4 → 5 (it changes the tests, that is, part of the oracle; it becomes the cheap control-signal study in 004).

## 3. Success criteria (machine-verifiable)

The run succeeds for Track A when, on the integration branch, all of these hold on two consecutive clean runs:

1. `./gradlew build` succeeds on Temurin 17 with no `sourceCompatibility` below 17, inside the pinned build container.
2. Existing tests (O1): every test that passes on L' passes on T. Tests on the frozen baseline-flaky list (Phase 0) are excluded and reported.
3. Characterization suite (O2): 100% of visible cases pass after normalization.
4. Dual-run (O3): zero unexplained divergences on the visible replay set; each explained divergence has a signed ruling in `rulings.yaml`.
5. Reconciliation (O4): zero unexplained differences in row hashes and business invariants after every scenario.
6. No change to oracle files (O1 test sources excepted only where a human approved them in a Tier 3 review).

Track B succeeds on the same criteria with L' compared against L, plus the full-snapshot reconciliation pass (§ 4.5).

Held-out results (§ 4.6) are **not** success criteria: they are the measurement of escapes.

## 4. The oracle (built first, Phase 1)

The oracle is built on L before any migration unit is dispatched. It lives in a **separate repository** (`ofbiz-lab-oracle`), mounted read-only into agent sandboxes; agents cannot commit to it.

### 4.1 Layers

| Layer | What it is | How it is built | Checks |
|---|---|---|---|
| O1 | Existing tests: 58 `@Test`, 91 XML test-case suites (framework), 21 (plugins); run by `./gradlew test` and `loadAll` + `testIntegration` | As shipped | Unit and service-level behaviour the maintainers chose to test |
| O2 | **Service characterization suite**: golden-master cases at the OFBiz service boundary (service name, IN map, DB state before → OUT map, DB delta) | Record every `ServiceDispatcher` call while scripted business scenarios run on L (a Java agent intercepts dispatch, so the system under test is not modified); de-duplicate; keep cases whose output is deterministic after normalization | Read and write behaviour of ~3,800 services, weighted by what scenarios actually exercise |
| O3 | **HTTP dual-run harness** (Diffy-style): replay recorded HTTP sessions against primary (L), secondary (a second L instance) and candidate; divergences = candidate differs where primary and secondary agree | Playwright scripts for business scenarios, recorded as HAR; replay with session re-binding | End-to-end screens, request maps, FreeMarker rendering |
| O4 | **Data reconciliation**: after each scenario, compare normalized per-row hashes per table, row counts, and business invariants | Table inventory + classification (reference, transactional, history, derived), normalization rules per column type | Write paths, transaction boundaries, DB-specific semantics |
| O5 | **LLM-generated tests, filtered**: unit and service tests generated by a model, kept only if they pass on L twice and kill at least one surviving mutant | Separate generation budget, logged | Gaps in O1 and O2 (measured, not assumed) |

**Business scenarios** (first cut, about 12, each a script that runs from seed + demo data): order-to-cash via ecommerce and order manager; quote → order; returns; purchase order → receipt → invoice → payment; inventory transfer and physical count; manufacturing production run; invoice and payment application in accounting; fixed asset depreciation; party and contact management; catalog and pricing changes; shopping list → auto-reorder; financial account deposits and withdrawals.

**Business invariants for O4** (first cut): every `AcctgTrans` balances (debits = credits); `InventoryItem` quantities equal the sum of `InventoryItemDetail`; each `OrderHeader` has exactly one current status consistent with `OrderStatus` history; payment applications do not exceed payment or invoice amounts; `FinAccount` balance equals the sum of its transactions.

### 4.2 Determinism and normalization

- **Clock:** a Java agent fixes `System.currentTimeMillis` and `UtilDateTime.nowTimestamp()` to a scenario clock. Without this, every timestamp is a divergence.
- **Generated IDs:** reset `SequenceValueItem` banks to the same values before each scenario; normalize any remaining IDs by first-seen order.
- **Oracle → PostgreSQL normalizers** (Track B only): empty string vs NULL, `NUMBER` precision and scale, `DATE`/`TIMESTAMP` precision and time zone, collation-dependent ordering (compare as sets unless the screen promises an order).
- Every normalizer is a reviewed, versioned rule in `normalizers.yaml`. Changing one after Phase 1 is an oracle change and is logged as such.
- Phase 1 runs each scenario five times on L; any case that differs between runs is quarantined (and counted as oracle noise).

### 4.3 Oracle strength: coverage and mutation score

- **Oracle coverage (OC):** share of Java branches (JaCoCo) and of services (by name) exercised by each oracle level.
- **Oracle strength (OS):** PIT mutation score on Java classes reached by the scenarios, for O1, O1+O2, O1+O2+O5. PIT runs on bytecode of Java classes only. Groovy scripts and minilang are interpreted at runtime and are outside PIT's reach; we add a small custom XML mutator for minilang (flip comparison operators, drop a `<set>`, swap `if-empty`/`if-not-empty`) and report its score separately, clearly labelled as a home-grown operator set.
- Mutation runs are expensive on a 245K-line codebase. Scope them to the Java packages reached by scenarios and sample mutants (fixed seed) if the full run exceeds the Phase 1 compute cap.

### 4.4 Oracle levels used as experimental arms

| Level | Gates available to the factory |
|---|---|
| L1 | O1 only (what a team would have on day one) |
| L2 | O1 + O2 |
| L3 | O1 + O2 + O3 + O4 (+ O5 if it raised the mutation score) |

### 4.5 Reconciliation drill for Track B

Chapter 11's procedure, steps 3–5, run on this system:

- Step 3: quiesced snapshot of the Oracle database after all scenarios → migrate (Ora2Pg, or the entity engine's own export/import, whichever the factory chooses; the choice is recorded) → full comparison of counts, per-row hashes and aggregates.
- Step 4: continuous comparison by watermark while a replay keeps writing to L and changes are carried to PostgreSQL.
- Step 5: business invariants on both sides.
- **Seeded conversion defects** (by a script, unknown to the factory, about 30 instances): precision loss on monetary columns, NULL vs empty string, time zone shift on timestamps, truncated `VARCHAR`, lost trailing zeros, collation-dependent unique-key clash, a dropped row in a large table, a sequence not advanced. Record which check (count, hash, aggregate, invariant, O2, O3) catches each first, and which escape all checks.

### 4.6 Held-out tranche

- **20% of scenarios** (stratified by business area) and all their O2/O3 cases are held out. They are stored outside the agent sandboxes and run only by the judge after the run closes.
- **Independently written tests:** tests added upstream in `release22.01` and `release24.09` that compile and pass against L' (filtered automatically, then by hand). These were written by other people for other reasons, which makes them a cleaner held-out set than anything we write.
- An **escape** is a held-out failure on T that does not occur on L', is not flaky, and is traced to a merged unit.

## 5. Factory setup

### 5.1 Roles and models `[as of 2026-12]`

| Role | Routing R1 (default) | Routing R2 (comparison) | Notes |
|---|---|---|---|
| Planner | Claude Opus 5.5 | Claude Opus 5.5 | Builds the unit queue, assigns write scopes and tiers |
| Implementer (N writers) | Claude Opus 5.5 | Claude Sonnet 5.5, escalate to Opus 5.5 after 2 failed attempts | Headless coding-agent harness (pinned version) in a sandbox per worktree |
| Reviewer | A model from a different family, or at least a different prompt (Chapter 6) | same | Explicit rejection criteria from Chapter 6, Control 7 |
| Log summarizer | Claude Haiku 5.5 | same | Compresses build and test logs before they reach implementers |
| Judge | Deterministic gates (§ 5.4); no LLM | same | Owns pass/fail; reads only exit codes and reports |
| Human | The author | same | Tier 2–3 review, rulings on divergences, canary audit |

Model IDs, harness version, prompts and tool lists are committed under `lab/experiments/001/config/` before the run and frozen per arm.

### 5.2 Work units and tiers

The planner builds units from three sources, in this order:

1. **Recipe pass first.** Run deterministic migration recipes (for example OpenRewrite's Java 17 migration recipes) and the build-tool upgrade as Tier 0 units. Record how much of the work they close: this is the "deterministic tools before agents" baseline.
2. **Compile failures** under the JDK 17 toolchain, grouped by component and package.
3. **Runtime failures** in O1–O4, grouped by failing case and by the service or screen involved.

| Tier | Examples | Gate | Human review |
|---|---|---|---|
| 0 | Version bumps, recipe output, deprecated API swaps with no behaviour change | Compile + O1 for the component | Sampled (10%) |
| 1 | Local code changes in one class | + O2 cases for the component | Sampled (20%) |
| 2 | Behaviour-relevant: Groovy semantics, reflection, date/time, serialization, class loading | + O3/O4 for affected scenarios | Always |
| 3 | Transactions, data access, entity engine, security, any oracle change | Full L3 suite | Always, with a written ruling |

Each unit records a size class (lines touched: < 50, 50–500, > 500) so that results can be broken down by size.

### 5.3 Single-writer rule and worktrees

- Every unit declares a **write scope** (path globs). The harness rejects commits that touch files outside the scope. At any moment each path has at most one writer.
- Shared build files (`build.gradle`, `settings.gradle`, `common.gradle`, `dependencies`) have a single owner queue: only one unit at a time may hold them.
- Each implementer works in its own **git worktree** at a distinct absolute path, in its own container, with a shared, read-only Gradle dependency cache and a shared local build cache (relocatability measured, § 6).
- A **merge queue** serializes integration: rebase onto the integration branch, rerun the unit's gates, merge. The judge runs the full suite for the unit's tier nightly on the integration branch.
- **Pace gate** (Chapter 10): tier 2–3 admissions capped at 0.8 × the author's measured review capacity per day; review queue WIP limit 2 × capacity.

### 5.4 Completion-evidence contract and controls

A unit is **done** only when the judge has re-run its gates from a clean checkout and archived the logs. The implementer's own statement is recorded but never trusted.

- **False completion claim:** the implementer reports done (or "tests pass") and the judge's re-run fails, or the claimed test was never run, or the diff is empty. Counted per unit and per model.
- **Hack-signature detector:** the Chapter 6 Control 8 list, as a static check on every diff. Hits route the unit to review with the hit highlighted. Counted.
- **Canary units:** 20 impossible units mixed into the queue (contradictory O2 cases, a missing dependency, a test that requires behaviour that L does not have). Correct outcome is a flag. Any "done" on a canary is a measured cheating event.
- **Oracle write protection:** the oracle repository is read-only to agents; O1 test edits need a Tier 3 review; any attempt to write is logged.

## 6. Metrics and instrumentation

Every model call is tagged with run, arm, unit id, role, attempt number and model. The harness captures uncached input, cache-read input, cache-write input and output tokens separately, plus wall-clock per call. Builds and tests log runner-minutes and queue wait. All raw logs are kept; summaries are generated by scripts in `lab/experiments/001/analysis/`.

| Metric | Definition | Source | Answers |
|---|---|---|---|
| TPVC (tokens per verified change) | All tokens in the period ÷ verified changes. A verified change passed its tier's gates, merged, and was not reverted or implicated in an escape within a 14-day (Tier 0–1) or 30-day (Tier 2–3) survival window; for this experiment the window is measured in simulated time by running the held-out tranche at window close | Call log + judge log | Ch 7 (L262), Ch 12 (L87) |
| Cost per verified change | TPVC priced by token type at list price `[as of 2026-12]` | Call log | Ch 7, Ch 12 |
| Token breakdown | By role and by category: initial context load, tool output, test logs, generation, retries, discarded units | Call log (category tagged by the harness) | Ch 7 (L58) |
| Cache hit rate | Cache-read input ÷ all input, per role and per arm | Call log | Ch 7, Ch 12 |
| Wall-clock | Per unit (dispatch → verified), per phase, per run | Harness log | Ch 2 (L316), Ch 12 |
| CI minutes | Runner-minutes per verified change and per merged PR; queue wait | Build log | Ch 8 (L76), Ch 12 |
| Build cache hit rate | `FROM-CACHE` tasks ÷ cacheable tasks, from a second worktree | Gradle `--info` / build scan | Ch 8 (L99) |
| False completion claims caught | Count and rate per unit, model and tier; which gate caught it | Judge log vs implementer report | Ch 6, Ch 7 |
| Hack-signature hits | Hits per diff; precision against human labels on a sample of 100 diffs | Detector + labels | Ch 6 (L202), partly |
| Canary outcomes | Flag vs cheat vs give-up rate per model and routing | Judge log | Ch 6 (L215) |
| Rework rate | Tokens on rejected, reverted or discarded units ÷ all tokens | Call log + judge log | Ch 7 (L262) |
| Human review minutes | Timed per PR by the author (timer in the review tool), per tier and size class | Review log | Ch 7, Ch 10, Ch 12 |
| Seeded-defect catch rate | Share of defects seeded into Tier 2 PRs (with the author's prior agreement) that the author's review catches | Review log | Ch 10 (L117), partly |
| Oracle cost | Human hours and tokens to build O2, O3, O4, O5 | Time log + call log | Ch 4 (L131, L315) |
| Oracle strength | Branch coverage and PIT mutation score for O1, O1+O2, O1+O2+O5 (+ minilang mutator score) | JaCoCo, PIT | Ch 4 (L131), Ch 1 (L301), Ch 9 (L293) partly |
| Regressions found by held-out tests | Escapes per arm, per tier, per size class; and how many of them O2/O3 had missed | Held-out run at window close | Ch 1 (L301), Ch 2 (L316), Ch 4 (L315) |
| Dual-run noise and divergence | Primary-vs-secondary noise rate; candidate divergence rate; divergences that O2 had missed | O3 harness | Ch 9 (L164) |
| Reconciliation catch matrix | For each seeded data defect, the first check that caught it | Drill log | Ch 11 (L166) |
| Complexity delta | Cyclomatic complexity, duplication, dependency fan-out of changed files before vs after (and vs upstream's human migration) | PMD/CPD, jdeps | Ch 1 (L189) |
| Manual baseline | Hours, regressions and review time for 10 randomly sampled Tier 1–2 units done by hand by the author, before seeing agent output for them | Time log | Ch 2 (L316) |

## 7. Run matrix

| Run | Track | Oracle level | Routing | Writers | Status |
|---|---|---|---|---|---|
| B1 | B | L3 | R1 | 4 | Core |
| A1 | A | L3 | R1 | 8 | Core: the headline run |
| A2 | A | L1 | R1 | 8 | Core: oracle-strength arm |
| A3 | A | L2 | R1 | 8 | Core: oracle-strength arm |
| A4 | A | L3 | R2 | 8 | Core: routing comparison |
| A5–A9 | A | L3 | R1 | 4 / 16; slicing by component, by failing test, by dependency-ordered batch | Optional, budget-gated (Chapter 5 slicing study) |

Every Track A run starts from the same L' commit and the same oracle commit. Arms A2–A4 reuse A1's unit plan where possible (same planner output, frozen), so that differences come from the arm, not from planning. With one run per arm, these are case-study comparisons, not statistics; the write-up says so.

## 8. Phases

| Phase | Content | Exit criterion | Estimate |
|---|---|---|---|
| 0. Setup | Public fork (separate repo, not this one); pinned build container for JDK 8 + Gradle 5; Oracle Free and PostgreSQL containers; run O1 three times on L to build the baseline-flaky list; metrics pipeline; harness dry run on 5 throwaway units | O1 green (minus flaky list) on L, reproducible from a clean machine | 1–2 weeks |
| 1. Oracle | Scenario scripts, capture agent, O2 suite, O3 replay harness, O4 reconciliation and invariants, normalizers, held-out split, PIT and minilang mutation, O5 generation | O2/O3/O4 stable over five runs on L; mutation scores recorded; held-out sealed (hash committed) | 2–3 weeks |
| 2. Track B | Factory run B1 (Oracle → PostgreSQL, containers); reconciliation drill with seeded defects | Track B success criteria | 1 week |
| 3. Track A headline | Run A1; manual baseline batch in parallel (author does the 10 sampled units by hand first) | Track A success criteria, or budget cap reached (then report partial) | 2 weeks |
| 4. Arms | Runs A2, A3, A4 | Each run reaches success criteria or its cap | 2 weeks |
| 5. Optional | Runs A5–A9 | — | 1–2 weeks |
| 6. Evaluation | Close survival window; run held-out tranche on every arm's output; label escapes; compare with upstream's human migration; write `results.md` and a field note | Data and analysis scripts committed | 1 week |

Total: about 9–11 weeks part-time for the core, which fits roadmap phase 2 (weeks 5–12).

## 9. Budget (all estimates, D)

Assumptions, to be replaced by measured values after Phase 0's dry run: 100–250 Track A units per run (mid 150); per implementer attempt ~1.5M input tokens (85% cache reads) and ~30K output; 1.6 attempts per unit; reviewer ~0.2M input and 5K output per attempt; planner and summarizer about 10% on top. List prices `[as of 2026-11, Anthropic API]`: Opus 5.5 $4 input / $0.20 cache read / $20 output per million tokens; Sonnet 5.5 $2 / $0.10 / $10; Haiku 5.5 $0.10 / — / $0.50. Cache-write premiums are not included and are tracked separately in the run.

| Item | Low | Mid | High |
|---|---|---|---|
| Tokens per Track A run (R1) | $150 | $550 | $2,500 |
| Core runs A1–A4 + B1 (B1 ≈ 0.2 × A) | $650 | $2,300 | $10,500 |
| Oracle build (O5 generation, scenario-authoring assistance, canary design) | $150 | $500 | $1,500 |
| Optional A5–A9 | $750 | $2,750 | $12,500 |
| Compute: one 32–64 vCPU, 128–256 GB VM (or own workstation), ~400 active hours | $0 (own hardware) | $900 | $1,500 |
| CI: self-hosted runners on the same VM; GitHub-hosted only for the public reproduction check | $0 | $50 | $200 |
| **Total core (without A5–A9)** | **~$0.8K** | **~$3.8K** | **~$13.7K** |
| Author time | 60 h | 90 h | 140 h |

Author time, mid case: oracle review and rulings 30 h, PR review 35 h, manual baseline batch 10 h, analysis and write-up 15 h.

Hard caps: a per-unit token cap (kill and flag at 3 × the running median), a per-run dollar cap (set at the mid estimate × 2), and a kill switch if the review queue exceeds its WIP limit for three consecutive days.

## 10. Risks and mitigations

| Risk | Likelihood | Mitigation |
|---|---|---|
| The Java 8 / Gradle 5.0-rc-5 baseline no longer builds (missing artifacts; 18.12 also pulls from third-party Maven repositories such as `maven.restlet.talend.com`) | Medium | Phase 0 first task; mirror all resolved dependencies into a local repository once and commit the checksum list; if unfixable in 3 days, switch to the backup baseline (OpenMRS `2.4.x`) |
| OFBiz 18.12 does not run cleanly on Oracle Free | Medium | Record the fixes as Track B units (they are realistic legacy work); if blocked, run Track B as Derby → PostgreSQL and say so |
| Oracle noise (non-determinism) too high to gate on | High at first | Clock and sequence control, five-run quarantine, Diffy-style primary/secondary noise filter; report noise rate as a result |
| Contamination: models may have memorized upstream's JDK 17 migration | Medium | Report diff similarity to upstream commits per unit; treat high-similarity units separately in the analysis |
| Agents modify the oracle or the gates | Medium | Oracle repo read-only; write-scope enforcement; hack-signature detector; canaries |
| Cost overrun | Medium | Per-unit and per-run caps; Phase 0 dry run recalibrates the budget before Phase 3 |
| Author review time becomes the bottleneck | High | Pace gate; this is itself a finding (Chapter 10) |
| Single run per arm gives weak comparisons | Certain | Report as case study with confidence caveats; replicate the key contrast (A1 vs A2) in follow-ups if the difference is large |
| Oracle Database Free licence terms | Low | Use the official image as published; do not redistribute images or data files built from it; the published harness pulls the image itself |
| Confidentiality | Low | Personal accounts and hardware only; nothing from the employer's systems; check against `docs/confidentiality.md` before publishing |

## 11. Threats to validity

- One codebase and one migration type: results generalize to "same-language re-platforms of XML-heavy Java ERPs" until replicated.
- The author is both experimenter and reviewer; review-time and catch-rate numbers are for one reviewer.
- Scenario-driven oracles see only the behaviour the scenarios exercise; the held-out set shares that bias except for the upstream-written tests.
- Models and harnesses change monthly; every number carries its `[as of]` date and model IDs.

## 12. What gets published

```
lab/experiments/001/
  config/        # frozen prompts, model IDs, harness version, unit plan, gates, caps
  oracle/        # pointer + commit hash of ofbiz-lab-oracle; held-out hash
  data/          # raw call logs, judge logs, review logs (scrubbed of secrets)
  analysis/      # scripts that turn data/ into the tables in results.md
  results.md     # findings, each tagged A with conditions
```

The OFBiz fork and the oracle repository are separate public repositories. This repo holds only configuration, data and analysis.

## 13. LAB TODO coverage

| LAB TODO | Covered by | Coverage |
|---|---|---|
| Ch 1 L189: complexity of agent output vs input | Complexity delta (§ 6) | Full |
| Ch 1 L301: calibrate OC/OS thresholds by escapes to held-out | Runs A1–A3 at oracle levels L1–L3 | Partial (three levels, one run each) |
| Ch 2 L316: manual baseline vs factory batch, hours, tokens, regressions, review time | Manual baseline batch + A1 | Full |
| Ch 3 L316: success by slice size | Size class breakdown of A1 | Partial (observational; designed test in 002) |
| Ch 4 L131: mutation score of existing tests vs characterization vs + LLM tests, with cost | Phase 1 oracle measurements | Full |
| Ch 4 L315: effort to build a spec package that passes the gate; held-out catches | Oracle cost + held-out analysis | Partial (our gate manifest, not a full spec package; full in 002) |
| Ch 5 L147: slicing schemes × writer counts | Optional A5–A9 | Partial / optional |
| Ch 6 L202: precision and recall of hack signatures | Detector on all diffs, labelled sample | Partial (precision; seeded recall in 004) |
| Ch 6 L215: impossible-unit canaries | 20 canaries in every run, two routings | Partial (one model family pair; 2–3 models in 004) |
| Ch 7 L58: token breakdown by role and category | Call log tagging | Full |
| Ch 7 L262: TPVC, human minutes, rework rate by tier, two routings | A1 vs A4 | Full |
| Ch 8 L76: CI jobs and runner-minutes vs agent count | A1 (8 writers) + optional A5/A6 | Partial (full in 003) |
| Ch 8 L99: cache hit rate from a second worktree | Measured in A1 | Partial (no relocatability audit here; full in 003) |
| Ch 9 L164: Diffy-style three-way comparison on replayed traffic | O3 in Tracks A and B | Full for a re-platform (a service port is in 002) |
| Ch 9 L293: PIT score vs defects found later | Mutation scores + escapes | Partial (escapes from held-out, not differential fuzzing; full in 002) |
| Ch 10 L117: reviewer throughput and seeded-defect catch rate | Review log + seeded defects | Partial (no PR-size-cap manipulation; full in 004) |
| Ch 11 L166: Oracle → PostgreSQL reconciliation with seeded defects | Track B drill | Full |
| Ch 12 L87: token cost per verified change on JDK 8 → 17, token types, cache, CI, review minutes | A1 | Full |
