# Writing brief for book chapter drafts

Applies to every chapter draft in `book/en/`.

## Read first
- `book/OUTLINE.md`: thesis, audience, chapter list
- `docs/quality-bar.md`: evidence grades and anti-patterns. Follow it strictly.
- `docs/confidentiality.md`: never name the author's employer or any internal project
- `research/literature-review/reports/AI software factories for legacy modernization.md`: the main source
- `research/literature-review/research_notes/AI software factories for legacy modernization/*.md`: verified detail. Prefer `[verified]`/`[corrected]` values.
- `knowledge-base/digests/*.md`: the author's earlier notes. Where the review's Appendix A corrects them, the review wins.
- `research/cases/*.md`, if present: case files

## Voice and form
- English. Clear, direct and dense, in the tradition of the classic O'Reilly and Manning engineering books. No hype and no filler.
- Every chapter has a one-paragraph opening, a "What you'll be able to do" list, the body, a "Checklist" or "Playbook" section, "Key takeaways", and "Sources".
- Every chapter has at least one of each: a concrete procedure, a decision rule with thresholds, a failure mode with its fix, and a diagram as a Mermaid code block that carries real information.
- Cite inline as markdown links with an evidence grade, e.g. "([B](url))". The Sources section lists the full URLs.
- Put a date on any tool- or model-specific statement, e.g. "as of December 2026".
- Never invent the author's personal experiences, numbers or anecdotes. Where one would help, insert a placeholder: `> [AUTHOR NOTE: describe ... from your own large Java modernization, anonymized]`.
- Where our own experiment data would strengthen a claim, insert `> [LAB TODO: measure ...]`.
- Length: about 4,000–6,000 words per chapter.
- File header: `<!-- status: draft | generated 2026-12-02 | needs author review -->`
