**English** · [简体中文](2024-meta-java-to-kotlin.zh-CN.md) <!-- lang-switch -->

# Meta: Android codebase Java → Kotlin with the rule-based "Kotlinator"

Verification status: primary blog verified 2026-12-02 (notes file 01, Q3).

## Summary card

- **Source:** Engineering at Meta, "Translating Java to Kotlin at Scale", 18 Dec 2024 — https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/ . KB ID: none yet.
- **Evidence grade:** B (first-party engineering blog; no peer-reviewed paper).
- **Scale:** "tens of millions of lines" (virtually all actively developed Android code); "well past the halfway point" at publication.
- **Migration:** cross-language between closely related JVM languages: Java → Kotlin.
- **Method:** **rule-based, not LLM-based.** ~50 preprocessing steps (on Meta's Editus tool) → headless IntelliJ J2K converter → ~150 postprocessing steps → linters with autofix → build-error-driven fixes. Prerequisite: make Java null-safe first (Nullsafe/NullAway) to avoid NPEs.
- **Verification method:** build + linters + existing tests (details not quantified).

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| Target: "tens of millions of lines"; "well past the halfway point" | Claimed (progress, no exact count) | [Meta Engineering, 18 Dec 2024](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/) | B |
| ~50 pre- and ~150 post-processing steps | Measured (pipeline description) | same | B |
| Typical remote conversion ~30 minutes | Measured (self-reported) | same | B |
| By hand: clicking the J2K button "almost 100,000 times" | Estimated | same | B |

**Measured:** pipeline shape; conversion time. **Estimated:** manual-click baseline. **Claimed:** >50% progress. **Predicted:** completion of virtually all active code.

## Cost

- None published.

## Pitfalls and fixes

- Null-safety mismatch Java vs Kotlin → enforce nullability annotations in Java *before* converting.
- J2K output alone is not idiomatic/compilable at scale → hundreds of deterministic post-processing rules plus build-error-driven fixes.
- No defect or rollback rates published.

## Our assessment

**Credibility.** High for the approach (detailed first-party description); progress figures are coarse.

**Conflicts of interest.** Low (Meta does not sell the tool).

**Transferable to a 3M-line multi-service Java modernization.**
- **Counter-evidence to "LLMs are required"**: the largest cross-language migration in this collection is rule-based. For closely related targets (Java → modern Java, Java → Kotlin, framework upgrades), a deterministic pipeline can carry most of the volume; LLMs are best used for the long tail and for writing the rules.
- **Fix the source first** (null-safety, annotations) to make translation safe — analogous to adding characterization tests and explicit contracts before migration.
- Build-error-driven fix loops are the same mechanism agents use; this can be a deterministic first pass before agents.

## Usable for

- **Book:** Ch 2 (counterpoint); Ch 5 (hybrid deterministic + LLM factory); Ch 4 (preparing the source before migration).
- **Posts:** "The biggest cross-language migration didn't use an LLM"; "Make it null-safe before you make it Kotlin."
