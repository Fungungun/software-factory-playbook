**English** · [简体中文](README.zh-CN.md) <!-- lang-switch -->

# Research

Our own synthesis layer. Raw material lives in `knowledge-base/`; this directory holds only the reviews and analyses built on it, and every judgment cites a KB ID or a public source.

- `literature-review/`: an academic-grade literature review (the field's landscape, techniques, problems, focal points, pain points, future directions)
- `cases/`: industry cases, one file each, named `YYYY-company-or-project-topic.md`

## Case template

```markdown
# <Company / project>: <what migration it did>

- Source: <link> (publication date), KB ID (if any)
- Evidence grade: A / B / C / D (see docs/quality-bar.md)
- Scale: lines of code, number of services, languages, time span
- Migration: from X to Y
- Method: tools, number of agents, orchestration, verification
- Results: claimed results vs. the evidence actually shown
- Cost: tokens / compute / people (if available)
- Pitfalls: problems encountered and how they were solved
- Our assessment: credibility, what's worth borrowing, doubts
- Can be used for: which book chapter / post / video
```
