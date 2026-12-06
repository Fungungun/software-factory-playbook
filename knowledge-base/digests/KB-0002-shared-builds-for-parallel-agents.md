**English** · [简体中文](KB-0002-shared-builds-for-parallel-agents.zh-CN.md) <!-- lang-switch -->

# KB-0002: Shared Builds and Dependency Storage for Many Parallel Coding Agents

- Original: private notes, not in the public repository
- Source: the user's own research notes (Claude Doc, 2026-11-29), evaluating an online proposal on "codebase management with 100 parallel agents"
- Type: internal note (technical evaluation)
- Topic tags: `build-infra` `caching` `dependency-management` `garbage-collection` `multi-agent`

## In one sentence

The problem is real, and agent workloads amplify it, but the solution isn't new: content-addressed storage + a content-addressed build cache + tracing GC based on roots and leases. What is genuinely missing is "retention by reference" and "in-flight deduplication".

## Key points

1. The proposal's three requirements ↔ existing CS concepts: a shared package store = content-addressed storage (pnpm, uv, Nix, Cargo); compile once, reuse everywhere = a hermetic content-addressed build cache (Bazel AC+CAS, sccache, ccache); a central server managing lifecycle = garbage collection over a reference graph (Nix has done this since 2004).
2. The proposal's claim that Bazel/sccache caches are "one-way and can't manage retention" is inaccurate: bazel-remote has LRU, and Bazel 7.4+ garbage-collects its own disk cache. The real gap is **retention by reference** (whether any live repository still needs it), not by recency of use.
3. Weaknesses of the proposed design: client-reported reference counts are fragile (an agent crash leaks); duplication with the lockfile; source and binaries lumped together; a single point of failure; friction from the registration step; **no in-flight deduplication** (20 agents missing at the same time); **no resource budgets** (100 concurrent compilers exhaust memory first).
4. A sturdier five-layer design: input store (content-addressed, reflink/hardlink, same filesystem) → Action Cache + output CAS (path normalization) → build proxy (single-flight deduplication, CPU/memory budgets, optional remote execution) → a root registry with leases (heartbeats renew leases; expired ones are removed automatically) → a collector (live set = lockfile closure of active roots + recent outputs; everything else goes to a trash area).
5. Adopt vs. build: for a polyglot monorepo, Bazel/Buck2 + a local bazel-remote/Buildbarn; for Cargo, a shared build-dir + mbx/cargo-hauler; for JS/Python, pnpm/uv. Only a cross-tool root-and-lease registry is worth building yourself.
6. Checklist for many agents sharing one codebase: one worktree and output directory per agent; hermetic, reproducible builds; `check`-style commands in the inner loop; ports/databases/temp directories/containers isolated per agent; cached test results; kill orphan processes; split work by module ownership; short branches + a merge queue; serialize changes to shared hotspot files (lockfiles, migration files); budgets and periodic GC for every cache.

## Quotable claims

| Claim | Source | Evidence grade | Notes |
|---|---|---|---|
| In Bazel's remote caching model, eviction is the server's responsibility | Bazel remote caching docs | B | Link in the original |
| Bazel 7.4+ garbage-collects the local disk cache | Bazel docs / flag `--experimental_disk_cache_gc_max_size` | B | |
| Buildbarn checks that all outputs are still in the CAS before returning an AC hit | Buildbarn ADR 0002 | B | |
| Cargo records cache last-use times in SQLite and cleans up automatically about once a day | Rust blog 2023-12-11 | B | |
| Sharing build caches across workspaces is a Rust 2026 project goal | rust-lang goals 2026 | B | |
| cargo-hauler, mbx and mitts are build proxies that appeared in 2025–2026 specifically for parallel agents | Each project's page | B | Young projects; to be evaluated |
| "Saves 80%+ of build time and disk" | The proposal under evaluation | D | Depends on hit rate; needs measurement |

## Concepts and entities

Content-addressed storage (CAS), Action Cache, Remote Execution API, hermetic builds, single-flight, jobserver, GC roots, leases (Java RMI / Network Objects), tracing vs. reference counting, two-phase deletion. Tools: Nix, pnpm, uv, Cargo, Bazel, Buck2, bazel-remote, Buildbarn, BuildBuddy, NativeLink, sccache, ccache. Literature: Build Systems à la Carte (Mokhov et al.), Dolstra's PhD thesis, the GC Handbook, Google's monorepo (CACM 2016).

## Can be used for

- Book: core material for Chapter 8 (infrastructure bottlenecks); the Appendix A checklist
- Post topics:
  - "100 agents compiling at once: your machine dies of memory before disk"
  - "In the agent era, build caching doesn't lack a cache — it lacks in-flight deduplication"
  - "Don't manage agents' dependencies with reference counting; use leases"
- Lab: measure hit rate, peak memory and deduplication gains for concurrent multi-agent builds on a public Java project (the public version of the [internal project] build bottleneck)

## To verify / to trace

- [ ] Equivalent solutions in the Java/Maven/Gradle ecosystem (the original leans toward Rust/JS/Python): Gradle build cache, Gradle Enterprise/Develocity, the Maven build cache extension — directly relevant to [internal project]-like scenarios
- [ ] The link to the original online post that was evaluated

## Verification update (2026-12-02)

Some claims on this card have been verified or corrected against primary sources; see Appendix A of the literature review:
`research/literature-review/reports/AI software factories for legacy modernization.md` → "Appendix A. Corrections and updates to the reader's prior notes".
The review takes precedence; the original table above is kept as a historical record.
