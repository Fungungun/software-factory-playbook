**English** · [简体中文](candidates.zh-CN.md) <!-- lang-switch -->

# Lab candidates: public Java codebases for factory experiments

Status: shortlist, measured 2026-12-03. Purpose: choose the codebase for Experiment 001 (see `experiments/001-ofbiz-oracle-first-jdk17-replatform.md`).

Selection criteria come from `lab/README.md`: public, permissive licence, 10+ years of history, hundreds of thousands to millions of lines, complex dependencies, a usable test suite, and a migration target that is representative (containers, cloud, database change, language change). We added two criteria that matter for this book:

- **A frozen legacy baseline that predates AI agents.** Several candidates now receive agent-authored commits upstream (see "AI involvement" below). An old maintenance branch gives a starting point that no agent touched, and the later upstream branches give a human-made reference migration to compare against.
- **A real relational database with business invariants**, so that data reconciliation (Chapter 11) and write-path checks (Chapter 9) have something to check.

## How the facts were collected

- Each repository was cloned twice into the session scratchpad, never into this repo: a `--depth 1` checkout for counting, and a treeless (`--filter=tree:0`) bare clone for history. No build scripts were run.
- Lines of code: `scc` 3.7.0, `code` column (excludes blanks and comments). XML counts are reported separately because in OFBiz much of the program logic lives in XML (entity definitions, service definitions, minilang, screen widgets).
- History: `git log --reverse` on the default branch (first commit), `git rev-list --count HEAD` (total commits, includes bot commits such as dependabot), commits and distinct author e-mails since 2025-12-01 (activity).
- Tests: number of `@Test` annotations in `*.java`, plus OFBiz XML `<test-case>` entries. This is a size proxy, not a test count at runtime (parameterized tests, JUnit 3 `test*` methods and Groovy tests are not fully counted).
- AI involvement: count of commits since 2025-12-01 whose author or body mentions Claude, Copilot, Codex or Cursor (case-insensitive grep). This is a rough signal with some false positives (for example "cursor" in database code).
- CI duration could not be measured: the GitHub API was not reachable from this session. Treat all CI-time figures in the experiment designs as estimates.

Source for each row: the GitHub repository at the commit listed, measured 2026-12-03 `[as of 2026-12]`.

## Summary table

| | Apache OFBiz | Apache Fineract | OpenMRS core | DSpace | Apache Roller | Jenkins core |
|---|---|---|---|---|---|---|
| Domain | ERP / e-commerce | Core banking (loans, savings, GL) | Electronic medical records | Institutional repository | Blog server | CI server |
| Repo (commit measured) | [apache/ofbiz-framework](https://github.com/apache/ofbiz-framework) `c2edf8affd` + [apache/ofbiz-plugins](https://github.com/apache/ofbiz-plugins) `1827d5aae9` | [apache/fineract](https://github.com/apache/fineract) `50afde046f` | [openmrs/openmrs-core](https://github.com/openmrs/openmrs-core) `971fa87bb9` | [DSpace/DSpace](https://github.com/DSpace/DSpace) `d8988611d5` | [apache/roller](https://github.com/apache/roller) `2352fd9c84` | [jenkinsci/jenkins](https://github.com/jenkinsci/jenkins) `d9dd3f0d58` |
| First commit in git | 2006-07-01 ("Initial OFBiz import from revision 7923 of the old svn.ofbiz.org SVN repository"; project dates from 2001) | 2012-04-20 | 2006-05-02 | 2002-05-03 (cvs2svn import) | 2005-06-07 | 2006-11-05 |
| Total commits | 30,893 (+4,888 plugins) | 12,708 | 13,366 | 25,537 | 5,241 | 39,012 |
| Java LOC (code) | 259,218 (+6,680 plugins) | 713,048 | 175,218 | 433,090 | 78,093 | 219,598 |
| Other significant code | XML 403,278; Groovy 57,428; JS 9,898 (+ plugins XML 33,545) | XML 105,567; SQL 22,163 | XML 173,202; Properties 35,192 | XML 43,302; SQL 5,675 | Properties 7,606; XML 5,650 | Properties 47,104 (i18n); JS 15,586; Jelly views (929 files, not counted by scc) |
| Total LOC (all languages, code) | 937,442 (+89,297 plugins) | 1,196,863 | 394,981 | 512,970 | 129,593 | 364,217 |
| Modules | 34 components (`ofbiz-component.xml`) in framework + 9 in plugins trunk; 848 entities, 3,587 service definitions | 46 `include` lines in `settings.gradle` (Gradle multi-project) | 8 Maven modules | 10 Maven modules | 2 Maven modules | 8 Maven modules |
| Build tool | Gradle (each active component registered as a Gradle subproject) | Gradle (multi-project) | Maven | Maven | Maven | Maven (+ yarn for front end) |
| Java level (trunk) | 25 | 25 (toolchain) | 21 | 21 | 21 | per parent POM |
| Databases | Entity engine with datasources for H2 (default on trunk since 2026-05), Derby (default on all release branches), PostgreSQL, MySQL, Oracle, MSSQL, DB2 and others in `entityengine.xml` | MariaDB, MySQL, PostgreSQL (a docker-compose file per database in the repo root) | MariaDB (docker-compose default), MySQL, PostgreSQL (PostgreSQL install support since 2012, TRUNK-2652) | PostgreSQL only (H2 for tests) | Derby, MySQL, PostgreSQL, Oracle, MSSQL, DB2, HSQLDB (`sql/*.properties`) | None (XML files on disk) |
| Test-size proxy | 1,046 `@Test`; 120 XML `<test-case>`; 108 Groovy test files | 8,555 `@Test`; separate `integration-tests` module (~344 entries in its main test package) | 6,267 `@Test` | 6,098 `@Test` | 1,003 `@Test`; Playwright IT module | 3,820 `@Test` |
| Licence | Apache-2.0 | Apache-2.0 | MPL-2.0 with Healthcare Disclaimer (weak copyleft: modified files stay MPL) | BSD-3-Clause | Apache-2.0 | MIT |
| Commits / authors since 2025-12-01 | 1,418 / 52 | 3,615 / 196 | 628 / 45 | 2,798 / 87 | 455 / 9 | 1,259 / 117 |
| Latest release tag seen | release24.09.09 | 1.16.1 | 2.8.10 | dspace-10.1 | roller-6.1.8 | jenkins-2.593 |
| AI involvement upstream since 2025-12 (rough) | 54 commits authored "Claude", 10 "Copilot", 4 "cursor"; an `ai-agent-skills` plugin and `setup-worktree-*.sh` scripts in trunk | ~300 mentions (mostly "Claude"); `AGENTS.md` in root | ~300 mentions | 33 | 36; `skills/` directory | 191 |
| Old pre-agent branch usable as legacy baseline | **Yes**: `release18.12` (Java 8, Gradle 5.0-rc-5, JUnit 4.11 + JUnit 3-style suites, Groovy 2.4.13, Derby default); last commit 2025-04-03; no agent-authored commits found on the branch | No: project is already modern (Spring Boot, Java 25); no Java 8-era branch comparable in scope | **Yes**: `2.0.x`–`2.4.x` (Java 1.8, `javaCompilerVersion`); `1.9.x` (Java 1.6) | Partly: older `dspace-6_x` style branches exist (not measured) | Partly (not measured) | Not useful: no RDBMS |

## The OFBiz legacy baseline in detail

Because it is the recommended codebase, we also measured the pinned baseline itself.

| | `ofbiz-framework@release18.12` `dba044c706` (2025-04-03) | `ofbiz-plugins@release18.12` `d070407a83` (2025-03-11) |
|---|---|---|
| Java LOC (code) | 245,257 | 23,685 |
| XML LOC (code) | 440,510 | 232,532 |
| Groovy LOC (code) | 21,832 | 6,718 |
| Total LOC (code) | 991,893 | 619,768 |
| Components | 31 | 19 |
| Entities / services | 842 / 3,541 | 32 / 265 |
| Minilang `<simple-method>` (legacy XML DSL) | 1,339 | 290 |
| `@Test` / XML `<test-case>` / JUnit 3-style `TestCase` subclasses | 58 / 91 / 32 | 0 / 21 / 2 |
| Java level, build, tests | `sourceCompatibility = '1.8'`; Gradle wrapper 5.0-rc-5; `junit:junit-dep:4.11`; `groovy-all:2.4.13`; Tomcat 9.0.102; Derby 10.14.2.0 | same build |
| CI on trunk (for reference) | `.github/workflows/gradle.yml` runs `./gradlew --build-cache check`, `javadoc`, `loadAll`, `testIntegration` | |

Together, about 1.6M lines of code across Java, XML, Groovy and FreeMarker, 50 components, ~3,800 services and a ~870-entity data model. The test suite is thin relative to that size (tens of Java unit tests and ~110 integration test-case suites), which is typical of a legacy system and is exactly the condition the book claims is the bottleneck.

### Upstream reference migrations (human-made, useful as baselines)

From `git log` on `ofbiz-framework` (treeless clone, 2026-12-03):

| Upstream change | Where | Use in the lab |
|---|---|---|
| JDK 8 → 11 preparation (OFBIZ-10757, 2019-03) and JDK 11 → 17 with Gradle 7.6 (OFBIZ-12400, 2022-11 to 2023-01) | trunk, shipped in `release22.01` (Java 17, Gradle 7.6) | Human reference for the Experiment 001 target; count of commits and files touched is a human-effort baseline (B-grade, from public history) |
| Minilang → Groovy conversion (OFBIZ-9350 and related; 81 commits matching the grep, 2015-11 to 2026-11) | trunk: framework simple-methods fell from 1,339 (18.12) to 398 (trunk) | Human reference for a cross-language port (follow-up experiment 002) |
| JUnit 4 → JUnit 5/6 Jupiter (#1301, 2026-05-30; #1516, #1529, 2026-07) | trunk | Reference for a test-framework migration; note some of these commits may be agent-assisted |
| Derby → H2 as default database (#1221, 2026-05-16; OFBIZ-13412) | trunk | Shows the database is swappable through the entity engine |
| Official Docker images (OFBIZ-12781, 2023-03) | trunk | Containerization reference |

## Candidates in brief

**Apache OFBiz (recommended primary).** The closest public analogue of a decades-old enterprise system: an ERP started in 2001, with its own entity engine, an XML service layer, a home-grown XML scripting DSL (minilang), FreeMarker/XML screen widgets, ~3,800 services, a real relational data model with accounting, inventory and order invariants, and a thin test suite. Apache-2.0. The `release18.12` branch is a clean Java 8 / Gradle 5 / Groovy 2.4 / Derby baseline that predates agent commits, and later branches hold the human-made migration to compare against. Single build, so it is cheaper to run than Fineract. Weaknesses: the test suite is small (so we must build the oracle, which is also the point), Groovy scripts are interpreted at runtime and are not reachable by PIT mutation testing, and upstream trunk now has agent-authored commits and an `ai-agent-skills` plugin (contamination risk for trunk, not for `release18.12`).

**Apache Fineract (recommended backup, and primary for the infrastructure follow-up).** Large (713K Java LOC), real Gradle multi-project build (46 includes), large test suite including a separate integration-test module run against real databases, core-banking domain with strong business invariants (GL balances, loan schedules). Apache-2.0. Weaknesses for a "legacy" story: git history starts in 2012 (about 14 years), and the code is already modern (Spring Boot, Java 25), so there is no old baseline to modernize; heavy recent AI involvement upstream. Best use: Chapter 8 build-infrastructure measurements (Gradle cache relocatability, concurrent agent builds), and as a backup for 001 if OFBiz's Java 8 toolchain cannot be made reproducible.

**OpenMRS core (alternative backup).** 2006, Maven, Spring + Hibernate, Liquibase, MariaDB/MySQL/PostgreSQL, 6,267 `@Test`; old `2.x` branches are Java 8. Good fit for a Maven-based JDK 8 → 17 replatform with a human reference (later branches). Weaknesses: MPL-2.0 is weak copyleft (fine for a public experiment, but modified files must stay MPL), healthcare domain is harder for a reader to reason about, and core is only 175K Java LOC (much of the system lives in separate module repos).

**DSpace.** 2002, 433K Java LOC, 6,098 `@Test`, BSD-3. PostgreSQL-only now (Oracle support was dropped), so no database-move story. A reasonable Maven alternative, but less "enterprise transaction system" than OFBiz or Fineract.

**Apache Roller.** 2005, supports many databases, Apache-2.0, but small (78K Java LOC) and only 9 active authors in the last year. Useful only for cheap pilots (for example a harness smoke test), not for size-sensitive claims.

**Jenkins core.** 2006, 220K Java LOC, MIT, very active, but no relational database and a plugin-centric architecture. Fails the "real database" criterion; not recommended.

**Considered and not measured.** Liferay Portal (very large, but LGPL-2.1 and a build too heavy for a first experiment); Apache Struts (a framework, not an application, so no business invariants); iDempiere/ADempiere (good ERP analogue, but GPL).

## Recommendation

- **Primary: Apache OFBiz, pinned at `ofbiz-framework@release18.12` `dba044c706` + `ofbiz-plugins@release18.12` `d070407a83`.** Reasons: the most realistic legacy shape (old, XML-heavy, home-grown frameworks, DSL), a real relational data model with checkable business invariants, a pre-agent frozen baseline, public human reference migrations for JDK 17 and minilang → Groovy, Apache-2.0, and a Gradle build (Chapter 8 asks for Gradle).
- **Backup: Apache Fineract** (Gradle multi-project, large test suite, strong financial invariants), with **OpenMRS `2.4.x`** as the fallback if a Java 8 baseline is required.
