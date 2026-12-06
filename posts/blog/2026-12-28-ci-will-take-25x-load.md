---
status: draft
generated: 2026-12-02
review: needs author review
channel: blog
suggested_publish_date: 2026-12-28
evidence_checked: 2026-12-02
main_source: research/literature-review/reports/AI software factories for legacy modernization.md
---
**English** · [简体中文](2026-12-28-ci-will-take-25x-load.zh-CN.md) <!-- lang-switch -->

# Your CI Will Take 25× the Load. Plan the Control Plane First.

*Evidence grades: **B** = primary public source; **C** = secondary relay; **D** = my inference or forecast. Tool details are [as of 2026-12].*

"Our CI job volume increased 25x over 6 months."

That is Anthropic, writing about its own engineering organization in 2026. The test-impact-analysis service that was supposed to keep CI cheap failed under the load. Three successive quick fixes lasted **70 days, then 29 days, then less than a day**. Their advice to everyone else: "assume your architecture will be at a 25x load within two quarters" and "Keep state out of the process from the start" ([Anthropic CI article](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic); B).

If you are planning an AI factory for a large legacy estate, this is the part that breaks first. Not the model. Not the prompts. The build and test infrastructure that every agent change has to pass through.

## Everyone who scaled agents hit the same wall

| Organization | What happened | Source |
|---|---|---|
| Anthropic | CI job volume **25×** in 6 months; TIA service failed repeatedly | [Anthropic](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic) (B) |
| Linear | Test suite almost **quadrupled** in 2026; agents writing most of ~**2,000 new tests a week** | [Linear](https://linear.app/now/ci-bottleneck-reworked) (B) |
| Shopify | "CI had to scale by an order of magnitude, almost overnight. Merge queues became load-bearing. The build cache became a product." Three or four agentic workflows "were enough to max out a laptop" | [Shopify Engineering](https://shopify.engineering/under-the-river); [Shopify Remote Dev](https://shopify.engineering/remote-dev) (B) |
| GitHub (platform-wide) | Actions at **1,440 jobs per second**, more than 3× the prior year; **>40%** of PRs started with an agent's draft by September 2026, up from 17% in March | [Octoverse 2026](https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/) (B) |

A migration factory is worse than general agent use on this axis. Every slice needs a build, a test run and usually a re-run after a fix. Bun's port produced **6,778 commits in 11 days** ([bun.com](https://bun.com/blog/bun-in-rust); B). That is roughly 600 commits a day from one project.

## The levers that work are old. Their value is new.

None of the effective fixes were invented for agents. They were built for large monorepos and are now load-bearing.

| Lever | Evidence | Grade |
|---|---|---|
| Hermetic, content-addressed build caches | A study of 383 Bazel projects found a **4.22×** median CI speedup from caching ([arXiv 2405.00796](https://ar5iv.arxiv.org/html/2405.00796)) | B, not re-checked |
| Predictive test selection | Meta's version **halved** testing infrastructure cost while still catching >95% of individual failures and >99.9% of faulty changes ([arXiv 1810.05286](https://arxiv.org/abs/1810.05286)) | B |
| Speculative merge queues | Before SubmitQueue, Uber's iOS mainline "was green only **52%** of the time" ([Uber EuroSys 2019](https://lethain.com/static/blog/2019/eurosys19uber.pdf)); the 2025 follow-up cut CI resource use by about **53%** ([arXiv 2501.03440](https://arxiv.org/abs/2501.03440v1)) | B |
| Per-agent remote environments | Shopify built per-session remote Mac and Linux environments after laptops maxed out | B |

Vendor build-acceleration claims (hours saved per year, percentage test-time reductions) are useful marketing but D-grade evidence. Measure on your own builds.

## The JVM-specific trap: caches that silently miss across worktrees

Parallel agents usually each get their own git worktree. That is the right call for isolation (Bun's agents clobbered each other with `git stash` and `reset` until git was restricted). But it has a cost on the JVM that is easy to miss.

Gradle's local build cache lives in the shared Gradle User Home by default, so in principle worktrees can share it. However, task inputs without declared path sensitivity **default to ABSOLUTE** and are "considered non-relocatable" ([Gradle build cache concepts](https://docs.gradle.org/current/userguide/build_cache_concepts.html); B). In practice that means a custom task that sees `/work/agent-07/src/...` will not reuse the output built from `/work/agent-12/src/...`. Every agent rebuilds from scratch. Maven's build-cache extension (Maven ≥ 3.9.0) offers local and remote caches but describes its own invalidation as "an approximation" (B).

I did not find a public Java/Gradle/Maven **agent-aware build broker**, or a benchmark of a shared cache across concurrent agent worktrees (main review; statement of absence). The Rust ecosystem has early tools: mbx, a daemon-less, path-independent cache, and cargo-hauler, which coordinates builds across agent sessions ([jdx.dev](https://jdx.dev/posts/2026-09-05-introducing-mr-boxington?a=1); [cargo-hauler README](https://cdn.jsdelivr.net/npm/cargo-hauler@0.14.1/README.md); B, not re-checked). BuildBuddy's remote executor reportedly merges identical in-flight actions (B, vendor, not re-checked). For Java estates, this is a gap.

## The control plane, drawn

```mermaid
flowchart TB
    subgraph Agents["N agent worktrees"]
        A1[agent 1] 
        A2[agent 2]
        A3[agent N]
    end
    A1 & A2 & A3 --> B[Build broker<br/>single-flight dedup,<br/>CPU/memory budgets]
    B <--> C[(Content-addressed<br/>action + output cache,<br/>relocatable keys)]
    B --> T[Predictive test selection<br/>per change]
    T --> Q[Speculative merge queue]
    Q --> N[Nightly full suite<br/>+ held-out oracle]
    N -. misses found .-> T
    B --> O[Tracing collector:<br/>queue time, cache hit rate,<br/>cost per verified change]
```

*Reading the diagram: agents never call the build tool directly at scale; they go through a broker that deduplicates identical work and enforces budgets. Test selection keeps per-change cost down; the nightly full run catches what selection missed and feeds that back.*

The pieces already exist in computer science: content-addressed input stores, an action cache, a broker with single-flight deduplication and resource budgets, a registry with leases for shared resources, and tracing. My recommendation (D) is to adopt existing tools for all of these and build only the thin agent-specific layer (leases and budgets across worktrees).

## Agent-specific hygiene

Agents use CI differently from people. The C-compiler project documented several small, cheap fixes ([Anthropic, Feb 2026](https://www.anthropic.com/engineering/building-c-compiler); B):

- **Terse console output**, with `ERROR` on the same line as the reason, so the agent does not burn context reading logs.
- A deterministic **1% or 10% `--fast` test sample** to counter agents' "time blindness": they will happily wait on a 40-minute suite for every small change.
- **Process guards.** One agent ran `pkill -9 bash` and killed its own loop.

## A capacity sketch (D, illustrative only)

Suppose your current CI runs at 40% average utilization and peaks at 90% at release time. A 25× load means you need roughly 10× more raw capacity even after a 2.5× gain from caching and test selection, and your *peak* problem becomes a *baseline* problem. The numbers here are made up to show the arithmetic; substitute yours. The point is that the order of magnitude is not something you buy on a credit card the week the pilot starts.

[AUTHOR NOTE: optional anonymized order-of-magnitude statement about CI or compile time as a bottleneck on a large estate. No internal figures or system names.]

## What to do Monday

1. **Baseline CI.** Record jobs per day, p50/p95 queue time, cache hit rate and cost per job for the last 30 days. You will need these to see the curve bend.
2. **Do the 25× arithmetic.** Multiply jobs per day by 25 and check what breaks: runners, artifact storage, the test-impact service, the merge queue.
3. **Test cache relocation.** Build the same commit in two different worktree paths. If the second build is not mostly cache hits, find the tasks with ABSOLUTE path sensitivity and annotate them (`@PathSensitive(RELATIVE)`).
4. **Turn on a merge queue** for the main migration branch, and add predictive or impact-based test selection with a full nightly run.
5. **Give agents a fast mode.** Add a deterministic sampled test target and terse output for agent runs.
6. **Keep state out of the process.** If you run a test-impact or build-broker service, design it stateless from day one, per Anthropic's advice.

Next post: review overload is the real constraint, and how to set an output budget your reviewers can actually absorb.
