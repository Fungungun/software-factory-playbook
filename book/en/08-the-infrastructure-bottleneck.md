<!-- status: draft | generated 2026-12-02 | needs author review -->

# Chapter 8. The infrastructure bottleneck

A software factory turns money into code faster than any team of humans can. Every change still has to be compiled, tested, queued and merged, and none of those steps got cheaper when generation did. Each change goes through the same build graph, the same test-selection service, the same merge queue and the same shared caches. In 2026 the organizations that run agents at scale have each reported that this machinery broke before the agents did: CI job volume up 25× in six months, test suites quadrupling within a year, laptops saturated by three or four agent sessions. This chapter treats build and CI capacity as the real limit on a factory's throughput. It covers how much load to expect, which Java-specific levers buy back capacity, how to keep many agents from destroying each other's builds, and how to size the control plane before the first hundred agents are switched on rather than after.

## What you'll be able to do

- Estimate the CI load a factory will generate, and size build, test and merge capacity for 10–25× today's volume.
- Configure Gradle or Maven caching so that agent worktrees actually share results, and know when to move to Bazel and remote execution.
- Choose between test impact analysis, predictive test selection and full runs for each stage of the pipeline.
- Explain why a merge queue becomes load-bearing at factory volume, and do the arithmetic that shows it.
- Isolate per-agent environments (worktrees, ports, databases, containers) without multiplying disk and memory use by the agent count.
- Design a shared, content-addressed store with lease-based garbage collection, and a build broker that enforces resource budgets.

## 8.1 The load arrives faster than anyone plans for

The first-party evidence from 2026 is consistent. It does not come from vendors selling CI capacity, but from engineering organizations describing their own systems.

**Anthropic.** In September 2026 Anthropic reported that "our CI job volume increased 25x over 6 months". Its engineers "on average ship 8x as much code per quarter as they did from 2021-2025", Claude authors 80% of that code, and tests grew 10× while the company "added a nominal amount of engineers" ([Anthropic, Sep 2026](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic); B). The component that broke first was not the runner fleet. It was the test-impact-analysis service, a listener that recorded test results and a selector that chose tests per pull request, built as a single-writer process. Three quick fixes were tried in turn: doubling the cores, sharding per package, and restarting the service daily. They lasted "70 days, then 29 days, and then less than a day". The fix lifetimes shrank because load was growing exponentially while each fix bought a constant factor. The redesign made the listener workers stateless: any worker can "append [a result] to a journal in the in-memory store". Anthropic's advice is blunt: "assume your architecture will be at a 25x load within two quarters", "account for 10-20x the perceived scale in your v0 designs", and "Keep state out of the process from the start" (same source; B).

**GitHub.** Octoverse 2026 reports that by September 2026 more than 40% of pull requests on GitHub started with an agent's first draft, up from 17% in March, which is about 110 million agent-started PRs in September alone. GitHub Actions "ran a job 1,440 times every second this year", more than three times the previous year's total. Merged PRs "more than tripled to 1.3 billion" ([Octoverse 2026](https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/); B). The reporting window is October 2025 to September 2026 and covers public and private repositories.

**Linear.** Linear's test suite almost quadrupled after the start of 2026. "Agents now write the majority of our tests", and the company is adding roughly 2,000 tests a week ([Linear, Sep 2026](https://linear.app/now/ci-bottleneck-reworked); B). Its rework is a useful catalogue of unglamorous fixes. Consolidating seven checks into two jobs "saved roughly 87,000 runner-minutes per month, equivalent to 11.8% of our total CI usage". Sharing Vitest module state cut the slowest shard from about 300–379 s to about 195 s, and Linear itself calls this "the optimization with the highest correctness risk". Setup work allowed 8 shards with 7.5 minutes of setup instead of 4 shards with 8.3. Net effect: PR wait fell from more than 6 minutes to just over 5, and runner time per test roughly halved. That is a large engineering effort to hold latency roughly flat against a quadrupling suite.

**Shopify.** "CI had to scale by an order of magnitude, almost overnight. Merge queues became load-bearing. The build cache became a product" ([Shopify Engineering, May 2026](https://shopify.engineering/under-the-river); B). On the developer-machine side, "just three or four [agentic] workflows were enough to max out a laptop", so Shopify built per-session remote Mac and Linux environments ([Shopify Remote Dev, Oct 2026](https://shopify.engineering/remote-dev); B).

Three lessons follow.

1. **Load grows on two axes at once.** More changes arrive, and each change carries more tests, because agents write tests as readily as code. Linear's 2,000 tests a week is a second-order cost that compounds: every future PR pays for every test added today unless something selects or prunes.
2. **The stateful control plane breaks first.** Runners scale horizontally with money. Test-selection services, flaky-test databases, merge-queue state and cache metadata are usually single-instance systems designed for human-scale traffic. Anthropic's shrinking fix lifetimes are the signature of a stateful component under exponential load.
3. **Vendor and blog claims are not the evidence base.** Claims such as "build queues sized for 10 builds an hour now face 100" or "CI costs doubled within a quarter" circulate widely ([Qovery](https://www.qovery.com/blog/ai-devops-2026-cicd-pipeline-bottleneck); [CRECSO](https://www.crecso.com/journal/how-ai-coding-agents-change-cloud-server-requirements/); D). They are consistent with the first-party data but add nothing to it. Use the first-party numbers above.

No Meta or Google first-party disclosure of agent-driven CI growth was found for 2025–2026. The four organizations above are the public record as of December 2026.

> [AUTHOR NOTE: describe the order of magnitude of CI load growth you observed after agents were introduced on your own large Java modernization, anonymized (e.g. "builds per day rose roughly N× within M months"), and which component failed first.]

### Failure mode: the fix that lasts less each time

**Symptom.** A CI control-plane service (test selection, result ingestion, flaky-test tracking, merge-queue coordinator) degrades. Someone adds cores or restarts it nightly. It recovers, then degrades again, sooner.

**Diagnosis.** Plot the interval between incidents. If it is shrinking geometrically, as Anthropic's 70 → 29 → <1 days did, load is growing faster than any constant-factor fix. Vertical scaling and restarts are constant factors.

**Fix.** Redesign for horizontal scale: stateless workers, state in an external store (an append-only journal, a database, an in-memory store with persistence), and idempotent ingestion so that any worker can process any event. Do this before the load arrives. Anthropic's rule of thumb, designing v0 for 10–20× perceived scale, is the cheapest insurance in this chapter.

## 8.2 A sizing playbook: plan for 10–25×

Planning for "more CI" is not a plan. The worksheet below turns the public multipliers into a capacity target. The multipliers are drawn from the first-party data in Section 8.1: 25× CI jobs in six months at Anthropic, an order of magnitude at Shopify, more than 3× Actions jobs year on year across GitHub. The thresholds are my recommendations (D), not published standards.

**Procedure: the 10–25× sizing worksheet**

1. **Measure today's baseline for one representative week.** Record CI jobs per day, runner-hours per day, P50 and P95 queue wait, P50 and P95 PR-to-merge time, mainline green rate (share of time the main branch passes), build-cache hit rate, and tests executed per PR.
2. **Estimate change volume under the factory.** Changes per day ≈ (agents running concurrently) × (changes each agent lands per day) + human changes. Take the agents-per-day figure from your pilot, not from a vendor deck.
3. **Apply the test-growth factor.** Assume tests per PR grows with the suite. If agents are allowed to add tests, budget for the suite to double or quadruple within a year (Linear's quadrupling is the reference point).
4. **Compute the target.** Target runner-hours ≈ baseline runner-hours × change multiplier × test-growth factor ÷ selection savings. Selection savings is the factor by which test selection cuts work per PR: about 2× is a defensible planning figure from Meta's published result (Section 8.4), not the vendor's best case.
5. **Size the control plane separately.** For every stateful service in CI (test selection, result ingestion, cache metadata, merge queue, artifact store), design for 25× today's event rate. These services do not scale linearly with spend, and they are what broke at Anthropic.
6. **Set alarms at a fraction of capacity, not at failure.** Alert when any control-plane service passes 40% of its tested capacity, so the redesign starts while there is still time.
7. **Re-measure monthly.** Recompute the multiplier from actual data, not from the plan.

A worked example (illustrative, D). A Java estate with 300 human engineers lands about 600 changes a day. A factory pilot runs 200 concurrent agents, each landing about 4 verified changes a day: 800 agent changes, so total volume rises to about 1,400 changes a day (2.3×). If the suite doubles in the first year and predictive selection halves the work per PR, runner-hours land near 2.3× today. That looks manageable. But the event rate at the test-selection service and the merge queue is set by changes and test results, not by selection, and it has more than doubled. Scale the agent count to 1,000 and changes rise to about 4,600 a day (7.7×). Add a doubling suite and the control plane sees roughly 15×. This is how organizations reach the 10–25× range without anyone having planned for it.

### Decision rule: when to stop adding agents

Agent count should follow verified throughput, not the other way round. Stop increasing concurrency, and fix infrastructure first, when any of these holds for a full week (thresholds are D, my recommendations):

| Signal | Threshold | Interpretation |
|---|---|---|
| P95 CI queue wait | > 2× its pre-factory value | Runner capacity is short |
| Mainline green rate | < 90% | Integration is failing; a merge queue is missing or misconfigured |
| P95 time from "agent done" to "merged" | > 4 hours | Agents are idling on the pipeline, and tokens are being spent on rebases |
| Build-cache hit rate on agent builds | < 50% | Caching is broken across worktrees (Section 8.3) |
| Control-plane incidents | interval shrinking month on month | The Anthropic pattern; redesign before scaling |

More agents beyond these limits do not produce more merged changes. They produce more waiting, more rebasing, more conflicts and more token spend per merged change.

> [LAB TODO: on a public multi-module Java project, measure CI jobs, runner-minutes and queue wait as the number of concurrent agents goes 1 → 4 → 16 → 64, with and without a shared build cache and test selection. Report the multiplier per agent.]

## 8.3 Java build acceleration: making every build cheaper

The levers that work are not new. Their value has grown because the number of builds has. For a Java estate the options sit on a ladder from "configure what you already have" to "change build systems".

### Gradle: build cache, configuration cache and relocatability

Gradle's build cache reuses task outputs keyed by a hash of task inputs. The configuration cache skips the configuration phase on repeat builds and lets tasks run in parallel even within one subproject. On Gradle's own small reference project (Gradle 8.13), `./gradlew clean build` took 8 s; parallel execution or `--build-cache` brought it to 5 s; `--configuration-cache` brought it to 4 s ([Gradle performance guide, 9.9.0](https://docs.gradle.org/9.9.0/userguide/performance.html); B). That is a toy figure and shows only the direction of the effect. On a multi-hundred-module estate the configuration phase alone can take tens of seconds, and agents pay it on every inner-loop build.

The detail that matters for agents is **relocatability**. Each agent works in its own git worktree, so each has a different absolute checkout path. Gradle's local build cache lives in the Gradle User Home by default, so all worktrees of one user on one host already share a cache directory ([Gradle build cache](https://docs.gradle.org/current/userguide/build_cache.html); B). But a cache entry is only reusable from another path if the task's inputs are relocatable. Gradle's documentation is explicit: inputs declared with ABSOLUTE path sensitivity "are considered non-relocatable", and ABSOLUTE "is the default for properties not declaring path sensitivity" ([Gradle build cache concepts](https://docs.gradle.org/current/userguide/build_cache_concepts.html); B). Gradle's built-in tasks declare relocatable sensitivity. Custom tasks and many in-house plugins do not. The result is a cache that works perfectly for the human who built it in one directory and misses for every agent worktree.

**Procedure: audit Gradle cache relocatability for agent worktrees**

1. Check out the same commit in two worktrees at different paths.
2. In worktree A, run the build with `--build-cache` to populate the cache.
3. In worktree B, run the same build with `--build-cache` and a build scan or `--info` output.
4. List every task that executed instead of coming `FROM-CACHE`. Each is a relocatability or non-determinism defect.
5. For each custom task, annotate file inputs with `@PathSensitive(PathSensitivity.RELATIVE)` (or `NAME_ONLY`/`NONE` where appropriate), and remove absolute paths, timestamps and host names from outputs.
6. Repeat until the second worktree's build is fully cached, then add the two-worktree check to CI so that new tasks cannot regress it.

**No Java-specific benchmark of a shared Gradle or Maven cache across concurrent agent worktrees was found as of December 2026**, and no agent-aware JVM build broker comparable to the Rust tools in Section 8.7 exists. The primitives are documented (B, Gradle docs above); the absence of tooling and benchmarks is a gap the literature review for this book confirmed after a targeted search.

> [LAB TODO: on a public Gradle multi-project build, measure cache hit rate from a second worktree before and after the relocatability audit, and the wall-clock difference for 16 concurrent agent builds.]

### Develocity: remote cache, predictive test selection, test distribution

Develocity (formerly Gradle Enterprise) adds a shared remote build cache, Predictive Test Selection (PTS) and Test Distribution, for both Gradle and Maven. Its own figures are vendor-reported and should be labelled as such.

- Netflix's customer story, published by Gradle, claims "over 280,000 developer hours saved per year using Build Cache, Predictive Test Selection, and Test Distribution", with a 50% reduction in total build time and a 60% reduction in serial test execution time. A Netflix engineer is quoted saying PTS plus Test Distribution "reduced our test execution times a full order of magnitude" and, with Build Cache, "brought our average build times from >10 minutes to 1-2 minutes" ([Gradle customer story](https://gradle.com/customers/story/netflix); D, vendor-reported).
- Gradle has marketed PTS as saving 35–70% of test time, elsewhere up to 90%. As of December 2026 the current product page carries no such percentages, and the older page redirects ([Gradle PTS](https://gradle.com/develocity/product/predictive-test-selection/); D, unconfirmed).

The documentation is more useful than the marketing. PTS has a "relevant tests" mode for PR and pre-merge builds and a "remaining tests" mode for "post-merge or nightly builds to ensure complete coverage", so that "each test runs at most once per changeset". PTS "is an extension and may not be enabled for your installation" ([Develocity PTS manual, 2026.2](https://docs.gradle.com/develocity/2026.2/using-develocity/predictive-test-selection/); B). That pairing, selected tests before merge and the rest afterwards, is the pattern to copy whatever tool you use.

### Maven: the build cache extension

Maven estates have the Apache Maven Build Cache Extension, which "requires Apache Maven 3.9.0 or later (including Maven 4)" and rebuilds only the modified part of the module graph. Its documentation includes a warning that every factory team should read: a cached result "is just an approximation of another build with some tolerance level (implementation, configuration, and environment driven)" ([Maven build cache extension: concepts](https://maven.apache.org/extensions/maven-build-cache-extension/concepts.html); B). Correctness depends on declaring inputs properly. An undeclared input, such as a generated-sources directory or an environment variable read by a plugin, gives a stale cache hit, and a stale hit in a factory is a false "green" that an agent will happily report as done. Develocity's own commercial Maven build cache documentation is now marked "legacy" ([Develocity docs](https://docs.gradle.com/develocity/maven-build-cache); B, not re-checked).

### Bazel: hermeticity and remote execution

Bazel gives the strongest guarantees: hermetic actions with declared inputs, a content-addressed action cache and output store, and the Remote Execution API, which lets a shared fleet run build and test actions for every client. Java support comes from Bazel's Java rules, with third-party Maven dependencies typically managed by [rules_jvm_external](https://github.com/bazelbuild/rules_jvm_external) (B, project page; not re-checked in our review).

The evidence on speedups is mostly vendor-reported:

- A 2024 study of 383 Bazel projects found a median 4.22× speedup from a CI cache for long-build projects ([arXiv 2405.00796](https://ar5iv.arxiv.org/html/2405.00796); B, not re-checked).
- EngFlow reports Iterable's P90 build time falling from 42 to 17 minutes after an sbt→Bazel move. The codebase was Scala, not Java ([EngFlow, Jul 2026](https://blog.engflow.com/2026/07/28/iterable-cuts-p90-build-time-from-42-minutes-to-17-minutes-with-engflow/); D, vendor-reported).
- EngFlow reports Envoy Mobile's build-and-test time falling from about 2 hours to about 20 minutes with remote execution, on a multi-language build ([EngFlow case study](https://www.engflow.com/caseStudies/envoymobile); D, vendor-reported).
- Snowflake found that remote execution can be dominated by moving large artifacts between the remote cache and local machines, and had to reduce those transfers ([Snowflake engineering](https://www.snowflake.com/en/engineering-blog/fast-reliable-builds-snowflake-bazel); B, not re-checked).

Snowflake's finding matters for agents: a hundred agents on one host each downloading the same multi-hundred-megabyte outputs can saturate the network before they saturate the CPUs.

### Decision rule: which Java build lever first

| Situation | First move | Why |
|---|---|---|
| Gradle estate, custom tasks, no shared cache | Relocatability audit plus a shared remote cache | Cheapest; turns worktree misses into hits |
| Gradle or Maven, test time > 50% of CI time | Test selection on PRs, full "remaining tests" post-merge or nightly | Tests grow faster than code under agents |
| Maven ≥ 3.9 estate, many modules | Build cache extension with explicit input declarations, verified by a rebuild-from-clean comparison | Avoids stale hits |
| Many services, heavy cross-service builds, team already able to run a platform | Bazel plus remote cache, then remote execution | Hermeticity and fleet-level sharing |
| Hundreds of services on heterogeneous build tools | Do **not** start with a Bazel migration | Migrating hundreds of services' builds is a project in its own right (D) |

The last row deserves emphasis. For a 30-year estate, a build-system migration competes with the modernization itself for the same people. The verified notes for this book conclude that the lowest-risk first step for a large Maven or Gradle estate is a shared remote cache plus test selection on PR builds, with full suites at merge or nightly (D, inference from B sources).

> [AUTHOR NOTE: describe which build-acceleration levers you applied first on your own Java modernization, which ones paid off, and any that failed (e.g. stale cache hits), anonymized.]

## 8.4 Test selection: running fewer tests without missing failures

When the suite quadruples and the number of PRs grows tenfold, running every test on every PR is a 40× cost increase. Test selection is no longer optional.

The academic anchor is Meta's predictive test selection (ICSE-SEIP 2019). Deployed in production, it "reduces the total infrastructure cost of testing code changes by a factor of two" while "guaranteeing that over 95% of individual test failures and over 99.9% of faulty changes are still reported". It selects "fewer than a third of the tests that would be selected on the basis of build dependencies" ([arXiv 1810.05286](https://arxiv.org/abs/1810.05286); B). Two numbers in that sentence are worth separating. A 99.9% faulty-change catch rate means one faulty change in a thousand gets through pre-merge selection. At 5,000 changes a day, that is five escaped faulty changes a day, each caught later by the full run. Selection moves detection later. It does not remove it.

The pattern that follows has three tiers:

1. **Pre-merge (per PR):** selected tests only, by build dependency graph plus prediction.
2. **Merge queue (per batch):** the selected tests for the combined batch, plus a fixed smoke set.
3. **Post-merge or nightly:** every remaining test, so that each test runs at least once per changeset (Develocity's "remaining tests" mode; B above).

For agents there is a fourth consideration. The C-compiler run gave its agents a deterministic `--fast` mode that ran a 1% or 10% sample of tests, because agents have "time blindness" and will otherwise run a full suite after every edit ([Anthropic, Feb 2026](https://www.anthropic.com/engineering/building-c-compiler); B). The sample was deterministic per agent, so each agent saw a stable subset and different agents covered different subsets. That is test selection for the inner loop, and it is cheap to build.

### Failure mode: the escaped failure that blames the wrong agent

**Symptom.** The nightly full run fails. The failing test was not selected for any PR that day. Twelve agents landed changes in the affected module.

**Diagnosis.** Selection worked as designed: it trades a small escape rate for cost. The problem is attribution. Without it, someone bisects by hand, or every agent is told to "fix the build" and they collide.

**Fix.** Make the nightly run bisect automatically over the day's merged changes, and route the failure to the owning work unit with the offending diff. Record the escape against the selector so its recall is measured over time, not assumed. If escapes per thousand changes rise above your agreed budget (I suggest starting at the published 0.1% faulty-change level; D), widen selection for that module.

## 8.5 Merge queues: why integration becomes load-bearing

A merge queue implements the "not rocket science rule": test the merge result before landing it ([GitHub merge queue docs](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue); [Bors](https://bors.tech/); B). At human volume many organizations get away without one. At factory volume, they do not.

Uber's SubmitQueue paper (EuroSys 2019) gives the baseline and the arithmetic. Over one week before SubmitQueue, Uber's iOS mainline "was green only 52% of the time". And: "With a thousand changes per day, where each change takes 30 minutes to pass all build steps, the turnaround time of the last enqueued change will be over 20 days" ([Uber EuroSys 2019](https://lethain.com/static/blog/2019/eurosys19uber.pdf); B). That is the serial-queue problem: 1,000 × 30 minutes = 500 hours. Uber's answer was speculation: build likely outcomes of the queue in parallel, predicting which changes will pass and which will conflict. With 500 changes an hour and 500 workers, speculative execution brought P50, P95 and P99 turnaround to within 1.2× of an oracle that knew the outcomes in advance (same source; B). The 2025 follow-up added ML-predicted build times, a probabilistic model that prioritizes short builds, and a speculation threshold. Across Uber's Go, iOS and Android monorepos it cut CI resource usage by about 53%, CPU usage by 44% and P95 waiting time by 37% ([arXiv 2501.03440](https://arxiv.org/abs/2501.03440v1); B).

Now apply the factory multiplier. A factory that lands 1,000 agent changes a day into one repository is exactly Uber's thought experiment. A non-speculative queue cannot keep up. A queue that batches without speculation degrades to bisection whenever a batch fails, and a batch fails more often when its contents were written by agents that did not see each other's changes.

```mermaid
flowchart LR
    subgraph Agents["Agent worktrees (single writer each)"]
        A1[Agent 1 change]
        A2[Agent 2 change]
        A3[Agent N change]
    end
    A1 & A2 & A3 --> PR["Pre-merge CI:<br/>selected tests,<br/>cached build"]
    PR -->|pass + evidence| Q["Merge queue<br/>(speculative batches)"]
    PR -->|fail| Back[Back to owning agent]
    Q --> S1["Speculative build:<br/>main + c1"]
    Q --> S2["main + c1 + c2"]
    Q --> S3["main + c1 + c2 + c3"]
    S1 & S2 & S3 --> Land{"Longest passing<br/>prefix lands"}
    Land -->|landed| Main[(main: green)]
    Land -->|failing change| Evict["Evict + bisect,<br/>route to owner"]
    Main --> Night["Post-merge / nightly:<br/>remaining tests,<br/>auto-bisect escapes"]
    Night -->|escape| Evict
```

*Figure 8-1. Where each class of test runs, and where a failure goes. Pre-merge selection keeps PR CI cheap; the speculative queue keeps main green; the nightly full run catches selection escapes and routes them back to an owner.*

**Practical rules for a factory merge queue (D, synthesized from the sources above):**

- **Partition the queue** by independent zones of the dependency graph, so that a failure in one service does not stall unrelated services. Shopify's queue partitioning by monorepo zone has been described by its vendor, but the customer page could not be retrieved in our verification pass (unconfirmed).
- **Serialize hot files.** Lockfiles, dependency manifests, shared schema migrations and generated code registries should be modified only by one designated work unit at a time. KB-0002 lists these as the classic collision points.
- **Require evidence to enter the queue.** The PR carries the CI run ID, the test-file diff (expected empty for implementer agents), and coverage delta. Chapter 6 covers why.
- **Measure mainline green rate daily.** If it falls below 90% for a week, stop increasing agent concurrency (Section 8.2).

## 8.6 Per-agent environments

Agents need isolation for the same reason humans do, but they need more of it, because they run in parallel on one machine and they do not notice when they are stepping on each other. Bun's port, run as 4 shards of 16 agents, had to restrict git commands after agents clobbered each other with `git stash` and `git reset` ([bun.com](https://bun.com/blog/bun-in-rust); B). One agent in the C-compiler run executed `pkill -9 bash` and killed its own loop ([Anthropic](https://www.anthropic.com/engineering/building-c-compiler); B).

The isolation checklist from KB-0002 holds up against the verified evidence:

| Resource | Isolate per agent | Share across agents |
|---|---|---|
| Source checkout | Git worktree per agent | Object store (`.git`) |
| Build output directory | Per worktree (`build/`, `target/`) | Content-addressed cache (local and remote) |
| Dependencies | — | Read-only, content-addressed store (Gradle User Home caches, Maven repository proxy) |
| Ports | Allocated per agent from a range | — |
| Databases | Per agent (container or schema) | Read-only reference snapshot |
| Temp directories | Per agent | — |
| Containers | Per agent, labelled with the agent ID | Image layers |
| Processes | Kill orphans by agent label at session end | — |

For Java, the per-agent database usually means a container started per test run (Testcontainers is the common JVM choice) or a schema per agent on a shared instance. The container approach is more isolated and more expensive. The schema approach is cheaper but shares a buffer pool and connection limit, so a single agent's runaway test can slow everyone.

Some workloads cannot run on a developer machine at all. Shopify's agents ran on Linux and could not build iOS apps, so it built a fleet of remote Macs with simulators reachable over SSH, plus separate Linux hosts for Android emulators. "Each River session gets its own environment" ([Shopify Remote Dev](https://shopify.engineering/remote-dev); B). The equivalent in a legacy Java estate is the service that only runs against a licensed database, a mainframe connector or a specific application server. Plan remote, per-session environments for those from the start.

Harness hygiene matters as much as isolation. The C-compiler run used terse console output and put `ERROR` on the same line as its reason, so an agent grepping a log finds the cause without reading thousands of lines ([Anthropic](https://www.anthropic.com/engineering/building-c-compiler); B). Gradle and Maven are verbose by default. Wrap them so that agents see a short summary and a path to the full log.

> [AUTHOR NOTE: describe the per-agent isolation problems you hit on your own large Java estate (port collisions, shared test databases, orphaned JVMs), anonymized, and which fix worked.]

## 8.7 Shared stores and lease-based garbage collection

A hundred agents with a hundred worktrees and a hundred private caches will exhaust disk long before they exhaust CPU. A hundred agents sharing one cache with no retention policy will either fill the disk or, if a naive LRU evicts aggressively, delete artifacts that a live agent is about to need. The author's earlier analysis (KB-0002) evaluated a public proposal for a central "build server" for parallel agents and concluded that the problem is real and amplified by agents, but that the solution is not new. The literature review for this book checked that analysis and corrected parts of it. This section presents the corrected design.

### The concepts already exist

Every requirement in the proposal maps to an established computer-science idea:

- **Shared package store → content-addressed storage.** pnpm, uv, Nix and Cargo already store dependencies by content hash and link them into projects.
- **Compile once, reuse everywhere → a hermetic, content-addressed build cache.** Bazel's action cache plus content-addressed store (AC + CAS), sccache and ccache key outputs by a hash of their inputs.
- **A central server that manages lifecycle → garbage collection over a reference graph.** Nix has done this since 2004: a store path is live if it is reachable from a registered root.

KB-0002 also corrected the proposal's claim that existing caches are "one-way" and cannot manage retention. In Bazel's remote-cache model, eviction is the server's job ([Bazel remote caching](https://bazel.build/remote/caching); B, not re-checked), Bazel 7.4+ can garbage-collect its local disk cache, and Cargo records last-use times in SQLite and cleans its cache automatically ([Rust blog, Dec 2023](https://blog.rust-lang.org/2023/12/11/cargo-cache-cleaning.html); B, not re-checked). Buildbarn checks that all of an action's outputs are still in the CAS before returning an action-cache hit, which prevents a hit that points at evicted data ([Buildbarn ADRs](https://github.com/buildbarn/bb-adrs); B, not re-checked).

What existing tools lack is **retention by reference**: keeping an artifact because a live agent's worktree still needs it, not because it was used recently.

### Corrections from the review

The literature review (Appendix A) changed three things in KB-0002, and the design below reflects them.

1. **In-flight deduplication is not wholly missing.** KB-0002 listed it as a gap: twenty agents that miss the cache at the same moment all build the same thing. BuildBuddy's remote executor reportedly merges identical in-flight actions ([BuildBuddy blog](https://www.buildbuddy.io/blog/tags/engineering); B vendor, not re-checked). The real gap is narrower: **agent-aware brokering for local, multi-worktree JVM builds**, where no remote executor is in the path.
2. **The Rust tools are not what KB-0002 implied.** mbx is a daemon-less, content-addressed Rust build cache whose keys contain no checkout-specific absolute paths, so one worktree's build warms its siblings ([jdx.dev, Sep 2026](https://jdx.dev/posts/2026-09-05-introducing-mr-boxington?a=1); B, not re-checked). cargo-hauler *coordinates* builds across concurrent agent sessions: it refuses `cargo clean` while builds are in flight, turns long builds into tickets agents wait on, and holds an agent's turn until its build lands. It does not share artifacts ([cargo-hauler README](https://cdn.jsdelivr.net/npm/cargo-hauler@0.14.1/README.md); B, not re-checked). A third tool named in KB-0002, "mitts", could not be found and should be treated as unconfirmed.
3. **No JVM equivalent exists.** As of December 2026 there is no Gradle or Maven analogue of cargo-hauler and no benchmark of a shared JVM cache across agent worktrees. The proposal's "80% savings in compile time and disk" remains a D-grade claim that depends entirely on hit rate.

### The five-layer design

```mermaid
flowchart TB
    subgraph Clients["Agent worktrees"]
        W1[Worktree 1<br/>lease: heartbeat]
        W2[Worktree 2<br/>lease: heartbeat]
        W3[Worktree N<br/>lease expired]
    end
    subgraph L3["3. Build broker"]
        SF["Single-flight:<br/>one build per action key"]
        BUD["Budgets:<br/>max concurrent JVMs,<br/>memory, CPU"]
    end
    subgraph L2["2. Action cache + output CAS"]
        AC[(Action cache<br/>key = hash of inputs,<br/>paths normalized)]
        CAS[(Output CAS)]
    end
    subgraph L1["1. Input store"]
        IN[(Content-addressed deps<br/>hardlink / reflink,<br/>same filesystem)]
    end
    subgraph L4["4. Root registry"]
        RR[("Roots with leases:<br/>worktree → lockfile closure<br/>+ recent outputs")]
    end
    subgraph L5["5. Collector"]
        GC["Mark: live = closure of<br/>unexpired roots<br/>Sweep: to trash, then delete"]
    end
    W1 & W2 --> SF
    SF --> BUD --> AC
    AC --> CAS
    W1 & W2 -.->|renew| RR
    W3 -.->|expired, root dropped| RR
    W1 & W2 --> IN
    RR --> GC
    GC -->|unreachable| CAS
    GC -->|unreachable| IN
```

*Figure 8-2. The corrected five-layer shared-build design. Agents renew leases on their roots; the collector keeps everything reachable from an unexpired root and moves the rest to a trash area before deletion. The broker deduplicates in-flight work and enforces resource budgets.*

1. **Input store.** Dependencies stored by content hash on the same filesystem as the worktrees, linked in by hardlink or reflink so that a hundred worktrees do not hold a hundred copies. For Java this is the dependency cache under Gradle User Home, or a local Maven repository fronted by a repository proxy. Treat it as read-only for agents.
2. **Action cache plus output CAS.** Outputs keyed by a hash of normalized inputs, with checkout paths stripped. For Gradle this is the build cache after the relocatability audit in Section 8.3. For Bazel it is the AC and CAS. Apply Buildbarn's rule: never return an action-cache hit unless every referenced output is still present.
3. **Build broker.** A per-host process through which agents request builds. It does single-flight deduplication (the second request for the same action key waits for the first instead of building again) and enforces budgets: maximum concurrent JVMs, memory and CPU. KB-0002's sharpest point is that **a hundred concurrent compilers exhaust memory before they exhaust disk**. A Gradle daemon commonly holds a heap of several gigabytes; a host with a hundred of them is out of memory. The broker turns "every agent launches its own daemon" into a bounded pool.
4. **Root registry with leases.** Each worktree registers a root: its lockfile closure and its recent outputs. The root carries a lease that the agent's harness renews by heartbeat. If the agent crashes, the lease expires and the root disappears. This is the key design choice. KB-0002 rejected client-reported reference counting because a crashed agent never decrements its count and the artifact leaks forever. Leases, as used in Java RMI's distributed GC and in Network Objects, fail safe: the default outcome of a crash is release, not leak.
5. **Collector.** A tracing collector, not reference counting. The live set is the closure of all roots with unexpired leases, plus a recency window. Everything else goes to a trash area first and is deleted after a grace period, a two-phase delete that lets a slow agent recover a just-collected artifact.

KB-0002's adopt-versus-build advice also survived review: adopt existing caches for each ecosystem (Bazel with a local bazel-remote or Buildbarn for polyglot monorepos; Gradle's cache and a remote cache node for Gradle; pnpm or uv for JS and Python tooling), and build only the cross-tool root-and-lease registry, which nobody sells.

### Decision rule: do you need the broker?

Build the broker and lease registry only when the cheap fixes stop working (thresholds D):

- **Concurrent agents per host ≤ 8:** per-worktree build directories, the shared Gradle User Home cache after the relocatability audit, and a cap on Gradle daemons per host are usually enough.
- **9–32 agents per host, or repeated out-of-memory kills:** add a broker with single-flight deduplication and a JVM budget. Add a remote cache node.
- **More than 32 agents per host, or disk use growing without bound:** add the lease registry and tracing collector, or move builds off-host to remote execution.

> [LAB TODO: measure peak resident memory, disk growth and duplicate-build count for 4, 16 and 64 concurrent agents running `./gradlew test` on a public multi-module Java project, with and without a single-flight broker and a daemon cap.]

## 8.8 Resource budgets and the dedicated infrastructure team

Resource budgets are governance applied to machines. The same logic that caps an agent's tokens (Chapter 7) caps its builds. A factory needs budgets at three levels:

- **Per agent:** maximum concurrent builds (usually one), maximum full-suite runs per hour, and a CPU-minute budget per work unit. An agent that triggers a heavy pipeline twenty times an hour to fix one dependency, a pattern described in practitioner essays ([Substack essay](https://shivsagarrr.substack.com/p/the-agentic-bottleneck-why-ai-coding); D), should hit a wall and escalate rather than keep spending.
- **Per host:** maximum JVMs, memory reserved for the operating system and the broker, and disk quotas per worktree.
- **Per pipeline:** runner-minutes per day per team or per migration wave, reported next to merged-change counts so that cost per verified change is visible.

Shopify's phrase "the build cache became a product" implies an owner. The infrastructure described in this chapter (caches, selection, queues, brokers, environments, budgets) is a platform with users, SLOs and an on-call rotation. It needs a dedicated team, sized before the factory scales, and that team's first deliverable is the sizing worksheet in Section 8.2 with real numbers. Chapter 13 discusses the role.

## Playbook

Use this checklist before raising agent concurrency past a pilot.

**Measure**
- [ ] Baseline week recorded: CI jobs/day, runner-hours, P50/P95 queue wait, PR-to-merge time, mainline green rate, cache hit rate, tests per PR.
- [ ] Every stateful CI service listed, with its tested capacity in events per second.
- [ ] Sizing worksheet (Section 8.2) completed with a 10–25× target for the control plane.

**Build**
- [ ] Gradle relocatability audit passed: a second worktree gets a fully cached build. The check runs in CI.
- [ ] Shared remote cache in place, with a rebuild-from-clean comparison to catch stale hits (essential for the Maven extension).
- [ ] Gradle daemons per host capped; build output directories per worktree.

**Test**
- [ ] Test selection on PRs; remaining tests post-merge or nightly; every test runs at least once per changeset.
- [ ] Deterministic sampled `--fast` mode for the agent inner loop.
- [ ] Nightly failures auto-bisected and routed to the owning work unit; selector escapes counted.

**Integrate**
- [ ] Speculative merge queue, partitioned by dependency zone.
- [ ] Hot files (lockfiles, migrations, dependency manifests) serialized through one owner.
- [ ] Queue entry requires evidence: CI run ID, empty test diff for implementers, coverage delta.

**Isolate and budget**
- [ ] Per-agent worktree, ports, database, temp directory and container labels; orphan cleanup at session end.
- [ ] Remote per-session environments for workloads that cannot run on the agent host.
- [ ] Per-agent, per-host and per-pipeline budgets enforced, with escalation instead of retry.
- [ ] Lease registry and tracing collector in place before more than ~32 agents share a host (D).

**Stop conditions:** pause scaling if P95 queue wait doubles, mainline green rate falls below 90%, cache hit rate falls below 50%, or control-plane incident intervals shrink month on month.

## Key takeaways

- First-party 2026 data shows agent-driven CI load growing by an order of magnitude or more within months: 25× CI jobs in six months at Anthropic, a quadrupling test suite at Linear, more than 40% of GitHub PRs agent-started. Plan for 10–25×.
- The stateful CI control plane (test selection, result ingestion, merge-queue state) breaks before the runner fleet. Shrinking fix lifetimes are the warning sign. Design it stateless and horizontally scalable from the start.
- For Java, the cheapest large win is making Gradle or Maven caches work across agent worktrees. Undeclared path sensitivity defaults to ABSOLUTE and silently defeats sharing.
- Most build-acceleration speedup figures are vendor-reported. Meta's predictive test selection (2× cost reduction, >99.9% of faulty changes still caught) and Uber's SubmitQueue (52% green before; ~53% CI resource reduction in the 2025 follow-up) are the peer-reviewed anchors.
- At factory volume a speculative merge queue is load-bearing. A thousand 30-minute changes a day cannot be landed serially.
- Shared content-addressed stores need retention by reference: roots with leases and a tracing collector, not client-reported reference counts. Memory, not disk, is the first host resource to run out.
- No agent-aware JVM build broker or shared-cache benchmark exists as of December 2026. Expect to build the thin coordination layer yourself.

## Sources

- Anthropic, "Agentic coding is straining CI: here's how we scaled test impact analysis at Anthropic" (Sep 2026): https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic
- Anthropic, "Building a C compiler with a team of parallel Claudes" (Feb 2026): https://www.anthropic.com/engineering/building-c-compiler
- GitHub, Octoverse 2026 (Oct 2026): https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/
- Linear, "CI bottleneck reworked" (Sep 2026): https://linear.app/now/ci-bottleneck-reworked
- Shopify Engineering, "Under the River" (May 2026): https://shopify.engineering/under-the-river
- Shopify Engineering, "Remote Dev" (Oct 2026): https://shopify.engineering/remote-dev
- Bun, "Bun in Rust" (2026): https://bun.com/blog/bun-in-rust
- Gradle, Performance guide (9.9.0): https://docs.gradle.org/9.9.0/userguide/performance.html
- Gradle, Build cache: https://docs.gradle.org/current/userguide/build_cache.html
- Gradle, Build cache concepts (path sensitivity and relocatability): https://docs.gradle.org/current/userguide/build_cache_concepts.html
- Gradle, Configuration cache: https://docs.gradle.org/current/userguide/configuration_cache.html
- Develocity, Predictive Test Selection user manual (2026.2): https://docs.gradle.com/develocity/2026.2/using-develocity/predictive-test-selection/
- Gradle, Predictive Test Selection product page: https://gradle.com/develocity/product/predictive-test-selection/
- Gradle, Netflix customer story (vendor-reported): https://gradle.com/customers/story/netflix
- Develocity, Maven build cache (legacy): https://docs.gradle.com/develocity/maven-build-cache
- Apache Maven Build Cache Extension, concepts: https://maven.apache.org/extensions/maven-build-cache-extension/concepts.html
- bazelbuild/rules_jvm_external: https://github.com/bazelbuild/rules_jvm_external
- Bazel, Remote caching: https://bazel.build/remote/caching
- Buildbarn ADRs: https://github.com/buildbarn/bb-adrs
- Study of CI caching in 383 Bazel projects, arXiv 2405.00796: https://ar5iv.arxiv.org/html/2405.00796
- EngFlow, Iterable case (Jul 2026, vendor-reported): https://blog.engflow.com/2026/07/28/iterable-cuts-p90-build-time-from-42-minutes-to-17-minutes-with-engflow/
- EngFlow, Envoy Mobile case study (vendor-reported): https://www.engflow.com/caseStudies/envoymobile
- Snowflake, Fast and reliable builds with Bazel: https://www.snowflake.com/en/engineering-blog/fast-reliable-builds-snowflake-bazel
- BuildBuddy engineering blog: https://www.buildbuddy.io/blog/tags/engineering
- Machalica et al., "Predictive Test Selection" (ICSE-SEIP 2019), arXiv 1810.05286: https://arxiv.org/abs/1810.05286
- Ananthanarayanan et al., "Keeping Master Green at Scale" (EuroSys 2019): https://lethain.com/static/blog/2019/eurosys19uber.pdf
- Juloori et al., "CI at Scale: Lean, Green, and Fast", arXiv 2501.03440: https://arxiv.org/abs/2501.03440v1
- GitHub Docs, Managing a merge queue: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue
- Bors: https://bors.tech/
- jdx, "Introducing Mr. Boxington" (mbx, Sep 2026): https://jdx.dev/posts/2026-09-05-introducing-mr-boxington?a=1
- cargo-hauler README (0.14.1): https://cdn.jsdelivr.net/npm/cargo-hauler@0.14.1/README.md
- Rust blog, Cargo cache cleaning (Dec 2023): https://blog.rust-lang.org/2023/12/11/cargo-cache-cleaning.html
- Qovery, AI DevOps 2026 (D): https://www.qovery.com/blog/ai-devops-2026-cicd-pipeline-bottleneck
- CRECSO, AI coding agents and server requirements (D): https://www.crecso.com/journal/how-ai-coding-agents-change-cloud-server-requirements/
- "The agentic bottleneck" (Substack essay, D): https://shivsagarrr.substack.com/p/the-agentic-bottleneck-why-ai-coding
- Internal digest KB-0002, "Shared builds and dependency storage for many parallel coding agents" (author's notes, corrected by the literature review, Appendix A)
