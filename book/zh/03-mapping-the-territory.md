[English](../en/03-mapping-the-territory.md) · **简体中文** <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# 第 3 章 摸清地形

在 agent 改动一个大型 Java 系统的任何一行代码之前，得有人知道这行代码连着什么。在一个生长了几十年的系统里，最要紧的那些连接往往不在源码树里。两个服务共享一张数据库表。一个 Spring bean 由一个只在生产环境存在的属性来装配。一个类是按配置文件里的一个字符串，通过类名加载的。一个夜间批处理作业读取着一个没人记得是谁创建的消息 topic。本章介绍如何从多种证据中构建这些连接的地图，如何让这张地图既能给人用、也能给 agent 用，以及如何把它变成候选的工作切片。目标不是一张漂亮的架构海报，而是一张可查询的图，用来回答软件工厂（software factory）要问上千遍的两个问题："如果这里改了，还有什么会坏？"以及"这一块能不能独立完成、独立检查？"

## 读完本章你能做到

- 从六层证据构建一个多服务 Java 系统的依赖图：构建、代码、数据、配置、运行时装配和消息。
- 区分静态证据和运行时证据，并为每条边记录来源和置信度。
- 找出死代码候选和隐性耦合，并判断何时可以安全地据此行动。
- 把地图以确定性工具而非提示词文本的形式提供给 agent。
- 运用一个基于独立判定和单写者（single writer）的切片测试，沿着绞杀者（strangler fig）边界把地图变成一份排好序的候选切片清单。
- 为每一层选择 Java 工具，并清楚每个工具看不到什么。

## 3.1 为什么先画地图

在生成之前先画地图，最有力的量化理由是迁移基准测试上测得的规模惩罚。RepoMod-Bench 在 21 个仓库上使用隐藏的、与实现无关的测试，最佳 agent 配置在 1 万行以下的仓库上通过了 91.3% 的任务，在 5 万行以上的仓库上只通过了 15.3%（[B](https://arxiv.org/abs/2602.22518)）。与函数级基准相比，类级翻译的方法级准确率损失了 51–79%（[B](https://arxiv.org/abs/2411.06145)）。不管确切机制是什么，实践上的教训是：agent 在边界清晰的小块上表现好，在庞大、纠缠的整体上表现差。一个数百万行的系统必须被切成小块，而你没法切一个你没画过地图的东西。

第二个理由是：结构化的符号上下文胜过让模型直接读原始代码。三项结果指向同一方向：

- **CodePlan**（Microsoft Research，FSE 2024）把仓库级编辑当作在依赖图上做规划，每次编辑后做可能影响（may-impact）分析，以找出新的"义务"：调用者、重写者和类型依赖者。它让 6 个仓库中的 5 个通过了有效性检查；拥有相同上下文但不做规划的基线一个也没通过（[B](https://arxiv.org/abs/2309.12499)）。
- **RepoGraph**（ICLR 2025）在行级别把仓库解析成一张由定义和引用构成的图，让 agent 能拉取候选符号周围的 k 跳邻域。把它接入四种 SWE-bench 方法后，成功率平均相对提升了 32.8%（[B](https://arxiv.org/abs/2410.14684)）。
- **Aider 的 repo map** 对文件依赖图做排序，把最相关的符号定义打包进一个 token 预算，默认为 1,000 个 token（[B](https://aider.chat/docs/repomap.html)，截至 2026 年 12 月）。

2026 年的一项工业界结果专门在 Java 上印证了同一点：对一个 51,000 行的 Java→Kotlin 系统按依赖分批翻译，编译和测试成功率均达到 100%，而逐文件翻译的编译成功率为 38%、测试成功率为 9%（[DepWareTrans，B，仅摘要](https://arxiv.org/abs/2608.14128)）。

这里需要提醒一句，第 14 章*当 harness 融入模型*还会回到这一点。针对代码的检索技巧正在被模型吸收：在编码 agent 中，基于长上下文的 agent 式搜索已在很大程度上取代了基于 embedding 的检索（[B](https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models)）。*没有*被吸收的，是模型靠读仓库推导不出来的知识。生产环境里哪些服务共享 `ORDERS` 表，在生产 profile 下哪些 bean 真的被实例化了，过去十三个月里哪些代码路径跑过——这些是关于你正在运行的系统的事实，而不是源码里的事实。地图中值得构建的正是这一部分。

## 3.2 Java 系统中的六层耦合

一张有用的大型 Java 系统地图有六层。每一层都有静态来源、运行时来源和盲区。构建图和调用图（第 1、2 层）最容易提取，这也是为什么规划往往止步于此；而真正会让切片断掉的耦合，通常藏在第 3–6 层（D，推断）。

> [AUTHOR NOTE: 匿名描述在你自己的大型 Java 现代化项目中，哪一层耦合最让团队意外——例如"一张没有任何服务认领的共享表"——以及它大约在项目进行到多晚时才被发现。]

### 第 1 层：构建图

构建图说明哪些模块编译时依赖哪些模块。它是提取成本最低的一层，在其覆盖范围内也是最可信的。

工具选项（截至 2026 年 12 月）：

- **Gradle**：对每个项目执行 `gradle dependencies` 和 `gradle dependencyInsight`，或使用 build scan，可得到解析后的模块和库依赖图（[Gradle 文档](https://docs.gradle.org/current/userguide/viewing_debugging_dependencies.html)）。
- **Maven**：`mvn dependency:tree` 给出解析后的依赖树；`mvn dependency:analyze` 报告"已声明但未使用"和"已使用但未声明"的依赖，这是对死依赖和隐藏依赖的初步筛查（[maven-dependency-plugin](https://maven.apache.org/plugins/maven-dependency-plugin/)）。
- **跨仓库**：在一个有数百个仓库的系统里，发布到制品库的内部制品就是连接点。解析每一个 `pom.xml` 和 `build.gradle(.kts)`，把已发布的坐标与使用方对应起来，包括版本偏差。

盲区：任何在运行时装配的东西、任何通过网络访问的东西，以及任何通过数据库共享的东西。

### 第 2 层：代码图（类型与调用）

代码图说明哪些类和方法引用了哪些。CodePlan 式的可能影响分析就在这一层。

工具选项（截至 2026 年 12 月）：

- **jdeps** 随 JDK 一起发布，从编译后的类和 JAR 中报告包级和类级依赖，包括对 JDK 内部 API 的使用（[Oracle 文档](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jdeps.html)）。它速度快，而且对源码已经丢失的制品也能用。
- **调用图框架**，如 SootUp（[网站](https://soot-oss.github.io/SootUp/)）和 WALA（[仓库](https://github.com/wala/WALA)），可构建方法级调用图，并可选择精度（类层次分析成本低但会过度近似；指向分析精确但昂贵）。
- **查询引擎**，如 CodeQL（[网站](https://codeql.github.com/)）和 jQAssistant（[网站](https://jqassistant.org/)），把代码模型存进一个可查询的数据库。jQAssistant 把它放进图数据库，很适合下文的统一地图。
- **无损语义树**：OpenRewrite 构建一棵带类型标注的树，用于确定性的配方（recipe），Moderne 把它定位为给 agent 用的"编译器级精确上下文"（"compiler-accurate context"）（[文档](https://docs.openrewrite.org/)；厂商定位 B，未重新核查）。

盲区：反射、依赖注入、序列化、service loader、动态代理和基于字符串的类加载。第 3.3 节会处理这些问题。

### 第 3 层：共享数据

在一个老系统里，数据库通常是最强、也最不可见的耦合。两个从不互相调用、却都写 `CUSTOMER_STATUS` 的服务，从迁移角度看就是一个服务。

静态来源：SQL 字符串、JPA/Hibernate 实体映射、MyBatis XML mapper、存储过程、视图和触发器。构建一个 **CRUD 矩阵**（组件 × 表 × 增/查/改/删）。ACL 2026 那篇关于 COBOL 的论文把 CRUD 矩阵和数据血缘列为其标准产出之一（[B](https://aclanthology.org/2026.acl-industry.4/)），同样的产物对 Java 也同样有用。

运行时来源：数据库侧的语句统计和审计日志，归属到发起连接的服务账号或应用名。在 PostgreSQL 上，`pg_stat_statements` 提供归一化的语句统计（[文档](https://www.postgresql.org/docs/current/pgstatstatements.html)）；Oracle 有对应的视图和审计功能。运行时证据能抓到由字符串拼接出来的动态 SQL，以及直接连库的报表作业。

盲区：共享的服务账号（你能看到表被访问，但看不到是哪个组件访问的），以及本身又会访问其他表的存储过程。要解决前者，在开始测量之前，给每个组件分配独立的数据库用户，或者在每个连接上设置客户端应用名。

### 第 4 层：配置

配置是从未被编译过的代码。它决定哪个实现生效、客户端调用哪个端点、哪个功能在运行。

静态来源：每个 profile 的 `application*.properties`/`.yml`、按环境的覆盖配置、JNDI 名称、功能开关定义、部署描述符，以及已有的 Helm 或其他部署清单。提取每一个键、每一个读取它的地方，以及它在每个环境中的取值。

运行时来源：运行中实例的实际生效配置。在 Spring Boot 中，actuator 的 `env` 和 `beans` 端点会暴露生效的属性和已实例化的 bean 图（[Spring Boot 文档](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)，截至 2026 年 12 月）；要把它们限制在内网访问。

盲区：运维人员在部署时注入的值，以及存放在数据库表里的配置。把配置表同时当作第 3 层*和*第 4 层的一部分。

### 第 5 层：运行时装配（反射、DI、SPI、序列化）

静态调用图在这一层会说谎。Spring 组件扫描、`@Conditional` bean、CDI producer、对来自配置的字符串调用 `Class.forName`、`META-INF/services` 中的 `java.util.ServiceLoader` 条目、Java 序列化、JAXB/Jackson 的多态类型处理以及 AOP 代理，都会产生静态分析器在没有辅助的情况下看不到的边。

两种方法，最好结合使用：

1. **借助框架模型做静态解析。** 解析传给 `Class.forName` 的字符串常量，解析 `META-INF/services`，读取组件扫描的根路径和条件注解。把每条这样的边记录为*推断*的，而不是*已证实*的。
2. **运行时观测。** 在真实负载下运行系统，开启追踪（OpenTelemetry 的 Java agent 无需改代码即可为常见框架插桩；[文档](https://opentelemetry.io/docs/languages/java/)，截至 2026 年 12 月）或覆盖率采集（JaCoCo 的 agent；[网站](https://www.jacoco.org/jacoco/)），记录实际执行了哪些类和方法。按环境导出实际生效的 bean 图。

盲区：在你的观测窗口内，只有罕见事件（年末、闰日、故障切换）才会触发的代码路径。

### 第 6 层：消息与网络调用

这个年纪的系统里，服务之间通过 HTTP、SOAP、RMI、JMS 队列、Kafka topic、文件投递和共享目录通信。每一种都是一条跨仓库的边。

静态来源：客户端定义（Feign/JAX-RS/SOAP 桩）、代码和配置中的队列和 topic 名称、OpenAPI/WSDL 文件、文件传输的 cron 和调度器定义。

运行时来源：分布式追踪（服务间的 span）、消息代理元数据（每个 topic 的生产者和消费者、消费者组）、API 网关和负载均衡器日志。

盲区：系统之外的消费者（合作伙伴、报表工具），以及被其他机器上的作业拾取的文件。

### 一张表看六层

| 层 | 回答什么问题 | 静态来源 | 运行时来源 | 工具选项（截至 2026 年 12 月） | 典型盲区 |
|---|---|---|---|---|---|
| 1. 构建 | 谁编译时依赖谁 | POM、Gradle 文件 | Build scan | Gradle/Maven 依赖报告 | 网络、数据库、运行时装配 |
| 2. 代码 | 谁调用或引用谁 | 字节码、源码 | 覆盖率、追踪 | jdeps、SootUp、WALA、CodeQL、jQAssistant、OpenRewrite | 反射、DI、代理 |
| 3. 数据 | 谁读 / 写哪张表 | SQL、JPA、mapper、存储过程 | 数据库语句统计、审计 | SQL 解析器、`pg_stat_statements`、数据库审计 | 共享数据库账号 |
| 4. 配置 | 哪个实现和端点在生效 | 按 profile 的属性文件 | 实际生效配置 | Spring Boot actuator `env` | 运维注入的值 |
| 5. 装配 | 运行时存在哪些 bean 和类 | 注解、`META-INF/services` | bean 导出、类加载 | Actuator `beans`、JaCoCo、OpenTelemetry agent | 罕见事件路径 |
| 6. 消息 | 跨进程谁和谁通信 | 客户端桩、topic 名称 | 追踪、消息代理元数据 | OpenTelemetry、消息代理管理 API | 外部消费者 |

## 3.3 构建统一的图

六层只有连起来才有用。构建一张图，存放在可查询的地方（图数据库或普通的关系表都行），并定期重新生成。

### Schema

保持 schema 精简：

- **节点**：仓库、可部署服务、模块、包、类、方法、表（热点表还可细到列）、存储过程、配置键、队列 / topic、HTTP 端点、定时作业。
- **边**：`depends_on`（构建）、`calls`/`references`（代码）、`reads`/`writes`（数据）、`reads_config`、`instantiates`（装配）、`produces`/`consumes`（消息）、`exposes`/`invokes`（HTTP）。
- **边属性**，每条边都必须有：
  - `provenance`：哪个提取器、哪个版本、哪个输入；
  - `evidence`：`static-proven`、`static-inferred`、`runtime-observed`、`human-asserted`；
  - `last_observed`：对运行时边，记录最后一次观测到的时间戳；
  - `environment`：对依赖配置和运行时的边。

正是 `evidence` 属性让基于这张地图的自动化变得安全。一个被告知"没有任何东西调用这个方法"的 agent，必须能够追问："根据什么证据？多久以前的？"

### 流程：分四遍构建第一张地图

1. **盘点。** 列出每个仓库、可部署单元、数据库 schema、消息代理和调度器。与部署记录和基础设施清单交叉核对，而不只是看源码托管平台上的组织结构。任何已部署却没有对应仓库的东西，都是一项发现。
2. **静态遍。** 在每个仓库上运行第 1、2、3、4、6 层的提取器。以 `static-proven` 或 `static-inferred` 证据载入结果。对于一个有数百个服务的系统，预计这一遍会占据最初几周的大部分时间。
3. **运行时遍。** 在一个承受类生产负载的环境中开启追踪、覆盖率和数据库语句采集，最好在生产环境中以采样方式进行。采集一个完整的业务周期（见 3.4 中的决策规则）。以 `runtime-observed` 载入结果。
4. **对账。** 比较两者。有三类差异值得关注：
   - *有静态边，但运行时从未观测到*：死代码或罕见路径候选（3.4）；
   - *有运行时边，但没有对应的静态边*：隐性耦合（3.5）；
   - *两者都有*：已确认的边。

为每个服务写一份对账报告。它会成为第 4 章*恢复意图*中该服务规格包的第一部分。

> [LAB TODO: 在一个公开的多模块 Java 代码库上，测量有多少运行时观测到的边在 jdeps 和指向分析调用图中没有对应的静态边，以及有多少静态边从未被该项目的测试集覆盖到。]

### 图：从证据到切片

```mermaid
flowchart LR
  subgraph Static["静态证据"]
    B["构建文件<br/>Gradle/Maven"]
    C["字节码与源码<br/>jdeps、调用图"]
    D["SQL、JPA、存储过程"]
    F["按 profile 的配置文件"]
  end
  subgraph Runtime["运行时证据"]
    T["追踪与覆盖率<br/>OTel、JaCoCo"]
    Q["数据库语句统计"]
    M["消息代理元数据"]
  end
  B & C & D & F -->|"static-proven / inferred"| G[("统一图<br/>边带有 provenance、<br/>evidence、last_observed")]
  T & Q & M -->|"runtime-observed"| G
  G --> R{"对账"}
  R -->|"仅静态"| DC["死代码或罕见路径候选"]
  R -->|"仅运行时"| HC["隐性耦合"]
  R -->|"两者都有"| S["切片候选<br/>在 3.7 中打分"]
  DC & HC -->|"人工分拣"| G
```

这张图回答一个问题：图中的每条边从哪里来？静态证据和运行时证据之间的分歧怎么处理？分歧不会被丢弃。它们被路由给人，而人的决定会作为一条 `human-asserted` 边或一次删除写回图中。

## 3.4 死代码：删除之前先证明它不存在

死代码之所以重要有两个原因。每迁移一行死代码，都是在浪费生成、评审和验证的工作量。而且死代码会让切片的体积膨胀，把它推向 agent 成功率断崖式下跌的那个规模区间。

但"死"是一个关于"不存在"的论断，而"不存在"很难观测。静态不可达分析会漏掉反射入口。运行时没观测到，则会漏掉观测窗口内没有发生的任何事情：年度监管报告、闰年分支、故障切换路径。

### 决策规则：什么时候可以把代码当作死代码

只有当以下四条全部成立时，才把一个方法、类或端点当作**死代码**（D，我的经验法则；阈值是建议值，需按你的系统调整）：

1. **静态**：在统一图中，从任何入口点都不可达，包括推断出的反射边和 DI 边。
2. **运行时**：在生产环境中至少一个完整的业务周期内都没有被观测到。对大多数企业系统而言，这意味着**至少 13 个月**，以便每个年度作业都至少运行过一次。如果等不了，只对不含任何日期或日历相关逻辑的代码使用较短的窗口，并在记录中注明。
3. **无外部入口**：无法从已发布的 API、有外部消费者的消息 topic 或定时作业到达。
4. **墓碑通过**：在入口处埋一个低成本的日志或指标（"墓碑"，tombstone），部署至少一个发布周期，且从未触发。

如果只有第 1 条成立，这段代码只是*候选*。如果第 1–3 条成立，可以把它排除在迁移范围之外，但在遗留系统中保留可调用。如果四条全部成立，就在迁移*之前*先在遗留系统中删掉它，让新老系统保持一致。

### 失效模式：年末作业

*怎么坏的。* 三个月的运行时覆盖率显示某个对账模块从未运行过。团队把它排除在迁移后的服务之外。到了一月，年末结账在新系统上失败了。

*怎么发现。* 排除任何东西之前，先在图中查询能到达该候选的定时作业边和日历逻辑（`Calendar`、与月份或年份边界比较的 `LocalDate`、带有年中第几天或月份字段的 cron 表达式）。

*怎么修复。* 应用 13 个月规则，或者把这段代码保留在范围内，用由合成日期驱动的特征测试（characterization test）覆盖它（第 4 章）。

## 3.5 隐性耦合

隐性耦合是指任何会让一个切片断掉、却没有出现在第 1、2 层中的依赖。在一个老 Java 系统里，常见的嫌疑对象是共享表、共享配置、反射装配和未记录在案的消息消费者。

### 检测技术

- **共享表检测。** 从 CRUD 矩阵中，列出每一张被多个可部署单元写入的表。即使这些可部署单元从不互相调用，每张这样的表都是它们之间的一条耦合边。被多方读取、只被一方写入的表要好处理一些：写入方就是所有者。
- **协同变更分析。** 挖掘版本历史，找出不同模块或仓库中在同一次提交或同一张工单里一起变化的文件。在图中没有边、却高度协同变更的组件之间，往往存在一个隐式契约：共享的文件格式、重复定义的枚举、靠约定达成的协议。
- **配置扇出。** 列出被多个可部署单元读取的配置键。像 `pricing.rounding.mode` 这样被三个服务读取的键，就是一条共享的业务规则。
- 来自 3.3 对账步骤的**仅运行时边**。
- **强制规则。** 一旦选定了边界，就用可执行的架构测试把它冻结，这样在 agent 工作期间它不会悄无声息地被侵蚀。ArchUnit 把包和分层规则表达为 JUnit 测试（[网站](https://www.archunit.org/)，截至 2026 年 12 月）；jQAssistant 可以用图查询表达类似的约束。

### 决策规则：共享数据什么时候会卡住一个切片

对每个候选切片，统计它写入的表中有多少张也被另一个可部署单元写入（D，我的经验法则）：

| 共享写入的表 | 处理方式 |
|---|---|
| 0 | 在数据层面，切片可以独立迁移。 |
| 1–2 | 只要指定一个所有者，并让其他写入方先改为通过 API 或变更数据捕获（CDC）流写入，切片就可以迁移。把这件事规划为一个前置的独立切片。 |
| 3 个及以上 | 不要在这里切。要么把这些写入方合并到一个切片中，要么先抽出一个拥有这些数据的服务。 |

只读共享不构成阻碍，但它是一份契约：切片必须为读取方保留该表的语义（列的含义、空值约定、时序），这会成为第 4 章中的一条规格陈述。

### 失效模式：构建图说互相独立，数据库却不这么说

*怎么坏的。* 两个服务之间没有构建边或调用边，于是被作为两个独立切片分配给不同的 agent。两者都重写了各自的持久层。其中一个改变了某个状态列的写入方式；另一个的批处理作业读取这一列，开始给记录错误分类。每个切片都通过了自己的测试。

*怎么发现。* CRUD 矩阵显示两个服务都在写同一张表。运行时语句统计证实了这一点。协同变更历史中往往也能看到过去同时改动两者的提交。

*怎么修复。* 在切片时把这张表当作一条耦合边。要么把两个写入方分到同一个切片、由单一的写入 agent 负责，要么先把表的所有权抽到一个服务中，并针对表内容加一个跨服务的特征测试（第 4 章，黄金数据）。

> [AUTHOR NOTE: 如果你有一个匿名化的例子，讲你自己的大型 Java 现代化项目中很晚才发现的共享表或共享配置耦合，请描述它是如何被发现的、修复花了多少代价。]

## 3.6 让地图能被 agent 使用

只给人看的地图是一份文档。agent 能查询的地图则是一个控制面。3.1 中引用的研究提示了三种对外提供地图的方式，每种的保质期各不相同。

**1. 把图查询做成工具。** 通过一小组确定性的查询把统一图提供给 agent 调用（截至 2026 年 12 月，可以是命令行工具或 MCP server）：

- `impact(symbol)`：针对一次拟议变更、跨越全部六层的 CodePlan 式可能影响集合，并附证据等级；
- `neighbourhood(symbol, k)`：RepoGraph 式的 k 跳子图；
- `owners(table)`、`consumers(topic)`、`readers(config_key)`；
- `slice_of(symbol)` 和 `slice_boundary(slice)`：一个符号属于哪个切片，以及有什么跨越了该切片的边界。

这些是关于系统的事实，所以不会随模型更新而过时。更强的模型会把它们用得更好，而不是更不需要它们。

**2. 放进上下文的精简地图。** Aider 排过序的 repo map 表明，一份小而有序的定义摘要是给模型指路的廉价方式（[B](https://aider.chat/docs/repomap.html)）。对于在单个切片内工作的 agent，在固定预算内生成一份切片地图：入口点、边界边、表、topic 和配置键。这是最有可能被自行探索的模型所吸收的部分，所以要让它自动生成，而不是手写。

**3. 经过分析的中间表示。** 对于规格恢复（第 4 章），证据支持先做确定性的解析和控制流、数据流分析，再把增强后的 IR 而不是原始代码交给模型（[ACL 2026，B](https://aclanthology.org/2026.acl-industry.4/)；[COBRAIN，B](https://conf.researchr.org/details/ease-2025/ease-2025-research-papers/57/LLM-Vs-Rule-Based-The-COBRAIN-Tool-and-An-Empirical-Study-on-Extracting-Business-Ru)）。对 Java 来说，第 2 层中带类型标注的树和调用图就是这种 IR。

### 决策规则：做成图工具，还是写进提示词？

- 如果信息可以从代码、配置、运行时数据或数据库中确定性地计算出来，**就把它算出来并做成工具**。不要让模型靠阅读去推断。
- 如果信息是帮助定位方向的摘要，就在 token 预算内把它生成到上下文中，并预期当模型不再从中受益时删掉这一步。AgentModernize 发现，其流水线带来的收益与模型能力呈负相关（[B](https://arxiv.org/abs/2605.17535)），这里也应预期同样的规律。
- 如果信息是一个判断（这个耦合是有意为之的吗？这张表归这个服务所有吗？），它就是一条 **human-asserted** 边。记录是谁、在什么时候做出的断言。

### 失效模式：地图过时，agent 却很自信

*怎么坏的。* 图是两个月前构建的。此后 agent 在模块之间挪动过代码。一个 agent 查询 `impact()`，得到一个干净的结果，改了一个方法，结果弄坏了一个在构建地图时还不存在的调用者。

*怎么发现。* 每个查询结果都附带图的构建时间戳以及构建所基于的提交。一道闸门把该提交与 agent 的工作树进行比对。

*怎么修复。* 每次合入主干时增量重建第 1、2 层（成本很低），每晚重建第 3–6 层；对于被改动的模块，如果 `impact()` 的结果早于 agent 的基准提交，就拒绝使用。第 8 章*基础设施瓶颈*讨论了这所需的构建容量。

## 3.7 从地图到切片

地图的主要产出是一份候选切片清单：系统中可以由工厂逐个迁移、验证和切换的部分。有两方面的证据决定了什么是好的切片。

来自架构方面：Fowler 的**绞杀者模式**通过把功能逐步路由到新组件来渐进式地替换系统，直到老系统可以退役（[B](https://martinfowler.com/bliki/StranglerFigApplication.html)）。因此，切片应该落在你能放置路由器的地方：一个 HTTP 路由、一个消息 topic、一个批处理作业边界、一个表的所有者。

来自工厂实践方面：当**每一块都有自己独立的通过 / 失败信号和单一写者**时，工作才能并行。在 Anthropic 的 C 编译器项目中，十六个 agent 面对一个整体性的判定毫无提速，直到一个 GCC 参考判定基准（oracle）给每个 agent 分配了一个不同的失败文件（[B](https://www.anthropic.com/engineering/building-c-compiler)）；Microsoft 也报告说"按功能逐个迁移，比逐行翻译一个组件效果更好"（"migrating feature by feature works better than translating a component line by line"）（[B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)）。第 5 章*工厂架构*列出了这条规则背后的多 agent 证据。目前没有任何已发表的研究对各种切片策略（按模块、接口优先、绞杀者、逐测试）做过正面比较，因此下面的内容是一种综合（D）。

关于术语的说明。在本书中，**切片**（slice）是迁移和切换的单位：可以独立路由、独立验证、独立切换的东西。工厂再把每个切片拆成若干**工作单元**（work unit），每个工作单元有自己的判定和单一写者（第 5 章）。一个小切片可能只是一个工作单元；一个大切片则包含许多个。

### 切片测试

一个候选切片要满足以下全部五个条件才算通过：

1. **可路由**：存在一个接缝，可以在新老系统之间切换流量、消息或作业（绞杀者边界）。
2. **可判定**：可以为它配备一个独立的可执行判定基准（特征测试、双跑对比、数据对账），且不依赖其他切片先完成。第 4 章会构建它。
3. **数据单写者**：它不写任何其他切片也会写的表，或者已经应用了 3.5 中的共享表规则。
4. **规模有界**：去除死代码之后，它包含的代码足够小，agent 能可靠地处理。鉴于 RepoMod-Bench 上的规模断崖，目标是把切片控制在**约 1 万行以下**，超过**约 5 万行**的都应视为需要进一步切分（D，根据 [B](https://arxiv.org/abs/2602.22518) 推断；这些阈值会随模型能力变化，请在你自己的 harness 中重新测量）。
5. **边界窄**：跨越边界的边（调用、表、topic、配置键）的数量相对于内部的边要少。

### 流程：生成候选切片并排序

1. **从接缝出发播种。** 列出每一个可路由的接缝：HTTP 路由前缀、SOAP 操作、topic、定时作业、UI 入口点。每个接缝就是一颗种子。
2. **按可达性生长。** 从每颗种子出发，跨所有层收集可达子图，遇到能从许多种子到达的节点（共享库、共享表）就停下。这些共享节点是候选的*平台切片*，要么优先处理，要么原样保留在一个接口之后。
3. **按共享写入合并。** 如果多颗种子的子图写入相同的表，就把它们合并，除非你计划先抽出表的所有权。
4. **度量。** 对每个候选，计算规模、边界宽度（按类型统计跨边界的边数）、共享写入表的数量、现有测试对其入口点的覆盖情况，以及运行时流量。
5. **按判定基准就绪程度分类**（见下面的决策规则）。
6. **排序。** 在每个类别内，叶子切片（入边少）排在枢纽切片之前，同语言平台迁移排在跨语言重写之前。公开证据在强构建系统中的同语言迁移上最为充分（Google、Brex；见第 2 章*领域现状*）。
7. **冻结边界。** 对每个即将开工的切片，加上 ArchUnit 或同等规则：一旦切片内的代码新增了跨边界的依赖，就让构建失败。

### 决策规则：判定基准就绪程度分类

| 类别 | 条件（D，我的经验法则） | 怎么做 |
|---|---|---|
| **就绪** | 通过全部五项切片测试条件；现有测试覆盖其入口点；以读为主，或写入可复现 | 构建规格包（第 4 章），排进工厂的计划 |
| **需要判定基准** | 通过第 1、3、4、5 项，但没有足够的判定基准 | 先投资特征测试和双跑 harness；暂不生成 |
| **需要切分** | 未通过第 4 或第 5 项 | 沿着图中发现的内部接缝拆分；重新测试 |
| **需要数据工作** | 未通过第 3 项 | 作为前置切片，先抽出表的所有权 |
| **保持不动** | 变更率低、风险低、没有业务驱动 | 用一个接口包起来；现在不迁移 |

```mermaid
flowchart TD
  S["候选切片"] --> A{"有可路由的接缝？"}
  A -- 否 --> X["换一个接缝重新播种"]
  A -- 是 --> B{"写入了另一个切片<br/>也写的表？"}
  B -- 是 --> DW["需要数据工作：<br/>先抽出表的所有者"]
  B -- 否 --> C{"规模在约 1 万行以下<br/>且边界窄？"}
  C -- 否 --> NC["需要切分"]
  C -- 是 --> D{"存在独立的判定基准<br/>且在遗留系统上通过？"}
  D -- 否 --> NO["需要判定基准：<br/>构建特征测试和双跑"]
  D -- 是 --> R["就绪：构建规格包，<br/>排进工厂计划"]
```

这棵决策树回答的是：给定一个候选切片，下一项工作是什么？它是生成，还是生成之前的某项工作？对于一个典型的老系统，预计第一轮中大多数候选会落在"需要判定基准"或"需要切分"里。这是诚实的结论，而不是方法的失败。

> [AUTHOR NOTE: 匿名并仅以数量级描述，在你自己的大型 Java 系统中，第一轮分类的结果如何（例如"少数就绪，多数需要判定基准"）。]

> [LAB TODO: 在一个公开的 Java 代码库上，把它切成不同规模的切片（例如 5K 以下、5–20K、50K 以上），使用同一个判定基准测量 agent 的成功率，以检验 RepoMod-Bench 上的规模断崖在同语言的 Java 平台迁移任务中是否成立。]

### 失效模式：按模块切，而不是按判定切

*怎么坏的。* 切片沿着现有的 Maven 模块划分。有几个模块没有自己的测试，只能通过一套覆盖所有模块的端到端测试来测。在不同模块上工作的 agent 看到的都是同样的端到端失败，修的是同一个症状，互相覆盖对方的改动——这和 C 编译器项目在 Linux 内核上遇到的模式一样。

*怎么发现。* 对每个切片，统计只归属于它自己的失败测试数。如果大多数失败是多个切片共有的，那这些切片就没有独立的判定。

*怎么修复。* 要么重新划分切片，让每个切片都有自己的测试；要么构建一个能把它们隔离开的参考判定基准：除了一个模块之外，其他所有模块都跑遗留实现，只有这一个模块跑新实现，这样每个失败都只有一个归属方。这就是 Java 系统中 GCC 判定基准的对应物；第 5 章会把它变成工作单元的设计。

## 行动手册

1. 盘点仓库、可部署单元、schema、消息代理和调度器；与实际部署的情况对账。
2. 静态提取第 1–6 层；载入同一张图，每条边都带上来源和证据。
3. 开启追踪、覆盖率和数据库语句采集；先给每个组件分配独立的数据库身份。
4. 采集一个完整业务周期的运行时证据；如果存在年度流程，就按 13 个月规划，并且现在就开始。
5. 对账静态边和运行时边；与负责人一起分拣死代码候选和隐性耦合。
6. 在迁移之前，借助墓碑在遗留系统中删除真正的死代码。
7. 构建 CRUD 矩阵并应用共享表规则。
8. 把 `impact`、`neighbourhood`、`owners`、`consumers` 和 `slice_of` 做成带时间戳的确定性工具；每次合入时增量重建。
9. 从可路由接缝播种切片，按可达性生长，按共享写入合并，然后度量并按判定基准就绪程度分类。
10. 在任何 agent 进入某个边界内工作之前，用 ArchUnit 式规则冻结选定的边界。
11. 把"就绪"的切片送到第 4 章去构建可验证的规格包；其余的送去做判定基准、切分或数据工作。

## 要点

- agent 的成功率随代码库规模断崖式下跌（在一个隐藏测试基准上，1 万行以下为 91%，5 万行以上为 15%），所以工厂需要一张地图，把系统切成有边界的小块。
- 让 Java 迁移断掉的耦合大多存在于构建图和调用图之外：共享表、配置、反射装配和消息。六层都要画。
- 每条边都需要来源和证据等级。只有当你知道依据的是什么证据、是多久以前的，"没有东西调用它"才可以据以行动。
- 死代码是一个关于"不存在"的论断。删除之前，要求静态不可达、一个完整业务周期的运行时静默，以及一个墓碑。
- 把地图以确定性查询的形式提供给 agent。关于你正在运行的系统的事实不会被更好的模型吸收；阅读用的摘要会。
- 好的切片可路由、有独立的判定、其数据只有单一写者，而且规模小。第一轮中的大多数候选在开始任何生成之前，都需要先有判定基准或进一步切分。

## 参考来源

- RepoMod-Bench, arXiv 2602.22518 (Feb 2026): https://arxiv.org/abs/2602.22518 (B)
- ClassEval-T, arXiv 2411.06145: https://arxiv.org/abs/2411.06145 (B)
- CodePlan, arXiv 2309.12499 (FSE 2024): https://arxiv.org/abs/2309.12499 (B)
- RepoGraph, arXiv 2410.14684 (ICLR 2025): https://arxiv.org/abs/2410.14684 (B)
- Aider repo map documentation: https://aider.chat/docs/repomap.html（B，截至 2026 年 12 月）
- DepWareTrans, arXiv 2608.14128: https://arxiv.org/abs/2608.14128（B，摘要）
- Anthropic, "The new rules of context engineering for Claude 5 generation models" (24 Jul 2026): https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models (B)
- Leveraging Generative AI for Extracting Business Requirements from Legacy COBOL and PL/I Code, ACL 2026 Industry Track: https://aclanthology.org/2026.acl-industry.4/（B，业界自报）
- COBRAIN, EASE 2025: https://conf.researchr.org/details/ease-2025/ease-2025-research-papers/57/LLM-Vs-Rule-Based-The-COBRAIN-Tool-and-An-Empirical-Study-on-Extracting-Business-Ru（B，摘要）
- AgentModernize, arXiv 2605.17535: https://arxiv.org/abs/2605.17535 (B)
- Fowler, Strangler Fig Application: https://martinfowler.com/bliki/StranglerFigApplication.html (B)
- Anthropic, "Building a C compiler with a team of parallel Claudes" (5 Feb 2026): https://www.anthropic.com/engineering/building-c-compiler (B)
- Microsoft Command Line, "Cheap code, precious trust" (26 Oct 2026): https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/ (B)
- 工具文档（工具选项，截至 2026 年 12 月；本稿未重新核查）：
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
