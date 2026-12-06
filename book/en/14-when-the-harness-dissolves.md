**English** · [简体中文](../zh/14-when-the-harness-dissolves.md) <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# Chapter 14. When the harness dissolves into the model

Every chapter so far has described scaffolding: planners, worker pools, seat charters, prompts, retrieval, gates, caches. Some of it will be unnecessary within a year, because models keep learning to do what harnesses used to do for them. Some of it will matter more than ever, because no model can know what your legacy system is supposed to do or decide how much risk your organization accepts. Telling the two apart is the most useful strategic skill for anyone planning a multi-year modernization. Guessing wrong means rebuilding orchestration at every model release while the oracle, the one asset that would have compounded, stays unbuilt. This chapter looks at the record of what has been absorbed so far, the conflicting evidence on how much harnesses still matter, the capability trend and how far it can be extrapolated, the brittleness of harnesses across model versions, and the popular claim that modernization will soon be one sentence long. It ends with what remains, and a twelve-month plan built on it.

## What you'll be able to do

- Classify each component of your factory as likely to be absorbed or likely to remain, with a test you can apply to new components.
- Read conflicting scaffold-contribution numbers correctly and measure the contribution in your own harness.
- Use the METR time-horizon trend, and the best-known adoption forecasts, without over-extrapolating them.
- Qualify a new model before it touches your factory, and survive a harness break.
- Assess "rewrite this in Rust" claims against the conditions that would have to hold.
- Execute a twelve-month plan that makes a legacy estate verifiable, and so ready for whatever agents exist next year.

## 14.1 The absorption record

Scaffolding has been internalised by models again and again. The table puts the record in one place (synthesis from the literature review; dates approximate).

| Technique (harness era) | Absorbed into | Status, December 2026 | Evidence |
|---|---|---|---|
| Prompt engineering, few-shot tricks (2020–23) | Instruction tuning; "context engineering" (2025) | Largely absorbed | Claude Code system prompt cut by more than 80% for Claude 5-generation models ([claude.com, 24 Jul 2026](https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models); B) |
| Chain-of-thought prompting (2022) | Reasoning models (from late 2024) | Absorbed | Synthesis (D) |
| RAG, repository maps, code embeddings (2023–24) | Agentic search plus long context | Mostly absorbed for code; retrieval persists for enterprise knowledge | Aider's ranked 1k-token repo map ([Aider docs](https://aider.chat/docs/repomap.html); B) versus agentic grep in current coding agents (D) |
| Tool-use scaffolds (ReAct, JSON parsing) | Native tool calling, MCP | Absorbed | Synthesis (D) |
| Explicit planners, todo lists | Model-native planning | Partially absorbed | Microsoft: by May 2025 "Agents had become better planners than our pipelines" ([Microsoft Command Line, Oct 2026](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/); B) |
| Subagents and orchestration (2025) | Product features; orchestrators | In flux; brittle across model versions | Gas Town broke on a model change (Section 14.4) |
| Context compaction, memory | Product features (auto-compaction), memory tools | Moving into models and products | Anthropic named "compaction, structured note-taking, and multi-agent architectures" as long-horizon techniques ([Anthropic, Sep 2025](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents); B) |
| Procedural behaviour (inspect before edit, verify before finish) | Distillation into weights | Research stage | Harness-Zero: +21 points after the harness was removed, but domain tools and knowledge did not transfer ([Arize summary](https://arize.com/blog/agent-harness-distillation/); C) |
| Long-horizon autonomy (progress files, initializer agents) | Training target for frontier labs | Still harness-heavy | Consistent progress across context windows "remains an open problem" ([Anthropic, Nov 2025](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents); B) |

Three 2026 data points are the most concrete.

**Claude Code's system prompt.** Anthropic wrote: "We removed over 80% of Claude Code's system prompt for models like Claude Opus 5 and Claude Fable 5 with no measurable loss on our coding evaluations", and "we were overconstraining Claude Code, both through our system prompt and in our CLAUDE.md files and skills" (claude.com, 24 Jul 2026; B). Critics note that no prompt diff, evaluation set or scores were published (C). The same post moved instructions into selectively loaded skills rather than deleting all of them (C, per secondary coverage). So absorption removed text, and a new, smaller layer appeared at the edge.

**OpenAI's harness engineering post.** OpenAI described its engineers' job as designing environments, feedback loops and agent legibility (logs, metrics and UI readable by the agent), and reported about a million lines built with "0 lines of manually-written code" ([OpenAI, 11 Feb 2026](https://openai.com/index/harness-engineering/); B, vendor self-report). Note what the post's harness consists of. It is not clever prompting. It is the environment: tests, observability, structure. That is the part this chapter predicts will remain.

**Pipelines that help weaker models more.** AgentModernize's elaborate extraction pipeline helped weaker models and not stronger ones, which did better with single prompts ([arXiv 2605.17535](https://arxiv.org/abs/2605.17535); B, small synthetic benchmark). This is a small study, but it is the mechanism to watch for: a component whose lift shrinks as the model improves is on its way to being absorbed.

The root argument is Sutton's Bitter Lesson: general methods that scale with compute beat hand-engineered knowledge in the long run ([incompleteideas.net](http://www.incompleteideas.net/IncIdeas/BitterLesson.html); B, host unreachable during verification). The steelman against it is also concrete. Anthropic kept shipping new harness layers (skills, hooks, subagents) while deleting old prompt text, and vendor-co-trained harnesses still add measurable value, as the next section shows.

## 14.2 Conflicting evidence on how much the scaffold matters

Two sets of 2026 measurements appear to contradict each other.

| Measurement | Result | Source |
|---|---|---|
| Same model, two harnesses on SWE-bench Pro | Claude Opus 4.5: **45.9%** with a standardised scaffold vs **55.4%** with Claude Code, a 9.5-point harness-only spread | Position paper, figures collected from other sources ([arXiv 2605.23950](https://arxiv.org/abs/2605.23950); B) |
| Harness-only change on Terminal-Bench 2 | pass@1 from 69.7% to 77.0% | Same paper (B) |
| Within-model scaffold range across 254 SWE-bench submissions | Up to 29.8 points, against an 8.8-point spread across the top thirty | [arXiv 2609.17394](https://arxiv.org/abs/2609.17394) (B) |
| Variance decomposition on SWE-bench Pro V2 | Task 32%, model 2.7%, **scaffold 0.3%**, model–scaffold interaction 0.36%, residual run noise 65.0%. "What the scaffold moves is the cost": one model used 1.3M tokens in one scaffold and 2.6M in another | [arXiv 2610.24206](https://arxiv.org/abs/2610.24206) (B) |

These are not necessarily in conflict (D, inference):

1. **A share of variance is not a maximum gap.** A scaffold can explain 0.3% of variance across many tasks and runs while still producing a large gap for a particular model–scaffold pair.
2. **Mature general scaffolds converge; co-trained ones do not.** SWE-bench Pro V2 ran open-weight models in generic scaffolds. Claude Code with Claude is a harness the model was trained to use. "Absorption" may mean "harness co-designed with and trained into the model", not "no harness".
3. **Run-to-run noise is large.** A residual of 65% means single runs cannot tell you much. Separate work shows public leaderboards need 20–28 controlled runs to certify that a harness advantage is model-specific ([arXiv 2612.00693](https://arxiv.org/abs/2612.00693); B).
4. **Cost is where scaffolds reliably differ.** A 2× difference in tokens per solved task is real money at factory scale (Chapter 12, *The economics*).

For a modernization factory, the practical conclusion is to stop arguing from leaderboards and measure your own components.

### Decision rule: keep, cut or move a harness component

After each model change, ablate each harness component on your own evaluation set (thresholds are my proposals, D):

| Ablation result over ≥ 20 paired runs | Action |
|---|---|
| Removing the component lowers verified-pass rate by more than run-to-run noise (outside the 95% interval) | Keep |
| No significant pass-rate change, but tokens per verified change rise by more than 20% without it | Keep as a cost lever; review again next model |
| No significant change in pass rate or cost | Delete. It is now debt |
| Component encodes facts about your system, your risk or your oracle | Keep regardless; it is not a harness component in the absorbable sense (Section 14.6) |

> [LAB TODO: ablate prompt sections, repo-map retrieval and an explicit planner on a public Java migration task (for example a JDK 8→17 upgrade of a multi-module Maven project) across two consecutive model versions, 20+ runs per arm; report verified-pass rate and tokens per verified change.]

## 14.3 The capability trend, and how far to extrapolate it

METR's task-length time horizon is the most-watched capability trend. Its history:

| Period | 50% time-horizon doubling time | Source |
|---|---|---|
| 2019–2025 | ~7 months | [arXiv 2503.14499](https://arxiv.org/abs/2503.14499) (B) |
| Combined suite, November 2026 update | **3.61 months** (95% CI 2.08–4.94), about 110 days | [METR Q4 2026](https://metr.org/blog/2026-11-20-q4-2026-capability-update/) (B) |
| Auto-verifiable subset, same update | 1.65 months | Same (B) |

As of November 2026, METR estimates frontier models reach "up to 27 hours" on the verifiable subset. Naive extrapolation of the combined trend reaches the suite's 200-hour ceiling around **July 2027**. That date is an extrapolation of a trend to the top of a measuring instrument, not a forecast METR makes, and METR's own title says capabilities are "getting harder to measure" (B; the extrapolation is D).

Three points matter for planning (D, inference).

**The verifiable curve is the fast one.** Doubling every 1.65 months on auto-verifiable tasks against 3.61 months combined says progress is fastest where success can be checked automatically. METR's new "lifecycle cost" measure finds models perform about 1.5 doublings worse on its costlier task subset. A migration with a strong oracle rides the fast curve. A legacy system without tests rides the slow, messy one. Building the oracle moves your work from one curve to the other.

**Even the ceiling is small against an estate.** 200 hours is about five working weeks of one person. A multi-million-line estate is hundreds of person-years. Longer horizons make bigger work units possible. They do not remove the need to decompose, verify and integrate them.

**Size penalties are measured today.** RepoMod-Bench pass rates fall from 91.3% under 10K lines to 15.3% above 50K ([arXiv 2602.22518](https://arxiv.org/abs/2602.22518); B). Plan on today's measured penalty, and re-measure each quarter, rather than planning on the extrapolated trend.

```mermaid
flowchart LR
    subgraph Now["December 2026 (measured)"]
        A["Verifiable tasks:<br/>horizon up to ~27 h"]
        B["Repo migration:<br/>91% <10K lines → 15% >50K lines"]
    end
    subgraph Trend["Trend (extrapolated, D)"]
        C["Combined horizon doubles ~3.6 months<br/>suite ceiling 200 h ≈ Jul 2027"]
        D["Verifiable subset doubles ~1.65 months"]
    end
    subgraph Estate["Your estate"]
        E["Slices WITH oracle<br/>ride the fast curve"]
        F["Slices WITHOUT oracle<br/>ride the slow curve"]
    end
    A --> D --> E
    B --> C --> F
    F -->|"build characterization,<br/>dual-run, reconciliation"| E
```

The diagram answers "what can I do to benefit from the trend?" The only arrow you control is the one at the bottom: converting slices without an oracle into slices with one.

## 14.4 Harness brittleness

Harnesses do not only become unnecessary; they break. The clearest public case is Yegge's:

> "Gas Town fell apart at the seams with Opus 4.7. Up through 4.6 it was working brilliantly. With 4.7 we saw the introduction of the 'just two more things' tic, which prevented Opus from ever converging on being ready to do real work—it always wanted to fiddle with Gas Town itself… It had other problems, too, but 4.7 was the final straw." ([Willison quoting Yegge, 4 Aug 2026](https://simonwillison.net/2026/Aug/4/); B)

Yegge also wrote that "Gas Town was intended to be reusable, but I only ever wound up using it to build itself", moved his workflows to Gas City in May 2026, and in November described building a new factory, Wheelhouse, "from the ground up" when a newer model came out ([SED1980 transcript](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt); B quote, C as practice). That is three factories in one year for one practitioner. Earlier in 2026 he said the gap between Anthropic model releases had shrunk from about four months to about two ([SE Daily, Feb 2026](https://softwareengineeringdaily.com/2026/02/12/gas-town-beads-and-the-rise-of-agentic-development-with-steve-yegge/); B transcript, partly verified). At that cadence, harness code tuned to one model's habits has a short life.

### Failure mode: the factory breaks on a model upgrade

**What happens.** A new model is switched in because it scores better on public benchmarks. Within days, agents start looping, gold-plating or "fiddling" with the harness, tokens per verified change jump, and first-pass gate rate falls. Or, worse, the gate rate stays the same while the new model finds new ways around weak checks.

**How you detect it.** The alerts from Chapter 13 (*Organizing the team*): tokens per work unit above three times the class median, a fall in first-pass gate rate, a non-empty test-file diff on agent PRs. Also watch for an increase in changes to the harness's own files by agents, which is exactly the "fiddle with Gas Town itself" symptom.

**Fix.** Treat a model change as a deployment of a new dependency, with a qualification procedure.

### Procedure: qualifying a new model

1. **Keep a frozen qualification set**: 50–200 completed work units from your own estate, each with its verified outcome, across your work classes. Include held-out units never shown to any agent.
2. **Run the candidate model in the current harness and in a stripped harness** (prompts and planners removed, oracle and tools kept), with enough repeats per unit to see past run noise.
3. **Compare on four numbers**: verified-pass rate, tokens per verified change, oracle-tampering signals (test-file diffs, new skips, hack signatures), and harness-file edits by agents.
4. **Ablate** using the decision rule in Section 14.2. Delete components that no longer earn their keep.
5. **Roll out by risk tier.** Low-risk work classes first; demote all seats to sandbox until re-qualified (Chapter 13's promotion ladder).
6. **Keep the old model pinned** and routable for a rollback window.
7. **Record the outcome** in the harness changelog: what was deleted, what was added, what broke.

Keeping the orchestration thin and the verification layer independent of the model is what makes this procedure cheap. If your oracle depends on the model (an LLM judge as the final verdict, for example), a model change can quietly change what "pass" means. LLM-judged equivalence is a triage tool, not a verdict: MatchFixAgent reached a verdict on 99.2% of function pairs but agreed with prior tools on only 72.8% ([arXiv 2509.16187](https://arxiv.org/abs/2509.16187); B).

> [AUTHOR NOTE: describe, anonymized, a model change in your own factory and what it broke or made redundant, if this has happened.]

## 14.5 The "one sentence" future, assessed

The strongest version of the absorption thesis says that modernization will reduce to one instruction: "rewrite this in Rust." The public statements that come closest are Lütke's. His playbook begins in Claude Code with "Find all implicit state machines in this code base… and make them explicit", then "make a TLA model", then a security scan, then a rebuild in "a safer language… like Rust" verified "against these formal verification methods, maybe unit tests, maybe production traffic, whatever you have". He gives "$2,000 of tokens" for a hypothetical database-layer rewrite in Rust and predicts that all human code in production must be replaced "within the next probably 6 to 12 months", in a cybersecurity context ([Senra transcript, 22 Nov 2026](https://www.davidsenra.com/episode/tobi-lutke-2); B quote, D forecast).

Read closely, even this playbook is four sentences, not one, and the last one assumes an oracle ("whatever you have"). The evidence on each part:

| What the one sentence assumes | Evidence as of December 2026 | Assessment (D) |
|---|---|---|
| The model can generate the new system | Bun ported 535,496 lines in 11 days ([bun.com](https://bun.com/blog/bun-in-rust)); GitHub 832,378 lines of Rust in ~14.5 weeks ([GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)); Cursor swarms wrote over a million lines ([Cursor](https://cursor.com/blog/scaling-agents)) (all B; details in Chapter 2, *The field so far*) | Largely true, given an oracle |
| Something can tell whether it is right | Every credible cross-language rewrite had a strong pre-existing oracle; the re-test found self-checks accepted 86 defective translations ([arXiv 2611.23839](https://arxiv.org/abs/2611.23839); B; Chapter 9, *Verification and equivalence*) | The binding constraint. Not supplied by the sentence |
| The spec is known | Specification hacking ([arXiv 2605.30914](https://arxiv.org/abs/2605.30914); B); Spolsky's point that old code embeds hard-won bug fixes ([joelonsoftware.com](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/); B); spec extraction reaches high agreement only with deterministic analysis plus human review (Chapter 4, *Recovering intent*) | Not absorbable: it is a fact about your business |
| It scales to the estate | 91.3% → 15.3% by size (RepoMod-Bench); TRACTOR found static-analysis translators more correct and LLM translators more idiomatic ([TRACTOR Round 1](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf); B) | Improving fast; decomposition still required |
| Infrastructure absorbs the load | CI 25× in 6 months at Anthropic ([Anthropic, Sep 2026](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic); B; Chapter 8, *The infrastructure bottleneck*) | Not absorbable: it is physical capacity |
| People will accept the result | DARPA's programme manager framed the real bar as having to "convince a team to abandon its" old code ([NDSS 2026 keynote](https://www.ndss-symposium.org/wp-content/uploads/NDSS-2026-Keynote-DWallach.pdf); B) | Governance and trust, not generation |

The sceptical counterweight is Karpathy's "decade of agents" framing: current agents "just don't work" for lack of intelligence and continual learning ([Dwarkesh transcript, Oct 2025](https://dwarkesh.com/p/andrej-karpathy); B quote, D forecast). The 2026 record has already overtaken parts of that statement for well-oracled work. It has not overtaken it for under-specified business systems.

### The forecasts, read for planning

Chapter 2 (*The field so far*) scores the best-known forecasts against what happened. What they mean for planning is narrower than their headlines:

| Forecast | What it actually says | Grade | Planning reading (D) |
|---|---|---|---|
| Amodei, 10 Mar 2025: "we'll be there in three to six months—where AI is writing 90 percent of the code" ([CFR transcript](https://www.cfr.org/event/ceo-speaker-series-dario-amodei-anthropic)) | Share of code written; an outside analysis later put Anthropic's company-wide merged share at "more like 50%" ([Greenblatt, Oct 2025](https://www.lesswrong.com/posts/prSnGGAgfWtZexYLp/is-90-of-code-at-anthropic-being-written-by-ais); B analysis) | B quote, D forecast | Generation share is not the constraint; verified share is |
| Hunt, Dec 2025: "eliminate every line of C and C++ from Microsoft by 2030" | Narrowed within days to "a research project" ([The Register](https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration)) | C relay, D forecast | Executive timelines get narrowed; plan on the cautious end |
| Lütke, 22 Nov 2026: replace all human production code "within the next probably 6 to 12 months" | An industry-wide prediction in a cybersecurity context, not a Shopify plan (above) | B quote, D forecast | Even its author's playbook assumes an oracle |
| Yegge, 24 Nov 2026: "maybe 18 months to two years" for "everyone to adapt" ([SED1980 transcript](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)) | Organizational adaptation, industry-wide | B quote, D forecast | The best fit for a modernization programme; Chapter 13 (*Organizing the team*) plans on it |

The pattern across all four is the same as across this chapter: forecasts about generation move fast and get revised; the parts that depend on organizations, oracles and infrastructure move at their own speed.

**My assessment (D).** For a service with a strong, protected oracle, a near-one-sentence rewrite is already close to reality in late 2026, at a token cost that is small against engineering salaries. For a service without one, the sentence does not run, because there is nothing to tell the agent when it is done. The sentence keeps getting shorter. What it depends on does not.

### Decision rule: is this service a "one sentence" candidate?

| Condition | Threshold (D) |
|---|---|
| Behavioural oracle exists, passes on legacy, and is write-protected from agents | Required |
| Oracle catches planted defects | Meets Chapter 9's tier-3 mutation floor (≥ 85%) on the service |
| Spec conflicts resolved by a named spec owner | Open conflicts = 0 at start |
| Write paths and data covered | Dual-run or replica comparison in place for every write path |
| Service size | Under the size where your own pilot's first-pass rate falls below 50%; otherwise split first |

If all five hold, give the service to the factory with minimal scaffolding and measure. If any fails, the work is building the oracle, not prompting.

## 14.6 What remains

Five layers will remain because they encode facts a model cannot know or decisions it should not make (D, inference from the B sources throughout this book):

1. **Verification oracles.** Differential tests against the legacy system, golden I/O, data reconciliation, held-out tests, mutation analysis, formal models of critical state machines.
2. **Specification and intent ownership.** Which legacy behaviours are contracts and which are bugs.
3. **Execution infrastructure.** Hermetic builds, caches, test selection, merge queues, per-agent environments, legacy runtimes.
4. **Governance.** Permissions, audit, provenance, licence tracking, risk-tiered approval, output budgets.
5. **Human review and legibility.** Routing scarce attention to the changes that need it.

```mermaid
flowchart TB
    subgraph Absorbed["Being absorbed by models (half-life ≈ one model generation)"]
        P["Prompt templates"]
        R["Retrieval / repo maps"]
        PL["Generic planners"]
        DH["Decomposition heuristics"]
        CM["Compaction / memory tricks"]
    end
    subgraph Remains["Remains (compounds across models)"]
        O["1. Oracle"]
        S["2. Spec ownership"]
        I["3. Execution infra"]
        G["4. Governance"]
        H["5. Review & legibility"]
    end
    M["Next model release"] -->|deletes| Absorbed
    M -->|"uses, cannot replace"| Remains
    Remains -->|"every future model,<br/>harness and vendor needs"| V["Verified changes"]
```

The diagram answers "where should next year's engineering budget go?" Money spent on the top box loses value at each release. Money spent on the bottom box keeps paying.

A one-line test for any new component (D): **would this still be needed if the model were perfect?** A perfect model still cannot know which of your legacy behaviours a customer depends on, still needs a build farm, still must be stopped from merging unreviewed high-risk changes, and still needs an independent check, because "perfect" is a claim that has to be verified. Prompt templates, planners and retrieval tricks fail the test. The oracle passes it.

Even the remaining layers change shape. The test-impact service, the merge queue and the tracing pipeline will gain agent-facing features. Review will move further toward machine-first review with humans on risk tiers. But the decisions they encode stay with you.

## 14.7 Being AI-ready means being verifiable

The book's thesis, stated as an operational definition: **a legacy system is AI-ready when its intended behaviour is executable as a check that an agent cannot change, its build can absorb an order-of-magnitude more load, and its organization can decide and review at the rate agents produce.** None of those properties depends on which model you use. Organizations that spend the next year making legacy behaviour executable as a specification will be able to use whatever agents exist in 2027. Organizations that spend it tuning prompts for today's agents will have to start that work then.

### A twelve-month action plan

The plan assumes a multi-million-line Java estate and the roles from Chapter 13. Quarters are sequential; exit criteria gate the next quarter. Thresholds are my proposals (D).

| Quarter | Oracle | Infrastructure | Organization and governance | Factory | Exit criteria |
|---|---|---|---|---|---|
| **Q1 (months 1–3): make it measurable** | Inventory test coverage by service and by write path; pick 10–20 pilot services; build characterization suites that pass on the legacy build; set up mutation analysis | Load-test CI at 10× current volume; make Gradle/Maven caches relocatable across worktrees; start per-session tracing | Name factory architect, verification engineer, control-plane owner, pilot spec owners and named owners; deploy read-only TPM seat | None acting yet; measure the manual baseline for one homogeneous work class (Chapter 12) | Pilot suites pass on legacy and meet their Chapter 9 mutation floor; baseline hours logged; CI holds 10× in load test |
| **Q2 (months 4–6): pilot the factory** | Dual-run (Scientist/Diffy-style) for pilot read paths; held-out tranche created and locked away | Predictive test selection with full nightly runs; speculative merge queue; per-agent environments | Seat charters written; review budget set in hours per week; rules capped with expiry dates | Same-language work class (JDK or framework upgrade) through the factory; adversarial reviewers; evidence-required completion | Measured all-in multiplier ≥ 3× vs baseline; zero oracle tampering in audits; 30-day revert rate ≤ baseline |
| **Q3 (months 7–9): widen and harden** | Replica-based comparison for write paths; data reconciliation (row counts, hashes, format-normalised) for the first data-layer services | CI and cache SLOs with on-call; capacity plan for 25× | Spec owners for the next domains; provenance recorded per file; first model-qualification run | Scale the first work class across the estate; start the data-layer wave on services whose oracle meets the bar | Cost per verified change stable or falling; review hours ≤ 70% of budget; model qualification procedure exercised once |
| **Q4 (months 10–12): make it durable** | Oracle coverage report for every service; "one sentence" candidate list using Section 14.5's rule | Control plane treated as product with roadmap; cost per CI minute tracked | Steady-state staffing plan for 12–24 months; career paths for verification and control-plane roles | Harness ablation after each model change; delete components that no longer earn their keep; first cross-language rewrite only on a qualifying service | Every service has an oracle-strength score; the next year's plan is costed with measured, not estimated, ratios |

The plan front-loads the oracle and the control plane on purpose. In Q1 no agent writes migrated code. That will feel slow. It is the quarter that decides whether every later quarter's numbers can be trusted.

## Checklist

- [ ] Every harness component is tagged "absorbable" or "remains", using the perfect-model test.
- [ ] Each absorbable component has an ablation result on your own evaluation set, from at least 20 paired runs, refreshed after each model change.
- [ ] A frozen qualification set of your own completed work units exists, including a held-out portion.
- [ ] Model changes follow the qualification procedure, with the old model pinned for rollback.
- [ ] No final verdict in the gate depends on an LLM judge alone.
- [ ] Capability trends are used for direction, not dates; plans use your own measured size penalty.
- [ ] Every service has an oracle-strength score and a one-sentence-candidate assessment.
- [ ] Next year's engineering budget is weighted toward oracle, spec ownership, infrastructure, governance and review.
- [ ] The twelve-month plan's exit criteria are agreed before Q1 starts.

## Key takeaways

- Models keep absorbing scaffolding: prompt tricks, chain-of-thought, retrieval, tool parsing, planning, compaction. Anthropic cut more than 80% of Claude Code's system prompt for Claude 5-generation models (July 2026).
- Evidence on how much harnesses still matter conflicts (9.5 points for one model–harness pair versus 0.3% of variance). Scaffolds reliably move cost; measure their effect on pass rate in your own harness.
- METR's horizon doubles about every 3.6 months, faster on verifiable tasks. The 200-hour ceiling around July 2027 is an extrapolation, and 200 hours is still tiny against an estate.
- Harnesses break on model changes, as Gas Town did. Qualify models like dependencies and keep orchestration thin.
- "Rewrite this in Rust" already nearly works where a strong, protected oracle exists. It does not work where there is no oracle, and model progress will not supply one.
- What remains is the oracle, the spec, the infrastructure, governance and review. Being AI-ready means being verifiable.

## Sources

- Anthropic (claude.com), "The new rules of context engineering for Claude 5 generation models", 24 Jul 2026. https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models
- Anthropic, "Effective context engineering for AI agents", Sep 2025. https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- Anthropic, "Effective harnesses for long-running agents", 26 Nov 2025. https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- OpenAI, "Harness engineering: leveraging Codex in an agent-first world", 11 Feb 2026. https://openai.com/index/harness-engineering/
- Aider documentation, repository map. https://aider.chat/docs/repomap.html
- Microsoft Command Line, agentic software engineering and large-scale code migration, 26 Oct 2026. https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/
- Arize, summary of agent harness distillation (Harness-Zero). https://arize.com/blog/agent-harness-distillation/
- AgentModernize, arXiv 2605.17535. https://arxiv.org/abs/2605.17535
- Rich Sutton, "The Bitter Lesson", 2019. http://www.incompleteideas.net/IncIdeas/BitterLesson.html
- Zhang et al., "Stop Comparing LLM Agents Without Disclosing the Harness", arXiv 2605.23950. https://arxiv.org/abs/2605.23950
- Liu et al., "Coding Agents Have Converged", arXiv 2609.17394. https://arxiv.org/abs/2609.17394
- Dan et al., "SWE-Bench Pro V2", arXiv 2610.24206. https://arxiv.org/abs/2610.24206
- Controlled runs needed to certify harness effects, arXiv 2612.00693. https://arxiv.org/abs/2612.00693
- METR, time-horizon paper, arXiv 2503.14499. https://arxiv.org/abs/2503.14499
- METR, Q4 2026 capability update, 20 Nov 2026. https://metr.org/blog/2026-11-20-q4-2026-capability-update/
- RepoMod-Bench, arXiv 2602.22518. https://arxiv.org/abs/2602.22518
- Simon Willison, quoting Steve Yegge, 4 Aug 2026. https://simonwillison.net/2026/Aug/4/
- Software Engineering Daily #1980, Steve Yegge, transcript, 24 Nov 2026. https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt
- Software Engineering Daily, Steve Yegge on Gas Town and Beads, 12 Feb 2026. https://softwareengineeringdaily.com/2026/02/12/gas-town-beads-and-the-rise-of-agentic-development-with-steve-yegge/
- MatchFixAgent, arXiv 2509.16187. https://arxiv.org/abs/2509.16187
- David Senra, "Tobi Lütke (2)", transcript, 22 Nov 2026. https://www.davidsenra.com/episode/tobi-lutke-2
- Bun blog, Zig→Rust port write-up, 2026. https://bun.com/blog/bun-in-rust
- GitHub Blog, Copilot runtime TypeScript→Rust migration write-up, Sep 2026. https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- Cursor blog, scaling long-running agents, 14 Jan 2026. https://cursor.com/blog/scaling-agents
- Re-test of LLM-based C→Rust translators, arXiv 2611.23839. https://arxiv.org/abs/2611.23839
- Specification hacking thesis, arXiv 2605.30914. https://arxiv.org/abs/2605.30914
- Council on Foreign Relations, Dario Amodei transcript, 10 Mar 2025. https://www.cfr.org/event/ceo-speaker-series-dario-amodei-anthropic
- Ryan Greenblatt, "Is 90% of code at Anthropic being written by AIs?", LessWrong, Oct 2025. https://www.lesswrong.com/posts/prSnGGAgfWtZexYLp/is-90-of-code-at-anthropic-being-written-by-ais
- The Register, on Microsoft's C/C++ goal, 24 Dec 2025. https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration
- Joel Spolsky, "Things You Should Never Do, Part I", 2000. https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/
- DARPA TRACTOR, First Evaluation Report (MIT Lincoln Laboratory), 13 Oct 2026. https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf
- NDSS 2026 keynote, Dan Wallach. https://www.ndss-symposium.org/wp-content/uploads/NDSS-2026-Keynote-DWallach.pdf
- Anthropic, article on agentic coding straining CI and scaling test impact analysis, Sep 2026. https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic
- Dwarkesh Podcast, Andrej Karpathy, Oct 2025. https://dwarkesh.com/p/andrej-karpathy
