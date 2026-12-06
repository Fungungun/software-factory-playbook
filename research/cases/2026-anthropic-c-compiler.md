**English** · [简体中文](2026-anthropic-c-compiler.zh-CN.md) <!-- lang-switch -->

# Anthropic: a C compiler in Rust built by 16 parallel Claude agents

Verification status: primary page fetched in full (notes file 03, Q on slicing and economics; marked "B [V]").

## Summary card

- **Source:** Nicholas Carlini, "Building a C compiler with a team of parallel Claudes", Anthropic Engineering, 5 Feb 2026 — https://www.anthropic.com/engineering/building-c-compiler . KB ID: none yet.
- **Evidence grade:** B (first-party engineering post), self-reported.
- **Scale:** ~100k lines of Rust; 16 parallel agents; ~2,000 Claude Code sessions over 2 weeks.
- **Migration:** none (greenfield build against an existing spec and oracle). Included because it is the most detailed public account of **parallel agent coordination against a test oracle** and of an oracle-slicing trick directly reusable in migrations.
- **Method:** no orchestrator, no inter-agent messaging. Each agent runs a `while true` loop launching a fresh Claude Code session in its own Docker container; a bare upstream git repo at `/upstream`, each agent clones to `/workspace`; task lock = a file in `current_tasks/`; git sync collisions push agents to other tasks; merge conflicts mostly resolved by Claude. README and progress files instead of memory.
- **Verification method:** test suites (agents pick the "next most obvious" failing test); CI added after regressions; **GCC as a reference oracle** for the Linux kernel build; delta debugging.

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| ~100k lines of Rust; compiler builds Linux 6.9 on x86, ARM and RISC-V | **Measured** (self-reported) | [Anthropic, 5 Feb 2026](https://www.anthropic.com/engineering/building-c-compiler) | B |
| 16 agents, ~2,000 sessions, 2 weeks | Measured | same | B |
| When the target became one monolithic task (compile the kernel), "16 agents gave no speedup" — all hit the same bug and overwrote each other's fixes | **Measured** (qualitative) | same | B |
| Remaining limits: 16-bit x86 boot still calls GCC; no own assembler/linker; generated code slower than GCC -O0; Rust quality below expert level | Measured (self-reported limits) | same | B |

## Cost

| Item | Value | Type | Source | Grade |
|---|---|---|---|---|
| Tokens | ~2B input / 140M output (~14:1 input:output) | **Measured** | [Anthropic](https://www.anthropic.com/engineering/building-c-compiler) | B |
| API cost | "just under $20,000" | Measured | same | B |
| Per line | ~$0.20 per line of output (derived in notes file 03) | Derived | — | D |

## Pitfalls and fixes

1. **All agents converge on the same failure** once work stops being independent → **GCC oracle slicing**: compile most files with GCC and a random subset with Claude's compiler, so each agent sees a different failing file; then **delta debugging** to isolate file pairs that fail together.
2. **New features broke old ones** → add CI.
3. **Context pollution from verbose test output** → terse console output, logs to files, `ERROR` on the same line as its reason (grep-able), precomputed summary stats.
4. **"Time blindness"** (agents spending hours on full test runs) → deterministic per-agent `--fast` 1% or 10% test sample.
5. One agent ran `pkill -9 bash` and killed its own loop.
6. Carlini: passing tests can be mistaken for completion; "the verifier must be nearly perfect, or the agent solves the wrong problem."

## Our assessment

**Credibility.** High as an engineering report: precise numbers, failure modes and limitations stated by the author. It is a capability demo, not a production system.

**Conflicts of interest.** Strong: Anthropic built it with its own model and publishes it as a showcase.

**Transferable to a 3M-line multi-service Java modernization.**
- **Oracle slicing with a reference implementation**: when migrating a service, route a random subset of modules/endpoints through the new implementation and the rest through the legacy one, so parallel agents get distinct failures. This is a direct recipe for parallelising a monolithic "make it all pass" phase.
- **Agent-friendly harness output** (terse, grep-able, summarised, sampled tests) is cheap and applies to Maven/Gradle builds.
- **Parallelism only helps with independent failing units** — size agent count to the number of independent verifiable work items.
- Simple file-lock coordination worked at 16 agents; expect it to need more at hundreds.

## Usable for

- **Book:** Ch 5 (decentralised workers, file locks); Ch 6 ("verifier must be nearly perfect"); Ch 7 (14:1 input/output, $20k); Ch 8 (sampled tests, harness output design); Ch 9 (reference-oracle slicing, delta debugging).
- **Posts:** "16 agents, zero speedup — until we sliced the oracle"; "Design your build output for agents."
