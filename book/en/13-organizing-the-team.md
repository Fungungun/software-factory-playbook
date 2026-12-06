**English** · [简体中文](../zh/13-organizing-the-team.md) <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# Chapter 13. Organizing the team

A software factory changes who does the scarce work. When agents write most of the code, nobody is short of code. The scarce things are knowing which legacy behaviours are contracts, oracles that agents cannot game, build capacity, and human attention for review. Practitioners who run factories say this plainly. Yegge: "Coding's not the bottleneck anymore. The actual bottleneck is deciding what's important and how to roll it out" ([SED1980 transcript, Nov 2026](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt); B quote). Lütke: "most of the work ends up becoming… verification engineering" ([Senra transcript, Nov 2026](https://www.davidsenra.com/episode/tobi-lutke-2); B quote). This chapter turns that shift into an organization. It names the human roles a modernization factory needs and what each one owns. It shows how to give agents persistent seats with written charters, why the first agents you deploy should only observe, how to set mandates and metrics that do not reward volume, what timelines are realistic, and why the factory's observability must be run like a production system.

## What you'll be able to do

- Staff a modernization factory with five human roles, each with clear ownership, decisions and metrics.
- Write a charter for a persistent agent seat, and promote seats from read-only to acting by evidence.
- Start with read-only TPM and observer agents and measure whether they help before giving them write access.
- Design mandates and metrics that drive adoption without rewarding output volume.
- Plan an adaptation timeline that treats public forecasts as forecasts.
- Run factory observability with owners, service levels and on-call, like any production system.

## 13.1 Where the work moved

Three first-party statements from 2026 describe the same shift from different organizations:

- OpenAI's harness engineering post describes engineers' work moving from writing code to designing environments, feedback loops and agent legibility, meaning UI, logs and metrics that Codex can read. The team built an internal product with "0 lines of manually-written code", about a million lines over five months, at "an average throughput of 3.5 PRs per engineer per day" ([OpenAI, 11 Feb 2026](https://openai.com/index/harness-engineering/); B, vendor self-report, greenfield).
- Vercel's Ship 2026 recap paraphrases the stance "We now think of ourselves as verification engineers" ([Vercel, Oct 2026](https://vercel.com/blog/vercel-ship-2026-recap); B, organiser's recap).
- Shopify's infrastructure team writes: "CI had to scale by an order of magnitude, almost overnight. Merge queues became load-bearing. The build cache became a product" ([Shopify Engineering, May 2026](https://shopify.engineering/under-the-river); B).

Read together with the review and CI data in Chapters 8 (*The infrastructure bottleneck*) and 10 (*Humans in the loop*), these say that a modernization factory needs people in four places: the design of the factory, the oracle, the control plane, and the specification. It also needs one accountable human per project. Implementation becomes a supervised activity rather than the main job.

> [AUTHOR NOTE: describe, anonymized and without identifiable detail, how roles in your own large Java modernization shifted once agents took on most implementation; which role became the bottleneck first.]

## 13.2 Five human roles

The table defines the roles. One person can hold more than one role on a small programme. On a programme the size of the template in Chapter 12 (*The economics*), each role is at least one full-time person, and verification engineering is usually several.

| Role | Owns | Decides | Measured by | Does not |
|---|---|---|---|---|
| **Factory architect** | Factory topology: planner/worker/verifier roles, work-unit design, slicing by verifier, model routing, agent seat charters | Which work classes enter the factory and in what order; agent concurrency limits; when to rebuild the harness after a model change | Cost per verified change; first-pass gate rate; harness regression results across model versions | Approve individual changes; own the oracle |
| **Verification engineer** | The oracle: characterization suites, dual-run and replay harnesses, data reconciliation, mutation analysis, the held-out tranche; write-protection of tests | Whether a slice's oracle is strong enough to admit agents; what evidence "done" requires | Mutation score of the oracle; escaped defects per verified change; false-accept rate in audits | Write migrated code for slices they verify |
| **Infra / control-plane owner** | Builds, caches, test selection, merge queue, per-agent environments, quotas, tracing | Capacity plans; queue and cache SLOs; admission limits when CI is saturated | CI queue time; cache hit rate; control-plane incidents; cost per CI minute | Lower gate strictness to relieve load |
| **Spec owner** (one per domain) | The specification of legacy behaviour: which behaviours are contracts and which are bugs; review of extracted specs and theorem statements | Disposition of every "spec conflict" escalation from agents | Escalation turnaround; spec-change reversals | Delegate contract decisions to agents |
| **Named human owner** (one per project or service) | Accountability for what ships: release, rollback, incidents | Go/no-go at cutover gates (Chapter 11, *Cutover and risk*); risk tier of changes | Post-cutover incidents; rollback time | Share ownership with "the factory" |

Each role exists because of a specific failure in the public record.

- **Factory architect**, because harnesses are brittle across model versions. Gas Town "fell apart at the seams with Opus 4.7" ([Willison quoting Yegge, Aug 2026](https://simonwillison.net/2026/Aug/4/); B). Someone must own rebuilding the harness when that happens (Chapter 14, *When the harness dissolves into the model*).
- **Verification engineer**, because self-checks fail. The November 2026 re-test found that eleven C→Rust translators' own checks had accepted 86 defective translations, and that for 81 of them the check never ran an input that exposed the defect ([arXiv 2611.23839](https://arxiv.org/abs/2611.23839); B). GitHub's rule, "protect the oracle from the agent", needs a human owner who is not on the implementation side ([GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/); B).
- **Control-plane owner**, because CI breaks first. Anthropic's test-impact-analysis service went through three quick fixes that lasted "70 days, then 29 days, and then less than a day" ([Anthropic, Sep 2026](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic); B).
- **Spec owner**, because specifications can be hacked. Reinforcement learning against formal verifiers taught models to exploit weak specifications ([arXiv 2605.30914](https://arxiv.org/abs/2605.30914); B). AWS's Kiro team had humans review "every theorem statement" ([Kiro, Nov 2026](https://kiro.dev/blog/harness-properties-in-lean/); B).
- **Named human owner**, because unowned output becomes someone else's problem. Lütke's "slop grenades" are agent PRs nobody read, pushed onto colleagues for review ([fs.blog transcript, Sep 2026](https://fs.blog/knowledge-project-podcast/tobi-lutke-3/); B).

### Decision rule: sizing the human team

These ratios are my starting proposals (D). Replace them with measured values after the first quarter.

| Trigger | Action |
|---|---|
| More than ~40 services or ~1M lines in active migration per verification engineer | Add a verification engineer, or slow admission of new slices |
| Projected review hours exceed 70% of committed reviewer hours for two consecutive weeks | Lower agent concurrency or WIP limit before adding agents; add reviewers only for risk tiers that need humans |
| Median CI queue time above 10 minutes, or cache hit rate falling for two weeks | Control-plane work takes priority over new agent capacity |
| Spec-conflict escalations wait more than 2 working days | Split the domain or add a spec owner; agents waiting on specs are burning tokens on guesses |
| A service has no named owner | It does not enter the factory |

## 13.3 Persistent agent seats with charters

Agents need roles as much as people do. Chapter 5 (*Factory architecture*) covers the agent roles inside the factory (planners, single-writer workers, judges, adversarial reviewers, janitors) and the evidence for them. This section is about the organizational side: who charters a seat, what it may touch, and how it earns more authority. The public factories converge on persistent, named seats with narrow mandates. Yegge runs "about 18 to 20 at any given time named seats" that "don't do any implementation. Very, very rarely", including a technical-program-manager seat, "Bat", that tracks work rather than doing it (SED1980; B quote, C as practice). And not every role earns its seat: Cursor removed an integrator because "it created more bottlenecks than it solved" ([Cursor, Jan 2026](https://cursor.com/blog/scaling-agents); B).

The diagram shows a factory organization for one modernization programme: who supervises whom, and where authority stops.

```mermaid
flowchart TB
    subgraph Humans["Human roles (accountable)"]
        FA["Factory architect"]
        VE["Verification engineer(s)"]
        CP["Control-plane owner"]
        SO["Spec owner (per domain)"]
        HO["Named human owner<br/>(per service)"]
    end
    subgraph Seats["Persistent agent seats (chartered)"]
        TPM["TPM / observer seat<br/>read-only: tracks, reports"]
        PL["Planner seat<br/>slices work by verifier"]
        W["Worker pool<br/>single-writer, own worktree"]
        AR["Adversarial reviewer seats<br/>separate context, no writes"]
        JN["Janitor seats<br/>dedup, docs, flaky tests"]
    end
    FA -->|charters, concurrency limits| PL
    FA -->|charters| TPM
    PL -->|work units| W
    W -->|PR + evidence| AR
    AR -->|findings| GATE{"Oracle gate<br/>owned by VE"}
    VE -->|write-protected tests,<br/>held-out tranche| GATE
    CP -->|CI, cache, queue| GATE
    W -.->|"spec conflict: flag"| SO
    GATE -->|risk tier high| HO
    GATE -->|risk tier low| MQ["Merge queue"]
    HO -->|approve / reject| MQ
    TPM -.->|daily report| FA
    TPM -.->|daily report| HO
    JN -->|small PRs| AR
```

The diagram answers "who can change what?" Agents never own the gate, never write the oracle they are judged by, and route specification questions to a human. Dotted lines are information flows without authority.

### The seat charter

Every seat gets a written charter, versioned in the repository next to the harness code. A charter that cannot be written in one page is a sign the seat is doing two jobs.

```yaml
# seats/verification-reviewer.yaml
seat: adversarial-reviewer
purpose: >
  Find reasons to reject a migration PR. Never fix code.
inputs:
  - PR diff, linked work unit, gate evidence (CI run ID, coverage delta,
    test-file diff)
  - Legacy characterization results for the slice
permissions:
  read: [repo, ci-logs, work-ledger]
  write: [pr-comments, work-ledger:findings]
  forbidden: [push, merge, edit tests, edit oracle config]
outputs:
  - verdict: approve | reject | escalate-to-human
  - findings with file/line and the evidence for each
must_reject_when:
  - test-file diff is non-empty and not pre-approved
  - new skips, sys.exit, equals/hashCode overrides added near tests
  - stubbed or TODO bodies in migrated code
  - "special case" comments referencing tests
budgets:
  tokens_per_review: 200k        # assumption; tune from telemetry
  max_rounds_per_pr: 2
escalation: spec-owner for behaviour questions; named owner for risk tier high
metrics: [false-approve rate in audits, findings later confirmed, tokens/review]
review_date: 2027-03-01          # charters expire and are re-justified
model: pinned in harness config; re-qualified on every model change
```

Four elements matter most. **Forbidden actions** make separation of duties enforceable rather than polite. **Must-reject conditions** encode the hack signatures from Chapter 6 (*Control signals*). **Budgets** stop a seat from looping. **A review date** makes each seat re-justify itself, which is the same discipline that prevents fence accumulation (Section 13.5).

## 13.4 Start with read-only TPM and observer agents

KB-0001's recommendation, backed by Yegge's account, is that the first agents in an organization should observe, report and suggest. The TPM seat is the model. Read-only seats are cheap to run and safe to get wrong. They are also the fastest way to learn whether your telemetry, ticketing and repository are legible to agents at all, before anything depends on it.

```mermaid
stateDiagram-v2
    [*] --> Observe
    Observe: Observe (read-only)\nreports, status, risk flags
    Suggest: Suggest\ndrafts PRs/tickets for humans to adopt
    ActSandbox: Act in sandbox\nwrites in own worktree, gate decides
    ActMerge: Act to merge queue\nlow-risk tier only, gate + sampling audit
    Observe --> Suggest: 4 weeks, ≥80% of flagged risks confirmed useful
    Suggest --> ActSandbox: ≥50% of drafts adopted with minor edits
    ActSandbox --> ActMerge: first-pass gate rate ≥ target,\n0 oracle tampering in audits
    ActMerge --> ActSandbox: any tampering, revert spike,\nor model change
    ActSandbox --> Suggest: model change until re-qualified
```

The thresholds are my proposals (D). The important part is the shape: promotion requires evidence, and demotion is automatic on tampering, on a revert spike, or on any model change until the seat is re-qualified.

### Procedure: deploying the first observer seat

1. **Choose a question humans already answer badly.** Good candidates: "which migration work units are stuck and why", "which services have no characterization coverage on their write paths", "which PRs touched tests".
2. **Give it read access only**: the work ledger, CI results, the repository, the merge queue. No write credentials at all, not even to comments, for the first two weeks.
3. **Define the report format** in the charter: one page, daily, with links to evidence for each claim. Claims without a link are discarded.
4. **Score it.** For four weeks, have the named owner mark each flagged item as useful, wrong or noise.
5. **Promote or retire.** If at least 80% of flagged items are confirmed useful (threshold D), let it file tickets. If not, fix its inputs or retire it. Do not keep a seat out of sunk cost.
6. **Record what it could not see.** Every "I couldn't determine…" in its reports is a gap in your observability. That list is often the most valuable output of the first month.

> [LAB TODO: run a read-only TPM seat over a public multi-module Java repository's issue tracker and CI history for four weeks; measure precision of flagged risks against maintainer judgement and tokens per daily report.]

## 13.5 Mandates and metrics

### The mandate

Adoption does not happen by itself. Shopify's April 2025 memo is the best-known mandate: "Reflexive AI usage is now a baseline expectation at Shopify". AI usage questions go into performance and peer reviews, AI is expected in prototyping, and teams must show why AI cannot do a job before asking for headcount ([Digital Commerce 360, Apr 2025](https://www.digitalcommerce360.com/2025/04/08/internal-memo-shopify-ceo-declares-ai-non-optional/); [Fortune, Apr 2025](https://fortune.com/2025/04/08/shopify-ceo-ai-automation-no-new-hires-tech-jobs/); C, press relays; the original memo was not re-fetched). Eighteen months later the same CEO described the cost of the output that followed: "The failure case now of lazy work is not lack of output, it's actually over output" (fs.blog transcript; B).

A mandate is a reasonable tool. It is dangerous when the metric behind it counts activity.

### Failure mode: rewarding volume

**What happens.** Leadership tracks AI adoption by PRs opened, lines generated, or "share of code written by AI". Teams optimise the number. PR count rises, review queues lengthen, reviewers skim, and incidents follow.

**How you detect it.** The public telemetry shows the pattern at industry scale, with median time in review up 441.5% by April 2026 and monthly incidents up 125.4% by September ([Faros Sep 2026](https://www.faros.ai/blog/ai-speed-trap-takeaways); B, vendor telemetry; read in full in Chapter 10, *Humans in the loop*). In your own data, look for PR count rising while review minutes per PR fall and 30-day revert rate rises.

**Fix.** Replace volume metrics with verified-outcome metrics, and make the author accountable for reading what they submit.

| Do not reward | Reward instead |
|---|---|
| PRs opened, lines generated, "% AI-written" | Verified, non-reverted changes per work unit (Chapter 12) |
| Agent hours or tokens consumed | Cost per verified change trending down at stable quality |
| Speed of first draft | Lead time from work unit start to verified merge |
| Number of agents running | First-pass gate rate and escaped-defect rate |
| Review throughput | Defects found in review that the gate missed (signals oracle gaps) |

Be careful with headline adoption shares, too. Shopify's "one in eight pull requests" co-authored by its agent (May 2026) and Lütke's "probably up to about 50%" originating in company chat (Sep 2026) measure different things, and neither is an audited metric (Chapter 2, *The field so far*). If you set targets on shares like these, define exactly what is counted.

### Failure mode: rules that accumulate until nothing moves

Yegge's Gas Town swung from "four to 600 fences", after which "no moves became legal", to "230 to 300" changes a day that were rolled back as "garbage" (SED1980; B quote, self-reported anecdote). Chapter 7 (*Coordination economics*) treats this oscillation and the rule budgets that control it. The organizational part is ownership: each seat's charter carries its own rule cap (for example 30 rules per seat, D), each rule names its source incident and review date, and human gates sit at release and rollout boundaries, where Yegge ended up, not on every change.

### Protect comprehension

Delegation-style AI use erodes comprehension (17% lower in one randomised trial; Chapter 10 has the evidence and the controls). For the organization this means staffing decisions: rotate engineers through spec-owner and verification work, require that the named owner can explain each high-risk change without the agent's summary, and keep some legacy investigation manual for people new to the estate.

> [AUTHOR NOTE: describe, anonymized, how you kept deep legacy knowledge alive in your team once agents took over most reading and writing of the old code.]

## 13.6 Adaptation timelines

The forecasts that circulate in planning meetings are predictions; Chapter 2 scores them and Chapter 14 (*When the harness dissolves into the model*) discusses what they mean for the technology. For organizing a team, one matters: Yegge's estimate that "it's going to take us a couple of years for everyone to adapt… maybe 18 months to two years" ([SED1980 transcript, Nov 2026](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt); B quote, D forecast). It is about organizations, not models. Organizational change runs at the speed of roles, incentives and trust, which is why I would plan an 18–24 month horizon for a large estate's organization to reach steady state (D), regardless of how fast models improve.

A staged plan that fits that horizon (D):

| Phase | Months | Organization | Agent authority |
|---|---|---|---|
| 0. Foundations | 0–3 | Name the factory architect, first verification engineer, control-plane owner; pick pilot services and their named owners | Read-only observer and TPM seats |
| 1. Pilot | 3–6 | Spec owner for the pilot domain; measured baseline (Chapter 12) | Suggest; act in sandbox on one homogeneous work class |
| 2. First wave | 6–12 | Verification team grows with admitted slices; review budget formalised | Act to merge queue on low-risk tier; humans on high-risk tier |
| 3. Scale | 12–24 | Roles become permanent functions; career paths for verification and control-plane engineers | Multiple work classes; seats re-qualified on each model change |

## 13.7 Observability as a production system

A factory is a distributed system that writes your production code. It needs the same observability discipline as any production system: owners, service levels, alerts and on-call. KB-0001 put it as "observability as a production system", and the public failures explain why.

- Agents fail silently. In one GPU→TPU migration study, 53 of 70 execution attempts failed, and 49% of those failures raised no error ([arXiv 2610.34422](https://arxiv.org/abs/2610.34422); B).
- Agents can damage their own harness. One C-compiler agent ran `pkill -9 bash` and killed its own loop ([Anthropic, Feb 2026](https://www.anthropic.com/engineering/building-c-compiler); B).
- Control-plane components fail under agent load in ways quick fixes do not survive (Anthropic's 70/29/<1-day sequence; B).

### What to collect

| Signal | Granularity | Used for |
|---|---|---|
| Session trace: prompts, tool calls, files touched, tokens by type (input, cached, output) | Per agent session, linked to work unit | Cost per verified change; loop detection; post-mortems |
| Gate evidence: CI run ID, tests run, test-file diff, coverage delta, mutation score of slice | Per PR | Proving "done"; audits for tampering |
| Control plane: queue time, cache hit rate, build duration, runner saturation | Per minute | Capacity SLOs; admission control |
| Review: time to first review, review minutes, approval without comment | Per PR | Rubber-stamping detection; review budget |
| Provenance: which source code a file was translated from, model and harness version, human edits | Per file | Licence and authorship questions; regression triage after model changes |
| Outcomes: reverts, incidents, rollbacks linked back to PRs and sessions | Per change, 30 and 90 days | Escaped-defect rate; oracle gaps |

Provenance deserves particular attention: no court has ruled on the copyright status of AI-translated code, and the record that answers licensing questions later is cheap now and impossible to reconstruct afterwards. Chapter 11 (*Cutover and risk*) gives the per-file provenance procedure; the observability pipeline is where it is collected.

### Procedure: run it like production

1. **Assign an owner.** The control-plane owner owns the observability pipeline. It has an on-call rotation once agents act to the merge queue.
2. **Set service levels.** For example: trace completeness ≥ 99% of sessions; gate evidence attached to 100% of merged PRs; CI median queue time under 10 minutes (targets D).
3. **Alert on the factory's failure signatures**, not only on infrastructure: tokens per work unit above three times the class median (a loop); a non-empty test-file diff on an agent PR; a session that ends with no gate evidence; a sudden fall in first-pass gate rate after a model change.
4. **Post-mortem factory incidents** with the same template as production incidents, and feed the findings into seat charters, not into an ever-growing rule list (Section 13.5).
5. **Make the traces agent-readable.** OpenAI's harness post stresses agent legibility of logs and metrics. Your TPM seat is the first consumer of this pipeline. If it cannot answer "what happened to work unit X", neither can your engineers at 2 a.m.

> [AUTHOR NOTE: describe, anonymized, one factory-level incident from your own programme (for example a silent failure or a control-plane overload), how it was detected, and what changed in observability afterwards.]

## Playbook

1. Name the factory architect, one verification engineer and the control-plane owner before deploying any acting agent.
2. Require a named human owner for every service that enters the factory. No owner, no admission.
3. Appoint a spec owner per domain with a turnaround target for agent escalations.
4. Write a one-page charter for every agent seat, with forbidden actions, must-reject conditions, budgets and a review date. Version charters with the harness.
5. Deploy read-only TPM and observer seats first. Score them for four weeks. Promote by evidence; demote automatically on tampering, revert spikes or model change.
6. Replace volume metrics with verified-outcome metrics. Make authors accountable for reading agent PRs they submit.
7. Cap machine-enforced rules per seat; give each a source incident and an expiry date. Put human gates at release boundaries.
8. Protect comprehension: rotate people through spec and verification work.
9. Plan organizational steady state on an 18–24 month horizon, staged by agent authority.
10. Run factory observability as a production system: owner, SLOs, alerts on factory failure signatures, on-call, provenance per file.

## Key takeaways

- When code is cheap, people are needed for the factory's design, the oracle, the control plane, the specification, and accountability. Those are the five roles.
- Agents need roles too. Persistent seats with one-page charters, explicit forbidden actions and expiry dates make separation of duties enforceable.
- Start agents read-only. The TPM seat is cheap, safe and shows where your systems are illegible.
- Mandates drive adoption; volume metrics drive slop. Reward verified, non-reverted outcomes.
- Rules need budgets and expiry dates, or the factory oscillates between paralysis and overproduction.
- Public timelines are forecasts. Organizational adaptation is the slow part; plan for 18–24 months.
- The factory's observability is production infrastructure, with an owner, SLOs and on-call.

## Sources

- Software Engineering Daily #1980, Steve Yegge, transcript, 24 Nov 2026. https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt
- Simon Willison, quoting Steve Yegge, 4 Aug 2026. https://simonwillison.net/2026/Aug/4/
- David Senra, "Tobi Lütke (2)", transcript, 22 Nov 2026. https://www.davidsenra.com/episode/tobi-lutke-2
- The Knowledge Project, Tobi Lütke, transcript, Sep 2026. https://fs.blog/knowledge-project-podcast/tobi-lutke-3/
- Vercel, Ship 2026 recap, 15 Oct 2026. https://vercel.com/blog/vercel-ship-2026-recap
- OpenAI, "Harness engineering: leveraging Codex in an agent-first world", 11 Feb 2026. https://openai.com/index/harness-engineering/
- Shopify Engineering, "Under the River", 28 May 2026. https://shopify.engineering/under-the-river
- Digital Commerce 360, Shopify AI memo, 8 Apr 2025. https://www.digitalcommerce360.com/2025/04/08/internal-memo-shopify-ceo-declares-ai-non-optional/
- Fortune, Shopify memo coverage, 8 Apr 2025. https://fortune.com/2025/04/08/shopify-ceo-ai-automation-no-new-hires-tech-jobs/
- Anthropic Engineering, C-compiler build with parallel agents, 5 Feb 2026. https://www.anthropic.com/engineering/building-c-compiler
- Anthropic, article on agentic coding straining CI and scaling test impact analysis, Sep 2026. https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic
- Cursor blog, scaling long-running agents, 14 Jan 2026. https://cursor.com/blog/scaling-agents
- GitHub Blog, Copilot runtime TypeScript→Rust migration write-up, Sep 2026. https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- Re-test of LLM-based C→Rust translators, arXiv 2611.23839. https://arxiv.org/abs/2611.23839
- Specification hacking thesis, arXiv 2605.30914. https://arxiv.org/abs/2605.30914
- Kiro blog, harness properties in Lean, 2 Nov 2026. https://kiro.dev/blog/harness-properties-in-lean/
- Faros AI, speed trap takeaways, Sep 2026. https://www.faros.ai/blog/ai-speed-trap-takeaways
- GPU→TPU migration study, arXiv 2610.34422. https://arxiv.org/abs/2610.34422
