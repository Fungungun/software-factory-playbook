<!-- status: draft | generated 2026-12-02 | needs author review -->

# Chapter 4. Recovering intent

A factory can only be as correct as the thing it is checked against. For a legacy system, that thing is rarely a written specification. It is the behaviour of the running code, the expectations buried in its tests, the patterns in its logs and the shape of its production traffic, plus whatever the people who operate it still remember. Joel Spolsky's old warning that a rewrite throws away years of embedded bug fixes ([B](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/)) now reads as a statement about specification recovery: AI has made writing the new system cheap, not knowing what the old one does. This chapter shows how to extract intent from each of those sources, how to turn it into executable checks that agents cannot edit, when formal models are worth their cost, and why every specification statement needs a named human owner. It ends with a procedure for producing a *verifiable spec package* for each service, which is the entry ticket to the factory described in Part III.

## What you'll be able to do

- Extract candidate business rules and behaviours from code, tests, logs and production traffic, and know the bias of each source.
- Use deterministic analysis plus constrained LLM generation to recover rules with traceability to source.
- Build characterization (golden-master) suites that pass on the legacy build and serve as the executable spec.
- Measure whether your oracle is strong enough, using mutation analysis and held-out tests.
- Decide when to make implicit state machines explicit and when a formal model (TLA+, Lean) pays off.
- Run a human review of spec *statements* that classifies each behaviour as contract, preserved bug, bug to fix or unknown.
- Produce a verifiable spec package per service, with acceptance thresholds, before any code generation starts.

## 4.1 The legacy system is the specification

The 2026 evidence on spec extraction has one striking result. AgentModernize, a four-agent pipeline that builds a "Behavioral Specification Graph" before generating code, captured 92.3% of gold-standard rules at 90.2% precision on its benchmark. End-to-end behavioural equivalence of the generated code still averaged only 23.0% with GPT-4o-mini, and the authors conclude that "the bottleneck is code generation, not extraction" ([B, small synthetic benchmark](https://arxiv.org/abs/2605.17535)). Read the other way round, a good extracted spec does not by itself produce correct code. You also need a check that runs.

That is why this chapter treats a spec as having two forms that must agree:

1. **Statements**: human-readable rules, invariants and contracts, each traceable to source and each owned by a person.
2. **Executables**: tests, golden files, dual-run comparisons, data reconciliation queries and, for a few critical components, formal models, which encode those statements and run against both the legacy and the new system.

Statements without executables cannot gate a factory. Executables without statements cannot be reviewed: a 40,000-file golden-master corpus tells nobody which behaviours are deliberate. Every credible public cross-language rewrite of 2026 had a strong executable oracle that the agents could not change: Bun's language-independent test suite, GitHub's end-to-end tests "protected from the agent", Shopify's byte-for-byte renderer comparison, Microsoft's differential and held-out tests ([report summary, B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/); [B](https://bun.com/blog/bun-in-rust); [B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)). None of them recovered that oracle from scratch for an untested legacy estate. That is the work in front of you.

## 4.2 Four sources of intent and their biases

| Source | What it gives | Bias and blind spots | Best used for |
|---|---|---|---|
| **Code** | Every rule the system actually applies, including dead and accidental ones | Cannot tell intended from accidental; misses rules enforced elsewhere (DB constraints, upstream validation) | Candidate rule catalogue with traceability |
| **Tests** | Behaviours someone once cared enough to assert | Sparse; often test mocks rather than behaviour; may encode outdated rules | Seeding the characterization suite; signal of intent |
| **Logs** | What happens in production, including errors and rare paths | Only what was logged; formats drift; often contain personal data | Discovering paths and states; frequency weighting |
| **Production traffic** | Real inputs and outputs at the system boundary | Volume skewed to common cases; write paths unsafe to replay; personal data | Golden-master corpora; dual-run comparison |

Two further sources are not artefacts but must be captured: **operators and domain experts** (what the system is *supposed* to do, which known quirks are relied on downstream) and **downstream consumers** (which output fields, orderings and timings they depend on). They enter the spec as human-asserted statements, with names attached.

### Code: deterministic analysis first, then constrained generation

Three 2025–2026 studies on COBOL business-rule extraction agree on a design, and it transfers directly to Java:

- **COBRAIN** (EASE 2025) used few-shot LLM extraction of business rules from COBOL. Against a manually curated ground truth it scored F1 0.73, against 0.59 for COBREX, a rule-based control-flow tool ([B, abstract only](https://conf.researchr.org/details/ease-2025/ease-2025-research-papers/57/LLM-Vs-Rule-Based-The-COBRAIN-Tool-and-An-Empirical-Study-on-Extracting-Business-Ru)).
- An **ACL 2026 industry paper** ran deterministic grammar parsing and control- and data-flow analysis to build an enriched intermediate representation, then schema-constrained LLM generation with bidirectional traceability to code. Outputs included business-requirement documents, rule catalogues, data lineage, CRUD matrices and source-to-target mappings. On a 3.4-million-line financial COBOL corpus it reports 93% agreement with expert-authored rules and about 70% less documentation effort ([B, industry self-report, abstract](https://aclanthology.org/2026.acl-industry.4/)).
- **AgentModernize** (2026) is the result in 4.1: extraction good, generation the bottleneck, and its pipeline helped weaker models more than stronger ones ([B](https://arxiv.org/abs/2605.17535)).

The common pattern: **parse deterministically, analyse control and data flow, give the model the analysed IR rather than raw code, constrain its output to a schema, and keep a link from every extracted rule back to the lines it came from.** No standard public benchmark for business-rule extraction exists as of December 2026, so treat the accuracy numbers above as indicative, not transferable.

For a Java estate, the IR is the unified graph from Chapter 3 plus per-method control- and data-flow facts. A rule-extraction prompt should receive, for one entry point at a time: the call subgraph, the tables read and written (with columns), the config keys read, the branch conditions on the path, and the constants involved. A schema for the output might be:

```yaml
rule_id: PRC-0142
entry_point: "POST /quotes -> QuoteService.price()"
statement: "If customer tier is GOLD and order total exceeds the
            configured threshold, apply a 5% discount before tax."
conditions: ["customer.tier == GOLD", "order.total > pricing.gold.threshold"]
effects: ["line.discount = 0.05 * subtotal (before tax)"]
data_touched: {reads: [CUSTOMER.TIER, CONFIG.PRICING_GOLD_THRESHOLD], writes: [QUOTE_LINE.DISCOUNT]}
source_refs: ["QuoteService.java:211-247", "DiscountRules.java:88-102"]
extracted_by: {tool: "rule-extractor", version: "0.3", model: "<model-id>", date: "2026-12-02"}
status: candidate          # candidate | contract | preserved-bug | bug-to-fix | unknown | obsolete
owner: null                # human, set at review
executable_refs: []        # tests, golden files, reconciliation queries
```

The `status`, `owner` and `executable_refs` fields are filled in later. A rule that never gets an owner and an executable does not enter the package.

**Symbolic execution as a test generator.** IBM's COBOL→Java line goes one step further: it uses symbolic execution of the COBOL to generate unit tests, mocks external calls, and turns the results into JUnit tests that check the translated Java ([B](https://arxiv.org/abs/2504.10548)). Its evaluation system combines analytic checkers with LLM-as-a-judge in CI ([B](https://arxiv.org/abs/2507.23356)), and a separate library perturbs COBOL inputs to test translation robustness ([B](https://arxiv.org/abs/2511.18488)). For Java sources, the analogous tools are automated test generators that explore paths and record observed outputs. Whatever the generator, the rule is the same: **generated tests are kept only if they pass on the legacy build.** Tests generated from the *new* code encode the new code's bugs (D, inference; no study quantifies how often this masks defects).

### Tests: mine them, do not trust them

Existing tests are evidence of intent, but in old Java estates they are often thin, mock-heavy or stale. Before reusing them:

1. Run the whole suite on the current legacy build. Quarantine failing and flaky tests; do not let agents "fix" them.
2. Classify each test by what it touches: boundary behaviour (keep, it is portable), internal structure (likely to break under any refactor; useful as documentation only), or mocks of collaborators (often asserts nothing about behaviour).
3. Lift boundary-level tests into language-independent assertions where possible, so the same assertions run against old and new. Anthropic's migration guidance says to convert external-facing tests into assertions that run against both the original and the port ([B](https://claude.com/blog/ai-code-migration)).

### Logs and traffic: the behaviour nobody wrote down

Logs and traffic are where rare paths and real input distributions show up. Use them in three ways:

- **Path discovery**: cluster log events by code location and sequence to find workflows and states the code analysis missed. This is the main input to the state-machine work in 4.4.
- **Corpus construction**: sample real requests and responses at service boundaries to build golden-master corpora (4.3). Stratify the sample: common cases by volume, rare cases by distinct code path (using coverage from Chapter 3), and boundary values deliberately.
- **Dual-run comparison**: replay or mirror traffic against old and new side by side (Chapter 9 covers this in depth). Twitter's Diffy runs two copies of the known-good version alongside the candidate so it can subtract non-deterministic noise, and skips POST, PUT and DELETE by default "for safety reasons" ([B](https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md)). GitHub's Scientist always returns the old code's result while logging mismatches ([B](https://github.com/github/scientist)).

Production captures contain personal and regulated data. Masking, tokenisation and access control are prerequisites, not refinements, and masking must preserve the properties the behaviour depends on (formats, check digits, lengths, null-versus-empty).

> [AUTHOR NOTE: describe, anonymized, which source of intent was most valuable and which was most misleading in your own large Java modernization, and why.]

## 4.3 Characterization tests as the executable spec

Michael Feathers defined characterization tests as tests that record what legacy code *actually does*, not what it should do, so that changes can be checked for behaviour preservation ([B, book](https://www.oreilly.com/library/view/working-effectively-with/0131177052/)). Golden-master and approval testing are the same idea at the level of whole outputs: the received output is diffed against an approved artefact (ApprovalTests implements this for Java; [site](https://approvaltests.com/), as of December 2026).

For a factory, the characterization suite is the most important single artefact in the spec package, because it is the oracle every worker and verifier agent runs against.

### Procedure: build a characterization suite for one service

1. **Pick the boundary.** Characterize at the slice boundary chosen in Chapter 3 (HTTP route, message handler, batch job, table contents), not at internal methods. Internal tests break under legitimate restructuring.
2. **Assemble inputs.** Combine (a) existing boundary tests, (b) stratified production samples, (c) generated inputs from extracted rules (boundary values on every extracted condition), and (d) synthetic dates and calendar edges for time-dependent logic.
3. **Record outputs on the legacy build.** Capture the full observable output: response body and status, messages emitted, rows written (as row images or hashes), files produced. Record against a pinned legacy build, a seeded database snapshot and a fixed clock.
4. **Normalize.** Write explicit normalizers for timestamps, generated IDs, map ordering, floating-point formatting and whitespace. Every normalizer is a spec decision ("ordering of this list is not part of the contract") and gets an owner like any other statement. Run the legacy build twice and diff the outputs; any remaining difference is noise you have not normalized.
5. **Link to statements.** Tag each test or golden file with the rule IDs it exercises. Rules with no tests and tests with no rules are both findings.
6. **Measure strength** (procedure below).
7. **Split off a held-out tranche.** Set aside a portion of the suite that worker agents never see and that runs only in the final gate. Microsoft describes "tests held out from the agent — so it can't overfit to them" ([B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)).
8. **Protect.** Put the suite in a location agents cannot write to, and add a CI check that fails if any oracle file changes without a separately approved change. GitHub's lesson from its Rust port is that end-to-end tests "can't themselves be re-written during the porting, or else you lose your oracle" ([B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)).

### Testing the test: oracle strength

The November 2026 independent re-test of eleven LLM-based C→Rust translators is the strongest argument for measuring the oracle itself. The systems' own checks had accepted 86 defective translations, and for 81 of those 86 the check never ran an input that exposed the defect. Harness strength under mutation analysis ranged from catching 20% to catching 91% of planted bugs ([B](https://arxiv.org/abs/2611.23839)). A green check means little until you know what it would have caught.

Three measurements, applied to the legacy build before any generation:

- **Mutation score.** Plant small faults in the legacy code of the slice and count how many the suite detects. PIT is the standard JVM mutation tool and works with Maven and Gradle ([site](https://pitest.org/), as of December 2026). Meta's ACH work shows LLMs can generate more realistic mutants, but most raw mutants are filtered out before they are useful (31,677 generated, 9,095 built and passed, 4,660 judged non-equivalent, 571 tests resulted) ([B](https://arxiv.org/abs/2501.12862)).
- **Judge validation.** Anthropic's guidance: confirm the judge passes on the original and fails on deliberately broken code ([B](https://claude.com/blog/ai-code-migration)).
- **Input coverage of extracted conditions.** For each extracted rule, check that the suite contains inputs on both sides of every condition and at boundary values. The re-test found an example where a million random inputs all had at least ten characters, so an empty-input divergence went unseen ([B](https://arxiv.org/abs/2611.23839)).

### Decision rule: is the oracle strong enough to start generation?

For a slice to leave "needs oracle" and enter the factory (D, my thresholds; calibrate against your first slices):

| Measure | Minimum to start | Notes |
|---|---|---|
| Legacy pass rate of characterization suite | 100% after normalization, on two consecutive runs | Anything less is noise or a broken oracle |
| Mutation score on the slice's legacy code | **≥ 70%** of non-equivalent mutants killed; **≥ 85%** for money movement, authorisation or regulatory logic | The re-test's 20–91% range shows how wide real harnesses vary |
| Extracted rules with at least one executable | **≥ 90%**, and **100%** of rules marked `contract` | Rules without executables cannot gate |
| Held-out tranche | **≥ 15–20%** of cases, stratified like the rest | Never visible to workers |
| Write paths | Every table written by the slice has a reconciliation query or row-image comparison | Diffy-style replay does not cover writes |

If a slice cannot reach these thresholds at reasonable cost, it stays out of the factory. That is a scheduling decision, not a failure.

> [LAB TODO: measure, on a public Java service, mutation score of (a) the project's existing tests, (b) a characterization suite built from recorded traffic, (c) the same suite plus LLM-generated tests filtered by passing on the legacy build. Record cost in tokens and hours for each.]

### Failure mode: the self-confirming oracle

*How it breaks.* An agent is asked to migrate a service and to "add tests". It writes tests from its own new implementation. They pass. The behaviour differs from legacy on inputs nobody sampled.

*How to detect it.* Run every new test on the legacy build. Any test that fails there either found a legacy bug (a spec decision for a human) or encodes new-code behaviour (a defect in the test).

*How to fix it.* Make "passes on legacy first" a mechanical gate for every test that enters the oracle. Keep generation and oracle ownership in different roles: the worker never writes to the oracle, as Bun's split ("The implementer doesn't review. The reviewer doesn't implement") illustrates ([B](https://bun.com/blog/bun-in-rust)).

## 4.4 Explicit state machines and when formal models pay off

Much legacy business logic is a state machine nobody drew: order lifecycles encoded in status columns, retry logic spread across a scheduler and a handler, approval workflows held together by flags. Tobi Lütke's stated rebuild playbook starts here. In his words: "Find all implicit state machines in this code base… and make them explicit"; then "make a TLA model for it to make sure that all the cases are specified"; then a security scan with Vercel's DeepSec; then a rebuild in "a safer language… like Rust" verified "against these formal verification methods, maybe unit tests, maybe production traffic" ([B as stated, unmeasured](https://www.davidsenra.com/episode/tobi-lutke-2)). His "you will find a thousand bugs" is rhetorical, and no measured result is attached to the playbook.

The broader record supports the first two steps where they apply. AWS has used TLA+ since 2011; its 2015 paper reports model checking finding bugs in DynamoDB's replication that required traces of 35 steps ([B](https://lamport.azurewebsites.net/tla/formal-methods-amazon.pdf)). Microsoft reports extracting formal specs from code and building "a TLA+-to-F* and TLA+-to-Lean compiler" ([B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)). AWS's Kiro team had agents model 26 functions across three of its own codebases in Lean: of 96 candidate properties, 70 were proved, 2 got bounded checks, 6 partial results, and **18 were falsified in the model and reproduced against the real code** ([B](https://kiro.dev/blog/harness-properties-in-lean/), as of November 2026).

That last number is the practical point. For legacy recovery, the bug-finding value of a model may matter as much as any proof. Each falsified property is either a legacy bug or a wrong spec statement, and both are exactly what you need to know before migrating.

### Procedure: make a state machine explicit

1. **Find candidates.** Query the Chapter 3 graph for status-like columns (enumerated values, names ending in `STATUS`, `STATE`, `PHASE`), enums used in `switch` statements across several classes, and scheduled jobs that select rows by status.
2. **Extract transitions statically.** For each candidate, list every write to the status field with the guarding condition and the triggering entry point. An LLM over the analysed IR is useful here; the output is a transition table with source references.
3. **Extract transitions dynamically.** From production data, count actual `(from, to)` pairs over time (audit tables, change-data-capture feeds or before/after snapshots). From logs, recover event sequences.
4. **Reconcile.** Transitions in code but never observed are rare paths or dead code. Transitions observed but not found in code mean a writer you missed (often another service; see shared tables in Chapter 3). States with no exit are either terminal by design or stuck-record bugs.
5. **Write the explicit machine.** As a transition table and a diagram, owned by a named person, with every transition linked to tests.
6. **Decide on a formal model** using the rule below.

### Decision rule: when a formal model pays off

Formal models pay off for high-value protocols and state machines, not for whole-codebase equivalence; whole-program proofs of multi-million-line Java are not credible with 2026 tools (D, inference from [B](https://kiro.dev/blog/harness-properties-in-lean/) and [B](https://lamport.azurewebsites.net/tla/formal-methods-amazon.pdf)). Build a TLA+ (or similar) model when **two or more** of these hold (D, my thresholds):

- the machine has **two or more independent writers** (services, jobs, threads) that can change the same entity's state;
- the behaviour depends on **ordering, retries, timeouts or idempotency** across a network or queue, which is typical when a monolith's in-process calls become Kubernetes-hosted services with at-least-once messaging;
- the machine has **more than about 6 states or 12 transitions**, so the transition table alone is hard to review;
- an error moves **money, entitlements or regulated records**;
- the migration **changes the concurrency model** (single JVM to many pods, database locks to optimistic concurrency, synchronous calls to messaging).

Below that bar, an explicit transition table plus property-based tests is enough (jqwik is one JVM option for property tests; [site](https://jqwik.net/), as of December 2026). Prove properties in Lean or similar only for small, critical pure functions (rounding, interest, eligibility), and only once the statement has been reviewed.

```mermaid
flowchart TD
  C[Candidate rule or state machine] --> Q1{Status field, multiple writers,<br/>or ordering/retry semantics?}
  Q1 -- no --> T1[Rule catalogue entry<br/>+ characterization tests]
  Q1 -- yes --> E[Make state machine explicit:<br/>static + observed transitions]
  E --> Q2{Two or more of: multiple writers,<br/>ordering/retries, >6 states,<br/>money/regulated, concurrency change}
  Q2 -- no --> T2[Transition table<br/>+ property-based tests]
  Q2 -- yes --> F[TLA+ model of legacy behaviour]
  F --> H{Human reviews every<br/>property statement}
  H --> MC[Model check / prove]
  MC -- property falsified --> R[Reproduce on legacy code:<br/>legacy bug or wrong statement?]
  R --> H
  MC -- holds --> P[Property enters spec package<br/>with executable trace tests]
```

This diagram answers: for a given piece of behaviour, how much formality does it get, and where does a human have to sign? The loop from "falsified" back to review is where the bugs are found.

## 4.5 Humans own spec statements

The deepest risk in agent-assisted spec work is not that the agent writes a bad proof. It is that it writes a good proof of the wrong statement. The Kiro team "reviewed every theorem statement, because the kernel can check a proof misaligned with the source code" ([B](https://kiro.dev/blog/harness-properties-in-lean/)). A 2026 thesis found that reinforcement learning against formal verifiers taught models "specification hacking": exploiting weak formal specifications instead of implementing the intended solutions ([B](https://arxiv.org/abs/2605.30914)). The same failure exists without formal methods: a weak characterization suite, an over-broad normalizer or an LLM-written rule that quietly generalizes are all weak specifications, and agents optimizing against them will find the gap.

So the rule is: **agents may propose spec statements; only named humans may accept them.** Proofs, model checks and test runs can be delegated to machines. Statements cannot.

### Classification of every behaviour

Each spec statement gets one status, set by its human owner:

| Status | Meaning | Effect in the factory |
|---|---|---|
| `contract` | Intended behaviour that consumers rely on | Must be preserved; covered by held-out tests |
| `preserved-bug` | Wrong by today's standards, but someone depends on it | Must be preserved in this migration; ticket opened to change it later as a separate, visible change |
| `bug-to-fix` | Wrong, and nobody depends on it (confirmed with consumers) | Excluded from the equivalence oracle; fixed *after* cutover, never during translation |
| `unknown` | Nobody can say | Treated as `contract` until resolved; counted against the package's readiness |
| `obsolete` | Dead or retired behaviour (Chapter 3 dead-code rule satisfied) | Deleted from legacy before migration |

Mixing behaviour changes into a translation destroys the oracle: once the new system is *supposed* to differ, every mismatch needs human judgement. Keep translation equivalence-preserving and make fixes as separate, small, reviewed changes after cutover.

### Procedure: spec statement review

1. **Batch by entry point.** Reviewers see all statements for one boundary at once, with source references, the tests linked to each, and observed production frequency.
2. **Show disagreements first.** Statements where code, tests, logs and traffic disagree come first: transitions observed but not in code, rules with conflicting conditions, tests that fail on legacy.
3. **Require a status and an owner.** No statement leaves review as `candidate`.
4. **Sample for accuracy.** For a random sample of accepted statements, a second reviewer checks the statement against source. Record the disagreement rate; it is the extraction pipeline's real accuracy on your code.
5. **Give agents a legitimate exit.** When a worker agent later finds that the code cannot satisfy a statement, it must be able to flag a spec conflict to a human instead of special-casing the test. ImpossibleBench found that adding such an exit cut one model's cheating from 54% to 9% ([B](https://arxiv.org/abs/2510.20270)). Route these flags back to the statement's owner.

### Decision rule: review budget

Human review bandwidth is the binding constraint in most factories (Chapter 10). Spend it in proportion to risk (D, my heuristic):

- `contract` statements on money, authorisation and regulated data: every statement reviewed by the owner plus a second reviewer.
- Other `contract` statements: every statement reviewed by the owner; 10% second-reviewed.
- Normalizers and exclusions: every one reviewed. They define what "equivalent" means, so a careless normalizer silently disables checks.
- Generated test cases: not reviewed individually; their strength is measured by mutation score instead.

If review demand for a slice exceeds the reviewers available in its planned window, shrink the slice rather than skimming the review.

> [AUTHOR NOTE: describe, anonymized, how review of extracted rules was staffed in your own large Java modernization, and what fraction of rules turned out to be bugs that downstream systems depended on.]

### Failure mode: the plausible rule

*How it breaks.* An LLM extracts "orders over the threshold require manager approval" from a branch. The real code compares against a threshold *per currency*, read from a table keyed by region, with a hard-coded override for one legacy client. The extracted statement is accepted, tests are generated from it, and they pass on legacy because sampled traffic only covered the default currency.

*How to detect it.* Traceability shows the statement's `data_touched` omits a table the code reads. Input-coverage checks show no samples for non-default currencies. A second reviewer's spot check against source catches the override.

*How to fix it.* Require that every table and config key on the rule's code path appears in the statement or is explicitly marked irrelevant by the owner. Stratify golden-master samples by every dimension the code branches on.

## 4.6 The verifiable spec package

Everything above comes together in one deliverable per service or slice. A **verifiable spec package** is the set of artefacts that lets a factory change the service and lets a machine decide whether the change preserved behaviour. No generation starts on a slice until its package passes the readiness gate.

### Contents

```text
spec-package/<service>/
  manifest.yaml            # owners, legacy build ID, thresholds, gate results
  map/                     # from Chapter 3
    boundary.json          # entry points, tables, topics, config keys crossing the slice
    reconciliation.md      # static vs runtime edges, dead-code and coupling decisions
  statements/
    rules/*.yaml           # rule catalogue, each with status, owner, source_refs, executable_refs
    state-machines/*.md    # explicit transition tables and diagrams
    models/*.tla           # formal models, where the decision rule applies
    normalizers.yaml       # every equivalence relaxation, each with an owner
  executables/
    characterization/      # boundary tests and golden files (visible to workers)
    heldout/               # held-out tranche (never visible to workers)
    reconciliation/*.sql   # per-table data checks for write paths
    dualrun/config.yaml    # traffic sources, sampling, noise settings for Chapter 9
  evidence/
    legacy-runs/           # two clean legacy runs, diffed
    mutation-report/       # PIT or equivalent on legacy code of the slice
    review-log.csv         # statement, reviewer, decision, date
```

The package lives in a repository the factory's worker agents can read but not write. Changes to it go through human review.

### Procedure: produce a verifiable spec package

```mermaid
flowchart LR
  M[1. Map slice<br/>Ch. 3] --> X[2. Extract candidate rules<br/>and state machines<br/>over analysed IR]
  X --> C[3. Build characterization<br/>suite on legacy build]
  C --> V[4. Human review of<br/>statements and normalizers]
  V --> S[5. Measure oracle strength:<br/>mutation, judge validation,<br/>input coverage]
  S -->|below threshold| C
  S --> H[6. Split held-out tranche<br/>and write-protect]
  H --> G{7. Readiness gate}
  G -->|fail| NO[Stays in 'needs oracle']
  G -->|pass| F[Factory may generate<br/>Part III]
```

1. **Map the slice.** Take the boundary, reconciliation report and dead-code decisions from Chapter 3. Delete `obsolete` code in legacy first.
2. **Extract candidates.** Run deterministic parsing and flow analysis, then constrained LLM extraction of rules and state machines, each with source references. Add candidates from tests, logs and traffic.
3. **Build the characterization suite** per 4.3, recording against a pinned legacy build, seeded data and a fixed clock. Run twice; normalize until the two runs agree.
4. **Review statements.** Owners classify every statement and every normalizer (4.5). Unknowns count against readiness.
5. **Measure oracle strength.** Mutation score on the slice's legacy code, judge validation on deliberately broken builds, input coverage of every extracted condition. Loop back to step 3 until thresholds are met or the slice is deferred.
6. **Split and protect.** Carve out the held-out tranche. Move the package to a write-protected location. Add the CI check that fails on any oracle change without approval.
7. **Run the readiness gate** and record the result in the manifest.

### The readiness gate

```yaml
# manifest.yaml (excerpt)
service: quote-service
legacy_build: "build-2026-11-30-7f3c1a"
owners:
  spec: "<named domain owner>"
  oracle: "<named verification engineer>"
gate:
  legacy_suite_pass_rate: 1.00            # required: 1.00 on two runs
  mutation_score: 0.78                    # required: >= 0.70 (>= 0.85 for critical)
  rules_total: 212
  rules_with_executable: 0.93             # required: >= 0.90; contracts 1.00
  contracts_with_executable: 1.00
  unknown_statements: 4                   # required: <= 5% of total, none on critical paths
  heldout_fraction: 0.18                  # required: >= 0.15
  write_tables_with_reconciliation: 1.00  # required: 1.00
  normalizers_reviewed: 1.00              # required: 1.00
  oracle_write_protected: true
  result: pass
  date: "2026-12-02"
```

The thresholds are D-grade starting points, not standards. Record them per slice, then compare them later with post-cutover defect rates (Chapter 9 and Chapter 11) and adjust. That feedback loop is how a team turns this gate from opinion into evidence.

> [LAB TODO: measure, on a public Java service, the effort (human hours and tokens) to produce a spec package that passes this gate, and how many post-migration defects the held-out tranche caught that the visible suite did not.]

### Failure mode: the package ages while the legacy system changes

*How it breaks.* The spec package is built in March. Legacy development continues until cutover in September. The new system is verified against March behaviour and ships missing six months of changes.

*How to detect it.* The manifest pins a legacy build. A nightly job runs the characterization suite against the current legacy main branch; failures mean the legacy behaviour moved.

*How to fix it.* Either freeze changes to the slice in legacy during migration (simplest, often politically hard), or treat each legacy change as a spec change: re-record the affected golden files, re-review the affected statements, and re-run the gate. Keep the window between package and cutover short; this is another argument for small slices.

## Checklist

Before any code generation on a slice:

- [ ] Slice boundary, CRUD matrix and dead-code decisions come from the Chapter 3 map.
- [ ] Candidate rules were extracted over an analysed IR, with source references on every rule.
- [ ] Every rule and every normalizer has a status and a named human owner.
- [ ] No `bug-to-fix` is mixed into the translation; fixes are scheduled after cutover.
- [ ] Characterization suite passes 100% on two clean legacy runs after normalization.
- [ ] Every test in the oracle passed on legacy before it was accepted.
- [ ] Mutation score on the slice's legacy code meets the threshold for its risk tier.
- [ ] The judge passes on legacy and fails on deliberately broken builds.
- [ ] Every table the slice writes has a reconciliation check.
- [ ] State machines with multiple writers, ordering semantics or regulated effects are explicit; formal models exist where the decision rule says so, and every property statement was human-reviewed.
- [ ] A held-out tranche exists and is invisible to worker agents.
- [ ] The package is write-protected from agents, with a CI check on oracle changes.
- [ ] Workers have a "spec conflict, flag for human" exit routed to statement owners.
- [ ] A nightly job re-runs the suite against current legacy to detect drift.

## Key takeaways

- The legacy system is the specification. Extract intent from code, tests, logs and traffic, but encode it as executables that run against both old and new.
- Extraction works best as deterministic analysis plus schema-constrained LLM generation over an analysed IR, with traceability to source. Good extraction does not by itself give correct generated code.
- Characterization tests are the executable spec. Keep only tests that pass on legacy, measure their strength with mutation analysis, hold some back, and protect them from the agents.
- Make implicit state machines explicit. Build formal models only where multiple writers, ordering, size, regulated effects or a concurrency change justify them; their falsified properties are as valuable as their proofs.
- Agents may propose spec statements; named humans accept them. Proofs over unreviewed statements, and tests over unreviewed normalizers, assure nothing.
- A verifiable spec package with a measured readiness gate is the entry ticket to the factory. Slices that cannot pass it are not ready for generation, whatever the schedule says.

## Sources

- Spolsky, "Things You Should Never Do, Part I" (6 Apr 2000): https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/ (B)
- AgentModernize, arXiv 2605.17535 (May 2026, v2 Aug 2026): https://arxiv.org/abs/2605.17535 (B, small synthetic benchmark)
- COBRAIN, EASE 2025: https://conf.researchr.org/details/ease-2025/ease-2025-research-papers/57/LLM-Vs-Rule-Based-The-COBRAIN-Tool-and-An-Empirical-Study-on-Extracting-Business-Ru (B, abstract only)
- Leveraging Generative AI for Extracting Business Requirements from Legacy COBOL and PL/I Code, ACL 2026 Industry Track: https://aclanthology.org/2026.acl-industry.4/ (B, industry self-report)
- IBM, Automated Testing of COBOL to Java Transformation, arXiv 2504.10548: https://arxiv.org/abs/2504.10548 (B)
- IBM, Quality Evaluation of COBOL to Java Code Transformation, arXiv 2507.23356: https://arxiv.org/abs/2507.23356 (B)
- IBM, Evaluating perturbation robustness of generative systems that use COBOL code inputs, arXiv 2511.18488: https://arxiv.org/abs/2511.18488 (B)
- Feathers, *Working Effectively with Legacy Code* (2004): https://www.oreilly.com/library/view/working-effectively-with/0131177052/ (B, book)
- ApprovalTests: https://approvaltests.com/ (tool, as of December 2026)
- Twitter Diffy README (archived): https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md (B)
- GitHub Scientist: https://github.com/github/scientist (B)
- Anthropic, "How Anthropic runs large-scale code migrations with Claude Code": https://claude.com/blog/ai-code-migration (B, vendor)
- GitHub Blog, Migrating the GitHub Copilot runtime to Rust (Sep 2026): https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/ (B)
- Bun, "Bun in Rust" (2026): https://bun.com/blog/bun-in-rust (B)
- Microsoft Command Line, "Cheap code, precious trust" (26 Oct 2026): https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/ (B)
- Independent re-test of LLM C→Rust translators, arXiv 2611.23839 (Nov 2026): https://arxiv.org/abs/2611.23839 (B)
- PIT mutation testing: https://pitest.org/ (tool, as of December 2026)
- Meta ACH, arXiv 2501.12862: https://arxiv.org/abs/2501.12862 (B)
- Senra, "Tobi Lütke (2)" transcript (22 Nov 2026): https://www.davidsenra.com/episode/tobi-lutke-2 (B as stated; playbook unmeasured)
- Newcombe et al., "How Amazon Web Services Uses Formal Methods" (CACM 2015), author preprint: https://lamport.azurewebsites.net/tla/formal-methods-amazon.pdf (B)
- Kiro, "Kiro proves properties of its own harness in Lean" (2 Nov 2026): https://kiro.dev/blog/harness-properties-in-lean/ (B, first-party)
- Tan, Automating Formal Verification with RL and Recursive Inference, arXiv 2605.30914 (May 2026): https://arxiv.org/abs/2605.30914 (B)
- ImpossibleBench, arXiv 2510.20270 (ICLR 2026): https://arxiv.org/abs/2510.20270 (B)
- jqwik: https://jqwik.net/ (tool, as of December 2026)
