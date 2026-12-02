<!-- status: draft | generated 2026-12-02 | needs author review -->

# Chapter 12. The economics

Executives usually ask for one number: what will an AI-driven modernization cost, and how much will it save? The public record gives better material for this than most people expect. As of December 2026 we have measured token bills for three ports of 100,000 to 800,000 lines, an enterprise average for day-to-day agent use, and one migration that compares its speed-up against a real prior baseline. The record also shows the two errors that wreck most business cases. The first is treating tokens as the cost. In every public run, tokens are the visible part of a bill whose larger parts (the oracle, CI capacity, human review and stabilisation) are not published. The second is treating estimates as savings. Nearly every famous saving figure is a counterfactual someone guessed, not a difference someone measured. This chapter builds a cost model with all the line items, anchors each to public data where data exists, marks the rest as assumptions, and shows how to produce a savings number you can defend against a sceptical finance team.

## What you'll be able to do

- List the cost components of a factory-driven modernization and say which ones dominate.
- Use the public cost data points correctly, including what each one leaves out.
- Tell a measured saving from an estimated one, and design a pilot that produces a measured baseline.
- Track cost per verified change as the factory's unit economics.
- Fill in a spreadsheet-style estimate for a multi-million-line Java estate, with every assumption visible and replaceable.
- Decide, with explicit thresholds, whether a modernization wave pays off.

## 12.1 The cost model

A factory converts money into verified changes. Five kinds of spend go in; one kind of output comes out. Only the output that passes the oracle counts, so the model is organised around the verification gate rather than around generation.

```mermaid
flowchart LR
    subgraph Inputs["Spend (per month)"]
        T["Tokens<br/>generation, analysis,<br/>review and judge agents"]
        C["Compute<br/>agent sandboxes,<br/>per-session environments"]
        B["Build and CI<br/>runners, caches,<br/>merge queue, test farms"]
        V["Verification<br/>oracle build, dual-run,<br/>shadow envs, reconciliation"]
        H["Human time<br/>review, spec decisions,<br/>factory team, incidents"]
    end
    T --> G{"Oracle gate<br/>(tests, diff, reconciliation)"}
    C --> G
    B --> G
    V --> G
    H --> G
    G -->|pass| OUT["Verified, merged change<br/>(the only unit that counts)"]
    G -->|fail| RW["Rework loop<br/>(more tokens, CI, review)"]
    RW --> G
    OUT --> ST["Stabilisation<br/>post-release defects,<br/>rollback reserve"]
```

The diagram answers one question: where does money turn into value? Only at the gate. Everything spent on changes that fail, loop or get rolled back is overhead, and the rework arrow is where an under-built oracle shows up in the budget.

The five spend categories behave differently.

**Tokens.** Agent fleets mostly pay to re-read. The C-compiler run used about 2B input tokens against 140M output, roughly 14:1 ([Anthropic, Feb 2026](https://www.anthropic.com/engineering/building-c-compiler); B). Bun's port used 5.9B uncached input tokens, 72B cached reads and 690M output tokens ([bun.com](https://bun.com/blog/bun-in-rust); B). GitHub's Copilot runtime port reports a 96.22% prompt-cache hit rate ([GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/); B). The practical result is that cache hit rate and context hygiene move the bill more than output price does (D, inference from these three runs). Coordination is a multiplier: Anthropic measured single agents at about 4× the tokens of chat and multi-agent systems at about 15× ([Anthropic, Jun 2025](https://www.anthropic.com/engineering/multi-agent-research-system); B). Claude Code's documentation says agent teams use "approximately 7x more tokens than standard sessions when teammates run in plan mode" ([Claude Code docs, as of December 2026](https://code.claude.com/docs/en/costs); B).

**Compute for agents.** Agents need somewhere to run builds and tests. Shopify found that "just three or four [agentic] workflows were enough to max out a laptop" and moved to per-session remote Mac and Linux environments ([Shopify Engineering, Oct 2026](https://shopify.engineering/remote-dev); B). For a JVM estate, each concurrent worker needs a JDK, a warm dependency cache and enough memory to run the build. That is a per-agent infrastructure cost that scales with concurrency, not with lines.

**Build and CI.** This is the line item most budgets miss. Anthropic reports "Our CI job volume increased 25x over 6 months" and advises "assume your architecture will be at a 25x load within two quarters" ([Anthropic CI article, Sep 2026](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic); B). Shopify: "CI had to scale by an order of magnitude, almost overnight" ([Shopify Engineering, May 2026](https://shopify.engineering/under-the-river); B). The levers in Chapter 8 (relocatable build caches, predictive test selection, speculative merge queues) are cost levers as well as speed levers. Meta's predictive test selection halved testing infrastructure cost while still catching over 99.9% of faulty changes ([arXiv 1810.05286](https://arxiv.org/abs/1810.05286); B).

**Verification.** Building the oracle is a capital cost: characterization suites, dual-run harnesses, data reconciliation, mutation analysis and a held-out test tranche (Chapter 9). Running it is an operating cost: shadow environments, replay traffic, reconciliation jobs. No public case prices either. The public ports had the oracle already. Bun had a language-independent suite with about a million assertions, and GitHub had 174,675 lines of end-to-end tests "protected from the agent". This is the largest hidden subsidy in the public numbers.

**Human time.** Review, specification decisions, the factory team itself, and incident handling after cutover. Faros telemetry shows review time rising faster than throughput: +98% PRs merged against +91% review time in 2025, and median time in review up 441.5% by April 2026 ([Faros 2025](https://www.faros.ai/blog/ai-productivity-paradox-report-2025); [Faros Apr 2026](https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways); B, vendor telemetry). The human cost does not disappear. It moves downstream into review and verification.

Add a sixth line that is not a spend category but must be in the budget: **stabilisation**. Bun reports 19 known regressions and GitHub "dozens", all fixed. No public case reports post-release defect or incident data 6–12 months out. Until such data exists, a stabilisation reserve is a guess, and the estimate should say so.

## 12.2 The public cost data points, read carefully

The table lists every public cost figure that is precise enough to use, with what it covers and what it leaves out. All are self-reported by the organization that did the work.

| Run (date) | Disclosed cost | Output | What it includes | What it leaves out | Grade |
|---|---|---|---|---|---|
| Bun Zig→Rust (May–Jul 2026) | ~$165,000 at API prices (5.9B uncached input, 72B cached reads, 690M output) | 535,496 lines of Zig ported to ~780k lines of Rust; 11 days to merge | Pre-merge tokens | Building the ~1M-assertion suite (pre-existing); human monitoring and review; 19 regression fixes after merge; any non-list-price discount | B ([bun.com](https://bun.com/blog/bun-in-rust)) |
| GitHub Copilot runtime TS→Rust (Sep 2026) | ~$120,000 of tokens plus "roughly three weeks" of one developer's time | 832,378 lines of Rust over ~14.5 weeks, 128 PRs | ~136.3B tokens; author's time, attributed from his PR share | Team work on the interop layer, SDK FFI, packaging and reviews; the 174,675-line E2E suite | B ([GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)) |
| Anthropic C compiler (Feb 2026) | Just under $20,000 | ~100k lines of Rust, 16 agents, ~2,000 sessions, 2 weeks | Tokens | Researcher time; GCC as a free reference oracle; public torture-test suites | B ([Anthropic](https://www.anthropic.com/engineering/building-c-compiler)) |
| Syzygy (late 2024 models) | ~$2,500 of LLM cost | ~3,000 lines of C (Zopfli) to safe Rust in ~15 hours | LLM cost | Research engineering; output ran up to 3.67× slower | B ([arXiv 2412.14234](https://arxiv.org/abs/2412.14234)) |
| Claude Code enterprise average (as of December 2026) | ~$13 per developer per active day; $150–250 per developer per month; under $30 per active day for 90% of users | Day-to-day assisted development | Tokens | Not a migration figure; not a factory figure | B ([Claude Code docs](https://code.claude.com/docs/en/costs)) |

Dividing cost by lines gives a rough token rate per line (D, computed here):

| Run | Approximate token cost per line |
|---|---|
| GitHub Copilot runtime | ~$0.14 per line of Rust produced |
| C compiler | ~$0.20 per line produced |
| Bun | ~$0.31 per source line ported |
| Syzygy (older models) | ~$0.83 per source line |

Three cautions apply before you reuse these rates.

First, **they are not comparable units**. Bun's denominator is source lines, GitHub's and the compiler's are output lines. The spread across runs is a factor of two even before you change models or domains.

Second, **they come from best-case conditions**. Each run had a strong, pre-existing oracle and a team that knew the code. Benchmarks show a steep size penalty when that is not true: RepoMod-Bench pass rates fall from 91.3% on projects under 10K lines to 15.3% above 50K lines ([arXiv 2602.22518](https://arxiv.org/abs/2602.22518); B). Lower first-pass success means more rework loops, and every loop is paid for in tokens, CI and review.

Third, **prices move fast in both directions**. Epoch AI found the price of a fixed capability level fell at a median of 50× per year, range 9–900×, across six benchmarks ([Epoch AI](https://epoch.ai/data-insights/llm-inference-price-trends); B). But frontier models used for the hardest work are not fixed-capability, and Yegge argues "inference costs are not dropping the way that they should" ([SED1980 transcript, Nov 2026](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt); B quote, D forecast). Also note that Claude Code's documented daily average was reportedly $6 before mid-April 2026 and $13 after (C, earlier version not retrieved). Usage patterns grow into whatever price falls make room for.

Some figures look like cost data but are not. Yegge's "my actual API credit usage is like 1.5 million a year" is list-price-equivalent usage. The same interview gives about $5,000 a month of actual spend across 21 subscriptions (SED1980; B quote, D as benchmark). Lütke's "$2,000 of tokens" attaches to a hypothetical rewrite of a database layer, not to any completed project ([Senra transcript, Nov 2026](https://www.davidsenra.com/episode/tobi-lutke-2); B quote, D as cost). Do not put either in a business case.

> [LAB TODO: measure token cost per verified change on a public multi-module Java project (for example a JDK 8→17 upgrade plus a framework major-version upgrade), recording input, cached and output tokens separately, cache hit rate, CI minutes and reviewer minutes per merged PR. Publish under `lab/` so the per-line rates above can be replaced with a JVM-specific Grade A figure.]

## 12.3 Estimated versus measured savings

### Three famous numbers, and what they are

**Amazon, 4,500 developer-years.** Amazon upgraded "tens of thousands" of production applications from Java 8/11 to 17. The 4,500 developer-years figure is computed as the number of dependencies migrated multiplied by an assumed "a day or more" each ([AWS blog, Aug 2024](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/); B as a statement). The $260M a year is an infrastructure saving from hosts removed because Java 17 runs faster. A manual upgrade would have delivered the same saving. Neither number measures what AI changed. The closest thing to a measurement is "79% of the auto-generated code reviews" shipped without changes ([Willison quoting Jassy](https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/); B), which is an acceptance proxy with no defect data behind it.

**Google, about 50%.** Google's experience report on its 500M+ line Ads codebase says total migration time "was reduced by an estimated 50% as reported by the engineers doing the migration" ([arXiv 2501.06972](https://arxiv.org/html/2501.06972v1); B). The Joda-Time figure of ~89% comes from tech leads' comparisons for "small clusters". The follow-up paper covering 39 migrations says plainly: "We do not have concrete wall-clock effort measurements" ([arXiv 2504.09691](https://arxiv.org/html/2504.09691v1); B). The share-of-code figures (80% AI-authored characters, 74.45% of changes) are measurements, but they measure authorship, not time or money.

**Brex, 32×.** Brex migrated Micronaut 3→4. The year before, 50 services "took us 3 engineers working full time for an entire quarter". With an agent pipeline, "a single engineer [migrated] 180 microservices in just one month" ([Brex, Jul 2026](https://www.brex.com/journal/agent-automations-for-big-migrations); B). The arithmetic checks: 50 services over 9 engineer-months is about 5.6 services per engineer-month; 180 over 1 is 180; the ratio is about 32. Both sides of that ratio are real efforts on the same kind of work in the same organization. That is what makes it the strongest public savings figure. It still has gaps: the pipeline's build cost is not counted, the first 50 services may have been harder or easier than the next 180, and no defect data is given.

### Why savings claims must use measured baselines

A counterfactual baseline ("this would have taken a year by hand") is the number that decides whether a saving looks like 2× or 50×, and it is also the number nobody checks. Bun's "3 engineers… about a year" and GitHub's "a team… a year or two" are honest author guesses, clearly labelled as such. They are still guesses.

There is direct evidence that people misjudge AI's effect on their own speed. In METR's 2025 randomised trial, 16 experienced developers on large repositories were 19% slower with AI while believing they were 20% faster ([METR, Jul 2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/); B). A savings figure built on engineers' recollection of how long the manual way would have taken inherits that bias. METR's 2026 follow-up calls its own data "very weak evidence" because developers withheld tasks they would not do without AI ([METR, Feb 2026](https://metr.org/blog/2026-02-24-uplift-update/); B). Even careful trials are hard to run now, which is why the method below uses pipeline telemetry rather than surveys.

**Decision rule.** Classify every savings figure before it enters a business case:

| Class | Definition | Use in a business case |
|---|---|---|
| Measured | Both baseline and treatment are logged efforts on comparable work in your organization | Use directly, with the comparability caveats stated |
| Measured-external | Both sides measured, but in another organization (Brex) | Use as a plausibility check, not as your number |
| Estimated | One side is a guess, a self-report or a unit count × assumed effort (Amazon, Google, Bun, GitHub) | Use only to frame the question, never as the expected saving |
| Predicted | A forecast ("6 to 12 months", "100× faster") | Exclude |

### Procedure: produce a measured baseline in one quarter

1. **Pick a homogeneous work class.** For a Java estate, a JDK upgrade or a framework major-version upgrade across services is ideal: many similar units, a compiler as a strong first oracle, deterministic recipes for the bulk.
2. **Define the unit and its done criterion before you start.** For example: one service, upgraded, green on its full test suite and characterization suite, deployed to staging, reviewed and merged.
3. **Measure a manual batch.** Have engineers do 5–10 units by hand, logging hours per unit in a time tracker, including review, debugging and rollout. If you have an equivalent past effort with records, use it, as Brex did. Record which units, so you can check later that they were representative.
4. **Measure a factory batch of comparable units.** Log the same hours for humans (pipeline operation, review, fixes) plus token cost, CI minutes and agent compute. Include the pipeline's build time as a separate one-off line.
5. **Compare per unit, not in total.** Report human-hours per verified unit, dollars per verified unit, and the ratio. Report the range across units, not only the mean.
6. **Check quality for 30 days after deploy.** Count incidents and rollbacks per unit for both batches. A speed-up that doubles the incident rate is not a saving.
7. **Re-measure at each new work class.** A multiplier measured on JDK upgrades does not transfer to data-layer migration or cross-language rewrites.

> [AUTHOR NOTE: describe how baseline effort was (or was not) measured in your own large Java modernization, anonymized; for example what the first manual batch revealed about the real per-service effort compared with the planning estimate.]

## 12.4 Cost per verified change

KB-0001 asked whether there is a public benchmark for "tokens per merged change". As of December 2026 there is none. The closest public data are the four runs in Section 12.2 and SWE-bench Pro V2's tokens per solved task, where one model used 1.3M tokens in one scaffold and 2.6M in another ([arXiv 2610.24206](https://arxiv.org/abs/2610.24206); B). That 2× spread from scaffold choice alone is a reason to track the metric yourself.

Define it so that it cannot be gamed by volume:

```
cost per verified change =
    (tokens + agent compute + incremental CI + verification run cost
     + human hours × loaded rate) for the period
    ÷ number of changes that passed the oracle gate, merged,
      and were not reverted within 30 days
```

The denominator matters more than the numerator. Count only changes that passed the oracle; count reverted changes as cost with no output. Do not count lines. Lines reward verbosity, and Lütke's warning applies: "The failure case now of lazy work is not lack of output, it's actually over output" ([fs.blog transcript, Sep 2026](https://fs.blog/knowledge-project-podcast/tobi-lutke-3/); B).

Track three companion ratios alongside it:

| Metric | Why | Warning sign |
|---|---|---|
| Tokens per verified change | Captures rework loops and coordination overhead | Rising while first-pass gate rate is flat: agents are looping |
| Gate pass rate on first attempt | Measures oracle–generator fit | Falling with model upgrades: harness regression (Chapter 14) |
| Reviewer minutes per verified change | Measures where human cost moved | Falling sharply while revert rate rises: rubber-stamping |
| Revert rate within 30 days | Quality check on the denominator | Above your pre-factory baseline |

### Failure mode: the token-only business case

**What happens.** A team takes the $0.14–0.31 per line rates, multiplies by the estate size, presents a seven-figure token budget, and gets approval. Six months in, CI queues are hours long, reviewers are drowning, and the token budget is under-spent because the factory spends most of its time waiting.

**How you detect it.** Plot monthly spend by category. If tokens are more than about half of total spend in the first two quarters, the other categories have probably not been provisioned, because every public signal says CI and review grow faster than generation (Anthropic's 25×, Faros's +441.5% review time). Also watch median CI queue time and review backlog age: both rise before costs do.

**Fix.** Budget the categories in proportion to the template below, not to tokens. Fund the CI control plane before scaling agent count (Chapter 8). Cap agent output at measured review capacity (Chapter 10). Re-baseline the plan with the real ratios after the first quarter.

## 12.5 Worked template: modernizing a multi-million-line Java estate

This is a spreadsheet laid out in markdown. **Every number marked "Assumption" is illustrative, not a fact about any real estate.** It exists to show the structure and orders of magnitude. Replace each assumption with your own figure, ideally from the pilot in Section 12.3. Public anchors are marked with their source. All totals are my computations (D).

### Step 1: describe the estate and the plan

| ID | Parameter | Value used | Status |
|---|---|---|---|
| E1 | Total lines of Java | 4,000,000 | Assumption |
| E2 | Number of services | 300 | Assumption |
| E3 | Programme duration | 18 months | Assumption |
| E4 | Loaded human cost | $200,000 per FTE-year (≈ $4,000 per week, ≈ $100 per hour) | Assumption |

The plan follows the sequence from the literature review: same-language re-platforming first, data layer second, cross-language rewrites only where the oracle is strong.

| Wave | Scope | Lines in scope | Fraction touched | Lines touched (low–high) | Status |
|---|---|---|---|---|---|
| W1 | Same-language re-platform: JDK, framework, containers, config, all 300 services | 4,000,000 | 10–20% | 400,000–800,000 | Fractions are assumptions; measure in the W1 pilot |
| W2 | Data access layer, Oracle→PostgreSQL, 100 services | 1,500,000 | 20–40% | 300,000–600,000 | Assumption |
| W3 | Cross-language rewrite of 20 services with strong oracles | 500,000 | 100% | 500,000 | Assumption |
| | **Total lines touched** | | | **1,200,000–1,900,000** | |

### Step 2: line items

| ID | Line item | Formula | Low | High | Basis |
|---|---|---|---|---|---|
| A | Oracle build (characterization, dual-run harness, reconciliation, mutation analysis, held-out tranche) | E2 × engineer-weeks per service × $4,000; 0.5–2.0 weeks per service with agent assistance | $600,000 | $2,400,000 | Effort per service is an assumption; no public case prices an oracle build |
| B1 | Generation tokens | Lines touched × public rate ($0.14–0.31) × legacy multiplier (1.5–3.0) | $252,000 (1.2M × $0.21) | $1,767,000 (1.9M × $0.93) | Rates: Section 12.2 (B). Multiplier for weaker oracles and size penalty: assumption, informed by RepoMod-Bench (B) |
| B2 | Non-generation tokens (analysis, spec extraction, adversarial review, judges) | B1 × 50–100% | $126,000 | $1,767,000 | Assumption; Bun used at least two reviewers per implementer (B) |
| C1 | Incremental CI and build | Current CI spend × (load multiplier − 1) × E3; current spend $20,000/month; multiplier 3–10× sustained | $720,000 | $3,240,000 | Current spend: assumption. Multiplier: Anthropic peaked at 25× (B); caching and test selection assumed to hold the sustained level lower |
| D1 | Human review | PRs × hours per PR × $100; PRs = lines touched ÷ 300–600 lines per PR; 1–3 hours per PR | $200,000 (2,000 PRs × 1 h) | $1,900,000 (6,333 PRs × 3 h) | PR size and review time: assumptions; measure in pilot |
| E | Verification run cost (shadow environments, replay, reconciliation) | Production infra cost × shadow fraction × months; $100,000/month × 20–50% × 6–12 months | $120,000 | $600,000 | Assumption |
| F | Factory team (architect, verification engineers, control-plane owners, spec owners) | 6–10 FTE × 1.5 years × $200,000 | $1,800,000 | $3,000,000 | Assumption; roles from Chapter 13 |
| | **Subtotal** | | **$3,818,000** | **$14,674,000** | |
| G | Stabilisation reserve | Subtotal × 10–20% | $382,000 | $2,935,000 | Assumption; no public post-release defect data exists |
| | **Total** | | **≈ $4.2M** | **≈ $17.6M** | |

Agent compute (per-session environments) is folded into C1 here; split it out if your platform bills it separately.

### Step 3: read the template

Four observations hold across the whole range, and they are the reason to fill the template in rather than multiply lines by a per-line rate (all D, derived from the assumptions above):

1. **Tokens are a minority of cost.** Lines B1 and B2 together are about 9% of the low total ($378,000 of $4.2M) and about 20% of the high total ($3.53M of $17.6M).
2. **The two largest controllable items are the oracle and CI.** Both are capital-like: the oracle compounds across waves and model generations (Chapter 14), and CI investment lowers every later wave's cost.
3. **Review capacity is a schedule constraint before it is a cost.** At the high end, 19,000 review hours over 18 months (about 78 weeks) is about 244 hours a week, or six full-time reviewers who do nothing else. If you do not have them, the programme is longer, not cheaper.
4. **The range is wide because the assumptions are uncertain.** A 4× spread between low and high is honest. Narrow it by measuring, not by choosing the midpoint.

### Step 4: compare against a measured baseline

The savings column belongs in the template only after the pilot. Then:

```
measured human cost per unit (manual)      = H_m × rate        (from pilot step 3)
measured all-in cost per unit (factory)    = from pilot step 4, including tokens, CI, review
units in wave                              = N
wave saving                                = N × (manual − factory) − one-off pipeline build cost
```

Do this per wave. Do not carry W1's ratio into W3. A cross-language rewrite of a service with a weak oracle is a different work class.

> [AUTHOR NOTE: where your own programme's cost profile differed most from this template, anonymized and in orders of magnitude only; for example whether CI or review dominated, and how early.]

### Decision rule: does a wave pay off?

Proceed with a wave when all four conditions hold (thresholds are my proposals, D; tune them to your risk appetite):

| Condition | Threshold | Why |
|---|---|---|
| Measured per-unit multiplier from the pilot | ≥ 3× all-in cost advantage over the measured manual baseline | Leaves room for the size penalty and stabilisation surprises |
| Oracle strength | Characterization suite passes on legacy and catches ≥ 80% of planted mutants in the slice | The November 2026 re-test found harness strength ranging from 20% to 91% of planted bugs caught ([arXiv 2611.23839](https://arxiv.org/abs/2611.23839); B) |
| Review capacity | Projected review hours per week ≤ 70% of committed reviewer hours | Leaves headroom; above that, queues grow non-linearly |
| CI headroom | Median queue time under 10 minutes at projected agent concurrency, tested by load test | Agents multiply CI load before they multiply output |

If the multiplier is below 3× but the oracle is strong, the problem is usually the pipeline (prompt, recipes, slicing). Fix it and re-pilot. If the oracle is weak, no multiplier is trustworthy: invest in the oracle first, and treat the wave as not yet costable.

## 12.6 When it pays off, and when it doesn't

The public record and the template suggest a simple pattern (D, inference):

**It pays off** when the work class is homogeneous, an oracle exists or is cheap to build, the bulk can be handled by deterministic recipes with agents on the long tail, and units are independent enough to parallelise. JDK and framework upgrades across many services are the clearest case. Brex combined "deterministic scripting (for predictable syntax changes) with LLM reasoning". Google's 39 migrations and Amazon's upgrades sit in the same class.

**It is uncertain** for data-layer moves and re-platforming with stateful write paths. Oracles exist (row counts, hashes, replica comparison) but are expensive to build, and no public measured case of AI-driven Oracle→PostgreSQL migration exists.

**It does not yet pay off** for cross-language rewrites of under-specified business services without tests. The generation is cheap. Recovering what the old code does is not, and the cost lands in lines A and G of the template, not in tokens.

## Checklist

- [ ] The budget has all six categories: tokens, agent compute, build/CI, verification, human time, stabilisation.
- [ ] Tokens are budgeted per verified change, not per line, and include analysis and review agents.
- [ ] Every public data point in the business case states what it leaves out.
- [ ] Every savings figure is classified as measured, measured-external, estimated or predicted; only measured figures drive the expected saving.
- [ ] A pilot has produced a measured manual baseline and a measured factory cost for the first work class.
- [ ] Cost per verified change, first-pass gate rate, reviewer minutes per change and 30-day revert rate are on a dashboard from week one.
- [ ] CI load has been load-tested at the projected agent concurrency before agent count is scaled.
- [ ] Review capacity is converted into a weekly hour budget and compared with projected PR volume.
- [ ] Each wave has its own baseline; no multiplier is carried across work classes.
- [ ] The stabilisation reserve is explicit and labelled as an assumption.

## Key takeaways

- In every public run the token bill is real but partial. The oracle, CI growth, review and stabilisation were either pre-existing or unpublished.
- Public token rates for large ports cluster around $0.14–0.31 per line under best-case oracles (as of 2026). Expect more under weaker oracles and larger, tangled units.
- Almost all headline savings are estimates. Brex's 32× is the rare measured figure, and it was measured against a real prior effort on the same work.
- Measure your own baseline with a short pilot per work class. Self-reported speed-ups are unreliable, as METR's 19%-slower, felt-20%-faster result shows.
- Track cost per verified, non-reverted change. Never track lines.
- In a realistic estimate for a multi-million-line Java estate, tokens are likely to be a minority of cost, and review capacity sets the schedule.

## Sources

- Anthropic Engineering, C-compiler build with parallel agents, 5 Feb 2026. https://www.anthropic.com/engineering/building-c-compiler
- Anthropic, "How we built our multi-agent research system", 13 Jun 2025. https://www.anthropic.com/engineering/multi-agent-research-system
- Anthropic, article on agentic coding straining CI and scaling test impact analysis, Sep 2026. https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic
- Bun blog, Zig→Rust port write-up, 2026. https://bun.com/blog/bun-in-rust
- GitHub Blog, Copilot runtime TypeScript→Rust migration write-up, Sep 2026. https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- Syzygy, arXiv 2412.14234 and project site https://syzygy-project.github.io https://arxiv.org/abs/2412.14234
- Claude Code documentation, "Costs" (accessed 2 Dec 2026). https://code.claude.com/docs/en/costs
- Shopify Engineering, "Under the River", 28 May 2026. https://shopify.engineering/under-the-river
- Shopify Engineering, Remote Dev environments for agents, 22 Oct 2026. https://shopify.engineering/remote-dev
- Meta, predictive test selection, arXiv 1810.05286. https://arxiv.org/abs/1810.05286
- Faros AI, AI productivity paradox report, 2025. https://www.faros.ai/blog/ai-productivity-paradox-report-2025
- Faros AI, acceleration whiplash takeaways, Apr 2026. https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways
- RepoMod-Bench, arXiv 2602.22518. https://arxiv.org/abs/2602.22518
- Epoch AI, LLM inference price trends data insight. https://epoch.ai/data-insights/llm-inference-price-trends
- Software Engineering Daily #1980, Steve Yegge, transcript, 24 Nov 2026. https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt
- David Senra, "Tobi Lütke (2)", transcript, 22 Nov 2026. https://www.davidsenra.com/episode/tobi-lutke-2
- The Knowledge Project, "Tobi Lütke", transcript, Sep 2026. https://fs.blog/knowledge-project-podcast/tobi-lutke-3/
- AWS DevOps Blog, "Amazon Q Developer just reached a $260 million dollar milestone", Aug 2024. https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/
- Simon Willison, quoting Andy Jassy, 24 Aug 2024. https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/
- Google, experience report on AI-assisted internal code migrations, arXiv 2501.06972. https://arxiv.org/html/2501.06972v1
- Google, report on 39 LLM-assisted migrations, arXiv 2504.09691. https://arxiv.org/html/2504.09691v1
- Brex Journal, "Agent automations for big migrations", 22 Jul 2026. https://www.brex.com/journal/agent-automations-for-big-migrations
- METR, randomised trial of early-2025 AI on experienced open-source developers, Jul 2025. https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/
- METR, uplift study update, 24 Feb 2026. https://metr.org/blog/2026-02-24-uplift-update/
- SWE-Bench Pro V2, arXiv 2610.24206. https://arxiv.org/abs/2610.24206
- Re-test of LLM-based C→Rust translators, arXiv 2611.23839. https://arxiv.org/abs/2611.23839
