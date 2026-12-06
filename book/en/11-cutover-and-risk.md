**English** · [简体中文](../zh/11-cutover-and-risk.md) <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# Chapter 11. Cutover and risk

A factory can produce a replacement for a legacy service in weeks. Moving production onto that replacement is a different problem, and it is the one most likely to end a modernization programme. Cutover is where an unproven oracle meets real traffic, real data and real customers, and where a mistake can be expensive to reverse. The public record is thin here: the best-documented AI ports report their regressions honestly, but none publishes defect or incident data six to twelve months after release, and no public case applies shadow-traffic verification to an LLM-driven migration with measured results. This chapter is therefore built mostly from older, well-tested practice (strangler fig, dual-run, reconciliation, reversible change) adapted to a factory's speed. It also covers a risk that older practice never had to deal with: the uncertain legal provenance of code that an AI translated.

## What you'll be able to do

- Plan a strangler-fig cutover in which the factory produces slices and the cutover process, not the factory, decides when traffic moves.
- Order a modernization so that same-language re-platforming comes first and cross-language rewrites happen only where the oracle is strong enough.
- Run a slice through shadow, dual-run and traffic ramp stages with explicit promotion and rollback criteria.
- Cut over data with reconciliation that works on a live system, and design rollback before you need it.
- Set expectations for post-release regressions using the public cases, and build detectors for the regression classes they report.
- Record provenance for AI-translated code so that licensing questions can be answered later.
- Apply a cutover readiness checklist per slice.

## 11.1 Strangler fig under a factory

Fowler's Strangler Fig pattern replaces a system incrementally: new code grows around the old system, takes over one capability at a time behind a routing layer, and the old system is removed only when nothing depends on it ([B, martinfowler.com](https://martinfowler.com/bliki/StranglerFigApplication.html)). The pattern is decades old. What changes under a factory is the ratio of production speed to cutover speed.

Before agents, writing the replacement for a capability took months, and cutover was a small fraction of the effort. With a factory, a slice can be written in days, and cutover (shadowing, ramping, reconciliation, stabilisation, decommissioning) becomes most of the elapsed time. Bun's port merged in 11 days; the first release built on it came months later, with a secondary source putting the whole effort at about four months to release ([B, bun.com](https://bun.com/blog/bun-in-rust); [C, InfoQ, Sep 2026](https://www.infoq.com/news/2026/09/bun-AI-rewrite-zig-rust-4-months/)). That gap is not a failure. It is what cutover costs.

Two consequences follow (D, our synthesis).

1. **Decouple the factory from the cutover.** The factory's output is a slice that has passed the oracle. Whether production traffic moves to it is decided by a separate cutover pipeline with its own gates and its own human sign-off (Chapter 10, *Humans in the loop*). Never let a factory's merge also be a release.
2. **Limit slices in cutover, not slices in production.** The constraint is how many slices are simultaneously in shadow or ramp, because each needs monitoring, divergence triage and on-call attention. A factory that produces ten slices a week into a cutover pipeline that can absorb two will build up inventory, and that inventory rots as the legacy system keeps changing.

GitHub's Copilot runtime port is the clearest public example of the pattern at PR granularity. Agents wrote most of 832,378 lines of production Rust over about 14.5 weeks. The port landed in 128 PRs that "shipped incrementally rather than waiting for a single cutover", while main shipped 135 releases (100 pre-release, 35 stable) and hundreds of other PRs a week kept landing ([B, GitHub Blog, Sep 2026](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)). There was no code freeze and no big-bang switch.

OpenAI's Habitat storage service (Python→Rust, Q2 2026, two engineers with Codex) reports the Rust service handling 95% of production requests, which implies a traffic-split rollout, though the post does not describe the rollout method or any incidents ([B, OpenAI, Sep 2026](https://openai.com/index/scaling-storage-one-billion-users-part-one/)).

## 11.2 Order the work: same-language first, cross-language where the oracle is strong

### The evidence on ordering

The public record splits cleanly into two kinds of migration; Chapter 2 (*The field so far*) holds the case details.

**Same-language re-platforming and upgrades** have the broadest and most repeated evidence: Google's monorepo migrations ([B, arXiv 2501.06972](https://arxiv.org/abs/2501.06972)), Brex's Micronaut 3→4 upgrade of 180 services at 32× per capita against a real prior baseline ([B, Brex, Jul 2026](https://www.brex.com/journal/agent-automations-for-big-migrations)), Navan's Spring Boot migration ([B vendor, Cursor/Navan](https://cursor.com/blog/navan)), Amazon's Java 8/11→17 upgrades, which published no defect or rollback data ([B, AWS](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/)), and Meta's rule-based, not LLM-based, Java→Kotlin conversion ([B, Engineering at Meta, Dec 2024](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/)).

**Cross-language rewrites** that succeeded all had a strong, pre-existing behavioural oracle: Bun's language-independent suite, GitHub's protected end-to-end tests, Shopify's byte-for-byte comparison for a Ruby→Rust storefront renderer ([B/C, Vercel Ship 2026 recap](https://vercel.com/blog/vercel-ship-2026-recap)), and Microsoft's held-out and differential tests.

Size makes the oracle matter more. On RepoMod-Bench, with hidden tests, agent pass rates fell from 91.3% on repositories under 10K lines to 15.3% above 50K lines ([B, arXiv 2602.22518](https://arxiv.org/abs/2602.22518)). And the November 2026 re-test of eleven LLM C→Rust translators found that their own checks had accepted 86 defective translations ([B, arXiv 2611.23839](https://arxiv.org/abs/2611.23839); see Chapter 9, *Verification and equivalence*).

**No public, measured case of agent-driven re-platforming onto containers and Kubernetes, no AI-specific Oracle→PostgreSQL migration case, and no Java→Rust rewrite at multi-million-line scale was found** as of December 2026. The ordering below is an inference from transferable patterns, not a precedent (D).

### The recommended order

```mermaid
flowchart TD
    A[0. Build the oracle<br/>characterization tests, dual-run harness,<br/>reconciliation, held-out tranche] --> B
    B[1. Build and runtime re-platforming<br/>JDK upgrade, build tool, containers] --> C
    C[2. Deployment re-platforming<br/>Kubernetes, config, secrets, observability] --> D
    D[3. Framework upgrades<br/>e.g. app server to Spring Boot, Micronaut 3 to 4] --> E
    E[4. Data access layer<br/>DAO and SQL dialect isolation, then DB migration] --> F{Oracle strong<br/>for this service?}
    F -->|yes: passes gate in 11.2| G[5. Cross-language rewrite<br/>one service at a time]
    F -->|no| H[Stay in Java;<br/>strengthen oracle or stop]
    H -. oracle improved .-> F
```

*Figure 11.1. Modernization order. Each step is same-language and independently reversible until step 5. Each earlier step also improves the oracle for the later ones: containers make dual-run environments cheap, and an isolated data access layer makes the database migration a bounded change.*

The order has three properties that matter more than the specific steps (D).

- **Each step changes one axis.** Moving to containers changes the runtime, not the code. Upgrading the framework changes the code, not the deployment. When a step fails, you know which axis failed.
- **Each step is reversible on its own.** A container image can be rolled back to a VM deployment; a framework upgrade can be reverted; a cross-language rewrite, once the legacy code is gone, cannot.
- **Each step strengthens the oracle.** Containerisation makes it cheap to run legacy and new side by side for dual-run. Isolating SQL behind a data access layer turns a database migration into a change behind one interface, which a reconciliation harness can check.

### Decision rule: is this service ready for a cross-language rewrite?

Approve a cross-language rewrite of a service only if all of the following hold. The thresholds are starting points (D); write down the ones you choose before the first rewrite, not after.

| Condition | Threshold |
|---|---|
| Behavioural suite runs against legacy and passes | 100% on the legacy build, run in CI |
| Mutation score of that suite on the legacy code | Meets Chapter 9's tier-3 floor: ≥ 85% of non-equivalent mutants killed in the service's core packages (any cross-language rewrite is tier 3) |
| Held-out tranche the agents never see | Exists at Chapter 9's tier-3 size (about 30% of behavioural cases), run only at gate time |
| Read-path dual-run | Available, with noise floor measured (11.3) |
| Write paths | Comparable by replica state (11.4), or the service has none |
| Service size | Prefer < 50K lines per slice; above that, decompose first |
| Interface owner and domain owner | Named humans with capacity (Chapter 10) |
| Business case | The gain from the target language (performance, safety, hiring) is stated and measurable |

The size row follows directly from RepoMod-Bench's collapse above 50K lines. The mutation row follows from the November 2026 re-test, in which harness strength ranged from catching 20% to 91% of planted bugs ([B](https://arxiv.org/abs/2611.23839)). A suite that misses most planted bugs will also miss most translation bugs.

If a service fails the gate, the right answer is usually to keep it in Java on the modern platform and spend the effort on its oracle. "Same language, new platform" is a complete and valuable outcome.

> [AUTHOR NOTE: describe (anonymized) how you ordered the work in your own large Java modernization, and which step turned out to carry the most hidden coupling.]

## 11.3 Dual-run and shadow cutover

### Techniques

The mechanics of dual-run live in Chapter 9: in-process comparison in the style of GitHub's Scientist, which always returns the old code's result and logs mismatches ([B, Scientist README](https://github.com/github/scientist)), and three-way service-level comparison in the style of Twitter's Diffy, whose primary-versus-secondary comparison measures noise and which skips POST, PUT and DELETE by default ([B, Diffy README](https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md)). Scientist suits a module swap inside one JVM; Diffy suits a whole-service replacement. This chapter is about *staging*: how a slice moves from shadow traffic to sole owner, and what moves it back.

### Procedure: move one slice from shadow to sole owner

Each stage has entry criteria, exit criteria and a rollback trigger. Times are minimums; the slice stays in a stage until its exit criteria hold (D, adapted from the Scientist and Diffy practice above).

1. **Shadow (0% user-visible).** Mirror read traffic to the new slice; compare responses with noise cancellation. *Exit:* Chapter 9's dual-run decision rule holds (at least one full business cycle, which is a month-end for anything financial; candidate mismatch rate within the noise floor plus about 0.01 percentage points; zero mismatches in financial, regulatory or identity fields), and every divergence cluster has been ruled on by a human: bug in new, bug in legacy that is a contract, or accepted difference.
2. **Dual-run on writes in an isolated replica.** Replay the write traffic of a captured window against a replica database for the new slice, and compare resulting state (11.4). *Exit:* state reconciliation clean for the replayed window, or every difference ruled on.
3. **Canary (1%).** Route 1% of real traffic to the new slice, with the legacy path still authoritative for writes where possible. *Exit:* error rate, latency percentiles and business metrics within agreed bounds of the control cohort for several days.
4. **Ramp (5% → 25% → 50%).** Increase in steps, holding each step for at least one peak period. *Exit:* same criteria as canary at each step.
5. **Majority (95–100%) with legacy warm.** The new slice serves almost all traffic; the legacy path stays deployed, receives data updates (11.5) and can take traffic back within minutes. *Exit:* a full business cycle with no rollback trigger, plus cutover sign-off (Chapter 10).
6. **Legacy read-only, then decommission.** Stop writes to legacy, keep it queryable for audit for an agreed period, then remove it and its routing.

```mermaid
stateDiagram-v2
    [*] --> Shadow
    Shadow --> WriteReplay: divergences ruled, cycle complete
    WriteReplay --> Canary: replica state reconciled
    Canary --> Ramp: metrics within bounds
    Ramp --> Majority: each step held through peak
    Majority --> LegacyReadOnly: full cycle, sign-off
    LegacyReadOnly --> Decommissioned: audit period over
    Canary --> Shadow: rollback trigger
    Ramp --> Shadow: rollback trigger
    Majority --> Ramp: rollback trigger
    Shadow --> Factory: divergence = bug in new
    WriteReplay --> Factory: state mismatch = bug in new
    Factory --> Shadow: fixed slice passes oracle
    Decommissioned --> [*]
```

*Figure 11.2. Slice cutover states. Rollback moves traffic back one or more stages; it never requires a code deploy. Bugs found in shadow or replay go back to the factory as new work units with the failing case added to the oracle.*

On noise: normalise only what you have ruled is noise (Chapter 9's equivalence contract), keep the list of normalisations under tier 3 review (Chapter 10), and measure the noise floor before interpreting any candidate divergence. A comparator that normalises numbers would have hidden GitHub's `42.0` bug.

### Failure mode: dual-run that never saw a write

**Symptom.** A slice passes four weeks of shadow with a divergence rate near zero, ramps to 100%, and two weeks later finance reports that a nightly settlement total differs from the ledger.

**Cause.** Shadowing mirrored only reads, as Diffy does by default and as most shadow setups do for safety. The defect was in a write path: an update that the legacy code performed in the same transaction as an insert, and the new code performed in two. Read-path comparison could not see it. The literature review reaches the same conclusion: write paths and live data are the hard part of the verification stack, and no public, quantified case of shadow verification applied to an LLM-driven migration was found as of December 2026 (D, based on a search of the B sources in this section).

**Fix.** Add stage 2 (write replay against an isolated replica, with state reconciliation), and add a business-level reconciliation (totals, counts, balances by day) between legacy and new as a standing check through the majority stage. Treat transaction-boundary changes as tier 3 in review. GitHub's regression families included "changed state / ownership / lifetime behaviour", the cross-language analogue of this bug.

## 11.4 Data migration cutover and reconciliation

Database cutover is usually the least reversible step in a modernization, and the one with the weakest AI-specific evidence. The reconciliation tools (Google's Data Validation Tool, Ora2Pg, AWS DMS validation) and the three-level procedure on a quiesced snapshot (counts, aggregates, canonical row hashes) are in Chapter 9. Ora2Pg's stated prerequisite, "no data change on both side during the check" ([B, Ora2Pg slides](https://darold.net/confs/ora2pg-migration-validation-pgconfnyc.pdf); not re-checked), is the cutover problem: a live system is never quiet. The procedure below wraps the snapshot reconciliation in the steps a live cutover adds.

### Procedure: reconcile a database cutover on a live system

1. **Inventory and classify every table**: reference data, transactional data, append-only history, derived data. Each class gets a different reconciliation rule.
2. **Fix the canonical form per column type** (Chapter 9) before any comparison. Changing a rule later is an oracle change.
3. **Run a full reconciliation on a quiesced snapshot**: counts, aggregates and canonical row hashes, as in Chapter 9.
4. **Switch to continuous reconciliation for the live window.** While change data capture keeps the target in sync, compare by *watermark*: rows with a modification timestamp or log sequence number older than the replication lag are compared; newer rows are skipped until the next pass.
5. **Add business invariants.** Account balances equal the sum of their postings; every order has exactly one current status. Check these on both sides. They catch semantic errors that row hashes miss when both sides are wrong in the same way.
6. **Gate the cutover on a clean pass.** Zero unexplained differences on the last full pass and on the last N continuous passes; every explained difference ruled on and signed by the data owner.
7. **Keep reverse replication ready** (11.5) until the majority stage has run a full business cycle.

> [LAB TODO: run steps 3–5 on a public sample schema migrated from Oracle to PostgreSQL, seed known conversion defects (precision loss, NULL vs empty string, time zone shift), and record which check catches each.]

## 11.5 Rollback design

Rollback is a feature of the cutover, designed and tested before the first canary. The principle is simple (D): **every stage before decommissioning must be reversible by a routing or configuration change, without a code deploy and without data loss.**

That requires four mechanisms.

1. **Routing control.** A router, service mesh rule or feature flag decides per request which path serves it. Rolling back is changing a weight. Test it on every stage transition, including the time it takes to drain in-flight work.
2. **Schema changes in expand-and-contract form.** Add new columns or tables first (expand), run both versions against the expanded schema, and remove the old structures (contract) only after decommissioning. Never ship a migration that drops or transforms data in the same release as the code that needs the change.
3. **Reverse data flow.** While the new slice owns writes, keep legacy current, by reverse replication or by dual-writes with reconciliation, so that a rollback does not strand writes made after cutover. This is the most expensive mechanism and the one most often skipped. Skipping it turns a rollback into a data-repair incident.
4. **Rollback triggers written down in advance.** Name the metrics, thresholds and the person who can pull the trigger without a meeting. For example: error rate on the new path above twice the control for 15 minutes; any reconciliation difference on a monetary column; any security finding on the new path.

Rehearse rollback during canary, deliberately, at least once per slice. A rollback path that has never run is a hypothesis.

### Failure mode: the irreversible step hidden inside a reversible one

**Symptom.** A slice at 25% ramp shows a latency regression. The team flips the router back to legacy. Legacy starts failing, because a migration shipped with the new slice renamed a column that legacy still reads.

**Cause.** The cutover plan treated code and schema as one unit. The code was reversible; the schema change was not.

**Fix.** Enforce expand-and-contract in review: any destructive DDL (drop, rename, type narrowing) is tier 3, and the cutover pipeline rejects it until the slice is decommissioned. Add a check that the *legacy* build's integration tests pass against the current schema at every stage.

## 11.6 Incremental delivery and post-release regressions

### What the public cases actually report

The two most candid public ports both shipped regressions, both disclosed them, and both fixed them. That is the realistic baseline.

**Bun (Zig→Rust, 2026).** 535,496 lines of Zig ported to about 780,000 lines of Rust and merged in 11 days with 100% of the test suite passing in CI on all platforms. The author reports **19 known regressions introduced, all fixed**. Most were code "syntactically identical in both languages but semantically different", such as a side effect inside `debug_assert!` that disappears in release builds; Rust's bounds checks also exposed a ported off-by-one ([B, bun.com, 8 Jul 2026](https://bun.com/blog/bun-in-rust)). Bun v1.4.0 also fixes 128 bugs that reproduce in v1.3.14 (B, same source). Zig's creator publicly criticised the port as unreviewed ([C, The Register, Jul 2026](https://www.theregister.com/devops/2026/07/14/zig-creator-calls-buns-claude-rust-rewrite-unreviewed-slop/5270743)); the post gives no data on human review depth either way. Conflict of interest: Bun is owned by Anthropic and used a pre-release Anthropic model.

**GitHub Copilot runtime (TypeScript→Rust, 2026).** "Dozens of known port regressions, all fixed" by 14 September 2026; mostly correctness, some performance; **some reached stable releases**; none involved `unsafe`. The author groups them into three root-cause families: different behavioural contracts (TypeScript `number` ported as `f64`, so IDs serialised as `42.0`), changed state, ownership or lifetime behaviour, and omitted or partial migration of features. He expects "a trickle of corner-case regressions" to continue and says the end-to-end tests should have been strengthened further before starting ([B, GitHub Blog, Sep 2026](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)). Conflict of interest: GitHub ported its own product with its own agent.

What neither case reports, and no public case reports, is defect, incident or maintainability data six to twelve months after release. Plan as if the "trickle" is real.

### Translate the regression families into detectors

The regression families are specific enough to build checks for. For a Java estate (D):

| Family (from the public cases) | Java-estate analogue | Detector |
|---|---|---|
| Behavioural contract drift (`number` → `f64`, IDs as `42.0`) | `BigDecimal` scale and rounding; `long` vs `int` IDs; date/time zone and precision; JSON null vs absent vs empty | Serialisation golden files per endpoint; property tests on round-trip; comparator that does *not* normalise numeric formatting |
| State, ownership and lifetime changes | Transaction boundaries; Hibernate session scope and lazy loading; caching and invalidation; thread-pool and connection-pool sizing | Write replay with state reconciliation (11.3); transaction-boundary diff flagged as tier 3; load test at production concurrency |
| Omitted or partial features | Rarely used endpoints, batch jobs, admin paths, error branches, feature flags that are off in test | Inventory from production access logs and scheduler config, reconciled against the new slice's routes and jobs before canary |
| Syntactically identical, semantically different | Assertions with side effects; `equals`/`hashCode` changes; integer overflow; reflection-based frameworks behaving differently under new versions | Static detectors for side effects in assertions; mutation testing on the legacy suite; build both debug and release configurations in CI |

### Incremental delivery rules under a factory

- **Ship slices, not the port.** GitHub's 128 PRs and 135 releases are the model: each slice reaches production behind the cutover pipeline while main keeps moving.
- **Budget stabilisation time per slice.** Bun's merge-to-release gap and GitHub's post-release regressions say a slice is not done when it merges. Hold factory capacity in reserve for regression fixes, and do not count a slice as migrated until it has been at majority for a full business cycle.
- **Feed every regression back into the oracle.** Each escaped regression becomes a new behavioural test that runs against legacy and new, and a review of why the oracle missed it. Bun's principle applies: fix "the process that generates the code instead of hand-fixing the code" ([B](https://bun.com/blog/bun-in-rust)).
- **Track escapes per slice.** If a slice class produces more post-release regressions than its peers, move its changes up a review tier (Chapter 10) and strengthen its oracle before the next slice of that class.

## 11.7 Licensing and provenance of AI-translated code

Legal risk is the cutover risk that no test catches. As of December 2026 there is no court ruling on the copyright status of AI-translated code, and the debate is active.

- The **Free Software Foundation Europe** argues that "wholly LLM-generated outputs are not copyrightable as they have no human author, and will therefore by default be considered to be in the public domain", while calling that "overly-simplistic" for mixed human/AI work ([B, advocacy analysis, FSFE, 25 Aug 2026](https://fsfe.org/news/2026/news-20260825-01.html)). It is an advocacy organisation's analysis, not legal advice or law.
- The **chardet** Python package was reimplemented with an LLM and relicensed from LGPL to MIT in March 2026. The original author argued the reimplementation is still a derivative work. It is the leading test of "license laundering", with no ruling ([C, Phoronix](https://phoronix.com/news/chardet-llm-rewrite-relicense)).
- **Asahi Linux** moved from MIT to GPL in November 2026, citing LLM-assisted license laundering ([C, Slashdot, 9 Nov 2026](https://tech.slashdot.org/story/26/11/09/0440238/)).
- Debian and Boost held list debates in February 2026 on AI-assisted contributions and license contamination ([C, debian-vote](https://lists.debian.org/debian-vote/2026/02/msg00044.html); [C, LWN](https://lwn.net/Articles/1064541/); not read in full).

For a legacy modernization the implications cut three ways (D, inference; not legal advice — involve counsel).

1. **Your own proprietary code.** An AI translation of code you own is very probably still a derivative of your code. That is fine for you, but it means the translation inherits any third-party obligations embedded in the original.
2. **Third-party code inside the estate.** Vendored libraries, copied snippets and GPL or LGPL components do not become yours by being translated. Translating them does not cleanly launder the licence. Identify them before the factory touches them, and either keep them as dependencies or replace them by clean-room reimplementation from a spec with documented process.
3. **Copyright strength of the output.** If wholly AI-generated code carries weak or no copyright in some jurisdictions, that matters if you sell or license the migrated system, or rely on copyright to protect it.

### Procedure: record provenance per file from day one

1. **Scan the legacy estate** for third-party code and licences before slicing. Mark third-party paths as excluded from translation by default.
2. **Record, per generated file:** source file(s) and commit it was translated from; work-unit ID; model and version; harness version; date; whether a deterministic recipe or an LLM produced it; and the humans who reviewed, edited or signed it.
3. **Record human authorship** in a way that survives squash merges: commit trailers or a sidecar manifest generated by the factory, not by agents writing free text.
4. **Run a licence and similarity scan on factory output** in CI, as a tier 3 gate for any match against a copyleft corpus.
5. **Keep the manifest with the code** through decommissioning of the legacy system. Once the legacy repository is archived, the manifest is the only link between translated code and its source.

## Cutover readiness checklist

Use one copy per slice. Every box needs evidence (a link, a run ID or a signature), not a yes.

**Oracle**

- [ ] Behavioural suite passes 100% on legacy and on the new slice, in CI.
- [ ] Mutation score on legacy core packages meets the threshold you set (11.2).
- [ ] Held-out tranche passed at gate time; agents never had access to it.
- [ ] No oracle artefact changed since the gate without tier 3 sign-off.

**Dual-run**

- [ ] Noise floor measured (primary versus secondary).
- [ ] Shadow ran for a full business cycle; divergence rate below threshold.
- [ ] Every divergence cluster ruled on by a named human.
- [ ] Write replay against an isolated replica reconciled, or the slice has no writes.

**Data**

- [ ] Normalisation rules written and signed by the data owner.
- [ ] Full reconciliation on a quiesced snapshot: zero unexplained differences.
- [ ] Continuous watermark reconciliation clean for the last N passes.
- [ ] Business invariants hold on both sides.

**Rollback**

- [ ] Routing rollback tested during canary; time to drain measured.
- [ ] Schema changes are expand-only; no destructive DDL until decommission.
- [ ] Reverse data flow keeps legacy current.
- [ ] Rollback triggers, thresholds and the person authorised to act are written down.

**Regression detectors**

- [ ] Serialisation golden files per endpoint, with numeric formatting not normalised.
- [ ] Transaction-boundary changes reviewed at tier 3.
- [ ] Feature inventory from production logs and schedulers reconciled against the new slice.
- [ ] Debug and release configurations both built and tested.

**Provenance and licence**

- [ ] Third-party code in the slice identified and excluded or handled.
- [ ] Provenance manifest complete for every generated file.
- [ ] Licence and similarity scan clean.

**People**

- [ ] Service owner and on-call lead have signed cutover.
- [ ] On-call runbook covers both paths during ramp and majority.
- [ ] Stabilisation capacity reserved in the factory for this slice.

## Key takeaways

- Under a factory, writing a slice is fast and cutting it over is slow. Decouple the two: the factory's merge is never a release, and the number of slices in cutover is the real limit.
- Order the work so that each step changes one axis and stays reversible: build and runtime, containers and Kubernetes, frameworks, data access, and only then cross-language rewrites, one service at a time, where the oracle passes an explicit gate.
- Use the legacy system as the oracle in production: Scientist-style in-process dual-run, Diffy-style shadowing with noise cancellation, and write replay against replicas, because read-only shadowing never sees write-path bugs.
- Reconcile data on a quiesced snapshot first, then continuously by watermark, and check business invariants as well as row hashes.
- Design rollback as routing plus expand-and-contract schemas plus reverse data flow, and rehearse it during canary.
- Expect regressions. Bun reported 19 and GitHub "dozens", some reaching stable releases; no public case reports defect data six to twelve months out. Build detectors for the reported families: contract drift, state and lifetime changes, omitted features, and semantically different identical-looking code.
- Licensing of AI-translated code is unsettled (FSFE's view, the chardet dispute, Asahi Linux's relicensing). Exclude third-party code by default and record provenance per file from day one.

## Sources

- Martin Fowler, "StranglerFigApplication": https://martinfowler.com/bliki/StranglerFigApplication.html
- Jarred Sumner, "Rewriting Bun in Rust", bun.com, 8 Jul 2026: https://bun.com/blog/bun-in-rust
- InfoQ, on Bun's Rust rewrite, Sep 2026: https://www.infoq.com/news/2026/09/bun-AI-rewrite-zig-rust-4-months/
- The Register, Zig creator's criticism of the Bun port, 14 Jul 2026: https://www.theregister.com/devops/2026/07/14/zig-creator-calls-buns-claude-rust-rewrite-unreviewed-slop/5270743
- Stephen Toub, "Migrating the GitHub Copilot runtime to Rust using Copilot", GitHub Blog, Sep 2026: https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- OpenAI, "Rapidly scaling online storage to serve over 1 billion ChatGPT users" (part one), 11 Sep 2026: https://openai.com/index/scaling-storage-one-billion-users-part-one/
- Google, arXiv 2501.06972: https://arxiv.org/abs/2501.06972
- Brex, engineering journal post on agent automations for migrations, Jul 2026: https://www.brex.com/journal/agent-automations-for-big-migrations
- Cursor, Navan case: https://cursor.com/blog/navan
- AWS, Amazon Q Developer Java upgrade milestone: https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/
- Engineering at Meta, "Translating Java to Kotlin at scale", 18 Dec 2024: https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/
- Vercel, "Vercel Ship 2026 recap", 15 Oct 2026: https://vercel.com/blog/vercel-ship-2026-recap
- RepoMod-Bench, arXiv 2602.22518: https://arxiv.org/abs/2602.22518
- Independent re-test of LLM C→Rust translators, arXiv 2611.23839: https://arxiv.org/abs/2611.23839
- GitHub Scientist README: https://github.com/github/scientist
- Twitter Diffy README (archived): https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md
- G. Darold, Ora2Pg migration validation slides: https://darold.net/confs/ora2pg-migration-validation-pgconfnyc.pdf
- FSFE, "Copyrightability of LLM-generated code", 25 Aug 2026: https://fsfe.org/news/2026/news-20260825-01.html
- Phoronix, chardet LLM rewrite and relicense: https://phoronix.com/news/chardet-llm-rewrite-relicense
- Slashdot, Asahi Linux relicensing, 9 Nov 2026: https://tech.slashdot.org/story/26/11/09/0440238/
- Debian-vote discussion, Feb 2026: https://lists.debian.org/debian-vote/2026/02/msg00044.html ; LWN: https://lwn.net/Articles/1064541/
- Literature review: `research/literature-review/reports/AI software factories for legacy modernization.md`; notes `04_verification_and_build_infra.md` (A1), `06_open_problems_and_future.md` (legal/licensing); case files `research/cases/2026-bun-zig-to-rust.md`, `2026-github-copilot-runtime-rust.md`, `2026-openai-habitat-rust.md`, `2026-shopify-factories-lutke.md`.
