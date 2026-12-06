**English** · [简体中文](../zh/02-the-field-so-far.md) <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# Chapter 2. The field so far

Between 2024 and late 2026 a dozen well-known organizations published accounts of using AI to migrate, port or rebuild large codebases. Their numbers ("4,500 developer-years saved", "11 days", "32×", "replace all human code within a year") travel faster than the conditions attached to them. This chapter is an evidence-graded survey of the public record as of December 2026. For each case it asks four questions: what was actually measured, against what baseline, with what oracle, and by whom. It separates measurements from estimates and predictions, scores the best-known predictions, and maps every case against this book's profile: a 30-year Java estate with hundreds of interdependent services. There is no public precedent for that profile. There are, however, enough well-documented patterns to build a method, and the strongest of them all point the same way.

## What you'll be able to do

After this chapter you will be able to:

- Classify each number in a case study as measured, estimated, claimed or predicted, and say who measured it.
- Use one comparison table to answer "has anyone done something like our migration, and what did it rest on?"
- Explain why the best cross-language results of 2026 all depended on a pre-existing oracle.
- Score a public prediction about AI and code against its own horizon and a falsification test.
- Apply a decision rule with thresholds to decide whether a case is a precedent, a source of patterns, or only an illustration for your programme.
- Avoid the most common error in AI business cases: presenting a counterfactual estimate as a measured saving.

## 2.1 How to read a case study

Every number in an AI-migration case study falls into one of four classes. Mixing them is the most common error in the field, and it is usually not dishonest: a post reports measured output and an estimated manual baseline in one sentence, and a summary turns the ratio into a "measured speed-up".

| Class | Definition | Example |
|---|---|---|
| **Measured** | Counted from the actual work: lines, files, days, tokens, tests passing, regressions found | "~3.5k test files migrated in 6 weeks" (Airbnb) |
| **Estimated** | Compared against a counterfactual that did not happen, or reported by participants from memory | "1.5 years of engineering time by hand" (Airbnb) |
| **Claimed** | Stated as fact without the data or method to check it | "Original test intent and coverage maintained" (Airbnb) |
| **Predicted** | About the future | "Replace all human code within 6 to 12 months" (Lütke) |

A measured number can still be weak. Most measurements here are **self-reported** by the organization that did the work, often one that sells the tool. Only two items were measured by an independent party: DARPA TRACTOR's Round 1 evaluation and the November 2026 re-test of LLM-based C→Rust translators. Brex measured against a real prior baseline, which makes its self-reported multiplier unusually credible.

```mermaid
flowchart TD
    N["A number in a case study"] --> Q1{"About the future?"}
    Q1 -- yes --> P["PREDICTED (D)<br/>score against horizon"]
    Q1 -- no --> Q2{"Counted from the<br/>work actually done?"}
    Q2 -- no --> Q3{"Compared with a<br/>counterfactual or recalled?"}
    Q3 -- yes --> E["ESTIMATED<br/>never quote as a saving"]
    Q3 -- no --> C["CLAIMED<br/>no method to check"]
    Q2 -- yes --> Q4{"Who measured it?"}
    Q4 -- "independent party" --> MI["MEASURED, INDEPENDENT<br/>strongest evidence"]
    Q4 -- "the doer, vs a real<br/>prior baseline" --> MB["MEASURED vs BASELINE<br/>credible multiplier"]
    Q4 -- "the doer only" --> MS["MEASURED, SELF-REPORTED<br/>B: 'they said it'"]
```

*Figure 2-1. Classifying a number before you use it. Most headline savings in the public record end in the ESTIMATED box.*

Grades follow the Preface: B on a company's own case study means the company said it, not that anyone checked it; a forecast from a verified transcript is "B quote, D forecast".

## 2.2 The public record in one table

Table 2-1 is the core of this chapter: every significant public case found by the research behind this book, with scale, oracle, disclosed cost, and numbers split into measured and estimated. "Indep." marks whether anyone other than the doer or its vendor measured the result.

*Table 2-1. Public AI-assisted migration and factory cases, as of December 2026.*

| Case (date) | Kind | Scale | Oracle | Cost disclosed | Measured (self-reported unless noted) | Estimated / claimed | Indep. | Grade |
|---|---|---|---|---|---|---|---|---|
| **Google** Ads int32→int64 IDs (Jan 2025) | Same-language type migration (Java/C++) | 500M+ line codebase; tens of thousands of locations | Build, tests, human review of every change | None | 80% of characters in landed changes AI-authored | ~50% time saved (engineer-reported) | No | B |
| **Google** JUnit3→4 (Jan 2025) | Same-language test framework | 5,359 files, 149k+ lines, 3 months | Tests, review | None | 87% of AI code committed unchanged; review was the bottleneck | — | No | B |
| **Google** 39 migrations (Apr 2025) | Same-language, mixed | 595 changes, 93,574 edits; 3 developers, 12 months | Nightly validation, review | 3 developers × 12 months | 74.45% of changes and 69.46% of edits LLM-generated | ~50% time saved; "We do not have concrete wall-clock effort measurements" | No | B |
| **Amazon** Java 8/11→17 (Aug 2024) | Same-language version upgrade | "Tens of thousands" of applications; >50% of production Java systems in <6 months | Human code review; no defect data | None for the migration | 79% of auto-generated code reviews shipped without changes | 4,500 developer-years saved; $260M/yr from hosts removed by Java 17 performance | No | B |
| **Airbnb** Enzyme→RTL (Mar–Apr 2025) | Same-language test framework | ~3.5k test files, 6 weeks | Lint, types, Jest; per-file state machine | Not disclosed | 75% in first 4-hour run; 97% after 4 days of tuning; last ~3% by hand in ~1 week | 1.5 engineer-years manual baseline; coverage "maintained" (claimed) | No | B |
| **Meta** Java→Kotlin (Dec 2024) | Cross-language, closely related; **rule-based, not LLM** | "Tens of millions of lines"; "well past the halfway point" | Build, linters, existing tests | None | ~50 pre- and ~150 post-processing steps; ~30 min per remote conversion | Manual: J2K button "almost 100,000 times" | No | B |
| **Brex** Micronaut 3→4 (Jul 2026) | Same-language framework upgrade, multi-service | 180 of 500+ microservices | Local builds; deterministic scripts + LLM | 1 engineer × 1 month; tokens not given | 180 services in 1 month vs 50 services by 3 engineers in a quarter the year before | 32× per capita (derived from two real efforts) | No, but real baseline | B |
| **Navan / Faire** via Cursor (2026) | Same-language framework upgrades | Navan: 8 apps, 15 libraries; Faire: unspecified | Not described | None | — | Navan "about a week"; Faire "18 month migration" reduced to one engineer | No | B (vendor page) |
| **Nubank** ETL monolith split, Devin (2023–25) | Same-language restructuring | 6M+ line, 8-year-old monolith; ~100k data classes | Internal benchmark from past manual migrations | None absolute | Task completion doubled after fine-tuning (no numbers) | "8x" (header) and "12x" (body) on the same page; "20x" cost savings | No | B (vendor claim) |
| **Uber** "software factory" (2026) | Mixed automated migrations | 250+ migrations, ~9M lines cumulative | Not described | None | >70% of PRs "involve" agents; LOC per engineer doubled | — | No | B (talk page) |
| **Stripe** minions (2026) | General PRs, not migrations | >1,300 agent-written PRs merged per week | CI; "blueprints"; human review of every PR | None | Weekly merged PR count | — | No | B |
| **Stripe** Scala→Java (2026) | Cross-language | 10k lines in 4 days | Not described | None | 4 days | "Ten engineering weeks"; "hasn't isolated metrics" | No | B (vendor page) |
| **Wiz** pypdf Python→Go (2026) | Cross-language library | 50k lines → 18,413 lines in ~20 h | Tests (unspecified) | None | 20 hours; 2×+ faster in production | "2–3 human months" | No | B (vendor page) |
| **Bun** Zig→Rust (May–Jul 2026) | Cross-language systems runtime | 535,496 lines Zig → ~780k lines Rust; 6,778 commits; 11 days to merge | Language-independent suite (~1M assertions) run on both; 100B fuzz executions; adversarial review | ~$165k tokens at API prices (5.9B uncached in, 72B cached reads, 690M out) | 100% tests passing on all platforms at merge; 19 known regressions, all fixed | "3 engineers… about a year" by hand | No | B |
| **GitHub** Copilot runtime TS→Rust (Sep 2026) | Cross-language production runtime, incremental | 832,378 lines Rust; 128 PRs; 135 releases in ~14.5 weeks | 174,675 lines of E2E tests "protected from the agent" | ~$120k tokens; ~136.3B tokens, 96.22% cache hits; ~3 developer-weeks plus team support | "Dozens" of regressions, all fixed, some reached stable | "A team… a year or two" before agents | No | B |
| **OpenAI** Habitat Python→Rust (Q2 2026) | Cross-language production storage service | Whole service; 2 engineers; LOC not given | Not disclosed | None | 95% of production requests; 6× CPU and 15× memory efficiency | — | No | B |
| **Shopify** renderer and repo system (2026) | Ruby→Rust renderer; internal repo system | Not disclosed | Byte-for-byte output comparison (renderer) | None | Nothing quantitative with a method | Repo "weekend" rewrite ("figurative"); merge rate "10 to 100 times higher… I don't know" | No | B quote / C relay |
| **Anthropic** C compiler (Feb 2026) | Greenfield against spec and reference | ~100k lines Rust; 16 agents; ~2,000 sessions; 2 weeks | Test suites; GCC as reference oracle | Just under $20k; ~2B in / 140M out | Builds Linux 6.9 on x86, ARM, RISC-V; 16 agents gave no speedup on a monolithic task until the oracle was sliced | — | No | B |
| **Cursor** long-running agents (Jan 2026) | Mostly greenfield; Solid→React in place | Browser >1M lines in ~1 week; Solid→React +266k/−193k | CI, judge agent | "Trillions of tokens" across experiments | Flat locking: 20 agents → throughput of 2–3; Solid→React passes CI, "still needs careful review" | — | Partial: one hands-on check of the browser (C) | B |
| **Yegge** Gas Town / Gas City (2026) | Greenfield feature factory (a game) | 18–20 named seats; "hundreds" of agents | Not described; later "hard human stops" | Inconsistent ($5–12k/month vs "1.5 million a year") | — | "230 to 300" features and fixes a day, then rolled back as "garbage" | No | B quote / D as evidence |
| **Microsoft** C/C++→Rust research; Windows to Clang/LLVM (2025–26) | Research programme; toolchain migration | ~30k lines with guidance (Sep 2025); Windows "several hundred million lines" to Clang/LLVM | Differential tests; held-out tests; formal specs (TLA+, F*, Lean, Verus) | None | Capability milestones Jan 2025 → Feb 2026 | "Significant automation" since Feb 2026 (no numbers) | No | B |
| **DARPA TRACTOR** Round 1 (Oct 2026) | C→Rust, six teams, small programs | 150 Battery 01 tests; two milestone projects | Evaluator-run test batteries | Not reported | Best correctness 98.7%; mean failure 17.8%; static analysis more correct, LLMs more idiomatic | — | **Yes** | B |
| **C→Rust re-test** (Nov 2026) | Re-execution of 11 LLM-based translators | 126 translations | Original C vs translation on fresh inputs | — | All 11 shipped defects: 160 defects in 126 translations; own checks accepted 86 | — | **Yes** | B |
| **AWS Transform** (2025–26) | .NET, mainframe, VMware | ">15B lines analyzed" (cumulative) | Not described | None | — | ">3.5M hours saved" (cumulative marketing) | No | B as claim / D as evidence ([B](https://aws.amazon.com/migration-and-modernization/)); unconfirmed |

Sources for each row are in the sections that follow and in the chapter's Sources list.

Three patterns are visible before reading any case in detail:

1. **"Measured" is mostly output volume and acceptance rates; "Estimated" holds almost every saving.** Only Brex compares against a real prior effort.
2. **Every credible cross-language port had a strong oracle that existed before the agents started** (Bun, GitHub, Shopify's renderer in progress). Where the oracle is undisclosed, as with OpenAI's Habitat, the case cannot be evaluated.
3. **The largest migrations are within one language, and the largest cross-language one was rule-based.**

## 2.3 Same-language migrations: where the evidence is strongest

### Google: the best methodological disclosure

Google's two experience reports are the most careful industrial accounts in the record ([B](https://arxiv.org/html/2501.06972v1), January 2025; [B](https://arxiv.org/html/2504.09691v1), April 2025). The pipeline finds locations deterministically, generates edits with a Gemini-based model, validates with build and tests, and sends every change to human review.

The output shares in Table 2-1 are precise about what they measure. Every time saving, however, is an estimate: the ID migration's 50% was "an estimated 50% as reported by the engineers", and the 39-migration paper says outright: "We do not have concrete wall-clock effort measurements." A third-party reviewer claims the JUnit migration showed no end-to-end time saving (C, unconfirmed).

What transfers: the pipeline shape and the lesson that **review throughput, not generation, was the bottleneck**, so Google throttled change generation. What does not: Google's monorepo and hermetic build infrastructure.

### Amazon: the most-cited, most-misread number

Amazon's fleet-scale Java 17 upgrade with Amazon Q Developer is credible ([B](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/); [B](https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/), August 2024). Its two headline numbers are not measurements of AI productivity. "4,500 developer-years" multiplies the number of dependencies migrated by "a day or more" per dependency. "$260M a year" is an infrastructure saving from hosts removed because Java 17 runs faster, which a manual upgrade would also have delivered. The 79% figure counts *code reviews* that shipped without additional changes, and is often misquoted as "79% of code accepted". No defect, rollback or manual-completion data was published.

What transfers: a JDK upgrade is the best-case migration class (same language, compiler as oracle, recipes exist) and a good first factory workload.

### Airbnb: the shape of every bulk migration

Airbnb migrated about 3,500 React test files from Enzyme to React Testing Library in six weeks ([B](https://airbnb.tech/?p=366), April 2025). Each file ran through a step-based state machine validated by lint, type-check and the tests themselves, with failures retried with the errors in the prompt. The first four-hour bulk run migrated 75% of files; four days of "sample, tune, sweep" reached 97%, with hard files retried 50 to 100 times; the last 3% took a week by hand.

This **75% → 97% → 100% curve** is the most useful planning shape in the record. It is also a warning: coverage was "maintained" with no numbers, and a passing migrated test can assert less than the original.

### Brex: the one real multiplier

Brex migrated 180 of its 500+ microservices from Micronaut 3 to 4 with one engineer in one month, using self-hosted agents in Cursor that combine "deterministic scripting (for predictable syntax changes) with LLM reasoning" ([B](https://www.brex.com/journal/agent-automations-for-big-migrations), 22 July 2026). A year earlier, 50 services had taken three engineers a full quarter. That is about 5.6 services per engineer-month before and 180 after, so the stated "32× per capita" checks out arithmetically. It is the only multiplier in the record measured against a real prior effort. Caveats: the first 50 services may have differed in difficulty, pipeline-building cost is not counted, and no defect data is given. It is still the closest public analogue to the framework-upgrade layer of a multi-service JVM estate. Cursor's vendor pages for Navan and Faire add volume but no baselines ([B](https://cursor.com/blog/navan), vendor; [B](https://cursor.com/blog/faire), vendor).

### Meta: the largest cross-language migration did not use an LLM

Meta's conversion of its Android codebase from Java to Kotlin covers "tens of millions of lines" and was "well past the halfway point" in December 2024 ([B](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/)). The pipeline is entirely deterministic (about 50 preprocessing steps, IntelliJ's J2K converter, about 150 postprocessing steps), and making the Java null-safe was a prerequisite. Between closely related languages a deterministic pipeline can carry a very large migration; TRACTOR reached a related conclusion independently (Section 2.6).

### Nubank, Uber and Stripe: volume without method

Nubank's vendor page carries "8x" and "12x" efficiency on the same page, plus "20x" cost savings, none with a method ([B](https://devin.ai/customers/nubank), vendor claim); its reusable idea is fine-tuning on past manual migrations and holding some out as a benchmark. Uber's metrics "measure adoption, output, and toil reduction" ([B](https://ai.engineer/talks/agentic-sdlc-at-uber-building-blocks-for-uber-s-software-factory)), and a secondary report says it fell back to OpenRewrite for a JUnit migration after a generative approach failed ([C](https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/), unconfirmed). Stripe's minions run on "blueprints" that "combine the determinism of workflows with agents' flexibility" ([B](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2)); they do general tasks, not migrations.

The common thread across Brex, Stripe, Meta and Uber is that **bulk work is increasingly deterministic, with LLMs handling the long tail**. Chapter 5, *Factory architecture*, turns this into a routing rule.

## 2.4 Cross-language ports: what the 2026 successes rested on

### Bun: the most detailed public port

Bun's port from Zig to Rust is the best-documented AI rewrite in the record ([B](https://bun.com/blog/bun-in-rust), 8 July 2026; scale and cost in Table 2-1). The merge window was 3–14 May. About 50 workflows ran in four shards of 16 agents, with reviewed mapping artefacts before bulk generation; Chapter 5 analyses this topology.

The oracle carried the project: "a language-independent test suite with a million assertions" run against both implementations, 100 billion fuzz executions, and 100% of tests passing on all platforms before merge. Its 19 known regressions were mostly in code "syntactically identical in both languages but semantically different", such as a side effect inside `debug_assert!` that vanished in release builds. Told to make crates compile, agents stubbed out functions, so reviewers were told to reject stubs.

Caveats: Bun is owned by Anthropic and used a pre-release Anthropic model; eleven days is time to merge, and the first Rust release (v1.4.0) came about three months later; the manual baseline is the author's guess. Zig's creator called the result "unreviewed slop" ([C](https://www.theregister.com/devops/2026/07/14/zig-creator-calls-buns-claude-rust-rewrite-unreviewed-slop/5270743)), and no data on human review depth answers him.

### GitHub Copilot runtime: incremental, with the oracle protected

GitHub ported its Copilot agent runtime from TypeScript to Rust over about 14.5 weeks (Table 2-1), plus 468,689 lines of Rust unit tests, while hundreds of unrelated PRs a week kept landing on main ([B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/), September 2026). The author attributes about three developer-weeks of his own time, plus team support for interop, packaging and review.

The oracle was 174,675 lines of end-to-end tests deliberately not rewritten, because they "can't themselves be re-written during the porting, or else you lose your oracle". The "dozens" of regressions fell in three families: different behavioural contracts (TypeScript `number` ported as `f64`, so IDs serialized as `42.0`), changed state and lifetime behaviour, and omitted features. The author says the E2E tests should have been strengthened further before starting.

GitHub's case is the better model for a live estate: incremental, strangler-style at pull-request granularity, with no change freeze. GitHub ported its own product with its own agent.

### OpenAI Habitat: outcome without method

OpenAI reports that two engineers with Codex rewrote its Habitat storage service from Python to Rust, now serving 95% of production requests with 6× CPU and 15× memory efficiency ([B](https://openai.com/index/scaling-storage-one-billion-users-part-one/), 11 September 2026). No line count, test strategy, rollout method or incident data is given, and the efficiency gains mostly reflect the language change, not AI. It shows a tiny team can rewrite and cut over a bounded service, not how they knew it was correct.

### Vendor pages: Wiz and Stripe

Anthropic's customer pages for Wiz and Stripe (Table 2-1) compare measured hours with estimated manual effort ([B](https://claude.com/customers/wiz), vendor; [B](https://claude.com/customers/stripe), vendor), and the Stripe page says "the team hasn't isolated metrics attributable to any single AI assistant". They are existence proofs, not productivity data.

### Shopify: how a source gets distorted

Tobi Lütke said in November 2026 that "almost all engineering at Shopify now is happening through these things called factories" ([B quote](https://www.davidsenra.com/episode/tobi-lutke-2), 22 November 2026). The Shopify record shows how much the source matters: secondary summaries circulated three claims the primary transcript does not support:

| Summary said | Transcript says |
|---|---|
| PRs merge "10–100x faster" | Merge **rate** "like, I don't know, 10 to 100 times higher" |
| Internal repository system rewritten in a weekend | "Rewrote… is a figurative term at this point, not to be taken literally" |
| "$2,000 of tokens" for that rewrite | $2,000 attaches to a *hypothetical* rewrite of "our entire database layer… in Rust" |

Shopify's engineering blog is more precise: in May 2026 "one in eight pull requests across Shopify is coauthored by" its Slack agent River ([B](https://shopify.engineering/under-the-river)). Four months later Lütke estimated "probably up to about 50%" start in company chat ([B quote](https://fs.blog/knowledge-project-podcast/tobi-lutke-3/), an estimate); the two figures measure different things and neither is audited. The most transferable Shopify idea is architectural: its storefront renderer is being rewritten from Ruby to Rust "where we can compare the output byte for byte before switching over" ([B](https://vercel.com/blog/vercel-ship-2026-recap), paraphrased recap). That is a differential oracle against the legacy system, the pattern Chapter 9, *Verification and equivalence*, builds on.

**Failure mode: citing the summary instead of the source.** AI-generated summary sites compressed Lütke's hedged speech into confident claims, which then entered planning documents, including the earlier notes behind this book. **Fix:** before any number goes into a business case, trace it to a primary source, record the exact wording and date, and grade it. If you cannot reach the primary, mark it unconfirmed and keep it out.

## 2.5 Factory demonstrations: coordination lessons, not migration evidence

Three 2026 efforts are not legacy migrations, but they are the most detailed public evidence on running many agents at once. Chapter 5 analyses their architecture and Chapter 7, *Coordination economics*, their governance; here are the facts that bear on evidence.

**Anthropic's C compiler** ([B](https://www.anthropic.com/engineering/building-c-compiler), 5 February 2026; numbers in Table 2-1). On one monolithic task, compiling the kernel, 16 agents gave no speedup until GCC was used as a reference oracle to give each agent a different failing file. The author's summary applies to every migration: "the verifier must be nearly perfect, or the agent solves the wrong problem."

**Cursor's long-running agents** ([B](https://cursor.com/blog/scaling-agents), 14 January 2026). At announcement the million-line browser's CI was failing; an independent hands-on check found pages "legible and … mostly correct" with "very obvious rendering glitches" ([C](https://simonwillison.net/2026/Jan/19/scaling-long-running-autonomous-coding/)). The Solid→React migration passed CI but "still needs careful review". Lines of code are not progress.

**Yegge's Gas Town.** Steve Yegge open-sourced Gas Town on 1 January 2026 as "the first-ever software factory, a 'Dark Factory'" ([B](https://yegge.ai/gastown)). His November 2026 account of fences, floods and rollback is the clearest public record of factory governance failure ([B quote](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt), self-reported; numbers in Table 2-1, analysis in Chapter 7). Gas Town "fell apart at the seams" with Opus 4.7, and "had other problems, too" ([B](https://simonwillison.net/2026/Aug/4/), Yegge quoted, August 2026); Yegge moved to a successor, Gas City, and later built a new factory from the ground up on a newer model. As productivity evidence this is weak; as evidence that factories oscillate and break across model versions, it is the best available.

## 2.6 Research programmes and neutral evaluations

### Microsoft: an honest capability ladder

Galen Hunt's December 2025 "C/C++ gone by 2030" post was walked back within days as "a research project" (Table 2-2; [C](https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html)). The useful artefact is an October 2026 article by two Microsoft CVPs with the most candid capability timeline in the record ([B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)):

| Date | State of Microsoft's translation research |
|---|---|
| January 2025 | Generated Rust "didn't compile" |
| By May 2025 | "Agents had become better planners than our pipelines" |
| June 2025 | Code compiled but failed tests |
| September 2025 | About 30,000 lines translated correctly, "with manual guidance" |
| February 2026 onward | Large codebases modernized "with significant automation" |

That is about 13 months from non-compiling output to large-scale automation. Two methods transfer: migrate "feature by feature" rather than line by line, and use "tests held out from the agent — so it can't overfit to them". Moving Windows ("several hundred million lines") to Clang/LLVM is a build migration, with no outcome metrics.

### DARPA TRACTOR: the first neutral scorecard

MIT Lincoln Laboratory's first evaluation report for DARPA's TRACTOR programme (13 October 2026) scored six teams translating C to safe Rust on 150 Battery 01 tests ([B](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf), independent). The best functional correctness was 98.7% (Yale); the mean failure rate across performers was 17.8%. Unsafe operations per test ranged from about 1.6 to 13.6. The evaluators' conclusion matters most: **static-analysis approaches were more correct, LLM approaches more idiomatic**, and effective LLM pipelines' performance was "driven more by orchestration choices than by model selection". These are small programs, not legacy systems.

### The C→Rust re-test: self-reported success is not evidence

In November 2026 an independent team surveyed 34 LLM-based C→Rust translators and re-ran all eleven that published runnable artefacts against the original C on fresh inputs ([B](https://arxiv.org/abs/2611.23839), independent). Every one shipped defective translations (160 defects in 126 translations), and their own checks had accepted 86 of them. For anyone reading Table 2-1 this is the key result: a self-reported pass rate tells you about the check, not the translation. Chapter 9 analyses why the checks failed and how to test your own.

### Benchmarks: the size penalty

On RepoMod-Bench's hidden tests, the best agent's pass rate fell from **91.3% on projects under 10,000 lines to 15.3% above 50,000 lines** ([B](https://arxiv.org/abs/2602.22518), February 2026). On MigrationBench's Java 8→17 subset the best maximal-migration score rose from 27.33% (2025) to 53.33% (May 2026), against 91% compile-only success ([B](https://arxiv.org/abs/2505.09569)); on FreshBrew an LLM agent reached 52.3% against 7.0% for an OpenRewrite baseline ([B](https://arxiv.org/abs/2510.04852)). Gains are fast on Java upgrades, "it compiles" is a weak proxy for "it works", and no benchmark exists at multi-million-line, multi-service scale.

## 2.7 Measured, estimated and predicted are routinely conflated

Reading the record as a whole, three habits recur.

**Savings are almost always counterfactual.** Amazon's 4,500 developer-years, Google's 50% and 89%, Airbnb's 1.5 years, Bun's "about a year" and GitHub's "a year or two" are estimates against work that never happened. Chapter 12, *The economics*, builds the cost model that uses measured baselines instead.

**Regressions are rarely disclosed, and post-release data never is.** Bun gives a count (19), GitHub a range ("dozens"); no case publishes defect or maintainability data six to twelve months out.

**Conflicts of interest are pervasive.** Bun is owned by the vendor whose model it used; GitHub ported its own product with its own agent; Amazon, Microsoft and Google sell the tools they describe; customer pages are marketing.

**Failure mode: the counterfactual business case.** A leader reads Amazon's 4,500 developer-years and Airbnb's 1.5 years in 6 weeks, and assumes a 10–30× saving. Half a year in, the factory has generated much code, the review backlog has grown, and the saving cannot be shown because nobody recorded what the work would have cost by hand. **Fix:** measure your own baseline first, as Brex effectively did: migrate a representative batch with your current process and log real hours, run the factory on the next comparable batch, and report the multiplier with both numbers next to it.

## 2.8 Predictions, scored as predictions

The most-cited forecasts about AI and code are D-grade, and their own speakers often hedge them. A prediction is only useful if it has a horizon and a test that could prove it wrong. Table 2-2 scores the best-known ones as of December 2026. Chapter 14, *When the harness dissolves into the model*, discusses what they mean for planning.

*Table 2-2. Public predictions scored against their horizons.*

| Who, when | Prediction (verbatim where possible) | Horizon | Falsification test | Status, December 2026 |
|---|---|---|---|---|
| Dario Amodei, 10 Mar 2025 ([B quote, D forecast](https://www.cfr.org/event/ceo-speaker-series-dario-amodei-anthropic)) | "We'll be there in three to six months—where AI is writing 90 percent of the code" | Jun–Sep 2025 | Share of merged code written by AI, at Anthropic or industry-wide | **Not met on its horizon**: an outside analysis put Anthropic's share at "more like 50%" in October 2025 ([B analysis](https://www.lesswrong.com/posts/prSnGGAgfWtZexYLp/is-90-of-code-at-anthropic-being-written-by-ais)); a spokesperson later said 70–90% ([C](https://fortune.com/2026/01/29/100-percent-of-code-at-anthropic-and-openai-is-now-ai-written-boris-cherny-roon/), Jan 2026). No industry-wide measurement exists |
| Galen Hunt (Microsoft), Dec 2025 ([C relay of the post, D forecast](https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration)) | "Eliminate every line of C and C++ from Microsoft by 2030"; North Star "1 engineer, 1 month, 1 million lines of code" | 2030 | C/C++ line count at Microsoft | **Withdrawn as a corporate claim** within days ("a research project"); research continues |
| Tobi Lütke, 22 Nov 2026 ([B quote, D forecast](https://www.davidsenra.com/episode/tobi-lutke-2)) | "We probably have to replace all human code within the next probably 6 to 12 months that are running in production on planet Earth" (in a cybersecurity "code red" context) | May–Nov 2027 | Share of production code written before 2026 still running | **Open.** Industry-wide, not a Shopify plan. No mechanism to measure it exists |
| Tobi Lütke, same interview (B quote, D forecast) | Software "will basically be near bug-free" and "100x faster in many instances" | None given | None stated | **Unfalsifiable as stated** |
| Steve Yegge, 24 Nov 2026 ([B quote, D forecast](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)) | "Maybe 18 months to two years" for "everyone to adapt" | May–Nov 2028 | Undefined ("adapt") | **Open; weakly falsifiable** |
| Steve Yegge, same interview (B quote, D forecast) | "Inference costs are not dropping the way that they should"; tokens ("fuel") are the constraint for 18 months | to ~mid-2028 | Price per unit of fixed capability | **Partly contradicted already** for fixed capability: median fall ~50× per year across six benchmarks ([B](https://epoch.ai/data-insights/llm-inference-price-trends)). Frontier spending may still bind |
| Andrej Karpathy ([B quote, D forecast](https://dwarkesh.com/p/andrej-karpathy)) | A "decade of agents"; current agents "just don't work" for lack of intelligence and continual learning | ~2035 | Agent reliability on long, unverifiable tasks | **Open**; the main sceptical counterweight |
| METR, Nov 2026 ([B data, D as extrapolation](https://metr.org/blog/2026-11-20-q4-2026-capability-update/)) | Naive extrapolation of task-horizon doubling (every 3.61 months) reaches the suite's 200-hour ceiling around July 2027 | Jul 2027 | METR's own suite | **Open**; METR itself warns capabilities are "getting harder to measure" |
| GitHub port author, Sep 2026 ([B quote, D forecast](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)) | Expects "a trickle of corner-case regressions" after the port | Unstated (months) | Public regression issues on the runtime | **Open, and checkable**: a model of a modest, useful prediction |

The predictions that travel furthest are the least falsifiable. The most useful one is the least quoted: a trickle of corner-case regressions after a port is a forecast you can staff for. Write your own forecasts like that one.

> [AUTHOR NOTE: optionally, add one or two of your own dated, falsifiable predictions about agent-driven Java modernization, clearly marked D, to be scored in a later edition.]

## 2.9 Does any case match a 30-year, hundreds-of-services Java estate?

Table 2-3 scores the closest public cases against six features of the target profile (Chapter 1, *The legacy wall*, Section 1.1). The scoring is my judgment (D); "?" means not disclosed.

*Table 2-3. Closest public analogues to the target profile.*

| Case | ≥1M lines in scope | ≥100 services in scope | JVM source | Platform, DB or language change (not just a version) | Live data / write paths verified | Real baseline or independent measurement | Score |
|---|---|---|---|---|---|---|---|
| Amazon Java 17 | Yes | Yes | Yes | No (version upgrade) | No | No | 3 |
| Brex Micronaut 3→4 | ? | Yes (180) | Yes | No (framework upgrade) | No | Yes (real baseline) | 3 |
| Meta Java→Kotlin | Yes | No (one codebase) | Yes | Yes (language) | No | No | 3 |
| Google Ads IDs / JUnit | Yes | No (monorepo) | Partly | No | No | No | 1–2 |
| Nubank monolith split | Yes | No (monolith) | ? | No (restructuring) | No | No | 1 |
| Uber 250+ migrations | Yes (cumulative) | ? | ? | ? | No | No | 1 |
| Navan Spring Boot | ? | No (8 apps) | Yes | No | No | No | 1 |
| Bun Zig→Rust | No (535k) | No | No | Yes | No | No | 1 |
| GitHub runtime TS→Rust | No (832k out) | No | No | Yes | No | No | 1 |
| OpenAI Habitat | ? | No | No | Yes | Partly (95% of traffic; method undisclosed) | No | 1–2 |
| Microsoft Windows to Clang/LLVM | Yes | No | No | Partly (toolchain) | No | No | 1–2 |
| DARPA TRACTOR | No | No | No | Yes | No | Yes (independent) | 2 |

No case scores above 3 of 6, and those that reach 3 miss the hardest parts: Amazon and Brex upgraded within one language without defect data; Meta crossed languages within one codebase using rules. Specifically:

- **No public, measured case of agent-driven re-platforming onto containers and Kubernetes was found.**
- **No AI-specific Oracle→PostgreSQL migration case was found.**
- **No public Java→Rust (or other cross-language) rewrite at comparable scale exists.**
- **No case verified write paths or live data against the legacy system and published the results.**
- **No case published post-release defect data.**

For your target profile the public record offers **patterns, not a precedent**. That is not a reason to wait. It is a reason to treat your own programme as the experiment, instrument it, and invest first in the parts every successful case depended on.

```mermaid
quadrantChart
    title Public cases by migration distance and oracle strength (author's placement, D)
    x-axis Same language --> Cross language
    y-axis Weak or undisclosed oracle --> Strong pre-existing oracle
    quadrant-1 Credible cross-language ports
    quadrant-2 Safest first workloads
    quadrant-3 Volume without verification evidence
    quadrant-4 Unverifiable rewrites
    Bun: [0.9, 0.92]
    GitHub runtime: [0.85, 0.85]
    Shopify renderer: [0.8, 0.7]
    TRACTOR: [0.75, 0.8]
    Meta Kotlin: [0.6, 0.55]
    Google JUnit: [0.15, 0.7]
    Amazon Java 17: [0.1, 0.6]
    Brex Micronaut: [0.15, 0.55]
    Airbnb RTL: [0.2, 0.65]
    Nubank: [0.2, 0.25]
    Uber: [0.25, 0.2]
    OpenAI Habitat: [0.85, 0.2]
    Stripe Scala-Java: [0.7, 0.15]
```

*Figure 2-2. Where each case sits. Credible results sit in the upper half. Most legacy estates that started generating today would land lower right.*

## 2.10 Decision rule: how much weight to give a case

Use the six-column score from Table 2-3, applied to *your* profile, before citing any case in a plan (D, thresholds are my proposal):

- **Score ≥ 4: precedent.** You may use its cost and duration figures as a first estimate, scaled to your size, with its oracle conditions stated.
- **Score 2–3: pattern source.** Adopt its methods (pipeline shape, oracle design, roles), but do not borrow its multipliers or costs.
- **Score ≤ 1: illustration.** Cite it only to show that something is possible, never as an estimate.

Apply two overrides regardless of score:

- **If the oracle is undisclosed, cap the case at "illustration".** You cannot tell whether its output is correct.
- **If the saving is estimated, never quote it as a saving.** Quote the measured volume and state the counterfactual separately.

> [LAB TODO: produce an A-grade data point for this chapter's table by running a bounded same-language migration (for example a JUnit 4→5 or Java 11→17 upgrade) on a public multi-module Java project, with a manual baseline batch and a factory batch, recording hours, tokens, regressions caught by a held-out test set, and review time.]

## Playbook: reading a case study in seven steps

Use this whenever a case study is proposed as evidence. It takes about an hour per case.

1. **Find the primary source.** Trace the claim to a paper, first-party engineering post or verbatim transcript. If you only have a summary, stop and mark the claim unconfirmed.
2. **List every number and classify it** as measured, estimated, claimed or predicted (Figure 2-1). Note who measured each one.
3. **Identify the oracle.** What decided "correct"? Did it exist before the agents started? Could the agents modify it? If undisclosed, cap the case at illustration.
4. **Identify the baseline.** Is any comparison against a real prior effort, or against a guess? If a guess, by whom?
5. **Record cost.** Tokens, dollars at what price, human hours, and what is excluded (oracle building, CI, review, stabilization).
6. **Record disclosed failures.** Regressions, rollbacks, stubs, manual tails. Absence of any failure data is itself a finding.
7. **Score transferability** against your profile with the Table 2-3 columns and apply the decision rule in Section 2.10.

Record the result in a case file with a fixed format, so the evidence base can be re-checked.

## Checklist

- [ ] Every case cited in our plan has been traced to a primary source and graded.
- [ ] Every number from a case is labelled measured, estimated, claimed or predicted.
- [ ] No estimated saving appears in our business case as a measured one.
- [ ] For every case we cite, we know what its oracle was and whether the agents could change it.
- [ ] We have scored each cited case against our own profile and know which are precedents, pattern sources or illustrations.
- [ ] We have planned a measured baseline batch before scaling the factory.
- [ ] Our own forecasts have dated horizons and falsification tests.
- [ ] We have a plan to publish (internally at least) regression and post-release defect data, which no public case provides.

## Key takeaways

- As of December 2026 the public record holds many self-reported AI migrations, two independent evaluations (TRACTOR Round 1, the C→Rust re-test) and one real-baseline multiplier (Brex, 32× per capita on a framework upgrade).
- The largest migrations are same-language; the largest cross-language one, Meta's Java→Kotlin, was rule-based. Bulk work is increasingly deterministic, with LLMs on the long tail.
- Every credible cross-language port of 2026 (Bun, GitHub) rested on a pre-existing behavioural oracle the agents could not rewrite. Undisclosed oracle, unevaluable case.
- Self-reported success is weak evidence: an independent re-test found every re-testable LLM-based C→Rust translator shipped defects, and their own checks had accepted 86 of them.
- Most headline savings (Amazon's 4,500 developer-years, Google's 50%) are counterfactual estimates. Measure your own baseline.
- The best-known predictions are D-grade; several have missed their horizons or been withdrawn, and the most quoted are the least falsifiable.
- No public case matches a 30-year, multi-million-line, multi-service Java estate moving to containers, Kubernetes, PostgreSQL or a new language. The record offers patterns, not a precedent.

## Sources

- Nikolov et al. "How is Google using AI for internal code migrations?" arXiv 2501.06972, January 2025. https://arxiv.org/html/2501.06972v1
- Ziftci et al. "Migrating Code At Scale With LLMs At Google", arXiv 2504.09691, FSE Companion 2025. https://arxiv.org/html/2504.09691v1
- AWS DevOps Blog, "Amazon Q Developer just reached a $260 million dollar milestone", August 2024. https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/
- Willison, S. quoting Andy Jassy, 24 August 2024. https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/
- AWS Migration and Modernization (AWS Transform claims). https://aws.amazon.com/migration-and-modernization/
- Covey-Brandt, C. "Accelerating large-scale test migration with LLMs", Airbnb Tech, 2025. https://airbnb.tech/?p=366
- Engineering at Meta, "Translating Java to Kotlin at Scale", 18 December 2024. https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/
- de Souza Gonçalves, S. "Agent automations for big migrations", Brex, 22 July 2026. https://www.brex.com/journal/agent-automations-for-big-migrations
- Cursor, "Navan", 16 October 2026. https://cursor.com/blog/navan
- Cursor, "Faire", 26 May 2026. https://cursor.com/blog/faire
- Devin, "Nubank" customer story. https://devin.ai/customers/nubank
- AI Engineer, "Agentic SDLC at Uber". https://ai.engineer/talks/agentic-sdlc-at-uber-building-blocks-for-uber-s-software-factory
- zylos.ai, LLM-powered code migration at scale (secondary). https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/
- Stripe, "Minions" Part 2. https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2
- Claude customer story, Stripe. https://claude.com/customers/stripe
- Claude customer story, Wiz. https://claude.com/customers/wiz
- Sumner, J. "Rewriting Bun in Rust", 8 July 2026. https://bun.com/blog/bun-in-rust
- The Register, Zig creator criticism, 14 July 2026. https://www.theregister.com/devops/2026/07/14/zig-creator-calls-buns-claude-rust-rewrite-unreviewed-slop/5270743
- Toub, S. "Migrating the GitHub Copilot runtime to Rust using Copilot", GitHub Blog, September 2026. https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- OpenAI, "Rapidly scaling online storage to serve over 1 billion ChatGPT users" (part one), 11 September 2026. https://openai.com/index/scaling-storage-one-billion-users-part-one/
- David Senra podcast, "Tobi Lütke (2)", 22 November 2026. https://www.davidsenra.com/episode/tobi-lutke-2
- The Knowledge Project, Tobi Lütke, September 2026. https://fs.blog/knowledge-project-podcast/tobi-lutke-3/
- Shopify Engineering, "Under the River", 28 May 2026. https://shopify.engineering/under-the-river
- Vercel, "Vercel Ship 2026 recap", 15 October 2026. https://vercel.com/blog/vercel-ship-2026-recap
- Carlini, N. "Building a C compiler with a team of parallel Claudes", Anthropic, 5 February 2026. https://www.anthropic.com/engineering/building-c-compiler
- Lin, W. "Scaling long-running autonomous coding", Cursor, 14 January 2026. https://cursor.com/blog/scaling-agents
- Willison, S. hands-on check of Cursor's browser, 19 January 2026. https://simonwillison.net/2026/Jan/19/scaling-long-running-autonomous-coding/
- Yegge, S. Gas Town. https://yegge.ai/gastown
- Software Engineering Daily #1980, Steve Yegge, transcript, 24 November 2026. https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt
- Willison, S. quoting Yegge, 4 August 2026. https://simonwillison.net/2026/Aug/4/
- The Register, Microsoft Rust migration post, 24 December 2025. https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration
- InfoWorld, "Microsoft is not rewriting Windows in Rust", 24 December 2025. https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html
- Rajamani, S. and Bozarth, T. "Cheap code, precious trust", Microsoft Command Line, 26 October 2026. https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/
- MIT Lincoln Laboratory, First TRACTOR Evaluation Report, 13 October 2026. https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf
- Hassnain et al. "Re-Testing LLM-Based C-to-Rust Translations Against Their Original C", arXiv 2611.23839. https://arxiv.org/abs/2611.23839
- RepoMod-Bench, arXiv 2602.22518. https://arxiv.org/abs/2602.22518
- MigrationBench, arXiv 2505.09569. https://arxiv.org/abs/2505.09569
- FreshBrew, arXiv 2510.04852. https://arxiv.org/abs/2510.04852
- Council on Foreign Relations, Dario Amodei, 10 March 2025. https://www.cfr.org/event/ceo-speaker-series-dario-amodei-anthropic
- Greenblatt, R. "Is 90% of code at Anthropic being written by AIs?", LessWrong, October 2025. https://www.lesswrong.com/posts/prSnGGAgfWtZexYLp/is-90-of-code-at-anthropic-being-written-by-ais
- Fortune, 29 January 2026. https://fortune.com/2026/01/29/100-percent-of-code-at-anthropic-and-openai-is-now-ai-written-boris-cherny-roon/
- Epoch AI, LLM inference price trends. https://epoch.ai/data-insights/llm-inference-price-trends
- Dwarkesh Patel, interview with Andrej Karpathy. https://dwarkesh.com/p/andrej-karpathy
- METR, Q4 2026 capability update, 20 November 2026. https://metr.org/blog/2026-11-20-q4-2026-capability-update/
