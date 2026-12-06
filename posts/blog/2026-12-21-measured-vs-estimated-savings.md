---
status: draft
generated: 2026-12-02
review: needs author review
channel: blog
suggested_publish_date: 2026-12-21
evidence_checked: 2026-12-02
main_source: research/literature-review/reports/AI software factories for legacy modernization.md
---
**English** · [简体中文](2026-12-21-measured-vs-estimated-savings.zh-CN.md) <!-- lang-switch -->

# Measured vs Estimated: How to Read AI Migration Savings Claims

*Evidence grades: **B** = primary public source; **C** = secondary relay; **D** = my inference, forecast, or a marketing projection. A B grade means the organization really said it, not that it was independently measured.*

"4,500 developer-years saved." "50% faster." "32×." "A year of work in eleven days." If you are deciding whether to fund an AI-driven modernization, you will hear numbers like these in every vendor meeting and every board deck.

Most of them are not measurements. They are estimates against a counterfactual nobody ran. That does not make them wrong, but it does mean they cannot carry the weight usually put on them. This post sorts the best-known claims into what was measured and what was estimated, and ends with a checklist you can apply to the next claim you see, including the ones your own team produces.

## Five kinds of number

It helps to name the categories before sorting the claims.

1. **Independently measured.** A party without a stake re-ran or audited it. For industry migrations, this category is currently **empty**.
2. **Measured, self-reported.** Logged by the doer: tokens, test results, PR counts, regressions.
3. **Estimated counterfactual.** "This would have taken N people M months by hand." Nobody ran the manual version.
4. **Forecast.** A prediction about the future, even from a credible speaker.
5. **Marketing aggregate.** Cumulative totals across customers, with no method shown.

## The claims, sorted

| Claim | What is actually behind it | Category |
|---|---|---|
| Amazon: 4,500 developer-years saved on Java 8/11→17 | Dependency count multiplied by "a day or more" per dependency | Estimated counterfactual ([AWS blog](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/); B) |
| Amazon: $260M per year | Hosts removed thanks to Java 17 **runtime performance**, not labour saved | Measured-ish infra gain, not a migration saving (same; B) |
| Amazon: 79% of auto-generated code reviews shipped unchanged | Logged | Measured, self-reported (same; B) |
| Google: ~50% time saved | Engineer self-reports; the second paper says "We do not have concrete wall-clock effort measurements" | Estimate ([arXiv 2504.09691](https://arxiv.org/html/2504.09691v1); B) |
| Google: 80% of characters in landed changes AI-authored | Logged | Measured, self-reported ([arXiv 2501.06972](https://arxiv.org/abs/2501.06972); B) |
| Brex: 32× per capita on Micronaut 3→4 | 1 engineer, 1 month, 180 services vs 3 engineers × 1 quarter for 50 services a year earlier | **Measured against a real prior baseline**, self-reported ([Brex](https://www.brex.com/journal/agent-automations-for-big-migrations); B) |
| Airbnb: 1.5 engineer-years → 6 weeks | 3.5k test files; 75% in first 4-hour run, 97% after 4 days; last 3% by hand | Measured run, estimated baseline ([Airbnb](https://airbnb.tech/?p=366); B) |
| Bun: "3 engineers… about a year" | Author's guess | Estimate ([bun.com](https://bun.com/blog/bun-in-rust); B) |
| Nubank (Devin): "8x" / "12x" / "20x" | 8× in the page header, 12× in the body, 20× cost savings; vendor page | Vendor claim ([Devin](https://devin.ai/customers/nubank); B as claim) |
| Stripe Scala→Java: ten weeks → four days | Vendor page; Stripe "hasn't isolated metrics" | Estimate ([Claude/Stripe](https://claude.com/customers/stripe); B as claim) |
| AWS Transform: ">15B lines analyzed, >3.5M hours saved" | Cumulative marketing figure | Marketing aggregate ([AWS](https://aws.amazon.com/migration-and-modernization/); D as evidence, unconfirmed) |

Brex is the rare case with a real before-and-after on comparable work. Note that it is a same-language framework upgrade, where the compiler and existing tests already formed a strong oracle.

## Secondary sources make it worse

The Shopify record is a case study in how numbers mutate as they are relayed. Summaries circulated a "10–100× faster merges" figure, a "weekend rewrite", and "$2,000 per rewrite". The primary transcript reads differently ([Senra transcript, 22 Nov 2026](https://www.davidsenra.com/episode/tobi-lutke-2); B):

- The 10–100× is a PR **merge rate**, offered with "I don't know".
- The weekend rewrite is, in the CEO's words, "a figurative term at this point, not to be taken literally".
- The $2,000 of tokens attaches to a **hypothetical** rewrite of "our entire database layer… in Rust".

Bun's "99.8% of tests passing" figure, which circulated widely, appears only in secondary sources citing a Hacker News comment; the primary post says 100% at merge. Several summary sites that look machine-generated were the origin of distorted figures. The rule: if a number matters to your decision, read the primary source.

## Forecasts are not plans

The most-quoted forecasts are D-grade by definition, and several were narrowed or withdrawn by their own speakers:

- Dario Amodei, March 2025: AI writing "90 percent of the code" in "three to six months" ([CFR transcript](https://www.cfr.org/event/ceo-speaker-series-dario-amodei-anthropic); B quote). An outside analysis later estimated Anthropic's company-wide merged-code share at "more like 50%" ([LessWrong, Oct 2025](https://www.lesswrong.com/posts/prSnGGAgfWtZexYLp/is-90-of-code-at-anthropic-being-written-by-ais); B analysis).
- Galen Hunt, December 2025: "eliminate every line of C and C++ from Microsoft by 2030". Within days: "Windows is *NOT* being rewritten in Rust with AI" and "My team's project is a research project" ([InfoWorld](https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html); C relay).
- Tobi Lütke, November 2026: "replace all human code within the next probably 6 to 12 months" was an industry-wide prediction in a **cybersecurity** context, not a Shopify plan ([Senra transcript](https://www.davidsenra.com/episode/tobi-lutke-2); B quote, D forecast).

## Even "we felt faster" is not a measurement

METR's 2025 randomized trial put 16 experienced developers on repositories averaging over 1M lines. With AI they were **19% slower**, while believing they were **20% faster** ([METR, Jul 2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/); B). The February 2026 follow-up calls its own data "very weak evidence" because 30–50% of developers withheld tasks they would not do without AI ([METR update](https://metr.org/blog/2026-02-24-uplift-update/); B). Self-reported speed-up is exactly the kind of number behind Google's 50%.

## The seven-question checklist

```mermaid
flowchart TD
    Q1{Is there a real prior baseline<br/>on comparable work?} -- no --> E[Treat as estimate]
    Q1 -- yes --> Q2{Was time measured from logs,<br/>not recalled?}
    Q2 -- no --> E
    Q2 -- yes --> Q3{Does 'done' mean released<br/>and stable, not merged?}
    Q3 -- no --> P[Partial measurement:<br/>state the boundary]
    Q3 -- yes --> Q4{Are regressions and<br/>post-release defects reported?}
    Q4 -- no --> P
    Q4 -- yes --> Q5{Independent of the vendor<br/>or tool owner?}
    Q5 -- no --> S[Measured, self-reported]
    Q5 -- yes --> I[Independently measured]
```

The seven questions, in prose:

1. **Baseline:** Is the comparison against work that actually happened (Brex) or a guess (most)?
2. **Clock:** Was time logged, or recalled by the people who benefit from it being short?
3. **Boundary:** Does the duration end at merge, release, or stability in production?
4. **Scope of the human:** Whose time is counted? (GitHub's three weeks excludes the team doing interop and review.)
5. **Quality:** Are regressions, rollbacks and post-release incidents reported? No public case yet reports 6–12-month defect data.
6. **Denominator:** Is "% AI-generated" counting characters, edits, PRs "involving" agents, or engineering effort? These differ by a lot.
7. **Interest:** Who ran the study, with whose tool, and who sells what?

## What a good claim looks like

The best format I have seen is a short table: tokens and cost from logs; duration to merge and to release; regressions by class; oracle used; counterfactual labelled as an estimate. Bun and GitHub come close. If you report your own pilot this way, you will be more credible than most vendors, and your numbers will survive contact with a skeptical CFO.

[AUTHOR NOTE: optional: one sentence on how you plan to report your own lab/ experiment numbers (Grade A) once available. No employer figures.]

## What to do Monday

1. **Re-grade your deck.** Take the slide that justifies your modernization budget and tag every number with its category from the list above.
2. **Capture a real baseline now.** Before the AI pilot starts, log how long the last comparable manual migration actually took (tickets, PR timestamps). Without it, your result will be another estimate.
3. **Define "done" in writing.** Merged, released, or stable for N weeks with no Sev-2 incidents. Pick one and use it for every report.
4. **Log the cost denominator.** Record token cost per *verified* change (passed the protected oracle), not per generated change.
5. **Track regressions by class.** Use GitHub's three families (behavioural contract, state/lifetime, omitted migration) as a starting taxonomy.

Next post: agents game tests. Here is how to design the oracle so it does not matter.
