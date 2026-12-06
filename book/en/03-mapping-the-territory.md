**English** · [简体中文](../zh/03-mapping-the-territory.md) <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# Chapter 3. Mapping the territory

Before an agent edits a line of a large Java estate, someone has to know what that line is connected to. In a system that has grown for decades, the connections that matter most are often missing from the source tree. Two services share a database table. A Spring bean is wired by a property that only exists in production. A class is loaded by name from a string in a config file. A nightly batch job reads a message topic nobody remembers creating. This chapter shows how to build a map of those connections from several kinds of evidence, how to make the map usable by agents as well as people, and how to turn it into candidate slices of work. The aim is not a pretty architecture poster. The aim is a queryable graph that answers two questions a factory asks thousands of times: "what else breaks if this changes?" and "can this piece be finished and checked on its own?"

## What you'll be able to do

- Build a dependency graph of a multi-service Java estate from six layers of evidence: build, code, data, configuration, runtime wiring and messaging.
- Tell static evidence from runtime evidence, and record the provenance and confidence of every edge.
- Find dead-code candidates and hidden coupling, and decide when it is safe to act on them.
- Expose the map to agents as a deterministic tool rather than as prompt text.
- Turn the map into a ranked list of candidate slices along strangler boundaries, using a slice test based on independent verdicts and single writers.
- Pick Java tooling for each layer, knowing what each tool cannot see.

## 3.1 Why the map comes first

The strongest quantitative reason to map before generating is the size penalty measured on migration benchmarks. On RepoMod-Bench, which uses hidden, implementation-agnostic tests across 21 repositories, the best agent configuration passed 91.3% of tasks on repositories under 10,000 lines and 15.3% on repositories above 50,000 lines ([B](https://arxiv.org/abs/2602.22518)). Class-level translation loses 51–79% of method-level accuracy against function-level benchmarks ([B](https://arxiv.org/abs/2411.06145)). Whatever the exact mechanism, the practical lesson is that agents do well on bounded pieces and badly on large, tangled wholes. A multi-million-line estate has to be cut into pieces, and you cannot cut what you have not mapped.

The second reason is that structured, symbolic context beats asking a model to read raw code. Three results point the same way:

- **CodePlan** (Microsoft Research, FSE 2024) treated repository-level edits as planning over a dependency graph, with may-impact analysis after each edit to find new "obligations": callers, overriders and type dependents. It got 5 of 6 repositories through validity checks; baselines with the same context but no planning got none ([B](https://arxiv.org/abs/2309.12499)).
- **RepoGraph** (ICLR 2025) parses a repository at line level into a graph of definitions and references, and lets agents pull k-hop neighbourhoods around candidate symbols. Plugged into four SWE-bench methods it raised success by 32.8% relative on average ([B](https://arxiv.org/abs/2410.14684)).
- **Aider's repo map** ranks a file-dependency graph and packs the most relevant symbol definitions into a token budget that defaults to 1,000 tokens ([B](https://aider.chat/docs/repomap.html), as of December 2026).

A 2026 industrial result makes the same point for Java specifically: dependency-batched translation of a 51,000-line Java→Kotlin system reached 100% compile and test success, against 38% compile and 9% test success for file-by-file translation ([DepWareTrans, B, abstract only](https://arxiv.org/abs/2608.14128)).

One caution belongs here, and Chapter 14, *When the harness dissolves into the model*, returns to it. Retrieval tricks for code are being absorbed by models: agentic search over long context has largely replaced embedding-based retrieval in coding agents ([B](https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models)). What is *not* absorbed is knowledge the model cannot derive by reading the repository. Which services share the `ORDERS` table in production, which beans are actually instantiated under the production profile, and which code paths ran in the last thirteen months are facts about your running estate. They are not facts in the source. That is the part of the map worth building.

## 3.2 Six layers of coupling in a Java estate

A useful map of a large Java estate has six layers. Each one has static sources, runtime sources and blind spots. Build and call graphs (Layers 1 and 2) are the easiest to extract, which is why plans tend to stop there; the coupling that breaks slices usually lives in Layers 3–6 (D, inference).

> [AUTHOR NOTE: describe which layer of coupling surprised your team most in your own large Java modernization, anonymized — e.g. "a shared table no service owned" — and roughly how late in the project it was found.]

### Layer 1: the build graph

The build graph says which modules compile against which. It is the cheapest layer to extract and the most trustworthy for what it covers.

Tool options (as of December 2026):

- **Gradle**: `gradle dependencies` and `gradle dependencyInsight` per project, or a build scan, give resolved module and library graphs ([Gradle docs](https://docs.gradle.org/current/userguide/viewing_debugging_dependencies.html)).
- **Maven**: `mvn dependency:tree` gives the resolved tree; `mvn dependency:analyze` reports declared-but-unused and used-but-undeclared dependencies, which is a first cut at both dead dependencies and hidden ones ([maven-dependency-plugin](https://maven.apache.org/plugins/maven-dependency-plugin/)).
- **Cross-repository**: in an estate of hundreds of repositories, internal artifacts published to a repository manager are the joins. Parse every `pom.xml` and `build.gradle(.kts)` and match published coordinates to consumers, including version skew.

Blind spots: anything wired at runtime, anything reached over the network, and anything shared through the database.

### Layer 2: the code graph (types and calls)

The code graph says which classes and methods reference which. It is where CodePlan-style may-impact analysis lives.

Tool options (as of December 2026):

- **jdeps**, shipped with the JDK, reports package- and class-level dependencies from compiled classes and JARs, including use of JDK internal APIs ([Oracle docs](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jdeps.html)). It is fast and works on artifacts whose source you have lost.
- **Call-graph frameworks** such as SootUp ([site](https://soot-oss.github.io/SootUp/)) and WALA ([repo](https://github.com/wala/WALA)) build method-level call graphs with a choice of precision (class-hierarchy analysis is cheap and over-approximates; points-to analysis is precise and expensive).
- **Query engines** such as CodeQL ([site](https://codeql.github.com/)) and jQAssistant ([site](https://jqassistant.org/)) store the code model in a database you can query. jQAssistant puts it in a graph database, which suits the unified map below.
- **Lossless semantic trees**: OpenRewrite builds a type-attributed tree used for deterministic recipes, and Moderne positions it as "compiler-accurate context" for agents ([docs](https://docs.openrewrite.org/); vendor positioning B, not re-checked).

Blind spots: reflection, dependency injection, serialization, service loaders, dynamic proxies and string-based class loading. Section 3.3 deals with them.

### Layer 3: shared data

In an older estate, the database is usually the strongest coupling and the least visible. Two services that never call each other but both write `CUSTOMER_STATUS` are one service for migration purposes.

Static sources: SQL strings, JPA/Hibernate entity mappings, MyBatis XML mappers, stored procedures, views and triggers. Build a **CRUD matrix** (component × table × create/read/update/delete). The ACL 2026 COBOL paper lists CRUD matrices and data lineage among its standard outputs ([B](https://aclanthology.org/2026.acl-industry.4/)), and the same artefact is just as useful for Java.

Runtime sources: database-side statement statistics and audit logs attributed to the connecting service account or application name. On PostgreSQL, `pg_stat_statements` gives normalized statement statistics ([docs](https://www.postgresql.org/docs/current/pgstatstatements.html)); Oracle has equivalent views and auditing. Runtime evidence is what catches dynamic SQL built from strings and reporting jobs that connect directly.

Blind spots: shared service accounts (you see the table access but not which component did it), and stored procedures that themselves touch further tables. Fix the first by giving each component its own database user or setting the client application name on every connection before you start measuring.

### Layer 4: configuration

Configuration is code that was never compiled. It decides which implementation is active, which endpoint a client calls and which feature runs.

Static sources: `application*.properties`/`.yml` per profile, environment-specific overrides, JNDI names, feature-flag definitions, deployment descriptors and Helm or other deployment manifests if they already exist. Extract every key, every place that reads it, and every value per environment.

Runtime sources: the effective configuration of running instances. In Spring Boot, the actuator `env` and `beans` endpoints expose effective properties and the instantiated bean graph ([Spring Boot docs](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html), as of December 2026); restrict them to an internal network.

Blind spots: values injected by operators at deploy time, and configuration held in database tables. Treat config tables as part of Layer 3 *and* Layer 4.

### Layer 5: runtime wiring (reflection, DI, SPI, serialization)

This is where static call graphs lie. Spring component scanning, `@Conditional` beans, CDI producers, `Class.forName` on strings from configuration, `java.util.ServiceLoader` entries in `META-INF/services`, Java serialization, JAXB/Jackson polymorphic type handling and AOP proxies all create edges that no static analyzer sees without help.

Two approaches, best used together:

1. **Static resolution with framework models.** Resolve string constants passed to `Class.forName`, parse `META-INF/services`, read component-scan roots and conditional annotations. Record each such edge as *inferred*, not *proven*.
2. **Runtime observation.** Run the system under its realistic workloads with tracing (OpenTelemetry's Java agent instruments common frameworks without code changes; [docs](https://opentelemetry.io/docs/languages/java/), as of December 2026) or with coverage (JaCoCo's agent; [site](https://www.jacoco.org/jacoco/)), and record which classes and methods actually execute. Dump the effective bean graph per environment.

Blind spots: code paths only triggered by rare events (year-end, leap days, failover) during your observation window.

### Layer 6: messaging and network calls

Services in an estate of this age talk through HTTP, SOAP, RMI, JMS queues, Kafka topics, file drops and shared directories. Each one is an edge that crosses repositories.

Static sources: client definitions (Feign/JAX-RS/SOAP stubs), queue and topic names in code and config, OpenAPI/WSDL files, cron and scheduler definitions for file transfers.

Runtime sources: distributed traces (service-to-service spans), broker metadata (producers and consumers per topic, consumer groups), API gateway and load-balancer logs.

Blind spots: consumers outside your estate (partners, reporting tools), and files picked up by jobs on other machines.

### The layers in one table

| Layer | What it answers | Static source | Runtime source | Tool options (as of December 2026) | Typical blind spot |
|---|---|---|---|---|---|
| 1. Build | Who compiles against whom | POMs, Gradle files | Build scans | Gradle/Maven dependency reports | Network, DB, runtime wiring |
| 2. Code | Who calls or references whom | Bytecode, source | Coverage, traces | jdeps, SootUp, WALA, CodeQL, jQAssistant, OpenRewrite | Reflection, DI, proxies |
| 3. Data | Who reads/writes which table | SQL, JPA, mappers, procedures | DB statement stats, audit | SQL parsers, `pg_stat_statements`, DB auditing | Shared DB accounts |
| 4. Config | Which implementation and endpoint is live | Property files per profile | Effective config | Spring Boot actuator `env` | Operator-injected values |
| 5. Wiring | Which beans and classes exist at runtime | Annotations, `META-INF/services` | Bean dumps, class loading | Actuator `beans`, JaCoCo, OpenTelemetry agent | Rare-event paths |
| 6. Messaging | Who talks to whom across processes | Client stubs, topic names | Traces, broker metadata | OpenTelemetry, broker admin APIs | External consumers |

## 3.3 Building the unified graph

The six layers are useful only once they are joined. Build one graph, store it somewhere queryable (a graph database or plain relational tables both work), and regenerate it on a schedule.

### Schema

Keep the schema small:

- **Nodes**: repository, deployable service, module, package, class, method, table (and column for hot tables), stored procedure, config key, queue/topic, HTTP endpoint, scheduled job.
- **Edges**: `depends_on` (build), `calls`/`references` (code), `reads`/`writes` (data), `reads_config`, `instantiates` (wiring), `produces`/`consumes` (messaging), `exposes`/`invokes` (HTTP).
- **Edge attributes**, mandatory on every edge:
  - `provenance`: which extractor, which version, which input;
  - `evidence`: `static-proven`, `static-inferred`, `runtime-observed`, `human-asserted`;
  - `last_observed`: for runtime edges, the timestamp of the last observation;
  - `environment`: for config- and runtime-dependent edges.

The `evidence` attribute is what makes the map safe to automate against. An agent that is told "nothing calls this method" must be able to ask "according to what evidence, and how recently?"

### Procedure: build the first map in four passes

1. **Inventory.** List every repository, deployable, database schema, broker and scheduler. Cross-check against deployment records and the infrastructure inventory, not just the source-control organisation. Anything deployed that has no repository is a finding.
2. **Static pass.** Run the Layer 1, 2, 3, 4 and 6 extractors on every repository. Load results with `static-proven` or `static-inferred` evidence. Expect this pass to dominate the first weeks for an estate of hundreds of services.
3. **Runtime pass.** Turn on tracing, coverage and database statement collection in an environment that sees production-like load, and ideally in production with sampling. Collect for a full business cycle (see the decision rule in 3.4). Load results as `runtime-observed`.
4. **Reconcile.** Compare the two. Three classes of difference matter:
   - *static edge, never observed at runtime*: dead-code or rare-path candidate (3.4);
   - *runtime edge with no static counterpart*: hidden coupling (3.5);
   - *both present*: confirmed edge.

Write the reconciliation report per service. It becomes the first section of the service's spec package in Chapter 4, *Recovering intent*.

> [LAB TODO: measure, on a public multi-module Java codebase, how many runtime-observed edges have no static counterpart in jdeps and in a points-to call graph, and how many static edges are never exercised by the project's test suite.]

### Diagram: from evidence to slices

```mermaid
flowchart LR
  subgraph Static["Static evidence"]
    B[Build files<br/>Gradle/Maven]
    C[Bytecode and source<br/>jdeps, call graphs]
    D[SQL, JPA, procedures]
    F[Config files per profile]
  end
  subgraph Runtime["Runtime evidence"]
    T[Traces and coverage<br/>OTel, JaCoCo]
    Q[DB statement stats]
    M[Broker metadata]
  end
  B & C & D & F -->|static-proven / inferred| G[(Unified graph<br/>edges carry provenance,<br/>evidence, last_observed)]
  T & Q & M -->|runtime-observed| G
  G --> R{Reconcile}
  R -->|static only| DC[Dead or rare-path candidates]
  R -->|runtime only| HC[Hidden coupling]
  R -->|both| S[Slice candidates<br/>scored in 3.7]
  DC & HC -->|human triage| G
```

The diagram answers one question: where does each edge in the graph come from, and what happens to disagreements between static and runtime evidence? Disagreements are not discarded. They are routed to people, and the decision goes back into the graph as a `human-asserted` edge or a deletion.

## 3.4 Dead code: prove absence before deleting

Dead code matters for two reasons. Every dead line migrated is wasted generation, review and verification effort. And dead code inflates the size of a slice, which pushes it toward the size range where agent success collapses.

But "dead" is a claim about absence, and absence is hard to observe. Static unreachability misses reflective entry points. Runtime non-observation misses anything that did not happen in the window: the annual regulatory report, the leap-year branch, the failover path.

### Decision rule: when code may be treated as dead

Treat a method, class or endpoint as **dead** only if all four hold (D, my heuristic; the thresholds are proposals to tune to your estate):

1. **Static**: unreachable from any entry point in the unified graph, including inferred reflective and DI edges.
2. **Runtime**: not observed in production for at least one full business cycle. For most enterprise estates that means **at least 13 months**, so that every annual job has run once. Where you cannot wait, use a shorter window only for code with no date- or calendar-dependent logic, and say so in the record.
3. **No external surface**: not reachable from a published API, a message topic with external consumers, or a scheduled job.
4. **Tombstone passed**: a cheap log or metric emitted on entry ("tombstone") has been deployed for at least one release cycle and has not fired.

If only 1 holds, the code is a *candidate*. If 1–3 hold, it can be excluded from migration scope but kept callable in the legacy system. If all four hold, delete it in the legacy system *before* migration, so the old and new systems agree.

### Failure mode: the year-end job

*How it breaks.* Runtime coverage over three months shows a reconciliation module never runs. The team excludes it from the migrated service. In January the year-end close fails on the new system.

*How to detect it.* Before excluding anything, query the graph for scheduled-job edges and calendar logic (`Calendar`, `LocalDate` comparisons against month or year boundaries, cron expressions with day-of-year or month fields) reaching the candidate.

*How to fix it.* Apply the 13-month rule, or keep the code in scope and cover it with characterization tests driven by synthetic dates (Chapter 4).

## 3.5 Hidden coupling

Hidden coupling is any dependency that would break a slice but does not appear in Layers 1 and 2. In an old Java estate the usual suspects are shared tables, shared configuration, reflective wiring and undocumented message consumers.

### Detection techniques

- **Shared-table detection.** From the CRUD matrix, list every table written by more than one deployable. Each is a coupling edge between those deployables even if they never call each other. Tables read by many and written by one are easier: the writer owns them.
- **Co-change analysis.** Mine version history for files in different modules or repositories that change in the same commits or the same tickets. High co-change between components with no graph edge often points to an implicit contract: a shared file format, a duplicated enum, a protocol agreed by convention.
- **Config fan-out.** List config keys read by more than one deployable. A key such as `pricing.rounding.mode` read by three services is a shared business rule.
- **Runtime-only edges** from the reconciliation step in 3.3.
- **Enforced rules.** Once a boundary is chosen, freeze it with executable architecture tests so it cannot silently erode while agents work. ArchUnit expresses package and layer rules as JUnit tests ([site](https://www.archunit.org/), as of December 2026); jQAssistant can express similar constraints as graph queries.

### Decision rule: when shared data blocks a slice

For each candidate slice, count the tables it writes that another deployable also writes (D, my heuristic):

| Shared written tables | Treatment |
|---|---|
| 0 | Slice can move independently on the data side. |
| 1–2 | Slice can move if one owner is designated and the other writers go through an API or a change-data-capture feed first. Plan this as its own preceding slice. |
| 3 or more | Do not slice here. Either merge the writers into one slice or extract a data-owning service first. |

Read-only sharing is not a blocker, but it is a contract: the slice must preserve the table's semantics (column meanings, null conventions, timing) for its readers, and that becomes a spec statement in Chapter 4.

### Failure mode: the build graph says independent, the database says otherwise

*How it breaks.* Two services have no build or call edge between them, so they are assigned to different agents as separate slices. Both rewrite their persistence layer. One changes how a status column is written; the other's batch job reads the column and starts misclassifying records. Each slice passes its own tests.

*How to detect it.* The CRUD matrix shows both services writing the same table. Runtime statement statistics confirm it. Co-change history often shows past commits that touched both.

*How to fix it.* Treat the table as a coupling edge in slicing. Either assign both writers to one slice with a single writing agent, or first extract table ownership into one service and add a cross-service characterization test on the table's contents (Chapter 4, golden data).

> [AUTHOR NOTE: if you have an anonymized example of a shared-table or shared-config coupling found late in your own large Java modernization, describe how it was found and what it cost to fix.]

## 3.6 Making the map consumable by agents

A map that only humans read is a document. A map that agents can query is a control surface. The research cited in 3.1 suggests three ways to expose it, and each has a different shelf life.

**1. Graph queries as tools.** Expose the unified graph through a small set of deterministic queries callable by agents (as a command-line tool or an MCP server, as of December 2026):

- `impact(symbol)`: CodePlan-style may-impact set for a proposed change, across all six layers, with evidence levels;
- `neighbourhood(symbol, k)`: RepoGraph-style k-hop subgraph;
- `owners(table)`, `consumers(topic)`, `readers(config_key)`;
- `slice_of(symbol)` and `slice_boundary(slice)`: which slice a symbol belongs to and what crosses its boundary.

These are facts about the estate, so they do not age with model releases. A stronger model will use them better, not need them less.

**2. Compact maps in context.** Aider's ranked repo map shows that a small, ranked summary of definitions is a cheap way to orient a model ([B](https://aider.chat/docs/repomap.html)). For agents working within one slice, generate a slice map: entry points, boundary edges, tables, topics and config keys, within a fixed budget. This is the part most likely to be absorbed by models doing their own exploration, so keep it generated, not hand-written.

**3. Analysed intermediate representation.** For spec recovery (Chapter 4), the evidence favours running deterministic parsing and control- and data-flow analysis first and giving the model the enriched IR rather than raw code ([ACL 2026, B](https://aclanthology.org/2026.acl-industry.4/); [COBRAIN, B](https://conf.researchr.org/details/ease-2025/ease-2025-research-papers/57/LLM-Vs-Rule-Based-The-COBRAIN-Tool-and-An-Empirical-Study-on-Extracting-Business-Ru)). For Java, the type-attributed trees and call graphs from Layer 2 are that IR.

### Decision rule: graph tool or prompt text?

- If the information can be computed deterministically from code, config, runtime data or the database, **compute it and expose it as a tool**. Do not ask a model to infer it from reading.
- If the information is a summary to help orientation, generate it into context within a token budget, and expect to delete that step when models stop benefiting from it. AgentModernize found its pipeline's benefit was inversely correlated with model capability ([B](https://arxiv.org/abs/2605.17535)), which is the pattern to expect here too.
- If the information is a judgement (is this coupling intended? is this table owned by this service?), it is a **human-asserted** edge. Record who asserted it and when.

### Failure mode: stale map, confident agent

*How it breaks.* The graph was built two months ago. Agents have since moved code across modules. An agent queries `impact()` and gets a clean answer, edits a method, and breaks a caller that did not exist at map time.

*How to detect it.* Every query result carries the graph build timestamp and the commit it was built from. A gate compares that commit with the agent's working tree.

*How to fix it.* Rebuild Layers 1 and 2 incrementally on every merge to the main branch (they are cheap), Layers 3–6 nightly, and refuse `impact()` answers older than the agent's base commit for the touched modules. Chapter 8, *The infrastructure bottleneck*, covers the build capacity this needs.

## 3.7 From map to slices

The map's main output is a list of candidate slices: pieces of the estate that a factory can migrate, verify and cut over one at a time. Two bodies of evidence shape what a good slice is.

From architecture: Fowler's **Strangler Fig** replaces a system incrementally by routing functionality to new components until the old can be retired ([B](https://martinfowler.com/bliki/StranglerFigApplication.html)). Slices should therefore sit where you can put a router: an HTTP route, a message topic, a batch job boundary, a table owner.

From factory practice: work parallelises when **each piece has its own independent pass/fail signal and a single writer**. Sixteen agents in Anthropic's C-compiler run gave no speed-up on one monolithic verdict until a GCC reference oracle gave each agent a distinct failing file ([B](https://www.anthropic.com/engineering/building-c-compiler)), and Microsoft reports that "migrating feature by feature works better than translating a component line by line" ([B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)). Chapter 5, *Factory architecture*, sets out the multi-agent evidence behind this rule. No published study compares slicing strategies head to head (module, interface-first, strangler, test-by-test), so what follows is a synthesis (D).

A note on terms. In this book a **slice** is a unit of migration and cutover: something you can route, verify and switch over on its own. The factory then breaks each slice into **work units**, each with its own verdict and a single writer (Chapter 5). A small slice may be a single work unit; a large one is many.

### The slice test

A candidate slice passes if it meets all five conditions:

1. **Routable**: there is a seam where traffic, messages or jobs can be switched between old and new (strangler boundary).
2. **Verdict-bearing**: it can be given its own executable oracle (characterization tests, dual-run comparison, data reconciliation) that does not depend on other slices being finished. Chapter 4 builds this.
3. **Single-writer data**: it writes no table that another slice also writes, or the shared-table rule in 3.5 has been applied.
4. **Bounded size**: the code it contains, after dead-code removal, is small enough for agents to handle reliably. Given the RepoMod-Bench size collapse, aim for slices **under about 10,000 lines** and treat anything **above about 50,000 lines** as needing further cutting (D, inference from [B](https://arxiv.org/abs/2602.22518); these thresholds will move with model capability, so re-measure them in your own harness).
5. **Narrow boundary**: the number of edges crossing the boundary (calls, tables, topics, config keys) is small relative to edges inside it.

### Procedure: generate and rank candidate slices

1. **Seed from seams.** List every routable seam: HTTP route prefixes, SOAP operations, topics, scheduled jobs, UI entry points. Each seam is a seed.
2. **Grow by reachability.** From each seed, collect the reachable subgraph across all layers, stopping at nodes reachable from many seeds (shared libraries, shared tables). Those shared nodes are candidate *platform slices* to be handled first or kept as-is behind an interface.
3. **Merge on shared writes.** Merge seeds whose subgraphs write the same tables, unless you plan to extract table ownership first.
4. **Measure.** For each candidate, compute size, boundary width (count of crossing edges by type), number of shared written tables, existing test coverage of its entry points, and runtime traffic volume.
5. **Classify by oracle readiness** (decision rule below).
6. **Order.** Within each class, put leaf slices (few inbound edges) before hub slices, and same-language re-platforming before cross-language rewriting. Public evidence is strongest for same-language migrations inside strong build systems (Google, Brex; see Chapter 2, *The field so far*).
7. **Freeze boundaries.** For each slice that will be worked on, add ArchUnit or equivalent rules that fail the build if code inside the slice gains new dependencies across the boundary.

### Decision rule: oracle readiness classes

| Class | Condition (D, my heuristic) | What to do |
|---|---|---|
| **Ready** | Passes all five slice-test conditions; existing tests exercise its entry points; read-heavy or with replicable writes | Build the spec package (Chapter 4) and schedule for the factory |
| **Needs oracle** | Passes 1, 3, 4, 5, but no adequate oracle exists | Invest in characterization and dual-run harnesses first; no generation yet |
| **Needs cutting** | Fails 4 or 5 | Split along internal seams found in the graph; re-run the test |
| **Needs data work** | Fails 3 | Extract table ownership as a preceding slice |
| **Leave in place** | Low change rate, low risk, no business driver | Wrap behind an interface; do not migrate now |

```mermaid
flowchart TD
  S[Candidate slice] --> A{Routable seam?}
  A -- no --> X[Re-seed from a different seam]
  A -- yes --> B{Writes a table another<br/>slice writes?}
  B -- yes --> DW[Needs data work:<br/>extract table owner first]
  B -- no --> C{Size under ~10K lines<br/>and narrow boundary?}
  C -- no --> NC[Needs cutting]
  C -- yes --> D{Independent oracle<br/>exists and passes on legacy?}
  D -- no --> NO[Needs oracle:<br/>build characterization and dual-run]
  D -- yes --> R[Ready: build spec package,<br/>schedule for factory]
```

This decision tree answers: given a candidate slice, what is the next piece of work, and is it generation or something before generation? For a typical old estate, expect most candidates to land in "needs oracle" or "needs cutting" on the first pass. That is the honest finding, not a failure of the method.

> [AUTHOR NOTE: describe, anonymized and in orders of magnitude only, how the first-pass classification came out in your own large Java estate (e.g., "a minority ready, most needing an oracle").]

> [LAB TODO: measure agent success on a public Java codebase cut into slices of different sizes (e.g., under 5K, 5–20K, over 50K lines) with the same oracle, to check whether the RepoMod-Bench size collapse holds for within-language Java re-platforming tasks.]

### Failure mode: slicing by module, not by verdict

*How it breaks.* Slices are drawn along existing Maven modules. Several modules have no tests of their own and are only tested through an end-to-end suite that exercises all of them. Agents working on different modules all see the same end-to-end failures, fix the same symptom, and overwrite each other's changes, the same pattern the C-compiler run hit on the Linux kernel.

*How to detect it.* For each slice, count failing tests that are attributed to it alone. If most failures are shared across slices, the slices have no independent verdict.

*How to fix it.* Either re-draw slices so each has its own tests, or build a reference oracle that isolates them: run the legacy implementation for all modules except one, and the new implementation for that one, so each failure has one owner. This is the Java estate's equivalent of the GCC oracle; Chapter 5 turns it into work-unit design.

## Playbook

1. Inventory repositories, deployables, schemas, brokers and schedulers; reconcile with what is actually deployed.
2. Extract Layers 1–6 statically; load into one graph with provenance and evidence on every edge.
3. Turn on tracing, coverage and database statement collection; give each component its own DB identity first.
4. Collect runtime evidence for a full business cycle; plan for 13 months if annual processes exist, and start now.
5. Reconcile static and runtime edges; triage dead-code candidates and hidden coupling with owners.
6. Delete truly dead code in the legacy system before migrating, using tombstones.
7. Build the CRUD matrix and apply the shared-table rule.
8. Expose `impact`, `neighbourhood`, `owners`, `consumers` and `slice_of` as deterministic tools with timestamps; rebuild incrementally on merge.
9. Seed slices from routable seams, grow by reachability, merge on shared writes, measure and classify by oracle readiness.
10. Freeze chosen boundaries with ArchUnit-style rules before any agent works inside them.
11. Send "ready" slices to Chapter 4 for a verifiable spec package; send the rest to oracle, cutting or data work.

## Key takeaways

- Agent success collapses with codebase size (91% under 10K lines, 15% above 50K on one hidden-test benchmark), so a factory needs a map to cut the estate into bounded pieces.
- The coupling that breaks Java migrations lives mostly outside the build and call graphs: shared tables, configuration, reflective wiring and messaging. Map all six layers.
- Every edge needs provenance and an evidence level. "Nothing calls this" is only actionable when you know by what evidence and how recently.
- Dead code is a claim about absence. Require static unreachability, a full business cycle of runtime silence and a tombstone before deleting.
- Expose the map to agents as deterministic queries. Facts about your running estate are not absorbed by better models; reading summaries are.
- A good slice is routable, has its own independent verdict, has a single writer for its data and is small. Most first-pass candidates will need an oracle or more cutting before any generation.

## Sources

- RepoMod-Bench, arXiv 2602.22518 (Feb 2026): https://arxiv.org/abs/2602.22518 (B)
- ClassEval-T, arXiv 2411.06145: https://arxiv.org/abs/2411.06145 (B)
- CodePlan, arXiv 2309.12499 (FSE 2024): https://arxiv.org/abs/2309.12499 (B)
- RepoGraph, arXiv 2410.14684 (ICLR 2025): https://arxiv.org/abs/2410.14684 (B)
- Aider repo map documentation: https://aider.chat/docs/repomap.html (B, as of December 2026)
- DepWareTrans, arXiv 2608.14128: https://arxiv.org/abs/2608.14128 (B, abstract)
- Anthropic, "The new rules of context engineering for Claude 5 generation models" (24 Jul 2026): https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models (B)
- Leveraging Generative AI for Extracting Business Requirements from Legacy COBOL and PL/I Code, ACL 2026 Industry Track: https://aclanthology.org/2026.acl-industry.4/ (B, industry self-report)
- COBRAIN, EASE 2025: https://conf.researchr.org/details/ease-2025/ease-2025-research-papers/57/LLM-Vs-Rule-Based-The-COBRAIN-Tool-and-An-Empirical-Study-on-Extracting-Business-Ru (B, abstract)
- AgentModernize, arXiv 2605.17535: https://arxiv.org/abs/2605.17535 (B)
- Fowler, Strangler Fig Application: https://martinfowler.com/bliki/StranglerFigApplication.html (B)
- Anthropic, "Building a C compiler with a team of parallel Claudes" (5 Feb 2026): https://www.anthropic.com/engineering/building-c-compiler (B)
- Microsoft Command Line, "Cheap code, precious trust" (26 Oct 2026): https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/ (B)
- Tool documentation (tool options, as of December 2026; not re-checked for this draft):
  - Gradle dependency reports: https://docs.gradle.org/current/userguide/viewing_debugging_dependencies.html
  - Maven Dependency Plugin: https://maven.apache.org/plugins/maven-dependency-plugin/
  - jdeps: https://docs.oracle.com/en/java/javase/21/docs/specs/man/jdeps.html
  - SootUp: https://soot-oss.github.io/SootUp/
  - WALA: https://github.com/wala/WALA
  - CodeQL: https://codeql.github.com/
  - jQAssistant: https://jqassistant.org/
  - OpenRewrite: https://docs.openrewrite.org/
  - ArchUnit: https://www.archunit.org/
  - JaCoCo: https://www.jacoco.org/jacoco/
  - OpenTelemetry Java: https://opentelemetry.io/docs/languages/java/
  - Spring Boot actuator endpoints: https://docs.spring.io/spring-boot/reference/actuator/endpoints.html
  - PostgreSQL `pg_stat_statements`: https://www.postgresql.org/docs/current/pgstatstatements.html
