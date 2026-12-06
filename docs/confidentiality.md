**English** · [简体中文](confidentiality.zh-CN.md) <!-- lang-switch -->

# Confidentiality rules

This is a personal repository, and its content will eventually be public. Information from company work (including the [internal project] modernization project) must be strictly kept out.

## Never in the repository

- Company code, configuration, internal documents, screenshots, chat logs, tickets.
- Internal system names, service names, customer names, colleagues' names.
- Unpublished business data, contracts, budgets, specific cost figures.

## Allowed, but anonymized

- General experience and lessons, written as "an enterprise system about 30 years old, with millions of lines of Java and hundreds of services".
- The kinds of problems encountered (build bottlenecks, agent overclaiming, synchronization overhead), without identifying details.
- Orders of magnitude rather than exact figures ("hundreds of agents in parallel" rather than an exact count).

## Pre-publication check

- [ ] Remove every name and detail that could point to the company or the project
- [ ] Don't mention facts that only insiders would know
- [ ] Where needed, check against the company's external communications / social media policy

## Preferred approach

If something can be demonstrated with **experiments on public projects** (`lab/`), don't cite company experience. Company experience serves only as corroboration: "I have seen the same problem on a real large-scale project."
