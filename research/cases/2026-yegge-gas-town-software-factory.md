**English** · [简体中文](2026-yegge-gas-town-software-factory.zh-CN.md) <!-- lang-switch -->

# Steve Yegge: Beads, Gas Town, Gas City, Wheelhouse — the "software factory" as a practitioner experiment

Verification status: yegge.ai and the SE Daily #1980 transcript read 2026-12-02 (notes file 02, Q5; Verification log rows 20–24). Medium posts blocked; SE Daily #1908 page Cloudflare-blocked.

## Summary card

- **Source:**
  - yegge.ai Gas Town page — https://yegge.ai/gastown (accessed 2026-12-02)
  - "Welcome to Gas City" listing (Apr 2026) — https://yegge-ai.pages.dev/listings/welcome-to-gas-city
  - SE Daily #1980, "Steve Yegge on Building Software Factories", host Kevin Ball, 24 Nov 2026 — page https://softwareengineeringdaily.com/podcasts/steve-yegge-on-building-software-factories/ ; transcript https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt
  - SE Daily #1908, 12 Feb 2026 — https://softwareengineeringdaily.com/2026/02/12/gas-town-beads-and-the-rise-of-agentic-development-with-steve-yegge/ (unconfirmed on re-fetch)
  - Simon Willison, 4 Aug 2026 — https://simonwillison.net/2026/Aug/4/steve-yegge/ (C)
  - Critiques: Steve Klabnik — https://steveklabnik.com/writing/how-to-think-about-gas-town/ ; dehora.net — https://dehora.net/journal/2026/2/initial-thoughts-on-welcome-to-gas-town (C)
  - KB ID: none yet
- **Evidence grade:** B for the artefacts and their timeline (yegge.ai); **B** for Yegge's own words checked against the SED1980 transcript ("Yegge said X"; self-reported, unmeasured); **C** for third-party relays (Willison, Hanselminutes, DevOps.com) and unverified episodes; **D** for his predictions and as evidence of productivity ("B quote, D forecast").
- **Scale:** one person's factory: 18–20 named agent "seats"; Gas City "can run hundreds of concurrent agents". Target project: his own game (Wyvern). No LOC.
- **Migration:** none. This is a greenfield/feature-delivery factory, not a migration. Included because it defines the "software factory / dark factory" vocabulary and has documented failure modes.
- **Method:** Gas Town roles — polecats (workers), refineries (serialize merges), witness, mayor; Beads as work ledger/memory; each agent has its own clone of a shared monorepo; named supervisory seats (head of product, quality, security; "Bat" as TPM) that "don't do any implementation"; policy "fences" derived from post-mortems; later human "gates".
- **Verification method:** not described quantitatively; after the rollback episode, "hard human stops" (gates).

## Timeline (B, yegge.ai unless noted)

| Date | Event |
|---|---|
| Oct 2025 | Beads released (~23k GitHub stars per yegge.ai) |
| 1 Jan 2026 | Gas Town open-sourced — "the first-ever software factory, a 'Dark Factory'… Mostly it was a proof that it could be done" |
| 3 Apr 2026 | Gas Town and Beads v1.0 — **unconfirmed** (Medium blocked; yegge.ai only says "Shipped at v1.0 in 2026") |
| Mar 2026 | The Wasteland (federated Gas Towns, shared "wanted board", validator "stamps"); now retired |
| Apr 2026 | "Welcome to Gas City" (built by Julian Knutsen and Chris Sells); v1.0 24 Apr / Product Hunt 6 May (C) |
| May 2026 | "I have moved all my workflows off Gas Town and onto Gas City" |
| Aug 2026 | Willison relays that Gas Town "fell apart at the seams" with Opus 4.7 (C relay; substance corroborated by Yegge in the SED #1980 transcript, B) |
| Nov 2026 | Wheelhouse: a new factory "from the ground up" on Beads when "Fable came out" (SED #1980 transcript, B) |

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| "about 18 to 20 at any given time named seats"; seats track work, "very, very rarely" implement | Claimed | [SED1980 transcript, 24 Nov 2026](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) | B |
| ~400–600 fences ("four to 600") → "the factory stopped working because no moves became legal"; model proposed cutting to 14 fences plus a "trust reset" | Claimed (anecdote) | [SED1980](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) | B |
| "230 to 300 actual real meaningful game features and fixes a day" after removing fences | Claimed (self-reported, unmeasured) | [SED1980](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) | B |
| Overproduced features: players said "This is garbage." "we had to roll it all back" | Claimed (counter-evidence) | [SED1980](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) | B |
| "my actual API credit usage is like 1.5 million a year" at full throttle; same episode: 21 Claude Max accounts, ~$5,000/month spend, factory "wants me to spend 12,000 a month" | Claimed; internally inconsistent — $1.5M is best read as list-price-equivalent usage, not cash | [SED1980](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) | B quote / D as benchmark |
| Helped Snyk "stand up their own factory"; talked with four other "agent colonies" | Claimed | [SED1980](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) | B |
| Organisations need "maybe 18 months to two years" to adapt; token "fuel" is the constraint for the next 18 months; "Inference costs are not dropping the way that they should" | **Predicted** | [SED1980](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) | D |
| "All AI software factories are bespoke" (aiDevCon) | Claimed | [DevOps.com](https://devops.com/gas-town-builder-all-ai-software-factories-are-bespoke) (unreadable on fetch) | C (unconfirmed) |

**Measured:** nothing.
**Estimated:** API usage figure.
**Claimed:** seats, fences, throughput, rollback.
**Predicted:** 12–24-month adaptation horizon.

Correction: an earlier note said SED #1980 was sponsored by Port (an "AI software factory platform"). **Wrong** — sponsors are Guardsquare, VariaCode and Deepgram.

## Cost

- See inconsistent figures above: between ~$5k–12k/month (subscriptions) and "$1.5M/yr" API-equivalent. Do not use as a cost benchmark.

## Pitfalls and fixes (the most useful part)

1. **Over-fencing → paralysis.** Rules accumulated from post-mortems (~400–600) made "no moves legal". Fix: prune to a small core (14) + reset.
2. **Under-gating → overproduction.** Without fences the factory shipped the whole backlog; users rejected it; rollback. Fix: human gates. "Coding's not the bottleneck anymore. The actual bottleneck is deciding what's important and how to roll it out."
3. **Model-upgrade fragility.** Gas Town broke with a new model (Opus 4.7); the factory was rebuilt twice in a year (Gas City, Wheelhouse).
4. Yegge himself warned most developers not to use Gas Town ([Hanselminutes #1035](https://hanselminutes.com/1035/the-ai-vampire-with-gas-towns-steve-yegge), C, unconfirmed).

## Our assessment

**Credibility.** High as a source of vocabulary and failure modes from a hands-on practitioner; very low as evidence of productivity (self-reported, a personal game project, internally inconsistent cost numbers).

**Conflicts of interest.** He advises the company running Gas City and has a book (*Vibe Coding*, with Gene Kim, IT Revolution 2025). Promotion of the "factory" framing benefits him.

**Transferable to a 3M-line multi-service Java modernization.**
- The **fences/gates pair** is a design rule: keep machine-enforced policies few and reviewed; put explicit human gates at release/rollout, not at every change.
- Role separation (supervisors that do not implement; a merge serializer; a work ledger) maps onto planner/worker/verifier + merge queue.
- Plan for **harness churn** when models change: keep the orchestration thin and the verification layer independent of the model.
- Not transferable: throughput numbers; this is not legacy migration and has no behavioural oracle.

## Usable for

- **Book:** Ch 5 (role vocabulary); Ch 6 (fences vs gates); Ch 10 (humans as the prioritization bottleneck); Ch 14 (harness rebuilt with each model generation).
- **Posts:** "400 rules and nothing moves: the over-fencing failure"; "300 features a day, then a rollback"; "Why every factory gets rebuilt when the model changes."
