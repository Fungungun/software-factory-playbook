[English](candidates.md) · **简体中文** <!-- lang-switch -->

# 实验室候选：用于工厂实验的公开 Java 代码库

状态：候选短名单，测量于 2026-12-03。目的：为实验 001 选定代码库（见 `experiments/001-ofbiz-oracle-first-jdk17-replatform.md`）。

选择标准来自 `lab/README.md`：公开、宽松许可证、10 年以上历史、几十万到数百万行代码、依赖复杂、测试集可用，以及具有代表性的迁移目标（容器、云、换数据库、换语言）。我们又加了两条对本书很重要的标准：

- **一个早于 AI agent 的、冻结的遗留基线。** 有几个候选项目的上游如今已经在接收 agent 编写的提交（见下文"AI 参与情况"）。一个老的维护分支提供了一个从未被 agent 碰过的起点，而上游后续的分支则提供了一次由人完成的参考迁移，可以拿来对比。
- **一个带业务不变量的真实关系型数据库**，这样数据对账（第 11 章）和写路径检查（第 9 章）才有东西可查。

## 事实是怎么收集的

- 每个仓库都被克隆两次，放在会话的 scratchpad 里，从不放进本仓库：一个 `--depth 1` 的 checkout 用于计数，一个 treeless（`--filter=tree:0`）的 bare clone 用于看历史。没有运行任何构建脚本。
- 代码行数：`scc` 3.7.0，取 `code` 列（不含空行和注释）。XML 行数单独列出，因为在 OFBiz 里，大量程序逻辑写在 XML 中（实体定义、服务定义、minilang、screen widget）。
- 历史：在默认分支上用 `git log --reverse` 取首次提交，`git rev-list --count HEAD` 取总提交数（包括 dependabot 之类的 bot 提交），以及 2025-12-01 以来的提交数和不同作者邮箱数（活跃度）。
- 测试：`*.java` 中 `@Test` 注解的数量，加上 OFBiz XML 中的 `<test-case>` 条目。这是规模的替代指标，不是运行时的测试数（参数化测试、JUnit 3 风格的 `test*` 方法和 Groovy 测试没有被完整统计）。
- AI 参与情况：2025-12-01 以来，作者或提交说明中提到 Claude、Copilot、Codex 或 Cursor 的提交数（不区分大小写的 grep）。这是一个粗略信号，有一些误报（例如数据库代码里的 "cursor"）。
- CI 时长无法测量：本次会话无法访问 GitHub API。实验设计中所有 CI 时间数字都应视为估算。

每一行的来源：所列 commit 处的 GitHub 仓库，测量于 2026-12-03 `[as of 2026-12]`。

## 汇总表

| | Apache OFBiz | Apache Fineract | OpenMRS core | DSpace | Apache Roller | Jenkins core |
|---|---|---|---|---|---|---|
| 领域 | ERP / 电商 | 核心银行（贷款、储蓄、总账） | 电子病历 | 机构知识库 | 博客服务器 | CI 服务器 |
| 仓库（测量时的 commit） | [apache/ofbiz-framework](https://github.com/apache/ofbiz-framework) `c2edf8affd` + [apache/ofbiz-plugins](https://github.com/apache/ofbiz-plugins) `1827d5aae9` | [apache/fineract](https://github.com/apache/fineract) `50afde046f` | [openmrs/openmrs-core](https://github.com/openmrs/openmrs-core) `971fa87bb9` | [DSpace/DSpace](https://github.com/DSpace/DSpace) `d8988611d5` | [apache/roller](https://github.com/apache/roller) `2352fd9c84` | [jenkinsci/jenkins](https://github.com/jenkinsci/jenkins) `d9dd3f0d58` |
| git 中的首次提交 | 2006-07-01（"Initial OFBiz import from revision 7923 of the old svn.ofbiz.org SVN repository"；项目始于 2001 年） | 2012-04-20 | 2006-05-02 | 2002-05-03（cvs2svn 导入） | 2005-06-07 | 2006-11-05 |
| 总提交数 | 30,893（+4,888 plugins） | 12,708 | 13,366 | 25,537 | 5,241 | 39,012 |
| Java 代码行数 | 259,218（+6,680 plugins） | 713,048 | 175,218 | 433,090 | 78,093 | 219,598 |
| 其他主要代码 | XML 403,278；Groovy 57,428；JS 9,898（+ plugins XML 33,545） | XML 105,567；SQL 22,163 | XML 173,202；Properties 35,192 | XML 43,302；SQL 5,675 | Properties 7,606；XML 5,650 | Properties 47,104（i18n）；JS 15,586；Jelly 视图（929 个文件，scc 未统计） |
| 总代码行数（所有语言） | 937,442（+89,297 plugins） | 1,196,863 | 394,981 | 512,970 | 129,593 | 364,217 |
| 模块 | framework 中 34 个组件（`ofbiz-component.xml`）+ plugins trunk 中 9 个；848 个实体，3,587 个服务定义 | `settings.gradle` 中 46 行 `include`（Gradle 多项目） | 8 个 Maven 模块 | 10 个 Maven 模块 | 2 个 Maven 模块 | 8 个 Maven 模块 |
| 构建工具 | Gradle（每个活跃组件注册为一个 Gradle 子项目） | Gradle（多项目） | Maven | Maven | Maven | Maven（+ 前端用 yarn） |
| Java 版本（trunk） | 25 | 25（toolchain） | 21 | 21 | 21 | 由 parent POM 决定 |
| 数据库 | 实体引擎，`entityengine.xml` 中配置了 H2（2026-05 起为 trunk 默认）、Derby（所有 release 分支的默认）、PostgreSQL、MySQL、Oracle、MSSQL、DB2 等数据源 | MariaDB、MySQL、PostgreSQL（仓库根目录下每种数据库一个 docker-compose 文件） | MariaDB（docker-compose 默认）、MySQL、PostgreSQL（2012 年起支持 PostgreSQL 安装，TRUNK-2652） | 仅 PostgreSQL（测试用 H2） | Derby、MySQL、PostgreSQL、Oracle、MSSQL、DB2、HSQLDB（`sql/*.properties`） | 无（磁盘上的 XML 文件） |
| 测试规模替代指标 | 1,046 个 `@Test`；120 个 XML `<test-case>`；108 个 Groovy 测试文件 | 8,555 个 `@Test`；独立的 `integration-tests` 模块（其主测试包中约 344 个条目） | 6,267 个 `@Test` | 6,098 个 `@Test` | 1,003 个 `@Test`；Playwright 集成测试模块 | 3,820 个 `@Test` |
| 许可证 | Apache-2.0 | Apache-2.0 | MPL-2.0 附 Healthcare Disclaimer（弱 copyleft：修改过的文件仍须为 MPL） | BSD-3-Clause | Apache-2.0 | MIT |
| 2025-12-01 以来的提交数 / 作者数 | 1,418 / 52 | 3,615 / 196 | 628 / 45 | 2,798 / 87 | 455 / 9 | 1,259 / 117 |
| 看到的最新 release tag | release24.09.09 | 1.16.1 | 2.8.10 | dspace-10.1 | roller-6.1.8 | jenkins-2.593 |
| 2025-12 以来上游的 AI 参与情况（粗略） | 54 个提交作者为 "Claude"，10 个 "Copilot"，4 个 "cursor"；trunk 中有 `ai-agent-skills` 插件和 `setup-worktree-*.sh` 脚本 | 约 300 次提及（大多为 "Claude"）；根目录有 `AGENTS.md` | 约 300 次提及 | 33 | 36；有 `skills/` 目录 | 191 |
| 可作为遗留基线的、agent 出现之前的老分支 | **有**：`release18.12`（Java 8、Gradle 5.0-rc-5、JUnit 4.11 + JUnit 3 风格测试套件、Groovy 2.4.13、默认 Derby）；最后一次提交 2025-04-03；该分支上未发现 agent 编写的提交 | 无：项目已经很现代（Spring Boot、Java 25）；没有范围相当的 Java 8 时代分支 | **有**：`2.0.x`–`2.4.x`（Java 1.8，`javaCompilerVersion`）；`1.9.x`（Java 1.6） | 部分：存在较老的 `dspace-6_x` 风格分支（未测量） | 部分（未测量） | 没用：没有关系型数据库 |

## OFBiz 遗留基线详情

因为它是推荐的代码库，我们也测量了钉死的基线本身。

| | `ofbiz-framework@release18.12` `dba044c706`（2025-04-03） | `ofbiz-plugins@release18.12` `d070407a83`（2025-03-11） |
|---|---|---|
| Java 代码行数 | 245,257 | 23,685 |
| XML 代码行数 | 440,510 | 232,532 |
| Groovy 代码行数 | 21,832 | 6,718 |
| 总代码行数 | 991,893 | 619,768 |
| 组件 | 31 | 19 |
| 实体 / 服务 | 842 / 3,541 | 32 / 265 |
| Minilang `<simple-method>`（遗留 XML DSL） | 1,339 | 290 |
| `@Test` / XML `<test-case>` / JUnit 3 风格 `TestCase` 子类 | 58 / 91 / 32 | 0 / 21 / 2 |
| Java 版本、构建、测试 | `sourceCompatibility = '1.8'`；Gradle wrapper 5.0-rc-5；`junit:junit-dep:4.11`；`groovy-all:2.4.13`；Tomcat 9.0.102；Derby 10.14.2.0 | 构建相同 |
| trunk 上的 CI（供参考） | `.github/workflows/gradle.yml` 运行 `./gradlew --build-cache check`、`javadoc`、`loadAll`、`testIntegration` | |

两者合计约 160 万行代码，涵盖 Java、XML、Groovy 和 FreeMarker，50 个组件，约 3,800 个服务，约 870 个实体的数据模型。相对于这个规模，测试集很薄（几十个 Java 单元测试和约 110 个集成测试用例套件）——这是遗留系统的典型状况，也正是本书所说的瓶颈所在。

### 上游的参考迁移（人工完成，可作为基线）

来自 `ofbiz-framework` 的 `git log`（treeless clone，2026-12-03）：

| 上游变更 | 位置 | 在实验室中的用途 |
|---|---|---|
| JDK 8 → 11 准备工作（OFBIZ-10757，2019-03）以及 JDK 11 → 17 + Gradle 7.6（OFBIZ-12400，2022-11 至 2023-01） | trunk，随 `release22.01` 发布（Java 17、Gradle 7.6） | 实验 001 目标的人工参考；提交数和改动文件数可作为人工工作量基线（B 级，来自公开历史） |
| Minilang → Groovy 转换（OFBIZ-9350 及相关；grep 命中 81 个提交，2015-11 至 2026-11） | trunk：framework 中的 simple-method 从 1,339 个（18.12）降到 398 个（trunk） | 跨语言移植的人工参考（后续实验 002） |
| JUnit 4 → JUnit 5/6 Jupiter（#1301，2026-05-30；#1516、#1529，2026-07） | trunk | 测试框架迁移的参考；注意其中部分提交可能有 agent 辅助 |
| 默认数据库从 Derby 换成 H2（#1221，2026-05-16；OFBIZ-13412） | trunk | 说明数据库可以通过实体引擎替换 |
| 官方 Docker 镜像（OFBIZ-12781，2023-03） | trunk | 容器化参考 |

## 候选项目简评

**Apache OFBiz（推荐首选）。** 最接近一个几十年老企业系统的公开对照物：一个始于 2001 年的 ERP，有自己的实体引擎、XML 服务层、自研的 XML 脚本 DSL（minilang）、FreeMarker/XML screen widget，约 3,800 个服务，一个带会计、库存和订单不变量的真实关系型数据模型，以及一个很薄的测试集。Apache-2.0。`release18.12` 分支是一个干净的 Java 8 / Gradle 5 / Groovy 2.4 / Derby 基线，早于任何 agent 提交；后续分支里保存着可供对比的人工迁移。单一构建，所以比 Fineract 跑起来便宜。弱点：测试集小（所以我们必须自己构建判定基准（oracle），而这恰恰也是重点）；Groovy 脚本在运行时解释执行，PIT 变异测试覆盖不到；上游 trunk 现在已有 agent 编写的提交和一个 `ai-agent-skills` 插件（对 trunk 有污染风险，对 `release18.12` 没有）。

**Apache Fineract（推荐备选，也是基础设施后续实验的首选）。** 规模大（71.3 万行 Java），真正的 Gradle 多项目构建（46 个 include），测试集庞大，包括一个针对真实数据库运行的独立集成测试模块；核心银行领域，业务不变量很强（总账平衡、贷款还款计划）。Apache-2.0。作为"遗留"故事的弱点：git 历史始于 2012 年（约 14 年），代码已经很现代（Spring Boot、Java 25），所以没有可供现代化的老基线；上游近期 AI 参与很多。最佳用途：第 8 章的构建基础设施测量（Gradle 缓存可重定位性、并发 agent 构建），以及在 OFBiz 的 Java 8 工具链无法做到可复现时，作为 001 的备选。

**OpenMRS core（另一个备选）。** 2006 年，Maven，Spring + Hibernate，Liquibase，MariaDB/MySQL/PostgreSQL，6,267 个 `@Test`；老的 `2.x` 分支是 Java 8。很适合做基于 Maven 的 JDK 8 → 17 平台迁移，并有人工参考（后续分支）。弱点：MPL-2.0 是弱 copyleft（用于公开实验没问题，但修改过的文件必须保持 MPL）；医疗领域让读者更难推理；core 只有 17.5 万行 Java（系统的大部分在独立的模块仓库里）。

**DSpace。** 2002 年，43.3 万行 Java，6,098 个 `@Test`，BSD-3。如今只支持 PostgreSQL（已放弃 Oracle 支持），所以没有换数据库的故事。是个说得过去的 Maven 备选，但不如 OFBiz 或 Fineract 那么像"企业事务系统"。

**Apache Roller。** 2005 年，支持多种数据库，Apache-2.0，但规模小（7.8 万行 Java），过去一年只有 9 名活跃作者。只适合做低成本试点（比如 harness 冒烟测试），不适合支撑对规模敏感的结论。

**Jenkins core。** 2006 年，22 万行 Java，MIT，非常活跃，但没有关系型数据库，而且是以插件为中心的架构。不满足"真实数据库"标准；不推荐。

**考虑过但未测量。** Liferay Portal（非常大，但 LGPL-2.1，且构建对第一个实验来说太重）；Apache Struts（是框架不是应用，没有业务不变量）；iDempiere/ADempiere（很好的 ERP 对照物，但是 GPL）。

## 推荐

- **首选：Apache OFBiz，钉在 `ofbiz-framework@release18.12` `dba044c706` + `ofbiz-plugins@release18.12` `d070407a83`。** 理由：最真实的遗留形态（老、重 XML、自研框架、DSL）；有可检查业务不变量的真实关系型数据模型；有 agent 出现之前的冻结基线；有 JDK 17 和 minilang → Groovy 的公开人工参考迁移；Apache-2.0；Gradle 构建（第 8 章要求用 Gradle）。
- **备选：Apache Fineract**（Gradle 多项目、测试集大、金融不变量强），如果必须要 Java 8 基线，则以 **OpenMRS `2.4.x`** 兜底。
