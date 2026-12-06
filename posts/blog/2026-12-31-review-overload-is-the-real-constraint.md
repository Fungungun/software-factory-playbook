---
status: draft
generated: 2026-12-02
review: needs author review
channel: blog
suggested_publish_date: 2026-12-31
note_on_date: holiday; consider moving to 2026-12-30
evidence_checked: 2026-12-02
main_source: research/literature-review/reports/AI software factories for legacy modernization.md
---
**English** · [简体中文](2026-12-31-review-overload-is-the-real-constraint.zh-CN.md) <!-- lang-switch -->

# Review Overload Is the Real Constraint. Set an Output Budget.

*Evidence grades: **B** = primary public source; **C** = secondary relay; **D** = my inference or forecast. Note that the Faros figures are vendor telemetry from a company selling engineering observability.*

In 2025, across more than 10,000 developers, pull requests merged went up **98%**. PR review time went up **91%** ([Faros 2025](https://www.faros.ai/blog/ai-productivity-paradox-report-2025); B, vendor telemetry).

That is the shape of every AI factory I know of: output roughly doubles, and the queue in front of human reviewers grows by about the same amount. A factory that generates faster than people can review does not go faster. It builds inventory, and inventory in software is risk.

## The trend got worse in 2026

| Period | Review and QA | Quality and incidents |
|---|---|---|
| 2025 (10,000+ developers) | PR review time **+91%** (with PRs merged +98%, PR size +154%) | — |
| April 2026 | Median time in review **+441.5%**; PRs merged with no review **+31.3%** (relative rise) | Incidents per PR **+242.7%**; code churn +861% |
| September 2026 | No-review merges **+76.3%** (relative); time in QA **+300.6%** | Incidents per PR +14.5%; monthly incidents **+125.4%** |

Sources: [Faros 2025](https://www.faros.ai/blog/ai-productivity-paradox-report-2025); [Faros Apr 2026](https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways); [Faros Sep 2026](https://www.faros.ai/blog/ai-speed-trap-takeaways) (B, vendor). The no-review figures are relative increases, not shares of all PRs.

DORA 2025 (about 5,000 respondents) found AI adoption associated with higher delivery throughput but still negatively related to delivery **stability**, and said underlying systems "have not yet evolved to" handle AI-accelerated development safely ([DORA 2025](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf); B).

## What the people running factories say

- **Google**, on its JUnit3→4 migration (5,359 files, 149k+ lines): review was the bottleneck, and change generation was **throttled** so reviewers were not overwhelmed ([arXiv 2501.06972](https://arxiv.org/abs/2501.06972); B).
- **Shopify's CEO**: "The failure case now of lazy work is not lack of output, it's actually over output." Unread agent PRs are "slop grenades" that "ha[ve] to be reviewed by your colleagues" ([Knowledge Project transcript](https://fs.blog/knowledge-project-podcast/tobi-lutke-3/); B).
- **Steve Yegge**, on Gas Town: post-mortem rules accumulated into "four to 600 fences", after which "no moves became legal". A model proposed cutting to 14 fences, and the factory then landed "230 to 300" features and fixes a day. Players judged much of it "garbage"; it was **rolled back**, and "hard human stops" were added. His conclusion: "Coding's not the bottleneck anymore. The actual bottleneck is deciding what's important" ([SED #1980 transcript](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt); B, self-reported anecdote).
- **Stripe** merges more than **1,300** fully agent-written PRs a week, all human-reviewed ([Stripe Minions part 2](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2); B). That is what it looks like when review capacity is planned rather than assumed.

Yegge's story is the most useful because it shows both failure modes: too many gates (nothing moves) and too few (garbage ships). Governance oscillates when output is not tied to the capacity to judge it.

## Why "just review faster" does not work

Three pieces of evidence say the human side does not scale by trying harder:

1. **Perception is unreliable.** In METR's randomized trial, experienced developers were 19% slower with AI while believing they were 20% faster ([METR, Jul 2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/); B). Reviewers' sense of "this is fine" is the same kind of signal.
2. **Comprehension erodes.** An Anthropic randomized trial with 52 mostly junior engineers found the AI-assisted group scored **17% lower** on comprehension after learning a new library ([Anthropic, Jan 2026](https://www.anthropic.com/research/AI-assistance-coding-skills); B). Legacy modernization depends on exactly that comprehension, because reviewers have to judge whether a behaviour change is a bug fix or a broken contract.
3. **Machine review helps, but it is not a substitute.** Cognition's review agent finds about 2 bugs per PR, ~58% of them severe ([Cognition](https://cognition.ai/blog/multi-agents-working); B, vendor). That is a reason to put machine review *first*, not a reason to remove humans.

## Output budget: the queueing view (D)

Little's law says that the average number of items in a queue equals arrival rate times time in the queue. If agents open PRs faster than reviewers can close them, the queue and the wait grow without limit. Nothing in the model makes that go away.

So treat human review capacity as the factory's throttle, explicitly:

```mermaid
flowchart LR
    G[Agent output<br/>candidate PRs] --> MR[Machine review<br/>+ protected oracle]
    MR --> R{Risk tier}
    R -- "Tier 0: mechanical,<br/>oracle-covered" --> AM[Auto-merge<br/>with audit sample]
    R -- "Tier 1: logic change<br/>inside a slice" --> H1[One human reviewer]
    R -- "Tier 2: interface, contract,<br/>data, auth, money" --> H2[Owner + second reviewer]
    H1 & H2 --> CAP[Review capacity<br/>measured per week]
    CAP -. sets WIP limit .-> G
```

*Reading the diagram: the dotted line is the point. Measured human capacity in tiers 1 and 2 feeds back to limit how much work agents are allowed to have open.*

A Cursor speaker said Shopify and Amplitude auto-merge 60–70% of low-risk PRs while authentication changes still go to a human ([Vercel Ship 2026 recap](https://vercel.com/blog/vercel-ship-2026-recap); C, a vendor speaking about customers, unconfirmed). Treat the percentage as unverified, but the structure (risk tiers, auto-merge only where the oracle is strong) matches the evidence.

## The WIP arithmetic, worked through (D, illustrative numbers)

Suppose a migration team has 8 reviewers who can each give about 10 hours a week to agent PRs, and a careful tier-1 review of a migration PR takes about 40 minutes while a tier-2 review takes about 2 hours with two people. That is 80 review-hours a week. If 70% of PRs are tier 0 (auto-merge with a 10% audit sample), 25% tier 1 and 5% tier 2, each 100 PRs cost roughly 7 × 0.67 + 25 × 0.67 + 5 × 4 ≈ 41 review-hours. The team can absorb around **190 agent PRs a week**. If the factory produces 600, the other 410 are not progress; they are a growing queue of unreviewed change.

These numbers are invented to show the method. Replace them with your own measurements. The two levers the arithmetic exposes are the tier mix (better oracles move PRs from tier 1 to tier 0) and the minutes per review (evidence bundles and small PRs cut it). Adding agents moves neither.

## Make each review cheaper, not just rarer

A reviewer's time goes furthest when every PR arrives with evidence attached:

- the CI run ID and the protected-oracle result;
- a test-file diff that is empty (or explicitly justified);
- a coverage delta;
- for migrations, the list of legacy behaviours touched and whether each is preserved or deliberately changed.

Small PRs help too. Faros saw average PR size grow 154% in 2025; GitHub's runtime port landed in 128 incremental PRs rather than one cutover ([GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/); B).

[AUTHOR NOTE: optional anonymized statement about information overload from agent output in a large project ("agent output exceeded what the team could read by an order of magnitude"). No internal numbers.]

## What to do Monday

1. **Measure review capacity.** For the last four weeks, count PRs reviewed per reviewer per week, split by rough risk tier. That is your factory's real throughput ceiling.
2. **Set a WIP limit.** Cap open agent PRs at roughly one week of measured tier-1 and tier-2 capacity (D, starting point). Raise it only when time-in-review stays flat.
3. **Define tiers in writing.** List which paths and change types are tier 2 (interfaces, schemas, auth, money, data migrations) and enforce routing with CODEOWNERS.
4. **Require an evidence bundle** in every agent PR template, as above.
5. **Track two lagging indicators weekly:** median time in review and the share of PRs merged with no human review. If either climbs, lower the WIP limit.
6. **Protect comprehension.** Rotate reviewers through hand-written spec or characterization-test work on legacy modules, so the people judging equivalence still understand the old system.

Next post: what models will absorb, and what they won't. Where to invest so your factory survives the next model release.
