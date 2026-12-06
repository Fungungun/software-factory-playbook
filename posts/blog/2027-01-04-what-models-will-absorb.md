---
status: draft
generated: 2026-12-02
review: needs author review
channel: blog
suggested_publish_date: 2027-01-04
evidence_checked: 2026-12-02
main_source: research/literature-review/reports/AI software factories for legacy modernization.md
---
**English** · [简体中文](2027-01-04-what-models-will-absorb.zh-CN.md) <!-- lang-switch -->

# What Models Will Absorb, and What They Won't: Where to Invest in Your Factory

*Evidence grades: **B** = primary public source; **C** = secondary relay; **D** = my inference or forecast. This post contains more D than usual, and says so where it does. Model-specific facts are [as of 2026-12].*

In July 2026 Anthropic reported that it had "removed over 80% of Claude Code's system prompt for models like Claude Opus 5 and Claude Fable 5 with no measurable loss on our coding evaluations", adding "we were overconstraining Claude Code" ([claude.com, Jul 2026](https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models); B; critics note no eval data was published, C).

If you are building a migration factory, that sentence should change how you budget. A large part of today's harness (the prompts, the planning templates, the decomposition heuristics) is scaffolding around current model limits. Some of it will be absorbed by the next model and become dead weight. Some of it will not, because it encodes facts and decisions no model can have.

The skill is telling the two apart.

## The absorption record

Scaffolding has repeatedly been internalized by models: prompt tricks became instruction tuning, chain-of-thought became reasoning models, retrieval tricks became agentic search over long context, tool-output parsing became native tool calling, and planning became trained behaviour. Recent, specific evidence:

- **Planning.** Microsoft's research team found that "by May 2025, agents had become better planners than our pipelines" ([Microsoft Command Line, Oct 2026](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/); B).
- **Elaborate pipelines.** AgentModernize's specification-graph pipeline helped weaker models but not stronger ones: its benefit was **inversely correlated with model capability** ([arXiv 2605.17535](https://arxiv.org/abs/2605.17535); B, small synthetic benchmark).
- **Scaffold vs model vs task.** A variance decomposition on SWE-bench Pro V2 attributed **32%** of solve/fail variance to the task, **2.7%** to the model and **0.3%** to the scaffold. "What the scaffold moves is the cost": about a 2× spread in tokens per solved task ([arXiv 2610.24206](https://arxiv.org/abs/2610.24206); B).
- **Distillation.** Harness-Zero reportedly fine-tuned a 9B model on runs corrected by a stronger reviewer, removed the harness, and still gained 21 points; domain tools and knowledge did not transfer ([Arize summary](https://arize.com/blog/agent-harness-distillation/); C, paper not verified).

## The steelman for harnesses

It would be too easy to conclude "harness engineering is dead". The counter-evidence is just as concrete:

- Harness-only differences still move scores: a **9.5-point** spread for one model on SWE-bench Pro from harness alone ([arXiv 2605.23950](https://arxiv.org/abs/2605.23950); B), and within-model scaffold ranges of up to **29.8 points** across 254 SWE-bench submissions ([arXiv 2609.17394](https://arxiv.org/abs/2609.17394); B).
- DARPA TRACTOR's first evaluation found effective LLM pipelines' performance "driven more by orchestration choices than by model selection" ([TRACTOR Round 1](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf); B).
- Vendor-co-trained harnesses (for example Claude Code vs a generic scaffold) add up to about 10 points, because the model was trained on them. "Absorption" may mean "co-designed and trained into the model", not "no harness".
- Anthropic deleted prompt text but kept shipping new harness layers: skills, hooks, subagents.

These two sets of evidence are not in conflict if you separate *what kind* of harness you mean. Generic scaffolding that compensates for model weakness is being absorbed. Structure that encodes your organization's facts, risk and resources is not.

## The split

| Likely absorbed within ~1 model generation (D) | Durable: a model cannot supply it (D, from B sources) |
|---|---|
| Prompt templates and role prompts | **Verification oracles**: differential tests against legacy, golden I/O, data reconciliation, held-out tests |
| Generic planning and task-decomposition heuristics | **Specification and intent ownership**: which legacy behaviours are bugs and which are contracts |
| Retrieval tricks, repo maps, context packing | **Execution infrastructure**: hermetic builds, caches, test selection, merge queues, sandboxes, legacy runtimes |
| Output parsing, retry boilerplate | **Governance**: permissions, audit, provenance, licence tracking, risk-tiered approval, output budgets |
| Hand-written "be careful about X" rules | **Human legibility and review-load management** |

The left column is technique for steering a model. The right column is truth and risk that belong to your organization. Anthropic's CI job volume grew 25× in six months ([Anthropic](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic); B); no model release will absorb that. Specification hacking ([arXiv 2605.30914](https://arxiv.org/abs/2605.30914); B) shows that deciding what the spec *should* be cannot be delegated to the thing being checked against it.

```mermaid
flowchart TB
    subgraph Durable["Durable layers (compound across models)"]
        O[Oracle] --- S[Spec ownership] --- X[Execution infra] --- G[Governance] --- L[Review load mgmt]
    end
    subgraph Thin["Thin layer (expect to rewrite per model)"]
        P[Prompts, plans, role templates,<br/>retrieval and retry logic]
    end
    M[Model vN] --> Thin
    M2[Model vN+1] -.replaces most of.-> Thin
    Thin --> Durable
```

*Reading the diagram: model upgrades hit the thin layer. The durable layers sit underneath and are reused by every model, harness and vendor you try next.*

## Three tests for sorting a component (D)

When you are unsure which column something belongs in, ask three questions:

1. **Does it encode a fact about your system that is not in the code?** Which outputs must match byte-for-byte, which timestamps are noise, which legacy behaviour is a known bug that customers depend on. If yes, it is durable. A model can guess these; it cannot know them.
2. **Does it encode a decision someone must be accountable for?** Approving an interface change, accepting a data-reconciliation mismatch, deciding a slice is done. If yes, it is durable, because the accountability does not transfer to the model.
3. **Does it compensate for something the model currently does badly?** Long step-by-step instructions, "always check X before Y" rules, custom decomposition logic, elaborate retry prompts. If yes, it is thin. Write it, measure it, and expect to delete it.

Cases that fail all three tests ("we wrote this because it felt safer") are the first candidates for the deletion test below.

## Harness code is a liability, too

Factories are brittle across model versions. Yegge wrote that "Gas Town fell apart at the seams with Opus 4.7" because of a "'just two more things' tic", and later rebuilt from scratch on a newer model ([Willison quoting Yegge, Aug 2026](https://simonwillison.net/2026/Aug/4/); [SED #1980](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt); B). My inference (D): every piece of thin-layer code needs a regression suite you can run against a new model before you switch, and you should expect to delete some of it each time.

## A budgeting rule (D)

Investment in clever orchestration has a half-life of roughly one model generation. Investment in the oracle compounds. For a multi-million-line legacy estate, "AI-ready" means **verifiable**: legacy behaviour captured as executable specifications, infrastructure that can run them at agent scale, and humans who own the contract decisions. Organizations that spend 2027 on that will be able to use whatever agents exist in 2028.

As a starting split for a factory budget, I would put most engineering effort into the right-hand column and keep the left-hand column deliberately thin and disposable. I do not have measured data for the right ratio yet; treat any number you pick as a hypothesis to revisit after each model upgrade.

[AUTHOR NOTE: optional: one sentence on which part of your own factory harness you expect to delete first. Generic, no internal names.]

## What to do Monday

1. **Classify your factory code.** Go through your harness repo and tag each component "thin" or "durable" using the table above. Count lines in each.
2. **Run a deletion test.** Remove one large prompt or planning section, re-run your internal evaluation set, and compare pass rate and tokens per solved task. Anthropic's 80% result suggests you may lose little.
3. **Build a model-upgrade regression suite.** A fixed set of 20–50 representative migration tasks with protected oracles, runnable against any model before you switch.
4. **Move budget.** For the next quarter, shift at least one engineer from prompt and orchestration tuning to oracle construction or CI capacity.
5. **Name owners for the durable layers.** Oracle, spec decisions, build infra, governance, review load: each gets a named human owner, not a shared channel.

Next post: putting it together. A six-step plan for a 30-year Java estate.
