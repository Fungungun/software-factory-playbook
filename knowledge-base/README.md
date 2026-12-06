**English** · [简体中文](README.zh-CN.md) <!-- lang-switch -->

# Knowledge Base

Every external input (research documents you hand over, articles, podcasts, papers, web pages, spreadsheets, your own notes) lands here first. It is the project's "fact layer": the research review, posts and the book all cite from here.

## Why preprocess, but also keep the originals

Storing only originals isn't enough:
- Originals come in every format (Claude Doc, web page, PDF, Excel, podcast), which makes them hard to search, compare and cite quickly when writing.
- A single original mixes facts, opinions, predictions and our own inferences. If they aren't separated, "some CEO's prediction" ends up cited as fact — a direct violation of the quality bar.
- Web pages get redesigned and disappear; a link is not knowledge.

Storing only summaries isn't enough either:
- Summaries lose information and carry the biases of how we understood things at the time. When our perspective changes, we need to go back and reread the original.

So there are two layers, plus an index:

| Layer | Location | Content | Rules |
|---|---|---|---|
| Originals | `raw/` | Stored as-is, converted to Markdown (web pages as snapshots, spreadsheets as CSV, PDFs as text + the original file) | **Never modified**; source metadata in the header |
| Digest cards | `digests/` | One card per original: key points, quotable claims (with evidence grades), entities and concepts involved, which chapter/post it can feed, open questions to verify | Can be updated at any time |
| Index | `INDEX.md` | One line per original: ID, title, type, date, topic tags, links to the original and the digest card | Updated on every intake |

## Intake process (every time you give me new material)

1. Assign an ID (incrementing from `KB-0001`), save the original as `raw/YYYY-MM-DD-slug.md`, and write the source metadata in the header.
2. Write the digest card `digests/KB-XXXX-slug.md` (template below).
3. Label key claims with A–D evidence grades; mark second-hand retellings as C and list the primary sources to trace.
4. Update `INDEX.md`.
5. If it changes a judgment in the review, update the corresponding place in `research/literature-review/` and cite the source ID.

## Digest card template

```markdown
# KB-XXXX: <title>
- Original: raw/...    Source: <link>    Date:
- Type: internal note / article / podcast / paper / document / data
- Topic tags:

## In one sentence
## Key points
## Quotable claims
| Claim | Source (original or primary source) | Evidence grade | Notes |
## Concepts and entities
## Can be used for (book chapters / post topics)
## To verify / to trace
```

## Confidentiality

**This repository is public. `raw/` does not go into the public repository** (it is in `.gitignore`): originals live only on the author's machine or in a separate private repository, and the public repository keeps only digest cards and the index.


`raw/` may contain unpublished personal notes and is **never published directly**. External citations use only public sources and follow `docs/confidentiality.md`.
