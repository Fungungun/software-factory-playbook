**English** · [简体中文](../zh/00-preface.md) <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# Preface

This book is for people who own a large, old system and have been told to "modernize it with AI". You may be a senior engineer who knows where the bodies are buried in a fifteen-year-old billing module. You may be an architect who has to say whether a move to containers, Kubernetes, PostgreSQL or a new language is feasible this decade. Or you may lead an engineering organization and have a board deck that promises the rewrite will cost a tenth of what it used to. In each case you have the same problem. The public story about AI coding agents is loud, fast-moving and mostly self-reported, and what you need is a plan you can defend, run, measure and cost.

## Who this book is for

The reader I have in mind owns, or is accountable for, something like a system of roughly 30 years' growth: millions of lines of Java, hundreds of services that talk to each other through shared databases, configuration and conventions as much as through APIs, and a team whose collective memory is the only complete specification. The examples assume a JVM estate because that is the most common enterprise case. The methods carry over to COBOL, C, .NET and large Python or TypeScript systems.

You do not need a machine-learning background. You do need to be comfortable with build systems, CI, testing and the practical realities of production change. The book assumes you have used a coding agent and have seen it both surprise and disappoint you.

It is not a tutorial for any particular tool. Products and models change every few months. Where a statement depends on a specific tool, model or price, it carries a date, for example "as of December 2026". The principles are meant to survive the next three model releases. The tool details are not.

## The thesis

**Verification, not generation, now gates legacy modernization.**

As of December 2026, AI agents can write most of a large migration, but only when the project already has an executable oracle the agents cannot change. The two best-documented public ports each produced roughly 800,000 lines of Rust: Bun ported 535,496 lines of Zig in 11 days to merge for about $165,000 of tokens, and GitHub ported its Copilot runtime from TypeScript in about 14.5 weeks for about $120,000 ([B](https://bun.com/blog/bun-in-rust); [B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/); self-reported). Both rested on a large behavioural test suite that existed before the agents started and that the agents were not allowed to rewrite. Where that oracle is missing, the same agents produce fluent code whose correctness nobody can establish.

Three consequences shape the rest of the book:

1. **The oracle is the critical path.** Characterization tests, differential and dual-run comparison against the running legacy system, data reconciliation and held-out tests are what make agent output usable. They are also the part of the work that model progress does not do for you.
2. **The factory breaks on everything except code.** Build and CI capacity, human review bandwidth, agent overclaiming and output governance become binding long before token cost does.
3. **Model progress absorbs scaffolding, not truth.** Prompt tricks, planning pipelines and retrieval heuristics are steadily being absorbed into models. Specifications, oracles, build infrastructure and governance encode facts about your organization that no model can know. Invest in the second group.

Being "AI-ready", in this book's sense, means being *verifiable*.

## How the book is organized

The book has six parts.

- **Part I, Why now**, explains why large human-only rewrites stall (Chapter 1, *The legacy wall*) and surveys what the public record actually shows about AI-driven migrations (Chapter 2, *The field so far*).
- **Part II, Understanding the system**, covers mapping dependencies and hidden coupling (Chapter 3, *Mapping the territory*) and recovering intent as machine-checkable contracts (Chapter 4, *Recovering intent*).
- **Part III, Building the factory**, covers planner, worker and verifier roles (Chapter 5, *Factory architecture*), controls against overclaiming (Chapter 6, *Control signals*), token and governance budgets (Chapter 7, *Coordination economics*) and the build and CI bottleneck (Chapter 8, *The infrastructure bottleneck*).
- **Part IV, Proving it works**, covers equivalence verification (Chapter 9, *Verification and equivalence*) and the design of human review (Chapter 10, *Humans in the loop*).
- **Part V, Running it for real**, covers cutover (Chapter 11, *Cutover and risk*), the cost model (Chapter 12, *The economics*) and team structure (Chapter 13, *Organizing the team*).
- **Part VI, What's next**, tracks which of today's techniques models are absorbing (Chapter 14, *When the harness dissolves into the model*).

## How to read it

If you have to make a decision this quarter, read Chapter 2 for the state of the evidence, then Chapters 9 and 12 for verification and cost, then come back for the rest.

If you are about to start a pilot, read Chapters 3 to 6 in order. They are written as procedures you can follow.

If you are an engineering leader, every chapter ends with a checklist or playbook and a short list of key takeaways. Those, plus the decision rules marked in each chapter, are designed to be lifted into planning documents.

Every chapter has the same shape: a short opening, a list of what you will be able to do afterwards, the body, a checklist or playbook, key takeaways, and a full list of sources. Each one contains at least one procedure you can follow, one decision rule with explicit thresholds, one failure mode with its fix, and one diagram that answers a specific question.

## How evidence grades work

This field moves faster than its evidence. Company blogs, podcast transcripts, vendor customer pages, preprints and press relays all report numbers, and they are routinely quoted as if they were equally reliable. They are not. Every key claim in this book carries a grade:

| Grade | Meaning | How it appears |
|---|---|---|
| **A** | Measured in our own experiments on public codebases | With the experimental conditions and the location of the data in the book's lab repository |
| **B** | Primary public source: paper, official documentation, first-party engineering post, verbatim transcript | A link and a date, e.g. "([B](url))" |
| **C** | Secondary relay or industry talk: press, aggregators, summaries, a vendor speaking about its customer | The origin named, and cautious wording |
| **D** | Speculation, forecast, marketing projection, or my own inference | Stated explicitly as "I think", "I infer" or "predicted" |

Five rules govern how the grades are used.

**A B grade means "they really said it", not "it is true".** When a company publishes its own case study, the grade is B because the source is primary. It does not mean anyone independently measured the result. Where a result was measured by an independent party, such as MIT Lincoln Laboratory's evaluation for DARPA's TRACTOR programme, the text says so.

**A quote and its content can have different grades.** A CEO's forecast, quoted from a verified transcript, is B as a quotation and D as a claim about the future. I write this as "B quote, D forecast".

**Measured, estimated and predicted are kept apart.** "We migrated 3,500 files in six weeks" is a measurement. "It would have taken 1.5 years by hand" is an estimate against a counterfactual. "All human code will be replaced within a year" is a prediction. Most headline savings in this field are of the second kind. Chapter 2 separates them case by case.

**Proposed thresholds are D.** Where I propose a threshold (a mutation-score floor, a pace-gate ratio, a slice size), it is graded D and says so. Calibrate it on your own data.

**Unconfirmed means unconfirmed.** Where the research behind this book could not open or verify a source, the claim is marked "unconfirmed" and should not be cited as fact.

There are few A-grade claims in this draft. Where our own measurements would strengthen or test a claim, the text marks a `[LAB TODO]`. Appendix B will report the experiments as they are run on public codebases, with the data and harness in the repository so you can rerun them.

## What this book will not do

It will not tell you that AI will change software development. You know that. It will not report a speed-up that nobody measured as if it were measured, and it will not present a vendor survey as a base rate. Where the evidence is thin, I say so and tell you what to measure yourself.

It also will not pretend there is a precedent for your system. As of December 2026, no public, independently audited modernization of a 30-year, multi-million-line, multi-service estate by AI agents exists. What exists are patterns: from Google's monorepo migrations, from the Bun and GitHub ports, from Brex's upgrade of 180 microservices, from Microsoft's research programme, and from two neutral evaluations that showed how often a translator's own judgment of success is wrong. This book assembles those patterns into a method and marks clearly where the method is still a hypothesis.

> [AUTHOR NOTE: one or two paragraphs on why you are writing this book, from your own work on a large Java modernization, anonymized: no employer, system or project names, orders of magnitude only.]

## Acknowledgements

> [AUTHOR NOTE: acknowledgements.]
