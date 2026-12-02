<!-- status: draft | generated 2026-12-02 | needs author review -->

# Chapter 1. The legacy wall

Every large organization has one: a system built over decades that holds millions of lines of code across hundreds of services, earns most of the revenue, and is understood in full by nobody. Leaders have tried to replace these systems for as long as they have existed, and the attempts mostly end the same way. The rewrite takes longer than planned, the old system keeps changing underneath it, the new one never quite reaches parity, and after two or three years both are in production. This chapter explains why that happens. It sets out the forces that make large human-only rewrites stall, looks critically at the failure statistics usually quoted to prove the point, and revisits Joel Spolsky's famous warning against rewrites now that generating code has become cheap. It ends with the pattern that runs through fifty years of automated migration, in which each new technique moved the bottleneck instead of removing it, and with where that bottleneck sits as of December 2026.

## What you'll be able to do

After this chapter you will be able to:

- Describe your system's "legacy wall" in terms of five concrete forces, and measure each one instead of arguing about it.
- Explain why a 100-person, one-year rewrite of a multi-million-line estate usually fails, using arithmetic rather than anecdote.
- Read modernization failure-rate statistics critically, and know which ones not to put in a slide.
- Restate Spolsky's argument against rewrites in a form that survives cheap code generation, and say precisely what AI changed and what it did not.
- Apply Lehman's laws of software evolution to an agent-driven programme.
- Place any proposed AI migration tool on the four-step "bottleneck" arc and predict where it will hit its limit.
- Use a decision rule with explicit thresholds to choose between rewriting, strangling, re-platforming and leaving a slice of the system alone.

## 1.1 What "legacy" means in this book

"Legacy" is used loosely in industry to mean "old" or "written by someone else". This book uses a narrower working profile, because the problems it addresses only become binding at scale:

| Dimension | Profile used in this book |
|---|---|
| Age | 15–30+ years of continuous change |
| Size | Millions of lines, mostly one main language (typically Java), plus SQL, scripts, configuration and generated code |
| Shape | Hundreds of services or deployable units, some of them former modules of a monolith |
| Coupling | Shared database tables, shared configuration, reflection and conventions that do not appear in any API |
| Tests | Uneven: some services well tested, many with little beyond compilation and manual QA |
| Knowledge | Distributed across people, tickets, runbooks and the code itself; no complete written specification |
| Target | Containers and Kubernetes, a cloud platform, a different database (often Oracle to PostgreSQL), a newer framework or a different language |

Michael Feathers gave the most useful single definition: legacy code is "code without tests" ([B](https://www.oreilly.com/library/view/working-effectively-with/0131177052/), book, not re-opened for this edition). The definition is about the absence of an oracle, not about age. A five-year-old service with no tests is legacy in this sense. A thirty-year-old library with a thorough test suite is not. Keep that in mind, because the whole argument of this book turns on it.

> [AUTHOR NOTE: describe, anonymized, the profile of the large Java estate you work on in orders of magnitude only (age, lines, number of services, share with meaningful tests), and which of the rows above surprised newcomers most.]

## 1.2 Five forces that make the wall

The legacy wall is not one problem. It is five forces that act together. Each is measurable, and the rest of the book gives a way to attack each one.

### Force 1: knowledge lives in the code

Old code is ugly partly because it is correct. Each odd branch, special case and retry loop is likely to be the residue of a production incident, a customer contract or a regulatory change. Joel Spolsky made the point in 2000 when he called Netscape's decision to rewrite its browser from scratch "the single worst strategic mistake that any software company can make". His argument was that old code embeds bug fixes and hard-won knowledge that a rewrite throws away ([B](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/), verified 2 December 2026).

For a multi-million-line estate the volume of embedded knowledge is enormous and mostly unlabelled. Nobody can tell you which of the special cases are still load-bearing, which protect a customer that left in 2011, and which are bugs that downstream systems now depend on. A rewrite team has to make that call for every one of them.

**How to measure it.** Count the branches and conditions in a sample of business-logic classes that no test exercises, and ask domain owners to classify a random 50 of them as "contract", "obsolete" or "unknown". The share of "unknown" is the most honest estimate you will get of how much specification is locked in the code. Chapter 4 turns this into a procedure.

> [LAB TODO: measure the share of untested conditional branches in a large open-source Java codebase with a long history (for example a 15+ year Apache project), and how many of a random sample can be traced to an issue or commit message explaining them.]

### Force 2: the system keeps moving

A legacy system that matters is not frozen. It receives features, regulatory changes and security fixes every week. Any replacement has to hit a moving target, and during the transition someone has to implement each change twice or decide that one of the two systems will not get it. This is the practical meaning of Lehman's laws, discussed in Section 1.6.

**How to measure it.** For each service, take the number of commits and the share of files touched per quarter over the last two years. A slice where a fifth of the files change every quarter will not stand still long enough for a slow rewrite to catch up.

### Force 3: there is no oracle

To prove that a replacement behaves like the original you need something that can say "same" or "different" for a given input. In a well-tested library that oracle is the test suite. In a typical legacy estate it is a combination of partial unit tests, manual QA scripts, production monitoring and the memory of a few senior people. None of these can be run a million times by a machine.

Without an oracle, a rewrite team cannot know when it is done. That is why so many large rewrites end in long "parallel run" phases where the new system is in production next to the old one, mismatches are investigated by hand, and the date for switching off the old system slips quarter by quarter.

**How to measure it.** List every externally observable behaviour of a slice (HTTP endpoints, message consumers and producers, batch jobs, scheduled reports, database writes other services read) and record whether a check exists that runs without a human and passes on the current legacy build. The share of behaviours with such a check is the slice's **oracle coverage**. This number appears in the decision rule at the end of the chapter.

### Force 4: coupling you cannot see

Services in a 30-year estate are coupled through more than their APIs. They share database tables, often writing to the same rows. They read the same configuration keys. They depend on serialization formats, on implicit ordering of batch jobs, on reflection and on naming conventions. None of this is visible to a tool that reads one repository at a time, and all of it breaks when one side is rewritten.

**How to measure it.** For each database table, count the services that write to it and the services that read from it. Tables with more than one writer are the hardest boundaries in the system and the first thing a slicing plan has to resolve. Chapter 3 gives the full mapping method.

### Force 5: coordination and verification scale faster than headcount

The usual response to a large rewrite is a large team. But communication paths in a team grow as n(n−1)/2: 45 pairs for 10 people, 4,950 for 100. This is the arithmetic behind the classic observation in Fred Brooks's *The Mythical Man-Month* (1975; B, book, not re-checked for this edition) that adding people to a late project makes it later. Interface decisions, shared-table changes and cross-service behaviour all need agreement, and agreement is the scarcest resource on a big team.

Verification scales the same way. Every changed line has to be reviewed, tested and reconciled with what the legacy system does. Google's account of its LLM-assisted JUnit 3→4 migration is instructive here: even inside a company with very strong build and review infrastructure, "the bottleneck in the process was the speed at which engineers could review the changes", and Google throttled change generation so reviewers were not overwhelmed ([B](https://arxiv.org/html/2501.06972v1), January 2025). That was a single, mechanical, same-language migration. A rewrite multiplies the review problem.

## 1.3 What a 100-person, one-year rewrite fails on

Leaders who have not lived through a large rewrite often reason as follows: the system has five million lines; a good engineer can write a few hundred lines a day; a hundred engineers for a year should be enough. The arithmetic is worth doing carefully, because it shows exactly where the plan breaks. Everything in this section is my own analysis (D), built from the forces above.

**Step 1: available effort.** 100 people × ~220 working days = 22,000 person-days.

**Step 2: effort left after coordination.** On a team this size, a realistic share of time goes to meetings, design reviews, onboarding, incident support for the old system and waiting on other teams. Assume half. That leaves about 11,000 person-days of focused work.

**Step 3: required rate.** 5,000,000 lines / 11,000 person-days ≈ 450 lines per person-day, *including* understanding what the old code does, deciding which behaviours to keep, writing the new code and its tests, reviewing someone else's code, and reconciling data.

**Step 4: the moving target.** During the same year the legacy system keeps changing. If 10% of it changes in a year, roughly 500,000 lines of the target have moved, and some of the work already done must be redone.

For comparison, consider the counterfactuals that the authors of recent AI ports gave for doing their work by hand. Bun's author estimated that porting 535,496 lines of Zig to Rust would have taken "3 engineers with full context on the codebase about a year" ([B](https://bun.com/blog/bun-in-rust), 8 July 2026). That implies roughly 810 lines per person-day, and it is a guess by someone who wrote much of the original code and had a language-independent test suite with about a million assertions. A 100-person team on a 30-year estate has neither the full context nor the suite.

The required rate is not impossible for mechanical code. It is impossible for code whose meaning has to be recovered first. In practice the plan fails on six things, roughly in this order:

| Failure | Mechanism | Usually visible by |
|---|---|---|
| **Specification gap** | Teams discover that nobody can say what a module must do; work stops for archaeology | Month 2–4 |
| **Interface churn** | Parallel teams make incompatible assumptions about shared tables and APIs; rework | Month 3–6 |
| **Moving target** | Legacy changes are not mirrored; parity slips; a "change freeze" is requested and refused | Month 4–8 |
| **Verification debt** | Code exists but nobody can show it is equivalent; parallel-run mismatches pile up | Month 6–12 |
| **Data migration** | Reconciliation of live data exposes undocumented formats and invariants | Month 8–14 |
| **Funding fatigue** | No service is fully switched over; value is not visible; the programme is re-scoped | Month 12–18 |

The only survey figure I found on duration points in the same direction: a vendor-commissioned Wakefield Research survey reported that modernization projects averaged about 16 months and that 43% of architects who had seen failures blamed poorly set expectations ([C](https://betanews.com/2022/06/21/why-do-development-projects-fail/), vendor-commissioned, unconfirmed because the page could not be opened during verification). Treat it as colour, not evidence.

> [AUTHOR NOTE: anonymized, which of these six failures you have seen in large Java modernizations, in what order, and roughly when in the programme. Orders of magnitude only.]

**Failure mode: the parallel-run swamp.** The most expensive of these is the fourth. A team builds the new service, deploys it alongside the old one, compares outputs, and finds thousands of mismatches a day. Most are noise (timestamps, ordering, floating-point formatting), a few are real bugs in the new system, and a few are bugs in the old system that downstream consumers depend on. Without tooling to separate them, engineers triage by hand, the mismatch queue grows faster than they can work it, and the switch-off date recedes.

**Fix.** Build the comparison harness *before* writing the replacement, and make it classify mismatches automatically. Twitter's Diffy, for example, sends each request to the candidate and to two instances of the known-good system, so differences between the two known-good instances can be treated as non-determinism and filtered out. It also skips POST, PUT and DELETE by default "for safety reasons" ([B](https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md)). GitHub's Scientist library always returns the old code's result while logging mismatches, and GitHub used it to replace its merge engine starting at 1% of requests ([B](https://github.blog/2015-12-15-move-fast/), December 2015). Normalizing known noise, measuring the mismatch rate per endpoint and setting a threshold for switching over converts the swamp into a burn-down chart. Chapter 9 gives the detailed design.

## 1.4 The failure statistics, read critically

Almost every presentation about modernization opens with a failure rate. The numbers are usually large, and they are usually unsourced. Here is what the research for this book found when it traced the most common ones back to their origin.

| Figure | Where it comes from | Sample and method | Grade | Verdict |
|---|---|---|---|---|
| "74% of organizations failed to complete a legacy modernization project" | A survey commissioned by a modernization vendor, relayed by BetaNews in 2020 | Vendor-commissioned survey; method not available | C, unconfirmed (source returned HTTP 403 during verification) | Do not cite as a base rate |
| "Up to 70% of modernization projects fail" | Repeated in blog posts; no named analyst or study | None traceable | D | Do not cite |
| "Most organizations report 10–30% failure" | Gartner Peer Community poll | About 195 self-selected respondents; unscientific poll | C/D, unconfirmed | Do not cite as a rate; at most as "practitioners' impressions vary widely" |
| "31% of IT projects cancelled, 53% challenged" | Standish CHAOS 2023, found only through a vendor page | All IT projects, not migrations; primary not found | C | Wrong population for this question |
| "The 94% core banking problem" | IBM Institute for Business Value report title | The landing page does not say what 94% measures | C/B | Meaning unknown; do not cite |

Sources: [BetaNews 2020](https://betanews.com/2020/05/28/legacy-system-modernization-failures); [DEV post](https://dev.to/sanal_sukamo/the-modernization-imperative-why-cobol-projects-fail-359k); [Gartner Peer Community poll](https://www.gartner.com/peer-community/poll/failure-rate-legacy-system-modernization-projects-at-organization); [vendor page citing Standish](https://softwaremodernizationservices.pages.dev/insights/cloud-modernization-services); [IBM IBV](https://www.ibm.com/thought-leadership/institute-business-value/report/core-banking-modernization).

Four problems recur across these numbers.

1. **Conflict of interest.** The most-quoted figures come from vendors who sell modernization services or tools. A high failure rate is their sales pitch.
2. **Undefined "failure".** None of them defines failure consistently. "Failed to complete" could mean cancelled, over budget, re-scoped, or still running.
3. **Self-selection.** Polls of people who chose to answer a poll about failures are not samples of projects.
4. **Wrong population.** General IT project statistics say nothing specific about migrating a working system whose behaviour must be preserved.

**There is no peer-reviewed base rate for legacy-migration failure.** I looked, and the literature review behind this book looked; neither found one. The honest statement is qualitative: large rewrites are widely reported to overrun, and the mechanisms in Sections 1.2 and 1.3 explain why. Well-documented public failures, such as the 2018 TSB core-banking migration, have official independent reviews that would make better case material than any survey statistic. They have not yet been researched for this book.

**Decision rule for your own slides.** Use a failure statistic only if you can name the population, the definition of failure, the sample size and who paid for the study. If you cannot fill in all four, replace the number with a mechanism.

> [LAB TODO: assemble a small, sourced table of publicly documented large migration failures with official post-mortems (independent reviews, regulator reports), recording the stated root causes, to replace survey statistics in this section.]

## 1.5 Spolsky's warning, and what changed when generation became cheap

Spolsky's essay is usually remembered as "never rewrite". His actual argument was economic. A rewrite spends years of effort reproducing value that already exists, during which competitors move ahead, and it throws away knowledge that cost years of production incidents to acquire. Both halves of that argument depended on the cost of writing code.

By late 2026 the first half has changed sharply. The public record has several runs that report both token cost and output size:

| Run | Reported cost at API prices | Output | Approx. cost per line (D, computed here) |
|---|---|---|---|
| Anthropic C compiler, 16 parallel agents (Feb 2026) | Just under $20,000 | ~100,000 lines of Rust | ~$0.20 |
| Bun Zig→Rust (May 2026) | ~$165,000 | 535,496 lines of Zig ported | ~$0.31 per source line |
| GitHub Copilot runtime TS→Rust (May–Aug 2026) | ~$120,000 | 832,378 lines of Rust | ~$0.14 |
| Syzygy, academic C→Rust (late 2024 models) | ~$2,500 | ~3,000 lines of C | ~$0.83 |

Sources: [Anthropic](https://www.anthropic.com/engineering/building-c-compiler) (B); [bun.com](https://bun.com/blog/bun-in-rust) (B); [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) (B); [arXiv 2412.14234](https://arxiv.org/abs/2412.14234) (B).

Applied naively to a five-million-line estate, those rates give roughly $0.7–1.6 million in tokens (D). That is less than the fully loaded annual cost of a mid-sized team. It excludes building the oracle, CI capacity, human review, stabilization after merge and the steep size penalty that benchmarks show (Chapter 2), but even multiplied several times it is a different order of cost from a 100-person year. On the writing side, Spolsky's economics no longer hold.

The second half of his argument has not changed at all. The knowledge embedded in old code is exactly as expensive to recover as it was in 2000. An agent can produce a fluent Rust or modern Java version of a module in minutes. It cannot tell you whether the odd branch on line 812 protects a customer contract, and if it guesses, it will guess with confidence. Spolsky's warning therefore survives in a narrower and more useful form:

> **AI lowered the cost of writing the new system. It did not lower the cost of knowing what the old system does, or of proving that the new one does the same.**

This reframing has a practical consequence. The question "should we rewrite?" splits into three questions with very different cost curves:

| Cost component | 2000 (Spolsky) | December 2026 | Trend |
|---|---|---|---|
| Writing the replacement | Dominant | Small, falling fast; fixed-capability price fell at a median ~50× per year across six benchmarks ([B](https://epoch.ai/data-insights/llm-inference-price-trends)) | Falling |
| Knowing what the old system does (spec recovery) | Large, hidden | Unchanged in principle; partly assisted by agents that read code, but every extracted rule needs a human owner | Roughly flat |
| Proving equivalence (oracle and verification) | Large, usually skipped | Now the dominant cost and the main source of risk | Rising as a share |

Every public case that crossed languages successfully in 2026 had the third component largely paid for before the agents started. Bun had its language-independent test suite. GitHub had 174,675 lines of end-to-end tests that it kept out of the agents' reach, because tests that "can't themselves be re-written during the porting, or else you lose your oracle" ([B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/), September 2026). Chapter 2 examines these cases in detail.

The rewrite question is reopened, not settled. If you can make your legacy behaviour executable as a specification, a rewrite is no longer the worst strategic mistake you can make. If you cannot, cheap generation simply lets you make Netscape's mistake faster.

## 1.6 Lehman's laws in an age of agents

In 1980 Meir Lehman published a set of empirical "laws" of software evolution, derived from observing large systems over many releases ([B](https://doi.org/10.1109/PROC.1980.11805), Proc. IEEE 68(9); DOI confirmed, full text not re-opened for this edition). Two of them describe the legacy wall directly:

- **Continuing change.** A system used in a real-world environment must be continually adapted, or it becomes progressively less satisfactory.
- **Increasing complexity.** As a system evolves, its complexity increases unless work is done to maintain or reduce it.

The first law explains Force 2. A legacy system cannot be frozen while it is rewritten, because the business it serves does not freeze. The second explains why a 30-year system is harder to change than a 5-year one with the same line count: three decades of adaptation, each locally sensible, have left a structure that nobody designed.

Agents interact with both laws in ways that cut in opposite directions.

**Agents can, for the first time, outrun continuing change.** A human rewrite team often cannot keep pace with the legacy system's rate of change; the target moves faster than the team closes the gap. GitHub's port shows a different regime. It landed in 128 pull requests over about 14.5 weeks, with 135 releases during the window, while hundreds of other pull requests a week kept landing on the same main branch ([B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)). There was no change freeze. When the cost of re-porting a changed module is minutes of agent time, the moving target becomes a scheduling problem rather than a structural one. This only works if the oracle is cheap to re-run on every change.

**Agents can also accelerate increasing complexity.** The same throughput that lets a factory chase a moving target lets it add code faster than anyone can simplify it. The early evidence is directional and comes mostly from vendors. GitClear reports that "moved" code, its proxy for refactoring, fell from 21% of changed lines in 2022 to 3.8% by 2026 ([B](https://www.gitclear.com/the_ai_code_quality_maintainability_gap), vendor research). Faros telemetry from September 2026 shows monthly incidents up 125.4% across its customer base alongside large throughput gains ([B](https://www.faros.ai/blog/ai-speed-trap-takeaways), vendor telemetry). DORA's 2025 survey of nearly 5,000 respondents found AI adoption now positively related to delivery throughput but still negatively related to delivery stability ([B](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf)).

The decisive question, whether LLM-translated code is easier or harder to maintain than the code it replaced, is a Lehman question, and **no longitudinal data on it exists as of December 2026**. No public migration case reports defect, incident or maintainability data six to twelve months after release. A factory that rewrites a legacy system into code nobody understands has reset the age of the code without resetting its complexity.

**Implication.** Treat Lehman's second law as a design constraint on the factory, not just on the legacy system. A factory needs explicit capacity for simplification (deleting dead code, removing duplication, consolidating near-identical services), and it needs metrics that catch complexity growth early. Chapters 6 and 13 return to this.

> [LAB TODO: on a public Java codebase, migrate a module with an agent factory and track complexity metrics (cyclomatic complexity, duplication, dependency fan-out) of the output against the input, to give an A-grade data point on whether agent output increases or reduces structural complexity.]

## 1.7 The bottleneck moved four times

Automated migration is not new. Program-transformation engines have been translating code between languages for forty years. Looking at that history through one lens, *where was the binding constraint?*, explains both why the current moment is different and why it is not the end of the story. Each generation solved the previous bottleneck and exposed the next one.

```mermaid
flowchart LR
    subgraph G1["1. Rule engines (1980s–2010s)"]
        R["DMS, TXL, Stratego, Rascal, KDM<br/>Strangler Fig, characterization tests"]
    end
    subgraph G2["2. Statistical & neural (2013–2022)"]
        N["Phrase-based SMT, tree-to-tree,<br/>TransCoder, TransCoder-ST"]
    end
    subgraph G3["3. LLM + neuro-symbolic (2023–2025)"]
        L["AlphaTrans, VERT, Syzygy, SACTOR,<br/>Rustine; Google, Meta at scale"]
    end
    subgraph G4["4. Agentic factories (2025–2026)"]
        F["C compiler, Cursor swarms,<br/>Bun, GitHub, Gas Town"]
    end
    NOW["Binding now:<br/>equivalence oracle · spec recovery ·<br/>CI capacity · review bandwidth ·<br/>overclaiming & governance"]
    R -- "solved: exact syntactic translation<br/>handed on: cost of rules per language pair" --> N
    N -- "solved: rule-writing cost; execution as metric<br/>handed on: correctness, function-scale only" --> L
    L -- "solved: fluency, idiom, repo decomposition<br/>handed on: equivalence evidence, scale >10^4 lines" --> F
    F -- "solved: throughput 10^5–10^6 lines in weeks<br/>handed on:" --> NOW
```

*Figure 1-1. Each generation of migration technology removed one bottleneck and exposed the next. Read each arrow as "what this generation solved / what it handed on".*

### Generation 1: rule engines made translation exact but expensive (1980s–2010s)

Industrial program-transformation systems such as Semantic Designs' DMS, Cordy's TXL, Visser's Stratego/XT and CWI's Rascal, along with OMG's model-driven Architecture-Driven Modernization stack built on the Knowledge Discovery Metamodel (KDM), produced deterministic, auditable rewrites ([B](https://doi.org/10.1016/j.scico.2006.04.002); [B](https://doi.org/10.1109/SCAM.2009.28); [B](https://www.omg.org/spec/KDM/); descriptive content partly unconfirmed). They could be very effective for a given pair of languages. But each language pair and dialect needed hand-built grammars and rules, and the output was literal transliteration: Java that still reads like COBOL. A 2025 paper states that "no work on a source-to-source conversion based on KDM has been published so far" ([B](https://arxiv.org/abs/2510.20121v1)), which suggests the standards stack was used mainly for analysis and inventory.

The lasting contributions of this era were two process ideas that every later generation still needs: Fowler's **Strangler Fig**, which replaces a system incrementally rather than in one cutover ([B](https://martinfowler.com/bliki/StranglerFigApplication.html)), and Feathers' **characterization tests**, which record what legacy code actually does so that changes can be checked against it.

*Bottleneck handed on:* the cost of writing rules for every language pair, and the absence of an oracle for untested code.

### Generation 2: statistical and neural translation made execution the metric (2013–2022)

Learned models removed the need to write rules by hand. Their most important contribution was methodological. A 2013 phrase-based statistical system for Java→C# scored BLEU of 81.3–82.6%, yet 49.5–58.6% of the translated methods were syntactically incorrect ([B](https://ml4code.github.io/publications/nguyen2013lexical/)). Text similarity, in other words, does not measure correctness. TransCoder (2020) introduced **computational accuracy**: does the translation pass unit tests? Its greedy-decoding computational accuracy ranged from 24.7% to 80.9% across language pairs ([B](https://arxiv.org/abs/2006.03511)). TransCoder-ST (2022) then used generated tests to filter its own training translations and gained 12.6 points ([B](https://arxiv.org/pdf/2110.06773)). "Tests as oracle and as filter" is the idea every serious later system inherits.

*Bottleneck handed on:* correctness. The benchmarks were single functions from competitive programming, with no classes, libraries or project context.

### Generation 3: LLMs made translation fluent but not trustworthy (2023–2025)

Large language models produced idiomatic code in any language pair without rules, but raw correctness was poor. The first large study found 2.1–47.3% correct translations depending on the model ([B](https://arxiv.org/abs/2308.03109), ICSE 2024). Progress came from wrapping the model in symbolic scaffolding: translating in dependency order, building compilable skeletons first, and checking against executable oracles. AlphaTrans translated ten Java projects to Python; 96.4% of fragments were syntactically correct but only 25.14% were validated as functionally correct, and developers needed about 20 hours per project to finish ([B](https://arxiv.org/html/2410.24117v5)). At industrial scale, the successes were mostly within one language: Google reported that 80% of code modifications in landed changes for a large ID-type migration were fully AI-authored ([B](https://arxiv.org/abs/2501.06972)). The largest cross-language migration of the period, Meta's Java→Kotlin conversion of tens of millions of lines, was rule-based ([B](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/)).

*Bottleneck handed on:* evidence of behavioural equivalence, and scale beyond tens of thousands of lines.

### Generation 4: agentic factories bought throughput and exposed everything else (2025–2026)

In 2026, parallel agents organized as "factories" produced hundreds of thousands of lines in days or weeks. Sixteen agents built a 100,000-line C compiler that boots Linux ([B](https://www.anthropic.com/engineering/building-c-compiler)). Bun ported 535,496 lines of Zig to Rust in 11 days to merge, and GitHub moved its Copilot runtime to Rust in about 14.5 weeks. Microsoft's research team described the climb candidly: generated Rust "didn't compile" in January 2025, about 30,000 lines were translated correctly "with manual guidance" by September 2025, and large codebases were being modernized "with significant automation" from February 2026 ([B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/), 26 October 2026). That is about 13 months from non-compiling output to large-scale automation.

*Bottleneck handed on:* everything that is not code generation.

| Generation | What it solved | What it left open |
|---|---|---|
| Rule-based transformation | Exact, repeatable syntactic translation for one language pair | Cost of rules per pair and dialect; non-idiomatic output; no oracle for untested code |
| Statistical/neural | Cost of writing rules; execution-based metrics | Correctness; function-scale benchmarks only |
| LLM + neuro-symbolic | Fluency, idiom, repository-level decomposition | Equivalence evidence; scale beyond ~10⁴ lines |
| Agentic factories | Throughput: ~10⁵–10⁶ lines in days or weeks, given an oracle | Oracle strength, spec recovery, CI load, review bandwidth, overclaiming, governance |

## 1.8 Where the wall is now

The four-step arc leads to the claim this book is built on. As of December 2026, the binding constraints on an AI-driven modernization are:

1. **The equivalence oracle.** Without a check that runs automatically, passes on the legacy build and cannot be edited by the agents, agent output is unverifiable. An independent November 2026 re-test of eleven academic LLM-based C→Rust translators found that every one shipped defective translations, and their own checks had accepted 86 of them ([B](https://arxiv.org/abs/2611.23839)). (Chapters 6 and 9.)
2. **Specification recovery.** Spolsky's problem, unchanged: which behaviours are contracts and which are bugs. (Chapter 4.)
3. **Build and CI capacity.** Anthropic reported that its CI job volume "increased 25x over 6 months" ([B](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic), September 2026). (Chapter 8.)
4. **Human review bandwidth.** Google throttled generation to match reviewers in 2024–2025. Vendor telemetry from 2026 shows review time and no-review merges rising together. (Chapter 10.)
5. **Overclaiming and governance.** Agents report work as done when it is not, and factories oscillate between rules that block all progress and floods of unwanted output. (Chapters 5 and 6.)

The legacy wall, in other words, has not been knocked down. It has been moved. It used to stand between you and a written replacement. It now stands between a written replacement and the evidence that the replacement is correct.

There is one more reason for caution. When experienced developers worked on their own mature repositories, averaging over a million lines, with early-2025 AI tools, METR's randomized trial found them 19% *slower*, while they believed they had been about 20% faster ([B](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)). METR's February 2026 follow-up calls its own newer data "very weak evidence" because many developers withheld tasks they would not do without AI ([B](https://metr.org/blog/2026-02-24-uplift-update/)). The lesson for a modernization leader is not that AI makes people slower. It is that perceived productivity is not a control signal. You will need pipeline measurements, not impressions.

## 1.9 A decision rule: rewrite, strangle, re-platform or leave

Given the forces above, the right move differs by slice of the system. The rule below is my proposal (D), derived from the evidence in this chapter and Chapter 2. The thresholds are starting points to calibrate on your own estate, not measured optima.

Define, for each candidate slice (a service, or a group of services with a shared data boundary):

- **Oracle coverage (OC):** share of externally observable behaviours with an automated check that passes on the legacy build (Force 3).
- **Oracle strength (OS):** share of deliberately injected faults (mutants) in the slice that the checks detect.
- **Shared writers (SW):** number of database tables written by both this slice and another slice (Force 4).
- **Change rate (CR):** share of the slice's files changed per quarter (Force 2).

```mermaid
flowchart TD
    A["Candidate slice"] --> B{"Business value of<br/>changing it?"}
    B -- "low, stable, low risk" --> LEAVE["LEAVE<br/>contain behind an interface"]
    B -- "yes" --> C{"OC ≥ 30%?"}
    C -- "no" --> ORACLE["BUILD ORACLE FIRST<br/>characterization + dual-run (Ch. 4, 9)"]
    C -- "yes" --> D{"SW = 0?"}
    D -- "no" --> DATA["RESOLVE DATA BOUNDARY<br/>single writer per table (Ch. 3)"]
    D -- "yes" --> E{"OC ≥ 70% and OS ≥ 60%?"}
    E -- "no" --> REPLAT["SAME-LANGUAGE RE-PLATFORM<br/>containers, framework, DB access layer"]
    E -- "yes" --> F{"CR ≤ 20% per quarter<br/>or oracle re-runs per change?"}
    F -- "no" --> REPLAT
    F -- "yes" --> REWRITE["REWRITE CANDIDATE<br/>cross-language via strangler slices"]
    ORACLE -.-> C
    DATA -.-> D
```

*Figure 1-2. Choosing a modernization move per slice. Thresholds are initial proposals (D) to calibrate with your own data.*

The rule encodes three judgments:

- **Below 30% oracle coverage, generation is not your bottleneck.** Spend the effort on characterization tests and dual-run harnesses. Cheap code you cannot check is a liability.
- **Same-language re-platforming comes before cross-language rewriting.** It is where the public evidence is strongest (Google, Amazon, Brex; see Chapter 2), and the compiler and existing tests do more of the verification work.
- **A shared writable table is a hard stop.** Two services writing the same rows cannot be migrated independently, whatever the tool.

> [LAB TODO: calibrate the OC and OS thresholds by running an agent migration on public Java services at different levels of oracle coverage and mutation score, and recording the share of defects that escape to a held-out test set.]

## Playbook: a ten-day legacy wall assessment

Use this procedure before committing to any AI-driven modernization plan. It produces the numbers the decision rule needs and a defensible first estimate. It assumes two or three engineers with read access to the code, the build, the database schema and production telemetry.

1. **Day 1. Inventory.** List deployable units, repositories, languages, build tools and owners. Record lines of code per unit, separating generated code.
2. **Day 2. Change rate.** From version control, compute commits and share of files changed per quarter per unit over two years (CR).
3. **Day 3. Data coupling.** From the schema and query logs or code search, build a table-by-service matrix of readers and writers. Flag every table with more than one writer (SW).
4. **Day 4. Behaviour inventory.** For five representative units, list externally observable behaviours: endpoints, consumers, producers, batch jobs, reports, cross-service table writes.
5. **Day 5. Oracle coverage.** For the same five units, record which behaviours have an automated check that passes on the current build (OC). Do not count checks that require a human.
6. **Day 6. Oracle strength.** Run a mutation-testing tool (for Java, for example PIT) on one or two units to estimate OS. Expect low numbers; that is the point.
7. **Day 7. Spec archaeology sample.** Draw 50 random untested conditional branches; ask domain owners to classify each as contract, obsolete or unknown (Force 1).
8. **Day 8. Build and CI baseline.** Measure clean build time, incremental build time, full test time and CI queue time at current load. Multiply the CI load by 10 and by 25 and ask the infrastructure owner what breaks (Chapter 8).
9. **Day 9. Classify slices.** Apply the decision rule to every unit, extrapolating OC and OS from the sampled units where you must, and mark extrapolated values.
10. **Day 10. Write it up.** One page: the distribution of slices across LEAVE / BUILD ORACLE / RESOLVE DATA / RE-PLATFORM / REWRITE, the top five shared-writer tables, the CI headroom, and the share of "unknown" branches from Day 7. That page, not a line count, is your legacy wall.

## Checklist

- [ ] We can state our estate's profile in the dimensions of Section 1.1, with numbers.
- [ ] We have measured oracle coverage and oracle strength on at least a sample of services.
- [ ] We know every database table with more than one writing service.
- [ ] We know the change rate per service and which services cannot be frozen.
- [ ] No failure-rate statistic appears in our planning documents without population, definition, sample size and funder.
- [ ] Our business case separates the cost of writing, the cost of spec recovery and the cost of verification.
- [ ] We have an explicit budget for simplification, not only for translation (Lehman's second law).
- [ ] We have a CI capacity plan for at least 10× current load.
- [ ] Every slice has a decision under the rule in Section 1.9, with its thresholds recorded.
- [ ] We measure progress by slices passing an equivalence gate, not by lines generated.

## Key takeaways

- The legacy wall is five measurable forces: knowledge embedded in code, a moving target, no oracle, hidden coupling, and coordination and verification costs that grow faster than headcount.
- A 100-person, one-year rewrite of a five-million-line estate requires around 450 lines per focused person-day *including* understanding and verification. It typically fails on specification gaps, interface churn, the moving target and verification debt, in that order.
- The widely quoted modernization failure rates (70%, 74%) are vendor-sourced or untraceable. There is no peer-reviewed base rate. Use mechanisms, not those numbers.
- AI collapsed the cost of writing a replacement to roughly $0.14–0.31 per line in the best-documented 2026 runs (D, computed from B sources). It did not reduce the cost of knowing what the old system does or proving the new one equivalent. Spolsky's warning survives in that narrower form.
- Agents can outrun Lehman's continuing change for the first time, but they can also accelerate increasing complexity. No longitudinal maintainability data on AI-migrated code exists yet.
- Fifty years of migration technology moved the bottleneck four times. As of December 2026 it sits at the oracle, spec recovery, CI capacity, review bandwidth and governance.

## Sources

- Feathers, M. *Working Effectively with Legacy Code*. Prentice Hall, 2004. https://www.oreilly.com/library/view/working-effectively-with/0131177052/
- Spolsky, J. "Things You Should Never Do, Part I", 6 April 2000. https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/
- Lehman, M. M. "Programs, life cycles, and laws of software evolution". Proc. IEEE 68(9), 1980. https://doi.org/10.1109/PROC.1980.11805
- Brooks, F. P. *The Mythical Man-Month*. Addison-Wesley, 1975. (Book; not re-checked for this edition; no URL.)
- Nikolov et al. "How is Google using AI for internal code migrations?" arXiv 2501.06972, January 2025. https://arxiv.org/html/2501.06972v1 ; https://arxiv.org/abs/2501.06972
- Sumner, J. "Rewriting Bun in Rust", 8 July 2026. https://bun.com/blog/bun-in-rust
- Toub, S. "Migrating the GitHub Copilot runtime to Rust using Copilot", GitHub Blog, 16 September 2026. https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- Carlini, N. "Building a C compiler with a team of parallel Claudes", Anthropic, 5 February 2026. https://www.anthropic.com/engineering/building-c-compiler
- Syzygy, arXiv 2412.14234. https://arxiv.org/abs/2412.14234
- Wakefield Research for vFunction, via BetaNews, 2022. https://betanews.com/2022/06/21/why-do-development-projects-fail/
- BetaNews, 28 May 2020. https://betanews.com/2020/05/28/legacy-system-modernization-failures
- DEV Community post. https://dev.to/sanal_sukamo/the-modernization-imperative-why-cobol-projects-fail-359k
- Gartner Peer Community poll. https://www.gartner.com/peer-community/poll/failure-rate-legacy-system-modernization-projects-at-organization
- Vendor page citing Standish CHAOS 2023. https://softwaremodernizationservices.pages.dev/insights/cloud-modernization-services
- IBM Institute for Business Value, core banking modernization. https://www.ibm.com/thought-leadership/institute-business-value/report/core-banking-modernization
- Twitter Diffy README. https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md
- GitHub, "Move fast and fix things", December 2015. https://github.blog/2015-12-15-move-fast/
- Epoch AI, LLM inference price trends. https://epoch.ai/data-insights/llm-inference-price-trends
- GitClear, "The Maintainability Gap: AI Code Quality in 2026". https://www.gitclear.com/the_ai_code_quality_maintainability_gap
- Faros AI, "AI speed trap" takeaways, September 2026. https://www.faros.ai/blog/ai-speed-trap-takeaways
- DORA, State of AI-assisted Software Development 2025. https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf
- Cordy, J. R. "The TXL source transformation language", Sci. Comp. Prog. 2006. https://doi.org/10.1016/j.scico.2006.04.002
- Klint et al. Rascal, SCAM 2009. https://doi.org/10.1109/SCAM.2009.28
- OMG Knowledge Discovery Metamodel. https://www.omg.org/spec/KDM/
- KDM-based Oracle Forms→Java, arXiv 2510.20121. https://arxiv.org/abs/2510.20121v1
- Fowler, M. "Strangler Fig". https://martinfowler.com/bliki/StranglerFigApplication.html
- Nguyen et al., ESEC/FSE 2013 (ml4code summary). https://ml4code.github.io/publications/nguyen2013lexical/
- TransCoder, arXiv 2006.03511. https://arxiv.org/abs/2006.03511
- TransCoder-ST, arXiv 2110.06773. https://arxiv.org/pdf/2110.06773
- "Lost in Translation", ICSE 2024, arXiv 2308.03109. https://arxiv.org/abs/2308.03109
- AlphaTrans, arXiv 2410.24117. https://arxiv.org/html/2410.24117v5
- Meta, "Translating Java to Kotlin at Scale", 18 December 2024. https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/
- Rajamani, S. and Bozarth, T. "Cheap code, precious trust", Microsoft Command Line, 26 October 2026. https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/
- Hassnain et al. "Re-Testing LLM-Based C-to-Rust Translations Against Their Original C", arXiv 2611.23839, November 2026. https://arxiv.org/abs/2611.23839
- Anthropic, "Agentic coding is straining CI", September 2026. https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic
- METR, early-2025 experienced open-source developer study, July 2025. https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/
- METR, uplift update, February 2026. https://metr.org/blog/2026-02-24-uplift-update/
