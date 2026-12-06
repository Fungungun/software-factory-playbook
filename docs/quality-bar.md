**English** · [简体中文](quality-bar.zh-CN.md) <!-- lang-switch -->

# Quality Bar

Polish is welcome, but it has to rest on usefulness. Every piece of content to be published (post, article, chapter, video, diagram) goes through this list item by item before it ships.

Translation rules and the English–Chinese glossary are in [`i18n.md`](i18n.md).

## 1. At least one kind of "hard substance"

If a piece has none of these, it doesn't ship:

- **Reproducible data**: cost, time taken, success rate, token distribution, failure rate — with the experimental conditions.
- **A process you can follow**: checklists, decision trees, configs, prompt/spec templates that readers can take and use.
- **Failure modes + fixes**: exactly how it broke, how it was detected, how it was fixed, and how well the fix worked.
- **Decision criteria**: when to use A rather than B, and the threshold ("when coupling between services > X, do Y first").
- **A counter-intuitive conclusion + evidence**: something that contradicts the mainstream view, backed by evidence.

## 2. The "so what" test

After reading, the reader can answer: **what, concretely, can I do differently tomorrow?** If they can't → rewrite it or don't publish.

## 3. Evidence grades

Label every key claim with its grade, and don't mix them:

| Grade | Meaning | How to write it |
|---|---|---|
| A | Measured in our own experiments | Give the experimental conditions and where the data lives (`lab/...`) |
| B | Public sources (papers, official blogs, talks) | Give the link and date |
| C | Industry hearsay, podcast opinions | Cite the source; word it conservatively |
| D | Our speculation / predictions | Say explicitly "I think / I speculate" |

Additional conventions:
- When people say something themselves on a podcast or in a talk and a transcript is available to check, **the quote itself counts as B**; third-party retellings and general podcast opinions count as C.
- A prediction, no matter who makes it or how reliable the source, **counts as D as a prediction**. Write it as "B quote, D forecast".

## 4. Diagram standards

Diagrams must **carry information**, not decorate:

- Looking at the diagram answers a specific question (Which way does data flow? Where is the bottleneck? Who verifies whom?).
- It has a legend, direction and boundaries; no more than ~12 main elements — if it's complex, split it.
- Source files go into the repo (`assets/diagrams/`) so they can be edited and reused.

## 5. Date stamps

Tool-related content (specific products, versions, prices, capabilities) must carry a date, e.g. `[as of 2026-12]`. Content about principles doesn't need one.

## 6. Anti-patterns (delete on sight)

- Correct but empty statements: "AI will change software development", "testing matters".
- Opinions without mechanisms: saying "agents overclaim" without saying how to detect or constrain it.
- Piling up jargon, or giving concepts new names without adding anything new.
- Writing "it works great" without having run it.
