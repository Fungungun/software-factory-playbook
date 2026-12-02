# Industry case studies: AI/LLM coding agents for large-scale code migration, modernization and "software factories" (2023 – Dec 2026)

Compiled 2026-12-02. Evidence grades: **B** = primary public source (the company's own paper, blog, talk or customer page; vendor customer pages are B for "the vendor says X" but are marketing for the underlying result); **C** = secondary relay (news, aggregator, summary sites); **D** = speculation, prediction or marketing projection. Measured results are labelled **[MEASURED]**, estimates or counterfactuals **[ESTIMATE]**, and forward-looking statements **[PREDICTION]**.

Method note: in this session WebFetch could not reach arxiv.org, medium.com or davidsenra.com (blocked by the sandbox network allowlist), so several primary documents were checked only through search-engine extracts and secondary summaries. Where a figure could not be confirmed against the primary text, it is flagged. Several "summary" sites found in the results (zylos.ai, explainx.ai, stack-archive.com, biggo, agihunt and similar) look AI-generated. They are used only as C-grade pointers.

---

## Q1. Amazon: Q Developer Code Transformation (Java 8/11 to 17), and AWS Transform (.NET, mainframe)

### Takeaway
Amazon's August 2024 claim (4,500 developer-years and $260M a year saved on internal Java 17 upgrades) is the most-cited internal number. It is a company estimate with no published method beyond a one-line note on the cost basis. The later AWS Transform figures (billions of lines "analyzed", millions of hours "saved") are cumulative marketing totals, and the named customer results are vendor-reported.

### Cited Findings
**Entry: Amazon internal, Java upgrades (Aug 2024)**
- *Organization / what:* Amazon internal applications upgraded to Java 17 (mostly from Java 8/11) with Amazon Q Developer's "transformation" agent. Andy Jassy posted the results on LinkedIn and X; the AWS blog dates his post to 1 Aug 2024. Grade B. — [AWS DevOps blog, "Amazon Q Developer just reached a $260 million dollar milestone"](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone)
- *Scale:* "tens of thousands" of production applications in Jassy's post (as relayed). The AWS blog says the work was done by "over a thousand developers". Grade B/C. — [AWS blog](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone); [Benzinga, Aug 2024](https://www.benzinga.com/news/24/08/40537747/amazon-ceo-andy-jassy-says-companys-ai-assistant-has-saved-260m-and-4-5k-developer-years-of-work-its)
- *Results:* average upgrade time went "from 50 developer-days to a few hours" **[ESTIMATE]**. "4,500 developer-years" saved versus manual upgrades **[ESTIMATE, counterfactual]**. "$260M annualized efficiency gains" **[ESTIMATE]**. The AWS blog says the dollar figure is based on hosts removed thanks to Java 17 performance improvements. That makes it a benefit of the upgrade itself, not of AI-versus-human labour. Grade B. — [AWS blog](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone)
- *"79%" figure:* developers shipped 79% of the auto-generated **code reviews** without further changes. It is often misquoted as "79% of the upgrade code accepted". Grade C. — [Benzinga](https://www.benzinga.com/news/24/08/40537747/amazon-ceo-andy-jassy-says-companys-ai-assistant-has-saved-260m-and-4-5k-developer-years-of-work-its); [Analytics India Mag](https://analyticsindiamag.com/ai-news-updates/amazon-claims-to-have-saved-4500-developer-year-of-work-with-q)
- *Verification approach:* not described in the public statements beyond human code review. No defect or rollback rate was published. (Gap.)

**Entry: AWS Transform (.NET, mainframe, VMware, Java), 2025–2026**
- *Cumulative totals (all AWS marketing, Grade B as AWS claims / D as an evidence base):* 4.5B lines of code at the one-year mark; later 7B LOC and about 2M hours saved; the current AWS page says ">15B lines analyzed, >3.5M hours saved". Info-Tech relayed an "8B lines processed" figure. "Analyzed" is not "migrated". — [AWS Migration & Modernization page](https://aws.amazon.com/migration-and-modernization/); [AWS blog, "AWS Transform: From migration to continuous modernization"](https://aws.amazon.com/blogs/migration-and-modernization/aws-transform-from-migration-to-continuous-modernization/); [Info-Tech note](https://www.infotech.com/software-reviews/vendor-technology-notes/aws-transform-says-it-s-processed-8-billion-lines-of-legacy-code)
- *.NET (Experian):* 687,000 LOC of .NET code transformed. A third-party summary gives 7 .NET Framework apps (687,600 LOC) moved to .NET 8 and about 300 engineering days saved **[ESTIMATE]**. Grade B (AWS) / C. — [AWS blog on 2026 Gartner MQ](https://aws.amazon.com/blogs/migration-and-modernization/aws-named-a-leader-in-gartners-2026-strategic-cloud-platform-services-magic-quadrant-16-years-running/)
- *.NET (other):* Signaturit's Windows .NET to Linux migration went "from six to eight months to a few days". AWS says .NET modernization gives "40% reduction in licensing costs, 4x acceleration". Grade B as vendor claim, no method given. — [AWS blog](https://aws.amazon.com/blogs/migration-and-modernization/aws-named-a-leader-in-gartners-2026-strategic-cloud-platform-services-magic-quadrant-16-years-running/)
- *Mainframe:* ADP extracted >8,000 undocumented business rules from >200 programs (reverse engineering and documentation, not a full code conversion). Bridgestone reports "90% efficiency gains" on a seven-month mainframe move. AWS claims customers complete "full transformation and testing of 250,000-line mainframe applications in six weeks". Grade B as vendor claims. — [AWS blog, "Getting Mainframe Reverse Engineering Right at Scale"](https://aws.amazon.com/blogs/migration-and-modernization/getting-mainframe-reverse-engineering-right-at-scale/); [AWS Transform product page](https://aws.amazon.com/transform/)

### Inferences
- The $260M is mostly an infrastructure-efficiency gain from running Java 17, not a labour saving. The 4,500 developer-years is a counterfactual multiplication of an assumed 50 developer-days per app. Neither number is a measured AI-productivity result.
- The AWS Transform totals measure throughput of analysis. They do not count completed, production-cutover migrations.

### Gaps
- There is no public Amazon data on Java-upgrade defect rates, rollbacks or the share of apps that needed manual completion.
- The original Jassy LinkedIn post was not fetched. The "tens of thousands of apps" wording is relayed.
- No independent audit was found for any AWS Transform customer number.

---

## Q2. Google: LLM-assisted internal migrations (2024–2026)

### Takeaway
Google has the best methodological disclosure of any company here: two arXiv/FSE papers, multiple migrations, and counts of changelists and edits. Even so, the headline time savings are developer-estimated, and there are no published error bars or raw data.

### Cited Findings
**Entry: "How is Google using AI for internal code migrations?" (Nikolov et al., arXiv:2501.06972, Jan 2025), Grade B**
- *Scope:* an experience report covering generic AI developer tools, bespoke migration tooling, and four case studies. — [arXiv abs](https://export.arxiv.org/abs/2501.06972); [HTML](https://arxiv.org/html/2501.06972v1)
- *int32 to int64 IDs (Google Ads):* the codebase is >500M LOC. IDs sat in "tens of thousands of code locations across thousands of files" and were hard to find because they used generic types. Total migration time was reduced by about 50% **[ESTIMATE]**, including review and landing. — [Slashdot relay, Jan 2025](https://developers.slashdot.org/story/25/01/17/2156235/google-reports-halving-code-migration-time-with-ai-help) (C); paper (B)
- *Share AI-authored:* secondary sources report ~80% of code modifications in landed CLs were AI-authored for the ID migration. A search summary could not confirm this in the extract it saw, so verify against the PDF. — [case-studies.ai summary](https://case-studies.ai/use-cases/engineering-and-research/ER-002-legacy-code-modernization/) (C)
- *JUnit3 to JUnit4:* 5,359 files and ~149,000 lines modified in about 3 months; ~87% of AI-generated code was committed unchanged (relayed). A review notes there is no end-to-end time saving for this case. — [Fudzilla relay](https://www.fudzilla.com/news/ai/60390-google-claims-its-ai-dogfood-sped-up-internal-migrations) (C); [Pith review](https://pith.science/paper/2501.06972) (C)
- *Joda time to java.time:* about 89% time reduction **[ESTIMATE]**. Reviewers note the "small clusters" are not defined and the savings estimate lacks specifics. — [Pith review](https://pith.science/paper/2501.06972) (C)
- *Toolchain (from paper, via relays):* internal Gemini-based models; code search and static analysis (Kythe/Code Search) to find locations; LLM edit generation; automated build and test validation; human code review of every CL.

**Entry: "Migrating Code At Scale With LLMs At Google" (Ziftci et al., arXiv:2504.09691, FSE Companion '25, Apr 2025), Grade B**
- 39 migrations over 12 months: 595 code changes submitted, 74.45% of which were LLM-generated; 69.46% of ~93,574 edits were LLM-generated **[MEASURED: share of generated edits]**. Developers estimated ~50% less total migration time versus earlier manual migrations **[ESTIMATE]**. Developers reported high satisfaction. — [arXiv PDF](https://arxiv.org/pdf/2504.09691); [ACM DOI](https://doi.org/10.1145/3696630.3728542); [ResearchGate](https://www.researchgate.net/publication/390773062_Migrating_Code_At_Scale_With_LLMs_At_Google)

**Entry: Google TensorFlow to JAX multi-agent migration (arXiv:2603.27296, Mar 2026), Grade B**
- Describes a multi-agent system for migrating TF models to JAX, built on the earlier migration system. Details were not retrieved. — [arXiv PDF](https://arxiv.org/pdf/2603.27296)

### Inferences
- What is demonstrated: LLMs can generate most edits for well-specified, high-volume, locally checkable transformations (type widening, API swaps, test-framework moves) inside a strong monorepo, with existing build/test infrastructure and mandatory human review.
- What is estimated rather than measured: the "50%" saving. It comes from developer self-estimates against historical manual migrations.

### Gaps
- No defect or regression rates from LLM-authored CLs were found.
- The TF-to-JAX paper's results were not retrieved (arXiv blocked in this session).
- The Oct 2024 Google blog and earnings remark ("over a quarter of new code at Google is AI-generated") were not re-verified here.

---

## Q3. Airbnb: Enzyme to React Testing Library (published Mar 2025)

### Takeaway
This is a well-documented primary case of a bounded, test-validated migration. About 3.5k test files were moved in about six weeks against a 1.5 engineer-year manual estimate. The pipeline design (per-file state machine, lint/test validation, retry with errors, large context) is the reusable part.

### Cited Findings
- *What / scale:* nearly 3.5K React component test files moved from Enzyme to RTL in about 6 weeks. The manual estimate was 1.5 engineering years **[ESTIMATE baseline]**. The work grew out of a 2023 hackathon; the pipeline was built in 2024. Grade B. — [Airbnb Tech blog, "Accelerating Large-Scale Test Migration with LLMs" (Charles Covey-Brandt)](https://airbnb.tech/?p=366)
- *Verification:* each file went through staged validation (linter, type check, Jest tests). On failure the LLM was re-prompted with the errors, up to a retry limit. Grade B. — [Airbnb Tech blog](https://airbnb.tech/?p=366)
- *Automation rate:* about 97% of files migrated automatically; the remaining ~3% (~100 files) were finished by hand from LLM output. The 97% is relayed by InfoQ and others and was not seen directly in the extract retrieved. Grade C. — [InfoQ, Mar 2025](https://www.infoq.com/news/2025/03/airbnb-llm-test-migration/); [Analytics India Mag](https://analyticsindiamag.com/global-tech/airbnb-uses-llms-to-pull-off-an-18-month-enzyme-to-rtl-migration-in-just-6-weeks-1)
- *Cost:* "far below" the manual estimate, including LLM API cost and six weeks of engineering. No dollar figure. Grade B.
- *Comparators:* Slack and HubSpot published their own AI-assisted Enzyme-to-RTL efforts. — [Slack Engineering](https://slack.engineering/balancing-old-tricks-with-new-feats-ai-powered-conversion-from-enzyme-to-react-testing-library-at-slack/); [HubSpot](https://product.hubspot.com/blog/migrated-from-enzyme-to-react-testing-library)

### Inferences
- Test-file migration is close to the best case: the oracle (tests pass, with the original behaviour asserted) comes bundled with the artefact. Caveat: a migrated test that passes may assert less than the original did. Airbnb's public post does not report coverage or assertion-strength checks.

### Gaps
- The Medium original was not fetchable. Recalled intermediate figures (e.g., the share migrated in the first bulk pass) were not verified, so they are omitted.

---

## Q4. Shopify / Tobi Lütke: AI memo (2025) and "agent factory" claims (late 2026)

### Takeaway
The 2025 memo is a well-documented policy document. The late-2026 claims (repo system rewritten in a weekend by agent factories, "verification engineers", a Rust rewrite of the storefront renderer, a rewrite playbook) come from a CEO podcast, a conference talk and tweets. None has engineering data behind it, and the 6–12-month "everything rewritten" line is a prediction.

### Cited Findings
- *Memo (7 Apr 2025):* "Reflexive AI usage is now a baseline expectation at Shopify". AI usage questions go into performance and peer reviews; AI is required in the prototype phase; teams must show why AI cannot do a job before asking for headcount. Grade B (Lütke posted it on X; Shopify quotes it) / C relays. — [Digital Commerce 360, 8 Apr 2025](https://www.digitalcommerce360.com/2025/04/08/internal-memo-shopify-ceo-declares-ai-non-optional/); [Shopify news](https://www.shopify.com/news/unserious-exploration)
- *David Senra podcast, second Lütke episode (listed as published ~22 Nov 2026):* summaries say Lütke stated that almost all engineering at Shopify now happens through "factories", that Shopify rewrote its internal source repository system over a weekend with teams of AI agents, and that PRs merge "10–100x faster". The primary page is [davidsenra.com/episode/tobi-lutke-2](https://www.davidsenra.com/episode/tobi-lutke-2) (B, but not fetchable here). The claims below are therefore C until checked against audio or transcript. — [Scuttlebutt summary](https://daily.scuttlebutt.co/p/theres-no-succession-for-a-founder); [Podcast summary](https://www.thepodcastsummary.com/episodes/ZSM2uFnJ5bs/); [Lütke on X](https://x.com/tobi/status/2127224748367130661)
- *Cost of the weekend rewrite:* "about $2,000 in tokens" per one secondary summary. Grade C, unverified. — [AGI Hunt summary](https://agihunt.info/en/p/1a22990dbb0957e588d972bc0b9)
- *Prediction:* most or all production code rewritten by agents within 6–12 months / "within a year". Grade D **[PREDICTION]**. — [BigGo Finance](https://finance.biggo.com/news/3917cdf37804f3cb); [fluf.io](https://fluf.io/seller-news/story/shopify-ceo-tobi-lutke-says-ai-agents-will-rewrite-every-line-of-production-code-within-a-year-123357)
- *Vercel Ship 2026:* Shopify is rewriting its storefront renderer from Ruby to Rust, with byte-for-byte output comparison before cutover. Shopify engineers now see themselves as "verification engineers", building harnesses and acceptance tests. Grade B (Vercel's own recap of the talk). — [Vercel Ship 2026 recap](https://vercel.com/blog/vercel-ship-2026-recap)
- *Rewrite playbook (relayed):* make implicit state machines explicit, write a TLA+ model of reachable states, then rebuild in a safer language such as Rust against formal specs and acceptance tests. Grade C; the original tweet or text was not found. — [BigGo Finance](https://finance.biggo.com/news/3917cdf37804f3cb)
- *Security framing:* a secondary piece says Lütke warned that AI code rewrites signal urgent cybersecurity risks. Grade C. — [welcome.ai](https://www.welcome.ai/content/shopify-ceo-warns-ai-code-rewrite-signals-urgent-cybersecurity-risks)

### Inferences
- The substantive engineering idea is "verification engineering": differential (byte-for-byte) testing against the legacy system, plus specs (TLA+) and acceptance tests as the gate. It matches what Bun, GitHub and Microsoft describe (below).
- "Repo system rewritten in a weekend" has no public scope (LOC, features, test suite, production status) and should be treated as an anecdote.

### Gaps
- The primary Senra transcript or audio was not reached (host blocked). Exact wording, dates and numbers need checking.
- No Shopify engineering blog post on the factory architecture, the repo rewrite or the Rust renderer metrics was found.

---

## Q5. Steve Yegge: Gas Town, Beads, the "software factory", and the SE Daily episodes

### Takeaway
Yegge is the main popularizer of the "software factory / dark factory" framing. His artefacts (Beads, Gas Town, then Gas City) are open-source orchestration experiments, not migration case studies with measured outcomes. Treat his claims as practitioner opinion (B for what he says, D as evidence of productivity).

### Cited Findings
- *Beads:* released Oct 2025 (an agent memory/issue tracker). *Gas Town:* open-sourced 1 Jan 2026 ("Welcome to Gas Town"). Both reached v1.0 on 3 Apr 2026. Grade B. — [Yegge, "Gas Town: from Clown Show to v1.0" (Medium)](https://steve-yegge.medium.com/gas-town-from-clown-show-to-v1-0-c239d9a407ec); [VirtusLab on Beads](https://virtuslab.com/blog/ai/beads-give-ai-memory/)
- Gas Town is described as "the first-ever software factory", a "Dark Factory" where agents work autonomously in the background. It is now retired; its successor is "Gas City". Grade B. — [yegge.ai/gastown](https://yegge.ai/gastown)
- Yegge himself warned most developers not to use Gas Town. Hanselman describes it as "Kubernetes for coding agents". Grade C. — [Hanselminutes #1035](https://hanselminutes.com/1035/the-ai-vampire-with-gas-towns-steve-yegge)
- Simon Willison (Aug 2026) relays that Gas Town "fell apart at the seams" with Opus 4.7. Grade C. — [Simon Willison, 4 Aug 2026](https://simonwillison.net/2026/Aug/4/steve-yegge/)
- *SE Daily #1908 (12 Feb 2026, host Kevin Ball):* "Gas Town, Beads, and the Rise of Agentic Development". A transcript is available. Grade B. — [SED episode page](https://softwareengineeringdaily.com/2026/02/12/gas-town-beads-and-the-rise-of-agentic-development-with-steve-yegge/); [transcript](https://softwareengineeringdaily.com/wp-content/uploads/2026/02/SED1908-Steve-Yegge.txt)
- *SE Daily "Steve Yegge on Building Software Factories" (24 Nov 2026, host Kevin Ball):* the episode the brief calls #1980; the number was not confirmed. Topics: the rise of software factories; treating agents like people to save tokens; failures when agents lock themselves into rigid rules; agent project managers as a company's first AI employees; swarms of small models versus ever-larger frontier models. **The episode is sponsored by Port, an "AI software factory platform".** Grade B for content (opinion). — [SED episode page](https://softwareengineeringdaily.com/podcasts/steve-yegge-on-building-software-factories/)
- Other first-hand Yegge material: the O'Reilly Radar piece "Steve Yegge wants you to stop looking at your code", the Pragmatic Engineer interview "From IDEs to AI agents", and the Medium post "Vibe Maintainer". — [O'Reilly](https://www.oreilly.com/radar/steve-yegge-wants-you-to-stop-looking-at-your-code/); [Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/from-ides-to-ai-agents-with-steve?open=false); [Medium](https://steve-yegge.medium.com/vibe-maintainer-a2273a841040)
- *Book:* *Vibe Coding* by Gene Kim and Steve Yegge (IT Revolution, 2025). Grade C (relayed listing). — [Latent Space wiki](https://latent.space/wiki/steve-yegge-d9ecc258/)
- *Critiques:* Steve Klabnik, "How to think about Gas Town"; dehora.net initial thoughts. Grade C (independent commentary). — [Klabnik](https://steveklabnik.com/writing/how-to-think-about-gas-town/); [dehora.net](https://dehora.net/journal/2026/2/initial-thoughts-on-welcome-to-gas-town)

### Inferences
- The factory concept (agent roles, persistent work queues/memory, merge queues, supervisor agents) is articulated publicly, but the public record has no measured migration outcomes from Gas Town. Its own author calls it unstable, and a 2026 model upgrade reportedly broke it.

### Gaps
- "Revenge of the Junior Developer" (a Yegge essay, recalled as Sourcegraph blog, Mar 2025) was not found by search in this session. Only the July 2024 "Death of the Junior Developer" surfaced. The URL and date need verification.
- The SE Daily episode number #1980 was not confirmed. The Nov 2026 episode content comes from the show page only, not the transcript.

---

## Q6. Coding-agent vendors' large-refactor and migration claims

### Takeaway
Vendor customer pages give the most numbers and the least method. Typical metrics are "X times faster than an estimated manual baseline" or "hours saved". Defect rates, rework and long-run production outcomes are almost never reported.

### Cited Findings
**Cognition / Devin: Nubank (2024–2025)**
- *What:* split a 6M+ LOC monolithic ETL repo into sub-modules, migrating ~100,000 data-class implementations. The work was planned as 18 months for 1,000+ engineers. Grade B (vendor page). — [Devin customers page](https://devin.ai/customers)
- *Results:* "8–12x efficiency gain" in engineering hours and "over 20x cost savings" (an archived page says 12x). The method stated: typical hours per manual data-class migration versus hours spent prompting and reviewing Devin; cost compares Devin cost to engineer hourly cost **[ESTIMATE]**. Nubank CTO Vitor Olivier is quoted at "8x". Devin was given examples of previous manual migrations (described as fine-tuning). Grade B as a vendor claim. — [Devin customers](https://devin.ai/customers); [archive mirror](https://archive-devin-ai.lusion.co/customers)
- *Other Devin migrations:* AngelList's Redshift-to-Snowflake migration "5.2x faster"; AHEAD "8x–40x faster engineering". Grade B (vendor). — [AngelList](https://devin.ai/customers/angellist); [AHEAD](https://devin.ai/customers/ahead)
- *Caveat:* the speed-up excludes the cost of building examples and tooling and of review backlog. There is no defect data and no independent verification.

**Cursor (cloud/background agents), 2025–2026**
- Faire: doubled weekly PR throughput; "an 18-month migration" collapsed to one engineer managing a fleet of agents. Grade B (vendor). — [Cursor blog, Faire](https://cursor.com/blog/faire)
- Navan: planned once, ran across 8 apps in parallel; a month-long migration cut to about a week "without freezing the codebase". Grade B (vendor). — [Cursor blog, Navan](https://cursor.com/blog/navan)
- Brex: self-hosted Cursor agents automated the Micronaut 4 upgrade across microservices; "32x" faster framework upgrades. Grade B (customer's own blog). — [Brex Journal](https://www.brex.com/journal/agent-automations-for-big-migrations)
- Cursor "Projects" is used internally for migrations of a few hundred PRs. An independent reviewer calls it useful "but not as an unattended rewrite button". — [Cursor blog, Projects](https://cursor.com/blog/projects) (B); [aireiter review](https://aireiter.com/blog/cursor-projects-beta-review) (C)

**Factory.ai (Droids)**
- Factory estimates ~550,000 developer hours saved across all customers **[ESTIMATE, aggregate marketing]**. Grade B as vendor claim / D as evidence. — [Claude customer story: Factory](https://claude.com/customers/factory)
- A "4 months to 3.5 days" migration claim circulates via secondary sources. No primary case study was found (Grade C, unverified). A Wipro partnership is aimed at COBOL and legacy modernization (C). — [ZenML LLMOps DB](https://www.zenml.io/llmops-database/enterprise-autonomous-software-engineering-with-ai-droids)

**Anthropic Claude Code customers**
- Stripe: a 10,000-line Scala-to-Java migration in 4 days versus an estimated 10 engineering weeks **[ESTIMATE baseline]**. The page itself says the team has not isolated metrics attributable to any single AI assistant. Grade B. — [claude.com/customers/stripe](https://claude.com/customers/stripe)
- Wiz: a 50,000-line Python library migrated to an 18,413-line Go codebase in about 20 hours; fastText (20k-line C++) converted to Go in about 2 days. Grade B (vendor). — [claude.com/customers/wiz](https://claude.com/customers/wiz)
- Salesforce: a 231-day migration (33 API endpoints) done in 13 days ("18x"), using Claude Code dynamic workflows. A separate Apex-to-Java effort is reported as "planned 2 years, delivered in 4 months". Grade C (secondary; primary not retrieved). — [headsupai](https://headsupai.io/updates/salesforce-compresses-231-day-migration-into-13-days-using-claude-code); [congero](https://ai-news.congero.com.au/salesforce-s-agentic-dev-push-turns-developers-into-coordinators-and-231-days-in-1557)
- Bun (Anthropic-owned): Zig to Rust. See Q7.

**GitHub Copilot (agent and app modernization) / Microsoft**
- Xbox: a core service upgraded from .NET 6 to .NET 8 with GitHub Copilot, with "88% less manual migration effort". Grade B/C (Microsoft-reported, single service, relayed). — [abtosoftware comparison relaying it](https://www.abtosoftware.com/blog/ai-code-modernization-tools) (C)
- GitHub rewrote the Copilot agent runtime from TypeScript to Rust. See Q7.

**IBM watsonx Code Assistant for Z (COBOL to Java)**
- The only IBM-published headline is the 2023 claim that its COBOL-to-Java translation beat ChatGPT 88% to 32% (a vendor benchmark, not customer outcomes). Grade B/D. — [IBM Research blog](https://research.ibm.com/blog/cobol-java-ibm-z); [CIO Dive](https://www.ciodive.com/news/IBM-COBOL-AI-watsonx/691395/)
- Claimed ">80% structural quality / >75% functional correctness" across deployments. No primary source; Grade C/D, unverified. — [vti.com.vn](https://vti.com.vn/ibm-watsonx-code-assistant-for-z-intro/)

**Moderne / OpenRewrite + AI**
- Moderne positions itself as deterministic (lossless semantic tree, recipes) with AI used to author recipes and to give agents "compiler-accurate context" via skills and MCP. Grade B. — [Moderne blog](https://moderne.ai/blog/writing-openrewrite-recipes-with-ai); [Moderne docs, agent skills](https://docs.moderne.io/user-documentation/agent-tools/skills/)
- Uber's JUnit migration (relayed): GenAI failed to migrate several test files at a time, so Uber used OpenRewrite for the deterministic transformation and AI for debugging. Grade C. — [zylos.ai](https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/) (low-confidence aggregator)

**OpenAI Codex:** see Habitat in Q7.

**Uber (in-house "software factory"), talk at AI Engineer 2026**
- Agents produce >70% of PRs. 250+ automated migrations touched ~9M LOC (the "Shepherd" orchestration layer picks targets; "Minion" agents handle edge cases; 5,000+ diffs). uReview analyzes >90% of ~65k weekly diffs, with a median 4-minute review time and a >75% "useful" rating. Grade B for the talk; the figures here come via C summaries. — [AI Engineer talk page](https://ai.engineer/talks/17-YSUHo6Lk-agentic-sdlc-at-uber-building-blocks-ubers); [ZenML summary](https://www.zenml.io/llmops-database/building-a-managed-software-factory-with-agentic-ai)

**Stripe (in-house "minions")**
- Agents reportedly merge >1,000 PRs a week, using "blueprints" that mix deterministic and agent steps. Grade C (secondary in this session). — [stepto.net](https://stepto.net/blog/ai-agent-large-scale-code-migrations-framework-upgrades-2026)

**Meta:** no public large-scale AI code-migration case was found. The only item was a knowledge-agent mapping of 4,100+ data-pipeline files into 59 context files, which is not a migration (C).

### Inferences
- The most credible vendor cases name a customer engineer, publish a bounded scope (e.g., Brex's Micronaut 4, Stripe's 10k lines) and say what the baseline was. Aggregate "hours saved across customers" numbers are marketing.
- A pattern recurs across Uber, Moderne and Stripe: **deterministic codemods/recipes for the bulk, LLM agents for the long tail and fix-ups**.

### Gaps
- No vendor published defect, escape or rollback rates for agent-migrated code.
- Primary Salesforce and Stripe-"minions" posts were not retrieved.
- No GitHub Copilot app-modernization customer case beyond Xbox was found.

---

## Q7. Rust rewrites driven by AI (2025–2026), and Microsoft's "eliminate C/C++ by 2030"

### Takeaway
2026 produced several public, large AI-driven Rust rewrites with real scale: Bun (~535k LOC of Zig), GitHub's Copilot runtime (~832k LOC of Rust) and OpenAI's Habitat. All are self-reported by the doing organization (B), and all lean on large pre-existing test suites or differential testing. Microsoft's 2030 C/C++ goal was walked back to a research project within days.

### Cited Findings
**Bun: Zig to Rust (May–Jul 2026)**
- Ported in 11 days (3–14 May 2026) using Claude Code, roughly 50 dynamic workflows and up to 64 parallel Claude agents (4 worktree shards x 16 agents). Implementer agents faced two adversarial reviewer agents with isolated context and diff-only access. The source is about 535k LOC of Zig (InfoQ); the Rust output is reported variously as ~750k or >1M lines. Grade B (Sumner's Bun blog, 8 Jul 2026, not fetched) / C relays. — [InfoQ, Sep 2026](https://www.infoq.com/news/2026/09/bun-AI-rewrite-zig-rust-4-months/); [Stackmaven](https://stackmaven.io/news/bun-rust-rewrite-claude-agents/); [methodology gist of PR #30412](https://gist.github.com/michaellady/7d552137fb1e37ab9bf637e450016c25)
- *Verification:* the existing test suite (>1M assertions). "99.8% of the test suite passing" is relayed by a Medium post and was not confirmed in the primary. InfoQ frames the full effort as four months including stabilization, with numerous memory leaks eliminated. Grade C. — [InfoQ](https://www.infoq.com/news/2026/09/bun-AI-rewrite-zig-rust-4-months/)
- *Cost:* about $165k in API cost per one source (C), and "the real bill is higher" per a critic. Sumner estimated a single engineer would have needed close to a year **[ESTIMATE]**. — [DEV Community critique](https://dev.to/jamilxt/anthropic-rewrote-bun-in-rust-with-64-claude-agents-for-165k-the-real-bill-is-higher-68g)
- *Criticism:* Zig creator Andrew Kelley called it "unreviewed slop". Grade C. — [The Register, 14 Jul 2026](https://www.theregister.com/devops/2026/07/14/zig-creator-calls-buns-claude-rust-rewrite-unreviewed-slop/5270743)
- *Production:* Bun v1.4.0 is the first Rust build, and Claude Code v2.1.181+ ships on it (C). — [Stackmaven](https://stackmaven.io/news/bun-rust-rewrite-claude-agents/)
- *Conflict of interest:* Bun is owned by Anthropic, and the work used an unreleased Anthropic model.

**GitHub: Copilot runtime, TypeScript to Rust (Sep 2026)**
- 832,378 lines of production Rust plus 468,689 lines of Rust unit tests, mostly written by AI agents, landed incrementally across 128 PRs to main (no big-bang cutover). Dozens of known port regressions had been traced and fixed by mid-September. Grade B. — [GitHub Blog, "Migrating the GitHub Copilot runtime to Rust, using Copilot"](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/); [The New Stack comparing GitHub's and Anthropic's playbooks](https://thenewstack.io/github-copilot-anthropic-rust-migration/)

**OpenAI: Habitat storage service, Python to Rust (Q2 2026, published ~Sep 2026)**
- Two engineers with Codex and GPT-5.5 rewrote Habitat. Reported results: ~95% of production requests served by Rust, ~6x CPU efficiency and ~15x memory efficiency **[MEASURED by OpenAI, self-reported]**. Sources disagree on request scale (70M vs 20M rps). Grade C here (the primary OpenAI post was not retrieved). — [GIGAZINE, 22 Sep 2026](https://gigazine.net/gsc_news/en/20260922-openai-storage-habitat/); [explainx critique: "no independent verification"](https://explainx.ai/blog/openai-habitat-python-rust-rewrite-two-engineers-2026)

**Microsoft: "eliminate every line of C and C++ by 2030" (Dec 2025) and follow-up**
- Galen Hunt (Distinguished Engineer) posted in a LinkedIn job ad, ~22–23 Dec 2025: "My goal is to eliminate every line of C and C++ from Microsoft by 2030", with a "1 engineer, 1 month, 1 million lines of code" north star using AI plus algorithms. Grade B (post) / C relays. — [Windows Central](https://www.windowscentral.com/microsoft/windows-11/my-goal-is-to-eliminate-every-line-of-c-and-c-from-microsoft-by-2030-microsoft-bets-on-ai-to-finally-modernize-windows); [The New Stack](https://thenewstack.io/microsofts-bold-goal-replace-1b-lines-of-c-c-with-rust/)
- *Walk-back (~24 Dec 2025):* Hunt edited the post. "Windows is NOT being rewritten in Rust with AI"; "My team's project is a research project" on language-to-language migration. Computerworld called it a personal, not corporate, goal. Grade C. — [The Register, 24 Dec 2025](https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration); [InfoWorld](https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html); [TechRadar](https://www.techradar.com/computing/cloud-computing/microsoft-engineer-clarifies-speculation-around-plans-to-eliminate-c-c-languages-by-2030)
- *Follow-up (26 Oct 2026):* Sriram Rajamani and Tim Bozarth, "Cheap code, precious trust: Code modernization at scale" (Microsoft Command Line). Relayed milestones: Jan 2025, generated Rust did not compile; Jun 2025, compiled but failed tests; Sep 2025, ~30k lines of working translation with manual guidance; from Feb 2026, "large-scale automated modernization". Verification uses differential tests plus held-out tests, Verus proofs for Rust, and feature-by-feature migration. A separate 400M-line migration to a new compiler toolchain is also mentioned. Grade B (post) / C (milestone table via WindowsForum, unconfirmed). — [Microsoft Command Line](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/); [WindowsForum summary](https://windowsforum.com/news/microsoft-details-ai-agent-verification-for-windows-and-azure-codebases-why-trust-is-the-new-bottleneck.450086/)

**Research (2026) on agentic C/C++ to Rust:** Req2Rust (arXiv 2611.07442), ORBIT (2604.12048), documentation-guided C-to-Rust (2605.14634), SpeC2Rust (2610.34141), CodeMeepo (2610.34633). Abstracts only; not reviewed. — [Req2Rust](https://arxiv.org/pdf/2611.07442); [ORBIT](https://arxiv.org/pdf/2604.12048)

### Inferences
- Every credible Rust rewrite has a strong behavioural oracle: Bun's assertion-heavy test suite, GitHub's incremental landing with regression tracking, Shopify's byte-for-byte renderer comparison, Microsoft's differential and held-out tests plus Verus. "Verification engineering" is the real enabler, not the generation step.
- The Bun 11-day figure covers the initial port. InfoQ's "four months" framing suggests stabilization took much longer, so headline durations should be read as time-to-first-port.

### Gaps
- Primary Bun, OpenAI and Anthropic posts were not fetched, so test-pass rates and cost are unconfirmed. A relayed "Anthropic cut CPU 70%" Rust claim was seen in a headline only (opennash.com) and was not verified.
- No public Java-to-Rust AI rewrite at comparable scale was found.

---

## Q8. Cross-case synthesis: what is demonstrated versus claimed

### Takeaway
Demonstrated (with primary sources and some quantitative disclosure): LLM agents can produce most of the edits in bounded, mechanically specifiable migrations at very large scale when a strong automated oracle exists (compiler, test suite, differential output) and humans review the results (Google, Airbnb, Uber, GitHub, Bun). Claimed but not demonstrated: end-to-end "months-to-days" savings, dollar savings, and "rewrite everything in 6–12 months". These rest on counterfactual manual estimates, vendor marketing or CEO statements, with no published defect, rework or long-term maintenance data.

### Cited Findings
- *Strongest evidence (B, quantitative):* Google 74.45% of 595 CLs and 69.46% of 93,574 edits LLM-generated across 39 migrations ([arXiv 2504.09691](https://arxiv.org/pdf/2504.09691)); GitHub 832k LOC of Rust across 128 PRs ([GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)); Airbnb 3.5k files in 6 weeks ([Airbnb](https://airbnb.tech/?p=366)).
- *Estimates presented as results:* Amazon's 4,500 developer-years and $260M ([AWS](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone)); Google's "50%" ([arXiv](https://arxiv.org/pdf/2504.09691)); Nubank's 8–12x ([Devin](https://devin.ai/customers)); Stripe's 10 weeks to 4 days ([Claude](https://claude.com/customers/stripe)).
- *Predictions / marketing (D):* Lütke's "every line rewritten within a year" ([BigGo](https://finance.biggo.com/news/3917cdf37804f3cb)); Hunt's 2030 goal, walked back ([The Register](https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration)); the AWS Transform cumulative totals ([AWS](https://aws.amazon.com/migration-and-modernization/)); Factory's 550k hours ([Claude/Factory](https://claude.com/customers/factory)).
- *Counter-evidence and caveats:* Uber's JUnit migration fell back to OpenRewrite after GenAI failed (C, [zylos](https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/)); Gas Town broke on a model upgrade (C, [Willison](https://simonwillison.net/2026/Aug/4/steve-yegge/)); "unreviewed slop" criticism of Bun (C, [Register](https://www.theregister.com/devops/2026/07/14/zig-creator-calls-buns-claude-rust-rewrite-unreviewed-slop/5270743)); Microsoft's own admission that it took about 20 months to go from non-compiling output to automated modernization (B/C, [Command Line](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)); a commentary arguing AI legacy rewrites "break more working code than they fix" (C/D, [generativelabs](https://www.generativelabs.com/insights/cisco-unlimited-ai-tokens-legacy-code-rewrite-measure-against-no-change)).

### Inferences
1. **The oracle is the bottleneck.** Where success is reported, the migration came with an executable oracle: tests, compiler, type checker, byte-for-byte diff, or formal spec. Mainframe/COBOL cases, which lack such oracles, report mostly documentation and rule extraction (ADP), or vendor percentages with no method (IBM).
2. **A hybrid deterministic+LLM pipeline beats pure agents for bulk transforms** (Uber Shepherd/OpenRewrite, Moderne, Stripe blueprints, Google's static analysis for locating edits).
3. **"Factory" patterns converge:** a planner or orchestrator, many parallel isolated workers (worktrees/sandboxes), adversarial or independent reviewer agents, merge queues and incremental landing, and humans as reviewers or "verification engineers" (Bun, GitHub, Uber, Shopify, Yegge).
4. **Metric hygiene is poor.** Speed-ups are nearly always against an estimated manual baseline. No study found reports post-migration defect rates, incident rates or maintenance cost. "% AI-generated" counts edits or lines, not engineering effort.
5. **Conflicts of interest are pervasive.** The vendor runs the case study (Devin, Cursor, Factory, Anthropic's own Bun, GitHub's own runtime, AWS). Some podcasts are sponsored by factory platforms (the Port sponsorship of the Yegge Nov 2026 SE Daily episode).

### Gaps
- No independent (academic or third-party) audit of any industrial AI migration's correctness was found.
- No longitudinal data (6–12 months after migration) on bugs or maintainability of agent-written code was found.
- Primary documents to re-check once arxiv.org, medium.com and davidsenra.com are reachable: Google 2501.06972 (the 80% figure), the Airbnb Medium post (the 97% figure and first-pass rate), the Lütke Senra transcript, Bun's "Rewriting Bun in Rust" post, and OpenAI's Habitat post.
