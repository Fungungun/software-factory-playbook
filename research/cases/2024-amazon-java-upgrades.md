**English** · [简体中文](2024-amazon-java-upgrades.zh-CN.md) <!-- lang-switch -->

# Amazon: Java 8/11 → Java 17 upgrades with Amazon Q Developer (plus AWS Transform claims)

Verification status: primary sources checked 2026-12-02 (see `research/literature-review/research_notes/AI software factories for legacy modernization/02_industry_case_studies.md`, Q1 and Verification log rows 8–10). AWS Transform figures were **not** re-fetched.

## Summary card

- **Source:**
  - AWS DevOps blog, "Amazon Q Developer just reached a $260 million dollar milestone" — https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/ (Aug 2024)
  - Andy Jassy's LinkedIn/X post, quoted verbatim by Simon Willison, 24 Aug 2024 — https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/
  - Business Insider India (dates the LinkedIn post to 22 Aug 2024) — https://businessinsider.in/tech/news/amazons-ceo-says-their-ai-tool-has-saved-them-a-crazy-amount-of-time/amp_articleshow/112721259.cms
  - KB ID: none yet
- **Evidence grade:** B for "Amazon says X" (official blog + CEO post). As evidence of AI productivity: estimates only, no measurement.
- **Date conflict:** the AWS blog says "On August 1st, Andy Jassy shared…", but Business Insider and Willison place the post on 22–24 Aug 2024. Most likely 22 Aug 2024.
- **Scale:** "tens of thousands of production applications" (AWS blog); "more than 50% of our production Java systems" in under six months (Jassy). No LOC figure.
- **Migration:** Java 8 or 11 → Java 17, same language, version/dependency upgrade.
- **Method:** Amazon Q Developer "agent for code transformation"; generated changes reviewed by developers. No public description of orchestration, test gates or rollback.
- **Verification method:** human code review only (as publicly described). No defect or rollback data.

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| >50% of production Java systems upgraded "in under six months" | Claimed (outcome count, no denominator published) | [Willison/Jassy, 24 Aug 2024](https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/) | B |
| "Tens of thousands of production applications" migrated | Claimed | [AWS blog, Aug 2024](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/) | B |
| Average upgrade time from "typically 50 developer-days to just a few hours" | Estimated | [Willison/Jassy](https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/); [AWS blog](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/) | B (as a statement) |
| 4,500 developer-years saved | Estimated (counterfactual: number of dependencies migrated × "a day or more" per dependency) | [AWS blog](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/) | B (method disclosed in one paragraph) |
| $260M annual cost savings | Estimated (hosts removed because Java 17 runs faster — a benefit of the upgrade, not of AI vs humans) | [AWS blog](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/) | B |
| "79% of the auto-generated code reviews" shipped "without any additional changes" | Measured-sounding, but no method; often misquoted as "79% of upgrade code accepted" | [Willison/Jassy](https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/) | B |
| "4,500 years of development work for over a thousand developers" | Ambiguous phrasing; does **not** clearly say >1,000 developers did the work | [AWS blog](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/) | B |

**Measured:** nothing with a published method, except arguably the 79% review-acceptance figure.
**Estimated:** 50 days → hours; 4,500 developer-years; $260M/yr (both called "conservative" by AWS).
**Claimed:** >50% of production Java systems; tens of thousands of apps.
**Predicted:** none.

### Related: AWS Transform (2025–2026) — not re-verified

| Figure | Type | Source | Grade |
|---|---|---|---|
| ">15B lines analyzed, >3.5M hours saved" (earlier: 4.5B LOC at one year; 7B LOC / ~2M hours) | Claimed, cumulative marketing; "analyzed" ≠ "migrated" | [AWS Migration & Modernization page](https://aws.amazon.com/migration-and-modernization/) (accessed 2026; not re-fetched) | B as AWS claim / D as evidence |
| "8B lines processed" | Claimed | [Info-Tech note](https://www.infotech.com/software-reviews/vendor-technology-notes/aws-transform-says-it-s-processed-8-billion-lines-of-legacy-code) | C |
| Experian: 7 .NET Framework apps (~687,600 LOC) → .NET 8; ~300 engineering days saved | Claimed / Estimated | [AWS blog on 2026 Gartner MQ](https://aws.amazon.com/blogs/migration-and-modernization/aws-named-a-leader-in-gartners-2026-strategic-cloud-platform-services-magic-quadrant-16-years-running/) | B (vendor) / C |
| ADP: >8,000 undocumented business rules extracted from >200 mainframe programs (reverse engineering, not conversion) | Claimed | [AWS blog, mainframe reverse engineering](https://aws.amazon.com/blogs/migration-and-modernization/getting-mainframe-reverse-engineering-right-at-scale/) | B (vendor) |
| "Full transformation and testing of 250,000-line mainframe applications in six weeks" | Claimed | [AWS Transform product page](https://aws.amazon.com/transform/) | B (vendor) / D |

## Cost

- No token, compute or human-effort figure was published for the Java upgrades. The $260M is an infrastructure saving from Java 17, not a cost of doing the migration.

## Pitfalls and fixes

- None disclosed publicly. No defect, rollback, or "needed manual completion" rate.

## Our assessment

**Credibility.** The fact that Amazon upgraded a very large fleet to Java 17 quickly is credible (CEO statement + official blog). The two headline numbers are counterfactual estimates: 4,500 developer-years comes from dependency counts × an assumed per-dependency cost; $260M is a runtime-efficiency benefit that a manual upgrade would also have delivered. Neither measures AI productivity. The 79% figure counts *code reviews* that shipped unchanged, which is a useful acceptance proxy but says nothing about defects after merge.

**Conflicts of interest.** Strong: Amazon sells Q Developer / AWS Transform, and the post promoted the product. AWS Transform totals are cumulative marketing and count "analyzed" lines.

**Transferable to a 3M-line multi-service Java modernization.**
- Java version upgrades are the best-case migration class: same language, compiler as a strong oracle, deterministic recipes exist (OpenRewrite). A JDK upgrade step is a realistic, early "factory warm-up" task for a Java estate.
- The estimation method (count unit-level work items, e.g. dependencies, × a per-item manual cost) is a reusable template for our own baselines — but we should log *actual* human hours alongside, which Amazon did not publish.
- Not transferable: any implication that architecture changes (service decomposition, DB moves) go at the same speed. This case is version upgrades only.

**Open questions.** Post-merge defect rate; share of apps that needed manual completion; what tests gated each upgrade.

## Usable for

- **Book:** Ch 2 (The field so far — the most-cited, most-misread number); Ch 12 (The economics — how a counterfactual estimate is built and why "$260M" is not an AI saving).
- **Posts:** "Deconstructing Amazon's 4,500 developer-years: what was measured and what was estimated"; "79% of what? Reading AI acceptance metrics correctly."
