**English** · [简体中文](README.zh-CN.md) <!-- lang-switch -->

# Lab

Software factory migration experiments run in the open on large public legacy codebases, producing reproducible data. This is the core of the whole project's credibility.

## Project selection criteria

- Public, with a permissive license; long history (10+ years), large (hundreds of thousands to a million-plus lines), complex dependencies
- A usable test suite (to judge equivalence)
- A migration target representative of the industry: containerization / cloud / database change / language change

## What to record for each experiment

- Goal and success criteria (machine-verifiable)
- Orchestration approach and configuration (committed to the repo)
- Cost: tokens, compute, wall-clock time, number of human interventions
- Quality: build pass rate, test pass rate, regressions, share of tasks the agent claimed done that weren't actually done
- Conclusions → `field-notes/` and the book
