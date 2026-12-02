# Open Problems, Controversies, and Future Directions of AI Software Factories / Legacy Modernization (as of 2 Dec 2026)

Evidence grades: **B** = primary public source; **C** = secondary relay (press, blog summary, search-result digest); **D** = speculation/prediction (even from a primary speaker; speaker named).
Method note: Gathered on 2026-12-02 through web search and selective fetches. fortune.com and arize.com were blocked by this session's network policy, so claims from them are graded C from secondary coverage. Items marked "[not re-fetched]" are well-known primary documents cited from the researcher's background knowledge. Their URLs are standard but were not re-opened in this session, so confirm the exact wording before quoting.

---

## Q1. Will "rewrite everything with AI" happen, and how fast? (predictions vs. evidence)

### Takeaway
The headline predictions from 2025 (90% of code AI-written within 3–6 months; eliminating all C/C++ at Microsoft by 2030) were either walked back or came true only in narrow, self-reported settings (some Anthropic teams, Claude Code itself, about half of Shopify PRs). Industry-wide evidence through late 2026 shows higher throughput alongside higher instability, quality and security debt, and a "review burden" problem ("slop grenades"). The honest trajectory is fast adoption, slow trust: wholesale AI rewrites are still research or bounded programs (DARPA TRACTOR, Microsoft's research team), not general practice.

### Cited Findings
**Microsoft: "eliminate every line of C/C++ by 2030"**
- Dec 2025: Galen Hunt, a Microsoft Distinguished Engineer, posted a LinkedIn job listing stating a goal to "eliminate every line of C and C++ from Microsoft by 2030" using AI plus algorithms. The press relayed it as roughly "1 million lines per engineer per month" and as a plan to replace about 1B lines with Rust. [D, Hunt; relayed C] — [Windows Central](https://www.windowscentral.com/microsoft/windows-11/my-goal-is-to-eliminate-every-line-of-c-and-c-from-microsoft-by-2030-microsoft-bets-on-ai-to-finally-modernize-windows); [The New Stack](https://thenewstack.io/microsofts-bold-goal-replace-1b-lines-of-c-c-with-rust/); [Thurrott](https://www.thurrott.com/dev/330980/microsoft-to-replace-all...)
- About 23–24 Dec 2025: after backlash, Hunt edited the post to say "Windows is *NOT* being rewritten in Rust with AI." He called his team's work a research project to build technology that makes language-to-language migration possible, and described the coverage as "speculative reading between the lines." [C] — [TechRadar](https://www.techradar.com/computing/cloud-computing/microsoft-engineer-clarifies-speculation-around-plans-to-eliminate-c-c-languages-by-2030); [The Register, 24 Dec 2025](https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration); [InfoWorld](https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html); [Slashdot](https://tech.slashdot.org/story/25/12/24/1819240/microsoft-says-its-not-planning-to-use-ai-to-rewrite-windows-from-c-to-rust)
- Coverage stayed split after the clarification. Some outlets kept the "Microsoft plans to eliminate C/C++ by 2030" framing. [C] — [Nasdaq relay](https://www.nasdaq.com/articles/microsoft-plans-eliminate-c-and-c-code-favor-rust-2030)

**Dario Amodei (Anthropic): "90% of code written by AI"**
- Mar 2025, Council on Foreign Relations: predicted that in 3–6 months AI would write 90% of all code, and in about 12 months "essentially all" code. [D, Amodei; relayed C] — [ITPro](https://www.itpro.com/technology/artificial-intelligence/anthropic-ceo-dario-amodei-ai-generated-code); [Entrepreneur](https://www.entrepreneur.com/business-news/anthropic-ceo-predicts-ai-will-take-over-coding-in-12-months/488533)
- Outcome debate: Redwood Research (Ryan Greenblatt) estimated that some Anthropic teams have about 90% of merged lines AI-written, but the company-wide figure is closer to 50%. [C/B analysis] — [Redwood blog](https://blog.redwoodresearch.org/p/is-90-of-code-at-anthropic-being?open=false) / [LessWrong](https://www.lesswrong.com/posts/prSnGGAgfWtZexYLp/is-90-of-code-at-anthropic-being-written-by-ais)
- Later, on a Salesforce/Benioff panel, Amodei claimed about 90% "on many teams… not uniformly." In Jan 2026 an Anthropic spokesperson told Fortune the company-wide figure was 70–90%, with about 90% of Claude Code's own code written by Claude Code. [C, self-reported, unaudited] — [AOL/BI relay](https://www.aol.com/articles/anthropic-ceo-says-90-code-030401205.html); [Futurism](https://futurism.com/six-months-anthropic-coding)
- Skeptical scorekeeping: Daring Fireball "Claim Chowder" (13 Mar 2026). [C] — [Daring Fireball](https://daringfireball.net/linked/2026/03/13/amodei-ai-code-claim-chowder)
- Interpretation caveat: lines of code are not work. Commentators argue that most of the effort lives in the remaining 10% (specification, review, integration). [C] — [Futurism](https://futurism.com/six-months-anthropic-coding)

**Tobi Lütke / Shopify**
- 7 Apr 2025 memo (posted publicly): "reflexive AI usage is now a baseline expectation." Teams must show why AI can't do a job before asking for headcount. Lütke cited "translations, large scale refactors" as 100x examples. [B via relay C] — [Fortune, 8 Apr 2025](https://fortune.com/2025/04/08/shopify-ceo-ai-automation-no-new-hires-tech-jobs/); [Slator](https://slator.com/in-internal-memo-shopify-ceo-says-ai-has-already-sped-up-translations-100x/)
- 15 Sep 2026, *The Knowledge Project* podcast (Shane Parrish): Lütke described "slop grenades," meaning unreviewed AI output handed to colleagues that shifts quality-control burden onto them. He said "the failure case now of lazy work is not lack of output." He credited Harry Brundage with the term. He also said Shopify's internal agent "River" produces a large share of production-code PRs, "possibly as much as half." [C] — [Fortune, 17 Sep 2026](https://fortune.com/2026/09/17/shopify-tobias-lutke-ai-slop-grenades/) (not fetchable here); [IBTimes](https://www.ibtimes.co.uk/shopify-ceo-warns-ai-generated-workslop-1824361); [Futurism](https://futurism.com/artificial-intelligence/shopify-ceo-ai-workplace-staff-horrified-backfire); [tech.co explainer](https://tech.co/news/what-is-slop-grenade)
- **The specific "6–12 months" Lütke rewrite claim named in the brief was NOT found** in the searches run (see Gaps).

**Andrej Karpathy: "decade of agents"**
- 17 Oct 2025, Dwarkesh Podcast "AGI is still a decade away": it is "the decade of agents," not the year. Current agents (Claude Code, Codex) are useful daily but "just don't work" yet for autonomous employee-level tasks, lacking continual learning, multimodality, and computer use. On industry hype: "It's slop." He warned of "mountains of slop accumulating across software" and more vulnerabilities. [B for the statement; D for the timeline] — [Dwarkesh transcript](https://dwarkesh.com/p/andrej-karpathy); [Simon Willison, 18 Oct 2025](https://simonwillison.net/2025/Oct/18/agi-is-still-a-decade-away/); [Fortune relay](https://fortune.com/2025/10/21/andrej-karpathy-openai-ai-bubble-pop-dwarkesh-patel-interview)
- Zvi Mowshowitz's critique/commentary of the interview. [C] — [Zvi](https://thezvi.substack.com/p/on-dwarkesh-patels-podcast-with-andrej)

**Steve Yegge**
- Gas Town, an open-source orchestrator for fleets of coding agents, was released 1 Jan 2026. Yegge's own rules warn most developers not to use it. He argues the industry is moving toward running businesses with fleets of agents and that almost no organization is ready. [C] — [SE Daily episode, 12 Feb 2026](https://softwareengineeringdaily.com/2026/02/12/gas-town-beads-and-the-rise-of-agentic-development-with-steve-yegge/) ([transcript](https://softwareengineeringdaily.com/wp-content/uploads/2026/02/SED1908-Steve-Yegge.txt)); [O'Reilly Radar, "Steve Yegge wants you to stop looking at your code"](https://www.oreilly.com/radar/steve-yegge-wants-you-to-stop-looking-at-your-code/); [Pragmatic Engineer, "eight levels of AI adoption"](https://newsletter.pragmaticengineer.com/i/187563524/3-eight-levels-of-ai-adoption); [Maggie Appleton on Gas Town](https://maggieappleton.com/gastown); [benn.substack](https://benn.substack.com/p/gas-town)
- Simon Willison reported in Aug 2026 that Gas Town "fell apart" or "burned down" after model behavior changed (an Opus 4.7 "tic"). This is evidence that orchestration harnesses are brittle to model upgrades. [C; worth verifying exact wording] — [Simon Willison, 4 Aug 2026](https://simonwillison.net/2026/Aug/4/)
- An 18-month industry hiring freeze is mentioned in Yegge talk relays. **The specific "18–24 months for organizations to adapt" claim was not located in a primary source** (see Gaps). [C] — [IT Revolution video](https://videos.itrevolution.com/watch/1184927954); [Willison tag page](https://simonwillison.net/tags/steve-yegge)

**Bounded, real-world programs (evidence that rewrites are happening, but carefully)**
- DARPA TRACTOR (Translating All C to Rust) has run since about mid-2025. MIT Lincoln Laboratory is the independent T&E organization and releases a benchmark battery roughly every six months; an arXiv paper, "TRACTOR Benchmark for Evaluating C to Rust Translators," appeared in 2026. [B] — [DARPA](https://www.darpa.mil/research/programs/translating-all-c-to-rust); [MIT LL TRACTOR](https://www.ll.mit.edu/tractor); [arXiv 2609.25121](https://arxiv.org/pdf/2609.25121)
- NDSS 2026 keynote (Dan Wallach): "too early to declare anybody 'winning' or 'losing'." He framed the real bar as convincing a team to abandon its old C code for the new Rust, which is a trust problem, not a translation problem. [B] — [NDSS 2026 keynote PDF](https://www.ndss-symposium.org/wp-content/uploads/NDSS-2026-Keynote-DWallach.pdf)
- Intel (24 Aug 2026): an LLM-based C-to-Rust translator with a test-based equivalence gate keeps hybrid output only if it passes all tests. [B, per search digest] — [Intel blog](https://www.intel.com/content/www/us/en/security/security-practices/blogs/ideas-for-tractor.html)
- UC Berkeley-led ForCLift pairs formal semantics of C and Rust with LLM synthesis. [C] — [UW–Madison news, 15 Jul 2025](https://www.cs.wisc.edu/2025/07/15/translating-legacy-code-for-a-safer-future)

### Inferences
- The predictions follow a pattern: an aggressive CEO or executive claim, then a narrowed restatement ("many teams," "research project," "not Windows"). Treat executive percentages as D-grade until audited.
- The share of AI-authored code has risen a lot (plausibly 50–90% at AI-forward firms by 2026). The binding constraint has moved to review, verification, and organizational absorption, as the "slop grenades" episode shows. "Rewrite everything" is gated by trust in equivalence, not by generation capacity.
- Expect wholesale rewrites first where oracles exist (tests, differential execution, memory-safety mandates with government funding), and last in under-specified business systems.

### Gaps
- No primary source found for a Lütke "6–12 months" rewrite prediction. It may be a misattribution, or from an X post or podcast not indexed. Do not cite it without a primary source.
- No primary source found for Yegge's "18–24 months" organizational-adaptation figure.
- TRACTOR's quantitative 2026 benchmark results were not retrieved.
- Stanford AI Index 2026 figures were not retrieved in this session.

---

## Q2. Harness absorption: what gets absorbed into models, and what remains

### Takeaway
There is a consistent history of scaffolding being internalized: prompt tricks became instruction tuning, chain-of-thought became reasoning models, RAG/repo maps became agentic search plus long context, tool-use scaffolds became native tool calling, planning and subagents became trained behaviors, and compaction became product features. Labs now delete scaffolding as models improve. However, 2026 measurements disagree about how much the harness still matters (anywhere from about 0.3% to about 15 points). The durable layers are the ones that encode the organization's truth and risk: verification oracles, spec ownership, execution infrastructure and sandboxes, permissions and governance, and human legibility.

### Cited Findings
**Foundational framing**
- Rich Sutton, "The Bitter Lesson" (13 Mar 2019): general methods that scale with compute beat human-knowledge-engineered methods in the long run. This is the root argument that hand-built agent scaffolds are temporary. [B, not re-fetched] — [incompleteideas.net](http://www.incompleteideas.net/IncIdeas/BitterLesson.html)
- Anthropic, "Building effective agents" (19 Dec 2024): favor simple, composable patterns (prompt chaining, routing, orchestrator-workers, evaluator-optimizer) over complex frameworks, and add complexity only when it demonstrably helps. [B, not re-fetched] — [anthropic.com](https://www.anthropic.com/research/building-effective-agents)
- "Context engineering" emerged as the 2025 successor term to prompt engineering. Lütke (June 2025) and Karpathy (June 2025) popularized it on X. Anthropic's "Effective context engineering for AI agents" (29 Sep 2025) covers compaction, structured note-taking, and sub-agent architectures as context-management tools. [B, not re-fetched] — [Anthropic engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Anthropic, "Effective harnesses for long-running agents" (Nov 2025): describes an initializer agent plus coding agent, progress files, and feature lists for multi-context-window work. These are long-horizon techniques that live in the harness today and are candidates for absorption tomorrow. [B, not re-fetched] — [Anthropic engineering](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)

**Evidence of absorption (2026)**
- Thariq Shihipar (Anthropic, Claude Code) said the team "recently deleted 80% of Claude Code's system prompt" as models improved. [C, relayed by Latent Space] — [Latent Space](https://www.latent.space/cp/212264237)
- Harness distillation: a research team trained a specialized harness's behavior into a model, removed the harness, and the resulting model beat the original model-plus-harness. The caveat is that the distilled model still ran inside a minimal loop with a single Bash tool, so the work narrows the harness rather than eliminating it. Unconstrained automatic harness evolution overfits. [C] — [O'Reilly Radar](https://www.oreilly.com/radar/?p=20067); [Arize, Sep 2026, "Are agent harnesses dying?"](https://arize.com/blog/agent-harness-distillation/) (not fetchable here; relayed via search)
- Counter-signal: Anthropic shipped new harness pieces (skills, hooks, subagents, and similar) at the same time others predicted harness shrinkage. Absorption removes old layers while new ones appear at the boundary. [C] — [O'Reilly Radar](https://www.oreilly.com/radar/?p=20067)
- "Hidden Technical Debt of AI Systems: Agent Harness" (8 May 2026) applies the Sculley et al. hidden-technical-debt argument to harness code. [C/B essay] — [leehanchung.github.io](https://leehanchung.github.io/blogs/2026/05/08/hidden-technical-debt-agent-harness/)
- Latent Space, "The attention interface": as capability is absorbed, the harness shifts toward human-facing concerns (permissions, identity, trust, legibility). [D/opinion] — [Latent Space](https://www.latent.space/p/attention-interface?open=false)

**Scaffold vs. model contribution (conflicting measurements)**
- "Stop Comparing LLM Agents Without Disclosing the Harness" (arXiv 2605.23950, May 2026): same model, harness-only change moved Terminal-Bench 2 pass@1 from 69.7% to 77.0%. Claude Opus 4.5 scored 45.9% on SWE-bench Pro under the standardized SEAL scaffold vs. 55.4% under Claude Code. Third-party monitoring finds up to about 15 points of scaffold-only variation on SWE-bench Verified. [B] — [arXiv 2605.23950](https://arxiv.org/pdf/2605.23950)
- "SWE-Bench Pro V2" (arXiv 2610.24206, Oct 2026): three open-weight models x three scaffolds on 642 tasks. Variance decomposition: task 32%, model 2.7%, scaffold 0.3%. The scaffold mainly changed tokens per solved task (e.g., Kimi K3 used 1.3M under Pi vs. 2.6M under mini-swe-agent). [B] — [arXiv 2610.24206](https://arxiv.org/pdf/2610.24206)
- "Coding Agents Have Converged" (arXiv 2609.17394): the SWE-bench leaderboard can no longer order its top entries. Repeat runs of the same model and scaffold vary by 13–116 instances. [B] — [arXiv 2609.17394](https://arxiv.org/pdf/2609.17394)
- "On Randomness in Agentic Evals" (arXiv 2602.07150): run-to-run noise is large enough to swamp scaffold differences. [B] — [arXiv 2602.07150](https://arxiv.org/html/2602.07150v1)
- "Position: Coding Benchmarks Are Misaligned with Agentic Software Engineering" (arXiv 2606.17799): cites 4–10 point swings for Opus 4.5 between standardized and custom scaffolds. [B] — [arXiv 2606.17799](https://arxiv.org/pdf/2606.17799)

**Absorption timeline (synthesis; dates approximate, tie to sources above where cited)**
| Technique (harness era) | Absorbed into | Status Dec 2026 |
|---|---|---|
| Prompt engineering / few-shot tricks (2020–23) | Instruction tuning, RLHF; "context engineering" (2025) | Largely absorbed |
| Chain-of-thought prompting (2022) | Reasoning models (o1 Sep 2024 onward; extended thinking) | Absorbed |
| RAG / repo maps / embeddings for code (2023–24) | Agentic grep/search plus long context in Claude Code/Codex | Mostly absorbed for code. Retrieval persists for enterprise knowledge. |
| Tool-use scaffolds (ReAct, JSON parsing) | Native tool calling, MCP | Absorbed |
| Explicit planners / todo lists | Model-native planning; todo tools now lightweight | Partially absorbed |
| Subagents / orchestration (2025) | Products (Claude Code subagents, Gas Town-style orchestrators) | In flux. Orchestrators are brittle across model versions (Gas Town). |
| Context compaction / memory | Product features (auto-compaction), memory tools | Moving into models and products |
| Long-horizon autonomy (progress files, initializer agents) | Training targets for frontier labs (METR time-horizon metric) | Still harness-heavy |

### Inferences
- The SWE-bench Pro V2 decomposition (scaffold 0.3% of variance) and the disclosure paper (+10 points from harness) are not necessarily contradictory. Mature, general scaffolds converge, but a vendor's co-trained harness (Claude Code with Claude) adds value because the model was trained on it. Absorption may mean "harness co-designed with and trained into the model" rather than "no harness."
- For a migration factory, the parts likely to persist are the ones that encode things a model cannot know or should not decide:
  1. **Verification oracles:** differential tests, golden I/O, property tests, formal equivalence. TRACTOR, Intel, and ForCLift all center on these.
  2. **Spec and intent ownership:** which legacy behaviors are bugs and which are contracts.
  3. **Execution infrastructure:** sandboxes, build/test farms, legacy runtimes and emulators.
  4. **Governance:** permissions, audit, provenance, licensing, change approval.
  5. **Human legibility and review-load management:** the "slop grenade" problem.
- Generic planning, decomposition, retrieval, and prompt templates are poor long-term investments. Invest in oracles and data.

### Gaps
- Original primary sources for the harness-distillation study (paper title/URL) were not retrieved; arize.com was blocked.
- No official OpenAI Codex harness-design post was fetched this session.
- The Thariq "deleted 80%" quote is second-hand via Latent Space; the original venue was not confirmed.

---

## Q3. Controversies

### Takeaway
The empirical record through 2026 supports both sides. AI raises throughput and, by 2026, plausibly individual speed. It is also associated with more delivery instability, more duplication and less refactoring, and persistent security weaknesses. The rewrite question (Spolsky) is reopened, not settled. The cost of writing the new system collapsed, but the cost of knowing what the old system does did not.

### Cited Findings
**Should you rewrite at all?**
- Joel Spolsky, "Things You Should Never Do, Part I" (6 Apr 2000): rewriting from scratch is "the single worst strategic mistake," because old code embeds bug fixes and hard-won knowledge (Netscape 6 is the cautionary tale). [B, not re-fetched] — [joelonsoftware.com](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/)
- Modern counterpoint (inference): AI lowers the cost of the rewrite, but Spolsky's argument is about lost tacit knowledge, which makes spec recovery and equivalence the central issue. Wallach's NDSS keynote frames TRACTOR the same way: adoption requires convincing teams to abandon old code. [B] — [NDSS 2026 keynote](https://www.ndss-symposium.org/wp-content/uploads/NDSS-2026-Keynote-DWallach.pdf)

**Delivery stability: DORA 2025**
- DORA "State of AI-assisted Software Development 2025" (released Sep 2025; survey 13 Jun–21 Jul 2025; about 5,000 respondents; about 90% use AI at work). AI adoption is now positively associated with throughput and product performance, reversing 2024. AI adoption is still associated with increased instability; teams are adapting for speed while their underlying systems have not evolved to safely manage AI-accelerated development. [B] — [DORA PDF](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf); [Google Cloud blog](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report); [dora.dev year in review](https://dora.dev/insights/dora-2025-year-in-review/); [InfoQ](https://www.infoq.com/news/2025/09/dora-state-of-ai-in-dev-2025)
- DORA 2024 for contrast: every 25% increase in AI adoption was associated with about -1.5% delivery throughput and -7.2% delivery stability. [C] — [TechTarget](https://www.techtarget.com/searchsoftwarequality/news/366631712/Google-DORA-Software-delivery-caught-up-to-AI-coding-tools); [RedMonk, 18 Dec 2025](https://redmonk.com/rstephens/2025/12/18/dora2025/)

**Code quality: GitClear (vendor research; note the conflict of interest)**
- GitClear 2025 report covered 211M changed lines (2020–2024). Duplicated blocks of 5 or more lines rose 8x in 2024, moved lines (a refactoring proxy) fell 39.9%, and 2024 was the first year copy/pasted lines exceeded moved lines. [B vendor] — [GitClear 2025](https://www.gitclear.com/ai_assistant_code_quality_2025_research); [DevClass, 20 Feb 2025](https://www.devclass.com/ai-ml/2025/02/20/ai-is-eroding-code-quality-states-new-in-depth-report/1626250); [TechCrunch](https://techcrunch.com/2025/02/21/report-ai-coding-assistants-arent-a-panacea)
- GitClear 2026 "The Maintainability Gap" (623M changes, 2023–2026): reported moved code fell from 21% of changed lines (2022) to 3.8% (2026). [C; figure via secondary coverage, verify in report] — [GitClear 2026](https://gitclear.com/the_ai_code_quality_maintainability_gap); [GitClear "Write-Only Mode"](https://www.gitclear.com/write_only_mode_ai_research); [The New Stack](https://thenewstack.io/ai-coding-duplication-rose/)
- Caveat: GitClear sells code-quality analytics, so these are not independent studies. [C] — [The New Stack commentary](https://thenewstack.io/whats-missing-with-ai-generated-code-refactoring)

**Security: Veracode**
- Veracode 2025 GenAI Code Security Report (30 Jul 2025; Oct 2025 update): 80 CWE-mapped tasks across more than 100 LLMs. AI code introduced vulnerabilities in 45% of cases. Java failure rate exceeded 70%; Python, C#, and JS ranged from 38% to 45%. XSS defenses failed in 86% of relevant samples, log injection in 88%. Security pass rates did not improve with newer or larger models even as syntax correctness improved. [B vendor] — [Veracode press release](https://www.veracode.com/press-release/ai-generated-code-poses-major-security-risks-in-nearly-half-of-all-development-tasks-veracode-research-reveals/); [Veracode report page](https://www.veracode.com/reports/2025-genai-code-security-report/); [Help Net Security](https://www.helpnetsecurity.com/2025/08/07/create-ai-code-security-risks/)

**Productivity: METR**
- METR RCT (10 Jul 2025): 16 experienced OSS developers, 246 tasks, early-2025 tools. With AI they were 19% slower, yet believed they were about 20% faster. [B] — [METR](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/); [arXiv 2507.09089](https://arxiv.org/pdf/2507.09089)
- METR follow-up (24 Feb 2026): returning developers showed an estimated 18% reduction in task time (CI -38% to +9%); new developers a 4% reduction (CI -15% to +9%). Both CIs include a slowdown. METR says its RCT methodology is becoming unreliable because developers decline to work without AI, which creates selection bias. [B] — [METR uplift update](https://metr.org/blog/2026-02-24-uplift-update/); [METR Feb 2026 progress report](https://metr.org/february-2026-progress-report.pdf)

**Slop and review burden**
- Karpathy (Oct 2025): "mountains of slop" risk. [B] — [Dwarkesh](https://dwarkesh.com/p/andrej-karpathy)
- Lütke (Sep 2026): "slop grenades," where AI output shifts review cost to colleagues. [C] — [IBTimes](https://www.ibtimes.co.uk/shopify-ceo-warns-ai-generated-workslop-1824361)

**Abstractions vs. explicit code for agents**
- This debate shows up in the Yegge-style "stop looking at your code" position (agents own the code; humans manage outcomes) [C] — [O'Reilly Radar](https://www.oreilly.com/radar/steve-yegge-wants-you-to-stop-looking-at-your-code/). GitClear's duplication data shows agents prefer duplication over abstraction, and the industry is split on whether that matters if agents maintain the code anyway. [inference]

**Deskilling and legal/licensing**
- No authoritative 2026 source was retrieved this session (see Gaps).

### Inferences
- The best-supported synthesis: AI amplifies the existing system (this is DORA's own framing). Factories with strong tests, platforms, and review discipline gain; those without them accumulate instability and debt faster.
- For legacy modernization specifically, AI-generated Java has the worst Veracode security failure rate, and Java is a common modernization target (COBOL to Java). Security scanning gates are mandatory.

### Gaps
- No 2026 Veracode follow-up or independent (non-vendor) longitudinal code-quality study was retrieved.
- Deskilling evidence (e.g., Anthropic's skill-formation RCT or Microsoft/CMU critical-thinking study) was not retrieved this session.
- Legal/licensing (copyright of AI-generated code, the GitHub Copilot litigation status, license contamination in translations) was not researched within the call budget.

---

## Q4. Open research problems

### Takeaway
The hard problems are now verification and organizational control, not generation. These are: equivalence at scale, recovering specs from legacy behavior, long-horizon reliability, benchmark validity, token cost, and how organizations absorb agent output without oscillating between over-constraint and overproduction.

### Cited Findings
- **Scalable equivalence verification:** TRACTOR approaches include test-gated hybrid translation (Intel) and formal semantics plus LLM synthesis (ForCLift). There are no declared winners as of NDSS 2026. [B] — [Intel](https://www.intel.com/content/www/us/en/security/security-practices/blogs/ideas-for-tractor.html); [NDSS keynote](https://www.ndss-symposium.org/wp-content/uploads/NDSS-2026-Keynote-DWallach.pdf); [MIT LL](https://www.ll.mit.edu/tractor)
- **Evaluation validity:** top SWE-bench entries are statistically indistinguishable, and benchmarks are misaligned with agentic software engineering. Factories cannot rely on public benchmarks to pick models. [B] — [arXiv 2609.17394](https://arxiv.org/pdf/2609.17394); [arXiv 2606.17799](https://arxiv.org/pdf/2606.17799); [arXiv 2602.07150](https://arxiv.org/html/2602.07150v1)
- **Cost:** the scaffold mainly changes tokens per solved task (about 2x difference). Cost efficiency, not solve rate, may be the main remaining scaffold lever. [B] — [arXiv 2610.24206](https://arxiv.org/pdf/2610.24206)
- **Productivity measurement:** RCT methodology breaks down once developers refuse to work without AI. [B] — [METR Feb 2026](https://metr.org/february-2026-progress-report.pdf)
- **Long-horizon reliability and harness brittleness:** Gas Town broke on a model change (Aug 2026). [C] — [Simon Willison](https://simonwillison.net/2026/Aug/4/). Karpathy says continual learning is missing. [B] — [Dwarkesh](https://dwarkesh.com/p/andrej-karpathy)
- **Organizational adaptation:** DORA found systems have "not yet evolved" for AI-accelerated delivery. [B] — [DORA 2025](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf). Yegge says almost no organization is ready. [C/D] — [SE Daily](https://softwareengineeringdaily.com/2026/02/12/gas-town-beads-and-the-rise-of-agentic-development-with-steve-yegge/)
- **Factory control stability (over-constraint vs. overproduction):** this is the researcher's framing, not a sourced term. The evidence fits a control loop that oscillates:
  - Overproduction: Shopify's AI-use mandate (Apr 2025) led to slop grenades (Sep 2026), and the remedy was a reassertion of review responsibility.
  - Over-constraint: heavy harnesses get deleted as models improve (Claude Code dropped 80% of its prompt), and over-fitted automatic harness evolution overfits.
  - [Inference built on C sources above]

### Inferences
- Priority research bets for a modernization factory: (1) differential and behavioral equivalence oracles built from production traces, (2) spec recovery as a first-class artifact reviewed by domain owners, (3) review-load budgets (WIP limits on agent PRs), (4) model-upgrade regression suites for the harness itself, and (5) cost per verified change as the north-star metric instead of lines or PRs.

### Gaps
- No peer-reviewed work found on "software factory control stability" as such. The concept is synthesized here.
- No authoritative cost-per-migrated-LOC data was retrieved.

---

## Q5. Key practitioner voices and sources a newcomer must know (2025–2026)

### Takeaway
The discourse runs through a small set of podcasts and essayists (Dwarkesh, Latent Space, SE Daily, Pragmatic Engineer, The Knowledge Project, Simon Willison, Zvi), lab engineering blogs (Anthropic engineering, METR), annual reports (DORA, GitClear, Veracode), and canonical essays (Sutton, Spolsky).

### Cited Findings
- **Dwarkesh Podcast:** Karpathy, "AGI is still a decade away" (17 Oct 2025). [B] — [dwarkesh.com](https://dwarkesh.com/p/andrej-karpathy)
- **Latent Space** (swyx and Alessio): harness absorption, the Claude Code team, "attention interface." [B/C] — [latent.space](https://www.latent.space/cp/212264237); [Yegge wiki page](https://latent.space/wiki/steve-yegge-d9ecc258/)
- **Software Engineering Daily:** Yegge on Gas Town and Beads (12 Feb 2026). [B] — [SE Daily](https://softwareengineeringdaily.com/2026/02/12/gas-town-beads-and-the-rise-of-agentic-development-with-steve-yegge/)
- **The Pragmatic Engineer** (Gergely Orosz): Yegge, "From IDEs to AI Agents"; eight levels of AI adoption. [B/C] — [newsletter](https://newsletter.pragmaticengineer.com/p/from-ides-to-ai-agents-with-steve?open=false)
- **The Knowledge Project** (Shane Parrish): Lütke on slop grenades (15 Sep 2026). [C relay] — [IBTimes](https://www.ibtimes.co.uk/shopify-ceo-warns-ai-generated-workslop-1824361)
- **Simon Willison's Weblog:** the running practitioner record (Karpathy, Yegge, METR coverage). [B] — [simonwillison.net](https://simonwillison.net/tags/steve-yegge)
- **Zvi Mowshowitz:** critical long-form commentary. [C] — [thezvi.substack.com](https://thezvi.substack.com/p/on-dwarkesh-patels-podcast-with-andrej)
- **Redwood Research / LessWrong:** independent auditing of lab claims (the 90% analysis). [B] — [Redwood](https://blog.redwoodresearch.org/p/is-90-of-code-at-anthropic-being?open=false)
- **Maggie Appleton:** design and critique of agent orchestration (Gas Town). [B] — [maggieappleton.com](https://maggieappleton.com/gastown)
- **O'Reilly Radar:** harness absorption; Yegge's position. [C] — [O'Reilly](https://www.oreilly.com/radar/?p=20067)
- **Reports:** DORA 2025 [B] ([PDF](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf)); GitClear 2025/2026 [B vendor] ([2026](https://gitclear.com/the_ai_code_quality_maintainability_gap)); Veracode 2025 [B vendor] ([report](https://www.veracode.com/reports/2025-genai-code-security-report/)); METR 2025/2026 [B] ([update](https://metr.org/blog/2026-02-24-uplift-update/)).
- **Lab posts:** Anthropic "Building effective agents" (Dec 2024), "Effective context engineering" (Sep 2025), "Effective harnesses for long-running agents" (Nov 2025). [B, not re-fetched] — URLs in Q2.
- **Canonical essays:** Sutton, "The Bitter Lesson" (2019); Spolsky, "Things You Should Never Do" (2000). [B, not re-fetched] — URLs in Q2/Q3.
- **Books (background, not re-verified this session):** Michael Feathers, *Working Effectively with Legacy Code* (2004); Gene Kim and Steve Yegge, *Vibe Coding* (IT Revolution, 2025). [B, not re-fetched]

### Inferences
- A newcomer should weigh the voices by incentive. Lab and CEO claims are D/C until audited (Redwood-style). Vendor reports (GitClear, Veracode) are directionally useful but conflicted. DORA and METR are the most methodologically careful, and METR now says its own method is degrading.

### Gaps
- Stanford AI Index 2025/2026 coding findings were not retrieved.
- No OpenAI or Google official harness-philosophy posts were retrieved in this session.
