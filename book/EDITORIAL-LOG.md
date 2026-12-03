# Editorial log

## Pass 1, chapters 08–14 (2026-12-03)

Word counts exclude Sources (the basis used in `EDITORIAL-GUIDE.md`). Mermaid blocks were not changed. Every `[AUTHOR NOTE]` and `[LAB TODO]` was kept (counts unchanged in every chapter). Every chapter header now reads `<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->`. Cross-references: the first mention of each other chapter now carries its title, checked against `book/README.md`.

### Ch 08. The infrastructure bottleneck: 6,561 → 6,489

- **Main cuts:** the Bazel vendor list in 8.3 is now one paragraph; the Linear CI detail in 8.1 is condensed; the KB-0002 framing in 8.7 is tightened.
- **Cross-references:** first mentions of Ch 6, 7 and 13 now carry titles.
- **Terminology and factual fixes:** "token spend per merged change" is now "tokens per verified change". No factual conflicts with the review were found.
- **Sources:** removed Gradle "Configuration cache", which was not cited.
- **Open issues:**
  - The chapter is still above the 6,000-word aim. The next cut would come from 8.7, where "concepts already exist" and "corrections" overlap.
  - Octoverse's "about 110 million agent-started PRs in September" is not in the review. Verify it against Octoverse.
  - Several sources are still marked "not re-checked": Bazel, Buildbarn, Cargo GC, BuildBuddy, mbx and cargo-hauler.

### Ch 09. Verification and equivalence: 8,101 → 6,992 (target ≤ 7,000 met)

- **Main cuts:**
  - 9.4 (characterization tests) now points to Ch 4 for the procedure and keeps two gate rules: no flaky tests, and generated tests must pass on legacy first.
  - 9.7 (translation validation) is condensed to the per-unit certificate.
  - 9.9 keeps the ImpossibleBench evidence as one "protect the oracle" paragraph that points to Ch 6. The LessWrong audit is dropped here.
  - 9.11 (LLM-judged equivalence) is condensed.
  - 9.12 (formal methods) keeps AWS TLA+, Kiro and Verus in one line each. It now uses Ch 4's decision rule for formal models instead of a second, different rule.
  - The 9.14 per-tier table is replaced by a short per-tier list.
  - The Bun and GitHub case detail in 9.1 is cut to one number each, with a pointer to Ch 2.
  - Smaller trims across 9.1–9.10.
- **Core kept:** the ladder (table and figure), equivalence contract, dual-run mechanics and decision rule, write-path patterns, three-level Oracle→PostgreSQL reconciliation, mutation analysis, the held-out procedure and its failure mode, the re-test and TRACTOR findings, the meta-gate, and the YAML plan template.
- **Cross-references:** added titled first mentions for Ch 2, 4, 6, 10 and 11. The ladder table now points rungs 6–8 to Ch 4.
- **Factual corrections:**
  - Removed the claim that TRACTOR's tests were "held out from the performers" or "held-out batteries by design". The review does not support it. The text now says an independent evaluator scored the teams with its own battery.
- **Terminology fixes:**
  - "DAO rewrite" is now "DAO re-implementation", and "rewritten pricing calculation" is now "reimplemented". Rewrite now means cross-language only.
  - "ticket" is now "the work unit's notes".
  - Shadow traffic is now defined as the production-traffic form of dual-run.
- **Added:** a paragraph explaining that Ch 9's verification tiers (1–3) are separate from Ch 10's attention tiers (0–3).
- **Sources:** removed ApprovalTests, the LessWrong ImpossibleBench audit and the Verus project page, which are no longer cited. Lütke's playbook is now linked to the Senra transcript.
- **Open issues:**
  - **Ch 04 and Ch 09 thresholds conflict.** Ch 4's readiness gate says mutation ≥ 70% (≥ 85% for money), held-out ≥ 15–20%. Ch 9 says mutation 60/75/85% by tier and held-out 20–30% (25% at tier 2, 30% at tier 3). Ch 9 is the home for both topics, and Ch 11, 12 and 14 now follow Ch 9. Ch 4 needs reconciling. That file belongs to the 00–07 editor or the author.
  - The verification tiers and attention tiers use two numbering scales. Consider unifying them.
  - Kiro's "235 theorems, 97,938 test cases" were cut in the trim and could be restored in Ch 4 if wanted.

### Ch 10. Humans in the loop: 5,313 → 5,214

- **Main cuts:**
  - The Gas Town fences story is cut to one sentence with a pointer to Ch 7.
  - The ImpossibleBench paragraph is cut to one sentence with a pointer to Ch 6.
  - The Kiro and spec-hacking item in 10.5 is cut to one sentence with a pointer to Ch 4 and Ch 9 rung 8.
  - The Google JUnit item keeps the review-bottleneck quote and points to Ch 2.
- **Cross-references:** titled first mentions for Ch 2, 4, 5, 6, 7, 9 and 11. "Chapter 5's interface owner" is reworded so the title fits.
- **Terminology:** "Rewriting a DAO implementation" is now "Re-implementing a DAO".
- **Sources:** removed the LessWrong audit, Kiro and arXiv 2605.30914, which are no longer cited.
- **Open issues:**
  - Faros "PR size +71.8% (2026)" and "agents open 13–14% of PRs" are not in the review. Verify them against the Faros posts.
  - Figure numbering differs between chapters ("Figure 10.1" here, "Figure 8-1" in Ch 8).
  - The OpenAI harness-engineering post is graded C here, for a claim not checked in full text, and B in Ch 13 and Ch 14.

### Ch 11. Cutover and risk: 4,989 → 4,690

- **Main cuts:**
  - The 11.2 case list is replaced by one paragraph per migration type, with a pointer to Ch 2.
  - The 11.3 Scientist/Diffy mechanics are cut to a pointer to Ch 9. The chapter keeps cutover staging, as the guide requires.
  - The 11.4 tool list and the canonical-form and snapshot steps now point to Ch 9. The live-system steps stay: watermark reconciliation, business invariants, gate and reverse replication.
  - The noise note is shortened.
- **Cross-references:** titled first mentions for Ch 2, 9 and 10.
- **Factual and consistency corrections:**
  - The cross-language rewrite gate said "mutation ≥ 80%, held-out ≥ 10%". It now follows Ch 9's tier-3 floor: mutation ≥ 85%, held-out about 30%.
  - The shadow exit criterion now cites Ch 9's dual-run rule.
- **Terminology:** "service rewrite" is now "whole-service replacement". The chardet case is now described as "reimplemented".
- **Sources:**
  - Removed Google DVT, AWS DMS, GitHub "Move Fast", Google arXiv 2504.09691, Microsoft Command Line, the Opendiffy fork, Ronacher's "Theseus" and OSNews, which are no longer cited.
  - Debian-vote and LWN are now cited inline on the Debian/Boost line.
- **Open issues:** Ronacher's "Theseus" and the OSNews "license washing" piece may be worth citing inline in 11.7 if the author wants them back.

### Ch 12. The economics: 4,615 → 4,485

- **Main cuts:**
  - The token-bill breakdown (14:1, cache rates, 4×/15×/7×) is cut to a summary that points to Ch 7.
  - The per-line rate table is now one sentence, with the numbers kept and attributed to Ch 7.
  - The Epoch and Yegge price discussion is condensed.
  - The METR paragraph is cut to one sentence with a pointer to Ch 10.
  - 12.4 now defines cost per verified change as the all-in, dollar companion of Ch 7's tokens per verified change. The "tokens per merged change" phrasing and the SWE-bench Pro V2 aside are dropped.
- **Cross-references:** titled first mentions for Ch 7, 8, 9, 10, 13 and 14.
- **Factual corrections:**
  - "Faros telemetry shows review time rising faster than throughput (+98% PRs vs +91% review time)" contradicted its own numbers. It now says review time rose almost in step in 2025, then far outran throughput (+441.5% by April 2026).
  - "Anthropic peaked at 25×" is now "saw 25× in six months".
  - "Three companion ratios" is now "four companion metrics", matching the table.
  - The wave pay-off oracle threshold "≥ 80% mutants" now follows Ch 9's tier floors.
- **Sources:** removed Anthropic's multi-agent research post, METR Feb 2026 and SWE-bench Pro V2, which are no longer cited here. All three are still cited in Ch 7, 10 and 14.
- **Open issues:** "Claude Code daily average $6 before mid-April 2026" is still C, with the earlier version of the page not retrieved.

### Ch 13. Organizing the team: 4,084 → 3,825

- **Main cuts:**
  - The agent-seat evidence list (Bun, C compiler, Gas Town roles) is cut to a pointer to Ch 5. Yegge's seats and Cursor's integrator are kept.
  - The 13.6 forecast table (Yegge, Lütke, Amodei, Hunt) is reduced to Yegge's adaptation line, as the guide requires. The full forecast discussion moved to Ch 14.
  - Fences and oscillation now point to Ch 7. Faros and DORA now point to Ch 10. Comprehension now points to Ch 10. Provenance now points to Ch 11.
  - The Shopify adoption shares are condensed with a pointer to Ch 2.
- **Cross-references:** titled first mentions for Ch 2, 5, 6, 7, 8, 10, 11, 12 and 14.
- **Factual corrections:** the Shopify April 2025 memo was graded "B via relay, not re-fetched". It is now C (press relays), because the review says the memo is only relayed.
- **Terminology:** "licence laundering by rewrite" is now "by LLM reimplementation".
- **Sources:**
  - Removed Gas Town page, Bun, Anthropic skills RCT, Faros April 2026, DORA, CFR/Amodei, Greenblatt, The Register and FSFE, which are no longer cited here. CFR, Greenblatt and The Register moved to Ch 14.
  - The C-compiler `pkill` example is now linked.
- **Open issues:** the chapter is below the 4,000-word aim. It was not padded.

### Ch 14. When the harness dissolves into the model: 4,210 → 4,529

- **Added:** a short subsection in 14.5, "The forecasts, read for planning", because Ch 14 is the home for what the predictions mean for the future. It covers Amodei, Hunt, Lütke and Yegge, each graded "B quote, D forecast" (Hunt "C relay, D forecast"), with a pointer to Ch 2 for the scoring.
- **Cross-references:** titled first mentions for Ch 2, 4, 8, 9, 12 and 13.
- **Factual and consistency corrections:**
  - The "one sentence" candidate threshold "≥ 80% mutation" is now Ch 9's tier-3 floor (≥ 85%).
  - The Q1 exit criterion now follows Ch 9's tier floors.
  - "B quotes, D as forecasts" is now "B quote, D forecast".
  - "Every credible rewrite" is now "every credible cross-language rewrite".
- **Sources:**
  - Bun, GitHub, Cursor, the re-test and the Anthropic CI article were listed but not linked inline. They are now linked in the 14.5 table.
  - Added CFR, Greenblatt and The Register.
- **Open issues:** the author should review the new "Planning reading" column (D).

### Cross-cutting issues for the author

- The citation format is inconsistent. Ch 8, 9, 12, 13 and 14 use `([source](url); B)`. Ch 10 and 11 use `([B](url))`, as in the writing brief. This pass did not normalize it.
- Ch 4 (outside this range) should be checked against Ch 9's mutation and held-out thresholds (see Ch 09 above).
- `book/README.md` word counts and status were not updated by this pass.

## Pass 1, chapters 00–07 (2026-12-03)

Word counts exclude Sources and are `wc -w` counts, so table pipes count as words. Mermaid blocks were not changed. Every `[AUTHOR NOTE]` and `[LAB TODO]` was kept; counts match `book/README.md`. Every header now reads `<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->`. Cross-references: the first mention of each other chapter now reads "Chapter N, *Title*", checked against `book/README.md`. A script checked that every Sources entry is cited in the body and that every inline link appears in Sources. Citation format: the chapters already used `([B](url))` throughout, sometimes with a qualifier inside the link text (e.g. `[B, abstract only]`). Those formats were left as they were. The phrase "the reader's earlier notes" (KB-0001/0003) is now "the working notes behind this book". The bare "(KB-0002)" in Ch 5 is removed.

### Preface: 1,451 → 1,552

- **Additions:** The Part list now names each chapter with its title, which provides every first-mention cross-reference. Added a fifth grading rule: proposed thresholds are D.
- **Factual corrections:** The thesis paragraph said the two ports "each moved roughly 500,000 to 800,000 lines in weeks for low six figures". It now gives the review's figures: Bun ported 535,496 lines of Zig in 11 days to merge for about $165k; GitHub took about 14.5 weeks for about $120k; each produced about 800k lines of Rust; both are self-reported.
- **Open issues:** The Preface refers to an "Appendix B" for lab results, and Ch 5 refers to an "Appendix A" for a full work-unit template. Neither appendix is in the README chapter list.

### Ch 01. The legacy wall: 6,310 → 6,115

- **Main cuts:**
  - The 1.5 per-line token cost table is cut to two sentences: $0.14–0.31 per line and about $0.7–1.6M for 5M lines (D), pointing to Ch 7 and Ch 12.
  - The Diffy/Scientist mechanics in the 1.3 fix are now one sentence pointing to Ch 9.
  - Faros and DORA in 1.6 are now one sentence pointing to Ch 10.
  - The METR RCT in 1.8 is now two sentences pointing to Ch 10.
  - The Microsoft timeline in Gen 4 is now one sentence pointing to Ch 2.
  - The Wakefield survey paragraph is condensed.
- **Cross-reference fixes:**
  - "Chapters 6 and 13 return to this" (simplification capacity) is now Ch 5 (janitor roles) and Ch 13 (observability).
  - Overclaiming and governance now point to Ch 6 and 7, not Ch 5 and 6.
  - The oracle item now points to Ch 4, 6 and 9.
- **Terminology:** "parallel run" and "parallel-run swamp" are now "dual-run".
- **Factual corrections:**
  - The re-test is now "all eleven re-testable" translators.
  - Added a bullet to the 1.9 rule: OS ≥ 60% only makes a slice a rewrite *candidate*. A cross-language rewrite must meet Ch 9's tier-3 mutation floor (85%) before generation starts. This resolves a conflict with Ch 9 without editing the Mermaid diagram.
- **Sources:** removed Syzygy and the METR Feb 2026 uplift update, which are no longer cited.
- **Open issues:**
  - The chapter is slightly above the 6,000-word aim.
  - The OC/OS thresholds in Figure 1-2 are D and uncalibrated, as before.

### Ch 02. The field so far: 7,329 → 6,487 (target ≤ 6,500 met)

- **Main cuts:** Table 2-1, the Shopify table, Table 2-2 (predictions) and Table 2-3 (analogues) are all kept. The prose cuts are:
  - Case prose that repeated Table 2-1 numbers: Google, Amazon, Bun, GitHub, OpenAI, Wiz/Stripe, Nubank/Uber/Stripe.
  - 2.5 (factory demonstrations) is reduced to evidence-relevant facts, with the architecture lessons pointing to Ch 5 and the governance lessons to Ch 7.
  - The Hunt paragraph is cut to a pointer to Table 2-2.
  - The re-test is cut to its key numbers, pointing to Ch 9.
  - The benchmarks paragraph and the failure-mode paragraphs are condensed.
- **Cross-references:** added titled first mentions for Ch 1, 5, 7, 9, 12 and 14.
- **Evidence grades:** every forecast in Table 2-2 is now "B quote, D forecast". Hunt is "C relay of the post, D forecast", and METR is "B data, D as extrapolation". The decision-rule thresholds are marked D.
- **Factual corrections:**
  - TRACTOR "150 held-out tests" is now "150 Battery 01 tests", and the oracle column says "evaluator-run test batteries". "Held-out" is not supported by the review, and this matches the Ch 9 editor's change.
  - GitHub's date is now Sep 2026.
  - Bun's merge window (3–14 May) and v1.4.0 (about 3 months later) were added from the verified notes.
  - Yegge's "rebuilt his factory twice in a year" is not supported. It now says he moved to Gas City and later built a new factory from the ground up, and adds his quote "had other problems, too".
  - Hunt's North Star now reads "1 million lines of code", as quoted.
- **Sources:** all are still cited. AWS Transform now has an inline link in its table row.
- **Open issues:** The "third-party reviewer" claim that Google's JUnit migration saved no end-to-end time has no link (C, unconfirmed). Either source it or cut it.

### Ch 03. Mapping the territory: 5,151 → 5,226

- **Main changes:**
  - The single-writer evidence in 3.7 is condensed to the C-compiler and Microsoft sentences, pointing to Ch 5 (the home for work units).
  - Added a short terminology note: a *slice* is a unit of migration and cutover, and a factory breaks it into *work units*.
  - The GCC-oracle fix now points to Ch 5.
  - The dead-code rule thresholds are marked as proposals (D).
- **Cross-references:** added titled first mentions for Ch 2, 4, 5, 8 and 14.
- **Factual corrections:** none were needed.
- **Sources:** removed Cognition "Multi-Agents: What's Actually Working", which is no longer cited.
- **Open issues:** none new.

### Ch 04. Recovering intent: 5,330 → 5,371

- **Main changes:**
  - **The readiness-gate thresholds now defer to Ch 9.** Mutation floors are Ch 9's per-tier floors (60/75/85% in this draft). The held-out share is Ch 9's tier share (25% at tier 2, 30% at tier 3), not 15–20%. The ≥ 70% mutation floor is gone. The manifest example now has `risk_tier: 2`, and the comments are updated.
  - The Diffy/Scientist dual-run mechanics, the Meta ACH mutant counts and the re-test detail are each cut to a pointer to Ch 9.
  - The ImpossibleBench exit now points to Ch 6.
  - "Entry ticket" is now "condition of entry", to avoid "ticket".
- **Cross-references:** added titled first mentions for Ch 3, 6, 9, 10 and 11.
- **Sources:** removed the Diffy README, GitHub Scientist and Meta ACH, which are no longer cited.
- **Open issues:**
  - The AWS "35-step trace" detail and Kiro's 26 functions / 2 bounded / 6 partial results are not in the review. Check them against the research notes.
  - The Ch 9 editor notes that Kiro's "235 theorems" detail could move here.

### Ch 05. Factory architecture: 5,922 → 5,838

- **Main cuts:**
  - The Cursor browser output paragraph now points to Ch 2.
  - The Meta, Brex and Airbnb case detail in 5.6 is now one number each.
  - 5.8 (harness half-life) is cut to two sentences pointing to Ch 14. The long-lived versus short-lived layering is kept.
- **Terminology:**
  - "One writer per slice" is now "one writer per work unit", in 5.1, the 5.4 heading and the key takeaways.
  - "Two slices that fail together" is now "two work units".
- **Cross-reference fixes:** the equivalence tester's "oracle strong enough" now points to Ch 4 and Ch 9, not Ch 6. Added titled first mentions for Ch 2, 4, 6, 7, 8, 9 and 14.
- **Factual corrections:** The Gas Town quote now includes Yegge's "it had other problems, too", per the review.
- **Sources:** removed AgentModernize and Willison's Cursor notes, which are no longer cited.
- **Open issues:** "Appendix A carries the full version" of the work-unit template refers to an appendix that does not exist.

### Ch 06. Control signals: 5,018 → 5,061

- **Main changes:**
  - **The 6.5 risk-tier table now uses Ch 10's attention tiers 0–3** (Mechanical; Local logic; Contracts and interfaces; Security, money, data loss, with oracle and spec changes) and cites Ch 9's mutation and held-out floors instead of its own. Previously, money and security sat at tier 2 with a 75% floor, which conflicted with Ch 9 and Ch 10.
  - The re-test detail is cut to one sentence pointing to Ch 9.
  - Held-out sizing and refresh, and the mutation procedure, now point to Ch 9.
  - The "reader's earlier notes" ladder sentence is now a pointer to Ch 9.
- **Cross-references:** added titled first mentions for Ch 5, 7, 9 and 10.
- **Sources:** all are still cited.
- **Open issues:**
  - Ch 9's verification tiers 1–3 and Ch 10's attention tiers 0–3 still use different scales. Ch 6 follows Ch 10 for tier names and Ch 9 for floors. Consider unifying them.
  - Ch 9's tier 1 includes framework bumps and build-file migrations, which Ch 10 calls tier 0.

### Ch 07. Coordination economics: 4,985 → 4,866

- **Main cuts:**
  - The pace-gate section (five rules) is cut to one paragraph per the canonical-home table. It keeps the Little's-law reasoning and Ch 10's 0.8× capacity and two-day queue figures, and points to Ch 10. It also keeps the scope-gate point and observer agents, pointing to Ch 13.
  - The Faros, Lütke "over output" and Google throttle paragraph is cut to one sentence with the 441.5% figure, pointing to Ch 10.
- **Evidence grades:** Yegge's inference-cost claim is now "B quote, D forecast".
- **Factual corrections:**
  - Bun's dates are now May–Jul 2026.
  - "Bun's release came months after" is now "first Rust release about three months after", per the verified notes.
- **Cross-references:** added titled first mentions for Ch 5, 6, 8, 9, 10, 12 and 13.
- **Sources:** removed Faros 2025, Faros Sep 2026, the Google arXiv 2501.06972 and the Knowledge Project transcript, which are no longer cited.
- **Open issues:** The 7.6 worked token estimate partly overlaps Ch 12's template. Keep it token-only, or move it.
