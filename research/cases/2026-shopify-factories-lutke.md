**English** · [简体中文](2026-shopify-factories-lutke.zh-CN.md) <!-- lang-switch -->

# Shopify / Tobi Lütke: "factories", River, verification engineering, Ruby→Rust storefront renderer

Verification status: Senra and Knowledge Project transcripts and the Vercel Ship 2026 recap read 2026-12-02 (notes file 02, Q4; Verification log rows 11–19). Shopify Engineering infra posts verified (notes file 04, B1–B2). Several widely shared "Lütke figures" from AI-generated summary sites were **wrong** — see "Corrections" below.

## Summary card

- **Source:**
  - David Senra podcast, "Tobi Lütke (2)", 22 Nov 2026 — https://www.davidsenra.com/episode/tobi-lutke-2 (machine-generated transcript; page warns it "may contain errors")
  - The Knowledge Project (Shane Parrish), "Tobi Lütke: AI Agents, Better Decisions, and the Future of Work", ~15 Sep 2026 (date from secondary coverage) — https://fs.blog/knowledge-project-podcast/tobi-lutke-3/ ; Fortune, 17 Sep 2026 — https://fortune.com/2026/09/17/shopify-tobias-lutke-ai-slop-grenades/ (C)
  - Vercel Ship 2026 recap (Eric Dodds, Amelia Charles), 15 Oct 2026 — https://vercel.com/blog/vercel-ship-2026-recap
  - Shopify Engineering, "Under the River", 28 May 2026 — https://shopify.engineering/under-the-river
  - Shopify Engineering, "We gave AI agents a mobile dev environment" (Remote Dev), 22 Oct 2026 — https://shopify.engineering/remote-dev
  - AI memo, 7 Apr 2025 — https://www.shopify.com/news/unserious-exploration ; https://www.digitalcommerce360.com/2025/04/08/internal-memo-shopify-ceo-declares-ai-non-optional/ (not re-fetched)
  - KB ID: none yet
- **Evidence grade:** **B** for Lütke's quotes, checked against the Senra and Knowledge Project transcripts ("Lütke said X"; his figures remain CEO estimates with no engineering data); **D** for his predictions ("B quote, D forecast"). Shopify Engineering infra posts are **B**. The Vercel talk recap is B for "Lütke said" (paraphrased by the organiser). Third-party relays (Fortune, summary sites) are **C**.
- **Scale:** company-wide (~7,000 people / ~10,000 Slack channels for River). No LOC, service count or migration scope published for any rewrite.
- **Migration:** (1) internal source-repository system "rewritten" over a weekend (Lütke: "figurative"); (2) storefront renderer Ruby → Rust, in progress; (3) general claim that "almost all engineering" runs through agent "factories".
- **Method:** "factories" = "constellations of AI agents with different jobs, kind of loosely mirroring what organizations were like", collaborating via chat or message boards on long-horizon tasks. River = Slack-resident agent with per-channel/per-person memory, access to "all the code, all the systems, all the tools", sandboxed, can propose PRs. ML-based test selection.
- **Verification method:** "verification engineering" — acceptance tests and harnesses; for the renderer, **byte-for-byte output comparison** before switching over.

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| "Almost all engineering at Shopify now is happening through these things called factories" | Claimed | [Senra, 22 Nov 2026](https://www.davidsenra.com/episode/tobi-lutke-2) | B |
| Repo system rewrite: "That was a weekend project, not a multi-year rewrite"; Lütke adds "rewrote… is a figurative term… not to be taken literally"; in production; "thousands and thousands of engineers" commit into it | Claimed (anecdote, no scope/LOC/tests) | [Senra](https://www.davidsenra.com/episode/tobi-lutke-2) | B |
| Merging PRs "at a rate which is like, I don't know, 10 to 100 times higher than… at any other point" | Estimated (hedged; merge **rate**, not speed) | [Senra](https://www.davidsenra.com/episode/tobi-lutke-2) | B |
| River: "up to about 50% of pull requests" created "out of conversations in our common company chat" ("I want to say…") | Estimated (hedged CEO figure) | [Knowledge Project, ~Sep 2026](https://fs.blog/knowledge-project-podcast/tobi-lutke-3/) | B |
| River "topped the code-deletion leaderboard by a wide margin" at a hackathon | Claimed | [Vercel recap, 15 Oct 2026](https://vercel.com/blog/vercel-ship-2026-recap) | B/C |
| Storefront renderer being rewritten Ruby → Rust "where we can compare the output byte for byte before switching over" | Claimed (in progress; no metrics) | [Vercel recap](https://vercel.com/blog/vercel-ship-2026-recap) | B/C |
| Cursor's Arthur Viegers: "Shopify and Amplitude already auto-review and merge 60-70% of low-risk PRs with no developer time" | Claimed by a vendor about its customer | [Vercel recap](https://vercel.com/blog/vercel-ship-2026-recap) | C |
| "$2,000 of tokens" — for a **hypothetical** database-layer rewrite in Rust "in a day", not the repo rewrite | Claimed (illustrative) | [Senra](https://www.davidsenra.com/episode/tobi-lutke-2) | B quote / D as cost |
| "we probably have to replace all human code within the next probably 6 to 12 months that are running in production on planet Earth" (cybersecurity "code red" context) | **Predicted** (industry-wide, not a Shopify plan) | [Senra](https://www.davidsenra.com/episode/tobi-lutke-2) | D |
| Software "will basically be near bug-free" and "100x faster in many instances" | **Predicted** | [Senra](https://www.davidsenra.com/episode/tobi-lutke-2) | D |
| "CI had to scale by an order of magnitude, almost overnight. Merge queues became load-bearing. The build cache became a product." (monorepo "World", Nix) | Claimed (qualitative, first-party engineering) | [Shopify Eng, 28 May 2026](https://shopify.engineering/under-the-river) | B |
| "just three or four [agentic] workflows were enough to max out a laptop" → fleet of remote Macs/Linux hosts; "Each River session gets its own environment" | Measured-qualitative / Claimed | [Shopify Eng, 22 Oct 2026](https://shopify.engineering/remote-dev) | B |
| Graphite virtual merge queues: waits "from hours to minutes", ">27,000 engineering hours/year" saved | Claimed (vendor page now 404) | [graphite.com (as indexed)](https://graphite.com/customer/shopify-merge-queu) | D (unconfirmed) |

**Measured:** nothing quantitative with a method.
**Estimated:** 10–100x merge rate; ~50% of PRs from River.
**Claimed:** factories; weekend repo rewrite; renderer byte-for-byte; CI 10x.
**Predicted:** 6–12-month global replacement; near bug-free software.

### Lütke's stated rebuild playbook (Senra, 22 Nov 2026; B)
1. In Claude Code: "Find all implicit state machines in this code base… and make them explicit."
2. "Now make a TLA model for it… You will find a thousand bugs" ("a thousand" is rhetorical).
3. Run a security scanner ("Vercel made a great tool called DeepSec").
4. Against "formal verification methods, maybe unit tests, maybe production traffic, whatever you have", rebuild a net-new codebase in a safer language such as Rust.
Plus: "most of the work ends up becoming… verification engineering, which is like creating acceptance tests"; "Code review is basically our human-run formal verification, shitty version of it."

## Corrections (summary sites got these wrong)

- "PRs merge 10–100x faster" → it is a merge **rate**, hedged with "I don't know".
- "$2,000 for the weekend rewrite" (AGI Hunt) → the $2,000 is about a hypothetical database-layer rewrite.
- "All production code rewritten within a year" (BigGo / fluf.io) → a global cybersecurity prediction, "6 to 12 months", not a Shopify plan.
Always cite the transcript, not summaries.

## Cost

- No engineering cost data. The $2,000 figure is illustrative only.

## Pitfalls and fixes

- **"Slop grenades"**: "the failure case now of lazy work is not lack of output, it's actually over output"; agent-made PRs the author did not read, pushed onto colleagues for review (Knowledge Project transcript, B; [fs.blog note](https://fs.blog/slop-grenade/)).
- State management "remains… the hardest to get right, which people do by hand and then vibe the rest around it" (Knowledge Project transcript, B as his opinion).
- Infra: laptops saturate at 3–4 agent workflows → per-session remote environments (B). CI, merge queues and build cache had to scale ~10x (B).

## Our assessment

**Credibility.** Low for numbers (CEO podcast estimates, a self-declared "figurative" rewrite, no engineering write-up). Higher for the *ideas* (verification engineering, byte-for-byte differential cutover, implicit-state-machine extraction) and for the infra posts, which are first-party engineering. Secondary summaries were demonstrably distorted.

**Conflicts of interest.** Moderate: CEO talking about his own company at a vendor conference (Vercel) and on podcasts; Cursor speaking about its customer.

**Transferable to a 3M-line multi-service Java modernization.**
- **Byte-for-byte / differential comparison against the legacy system** as the cutover gate is the key transferable idea (applies to rendering, API responses, batch outputs).
- "Make implicit state machines explicit → model-check → rebuild against the model" is a plausible, testable step for stateful Java services; we should run it as a lab experiment before trusting it (grade it A only after we do).
- Infra lessons are directly transferable: provision per-agent environments; expect CI, merge queue and cache load to grow ~10x.
- Guard against slop grenades: require authors to attest they read agent PRs; cap PR size.

## Usable for

- **Book:** Ch 1 (the "rewrite everything" rhetoric); Ch 4 (state-machine extraction, TLA+); Ch 8 (CI scaling, per-agent environments); Ch 9 (byte-for-byte differential cutover); Ch 10 (slop grenades); Ch 13 ("verification engineer" role).
- **Posts:** "What Lütke actually said (and what the summaries made up)"; "Slop grenades: when the bottleneck becomes reading"; "Verification engineering: the job title of 2027?"
