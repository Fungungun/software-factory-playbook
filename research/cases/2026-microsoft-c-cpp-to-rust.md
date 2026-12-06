**English** · [简体中文](2026-microsoft-c-cpp-to-rust.zh-CN.md) <!-- lang-switch -->

# Microsoft: "eliminate every line of C and C++ by 2030" — goal, walk-back, and the CoreAI modernization programme

Verification status: InfoWorld/The Register relays checked; "Cheap code, precious trust" primary read 2026-12-02 (notes file 02, Q7; Verification log rows 32–34).

## Summary card

- **Source:**
  - Galen Hunt (Distinguished Engineer) LinkedIn post, ~20 Dec 2025 (InfoWorld on 24 Dec: "four days ago"), quoted in: The Register, 24 Dec 2025 (updated 29 Dec) — https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration ; InfoWorld, 24 Dec 2025 — https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html ; Windows Central — https://www.windowscentral.com/microsoft/windows-11/my-goal-is-to-eliminate-every-line-of-c-and-c-from-microsoft-by-2030-microsoft-bets-on-ai-to-finally-modernize-windows ; TechRadar — https://www.techradar.com/computing/cloud-computing/microsoft-engineer-clarifies-speculation-around-plans-to-eliminate-c-c-languages-by-2030
  - Sriram Rajamani (CVP) and Tim Bozarth (CVP), "Cheap code, precious trust: Code modernization at scale", Microsoft Command Line, 26 Oct 2026 — https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/
  - KB ID: none yet
- **Evidence grade:** 2030 goal and walk-back: **C** for the quotes (verbatim, but relayed by press; the LinkedIn post was not read directly); the goal and North Star are **D** as forecasts ("C quote, D forecast"). Command Line milestones and methods: **B** (first-party).
- **Scale:** aspiration: all C/C++ at Microsoft. North Star: "1 engineer, 1 month, 1 million lines of code." Case studies: Windows (several hundred million lines; "a 400-million-line codebase") moved to Clang/LLVM toolchain support; ~30,000 lines translated with guidance by Sep 2025.
- **Migration:** C/C++ → Rust (research), plus toolchain migration (MSVC → Clang/LLVM support) and static-analysis findings remediation (CodeQL, PREfast, Roslyn).
- **Method:** "combine AI and Algorithms"; agents as planners ("by May 2025, agents had become better planners than our pipelines"); **feature-by-feature** migration rather than line-by-line.
- **Verification method:** differential testing of source vs target; **tests held out from the agent** "so it can't overfit to them"; formal specs extracted from code; model checking; proofs in F* and Lean via "a TLA+-to-F* and TLA+-to-Lean compiler that we're building"; C/C++ translated "into Verus-verified Rust".

## Results

| Figure / statement | Type | Source (date) | Grade |
|---|---|---|---|
| "My goal is to eliminate every line of C and C++ from Microsoft by 2030" | **Predicted / goal** — walked back | [The Register, 24 Dec 2025](https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration); [InfoWorld](https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html) | C quote / D forecast |
| "1 engineer, 1 month, 1 million lines of code" North Star | Predicted / goal | same | C quote / D forecast |
| Walk-back: "Windows is *NOT* being rewritten in Rust with AI"; "My team's project is a research project"; InfoWorld: "a personal goal, not a corporate one" | Claimed (clarification) | [InfoWorld](https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html); [TechRadar](https://www.techradar.com/computing/cloud-computing/microsoft-engineer-clarifies-speculation-around-plans-to-eliminate-c-c-languages-by-2030) | C |
| Jan 2025: generated Rust "didn't compile" | Measured (milestone, qualitative) | [Command Line, 26 Oct 2026](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/) | B |
| Jun 2025: compiled but "didn't run correctly or pass tests" | Measured (milestone) | same | B |
| Sep 2025: "Working translations of approximately 30,000 lines, with manual guidance" | **Measured** (milestone) | same | B |
| Feb 2026 onward: "Modernizing large codebases with significant automation" | Claimed (no numbers) | same | B |
| Windows codebase ("several hundred million lines"; "400-million-line") migrated to support Clang/LLVM | Claimed (scope given, outcome metrics not) | same | B |

**Measured:** the milestone ladder (qualitative). **Estimated:** none. **Claimed:** large-scale automated modernization since Feb 2026; Windows toolchain migration. **Predicted:** 2030 goal; 1/1/1M North Star.

## Cost

- None published.

## Pitfalls and fixes

- It took **about 13 months** (Jan 2025 → Feb 2026) to go from non-compiling Rust to large-scale automation — the climb itself is the lesson.
- **Line-by-line translation underperforms feature-by-feature migration.**
- **Agents overfit to visible tests** → hold tests out.
- Public over-statement (the 2030 post) caused a news cycle and a walk-back within days.

## Our assessment

**Credibility.** The 2030 goal is a personal recruiting post, retracted — do not cite as strategy. The Command Line article is the useful artefact: an honest maturity ladder plus the most formal verification stack of any industrial source, but no quantitative outcomes for the large-scale phase.

**Conflicts of interest.** Moderate: Microsoft sells Copilot and Azure AI; the article positions its research.

**Transferable to a 3M-line multi-service Java modernization.**
- **Feature-by-feature, not file-by-file**: slice work units by business capability/endpoint, which also suits service boundaries.
- **Held-out tests** the agent never sees, plus differential testing against the legacy system — cheap to adopt.
- Formal methods (TLA+, F*, Lean, Verus) are likely too costly for a whole Java estate; target them at a few critical state machines (payments, workflow engines) — D, our view.
- Expect a **year-scale capability climb** for a new migration pair; budget a pilot phase with explicit milestones ("compiles" → "passes tests" → "passes held-out/differential tests" → "automated at scale").

## Usable for

- **Book:** Ch 1 (hype vs walk-back); Ch 6 (held-out tests); Ch 9 (differential testing, formal specs, Verus); Ch 14 (the 13-month capability ladder).
- **Posts:** "From 'doesn't compile' to 'at scale' in 13 months: Microsoft's ladder"; "Feature-by-feature beats line-by-line"; "Hold out your tests."
