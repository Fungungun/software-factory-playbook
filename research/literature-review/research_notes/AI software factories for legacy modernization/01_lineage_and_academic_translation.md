# Lineage and Academic History of Automated Legacy Migration and Code Translation (pre-LLM to Dec 2026)

> Research notes compiled 2026-12-02. Evidence grades: A = own data (n/a here), B = primary public source (paper, official docs, first-hand talk), C = secondary relay (news, aggregator, summary), D = speculation/prediction.
>
> **Method caveat (important for the report writer):** arxiv.org could not be fetched directly in this session because the host was blocked by the sandbox network policy. Numbers for arXiv papers were taken from search-engine extracts of the arXiv abstract/HTML pages, whose URLs are cited. They are graded B because the source is primary, but they were **not checked against the full text**. Items marked **[bg]** come from the researcher's background knowledge, with the canonical URL supplied. They were **not re-verified this session** and should be spot-checked before final publication.

---

## Q1. Pre-LLM era: what did rule-based / transformational / process approaches achieve, and what are the known failure statistics?

### Takeaway
Pre-LLM migration combined industrial program-transformation engines (DMS, TXL, Rascal, Stratego), model-driven standards (OMG ADM/KDM), and process patterns (strangler fig, characterization tests). These tools could make syntactic translation correct and repeatable at scale, but each source/target pair needed expensive, hand-built grammars and rules. They also produced "transliterated" output that was not idiomatic, for example "JOBOL" (Java written like COBOL). Widely quoted figures say 70–74% of modernization projects fail, but they come from vendor surveys or have no traceable source. Treat them as weak evidence.

### Cited Findings
**Program-transformation systems**
- DMS Software Reengineering Toolkit (Semantic Designs; Ira Baxter) is a proprietary set of program-transformation tools. It supports many predefined language front ends and has been used to build language-migration tools. (B/C, encyclopedia summary of vendor material) — [Wikipedia: DMS](https://en.wikipedia.org/wiki/DMS_Software_Reengineering_Toolkit)
- Example DMS migration product: the JOVIAL2C translator, built from DMS, a JOVIAL front end (MIL-STD-1589C / J73) and a customized C front end, targeting GCC-dialect C. This is a typical pattern for military and avionics legacy code. (B, vendor page) — [Semantic Designs JOVIAL2C](https://www.semanticdesigns.com/Products/MigrationTools/JOVIAL2C.html)
- DTIC technical report on the DMS approach to large-scale reengineering. (B, primary government report; content not read in full this session) — [DTIC ADA393357](https://apps.dtic.mil/sti/pdfs/ADA393357.pdf)
- [bg] Akers, Baxter, Mehlich, Ellis, Luecke, "Case study: Re-engineering C++ component models via automatic program transformation" (Information & Software Technology, 2007). This is the Boeing Bold Stroke avionics case: DMS automatically re-architected a large C++ component base, and a substantial share of the changes were applied mechanically. (B, exact numbers not verified) — [DOI 10.1016/j.infsof.2007.01.010](https://doi.org/10.1016/j.infsof.2007.01.010)
- [bg] TXL (Cordy, Queen's University) is a rule-based source-transformation language. It was used for Y2K remediation and for "agile parsing" of legacy dialects. (B) — [Cordy, "The TXL source transformation language", Sci. Comp. Prog. 2006](https://doi.org/10.1016/j.scico.2006.04.002); [txl.ca](https://www.txl.ca/)
- [bg] Stratego/XT (Visser) introduced strategic term rewriting, which separates rewrite rules from traversal strategies. (B) — [Visser, "Program Transformation with Stratego/XT", 2004](https://doi.org/10.1007/978-3-540-25935-0_13)
- [bg] Rascal (CWI; Klint, van der Storm, Vinju) is a meta-programming language for source-code analysis and manipulation. It is the successor to ASF+SDF, which was used in industrial COBOL renovation work. (B) — [Klint et al., SCAM 2009](https://doi.org/10.1109/SCAM.2009.28); [rascal-mpl.org](https://www.rascal-mpl.org/)
- The model-driven route uses KDM (Knowledge Discovery Metamodel) to represent legacy code. A 2025 academic paper on migrating PL/SQL triggers to Java notes that no source-to-source conversion based on KDM had been published. This suggests the OMG ADM/KDM stack was used mainly for analysis and inventory, not for end-to-end translation. (B) — [arXiv 2510.20121](https://arxiv.org/abs/2510.20121v1)
- [bg] OMG KDM is standardized as ISO/IEC 19506:2012 and is part of the OMG Architecture-Driven Modernization (ADM) task force's work. (B) — [OMG KDM spec](https://www.omg.org/spec/KDM/)

**Process and theory foundations**
- [bg] Lehman's laws of software evolution, notably "continuing change" and "increasing complexity", explain why legacy systems decay unless work is done to counter it. (B) — [Lehman, "Programs, life cycles, and laws of software evolution", Proc. IEEE 68(9), 1980](https://doi.org/10.1109/PROC.1980.11805)
- [bg] Fowler's Strangler Fig pattern (2004) replaces a legacy system incrementally, routing functionality to new components until the old system can be retired. This contrasts with a "big bang" rewrite. (B) — [martinfowler.com/bliki/StranglerFigApplication.html](https://martinfowler.com/bliki/StranglerFigApplication.html)
- [bg] Michael Feathers defines legacy code as "code without tests" and introduced characterization tests: tests that capture what the system actually does now, so changes can be checked for behaviour preservation. (B, book) — [Feathers, *Working Effectively with Legacy Code*, Prentice Hall 2004](https://www.oreilly.com/library/view/working-effectively-with/0131177052/)

**Failure statistics (reliability graded)**
- Advanced (a modernization vendor) survey reported via BetaNews, 2020: 74% of organizations had started a legacy-modernization project but failed to complete it. (C, vendor-commissioned survey relayed by news; low reliability) — [BetaNews 2020](https://betanews.com/2020/05/28/legacy-system-modernization-failures)
- Wakefield Research survey for vFunction: 43% of architects who had seen modernization failures blamed poorly set expectations, and projects averaged about 16 months. (C, vendor-commissioned) — [BetaNews 2022](https://betanews.com/2022/06/21/why-do-development-projects-fail/)
- Gartner Peer Community poll (about 195 self-selected respondents): most reported a modernization failure rate of 10–30%. (C/D, unscientific poll) — [Gartner Peer Community poll](https://www.gartner.com/peer-community/poll/failure-rate-legacy-system-modernization-projects-at-organization)
- Standish CHAOS 2023, relayed by a vendor page: 31% of all IT projects are cancelled and 53% are "challenged". This covers all IT projects, not legacy migration specifically, and was only found second-hand. (C) — [vendor page citing Standish](https://softwaremodernizationservices.pages.dev/insights/cloud-modernization-services)
- The "up to 70% of legacy modernization projects fail" claim has no named analyst or study. (D, untraceable) — [DEV Community post](https://dev.to/sanal_sukamo/the-modernization-imperative-why-cobol-projects-fail-359k)
- IBM Institute for Business Value has a core-banking modernization report titled "The 94% core banking problem". Its methodology was not checked this session. (C/B, vendor research) — [IBM IBV](https://www.ibm.com/thought-leadership/institute-business-value/report/core-banking-modernization)

### Inferences
- The transformation-system generation solved **syntactic fidelity at scale** for a *given* language pair, using deterministic and auditable rewrites. It did not solve the **economics of building rule sets** for each language pair and dialect, the **idiom gap** (literal output), or the **semantic oracle problem**: most legacy code has no tests, which is why Feathers' characterization tests became the process-level answer.
- Rule-based engines and LLMs fail in complementary ways: rules are precise but brittle and costly; LLMs are flexible but unsound. This is why hybrids appear throughout the 2024–2026 literature (C2Rust + LLM, WebAssembly oracle + LLM in VERT, and so on).
- No rigorous, peer-reviewed base rate for legacy-migration failure was found. A literature review should not present "70%" or "74%" as established fact.

### Gaps
- Could not confirm exact figures from the Boeing/DMS case or other DMS case studies. Could not find a primary Standish report specific to legacy or COBOL migration.
- Well-known failed migrations (for example the TSB 2018 core-banking migration, the Queensland Health payroll replacement, and state unemployment-insurance COBOL systems in 2020) were not researched with sources this session. They need dedicated sourcing (e.g., the Slaughter and May independent review of TSB, the Queensland Health Payroll Commission of Inquiry).

---

## Q2. Statistical and neural era (2013–2022): SMT, tree-to-tree, TransCoder family, CodeT5, and the metrics debate

### Takeaway
This era moved translation from hand-written rules to learned models. It went from phrase-based SMT (Java→C#, 2013) through tree-to-tree neural nets (2018) to unsupervised pretraining (TransCoder 2020, DOBF 2021) and test-filtered self-training (TransCoder-ST 2022). Its lasting methodological contribution is **computational accuracy**: executing the translation against tests. This replaced BLEU, which was shown to be a poor proxy for correctness. The benchmarks were function-level, competitive-programming-style code with no classes, libraries or project context, so these results say little about real legacy systems.

### Cited Findings
- **Nguyen, Nguyen, Nguyen, ESEC/FSE 2013, "Lexical statistical machine translation for language migration".** Treated code as lexical tokens and applied phrase-based SMT (Java→C#). It reached BLEU 81.3–82.6% when migrating two Java projects. (B) — [researchr record](https://researchr.org/publication/NguyenNN13); [ml4code summary](https://ml4code.github.io/publications/nguyen2013lexical)
- [bg] Karaivanov, Raychev, Vechev, Onward! 2014, "Phrase-based statistical translation of programming languages". Added grammar awareness to SMT for C#→Java. (B) — [ETH SRI publication page](https://eth-sri.github.io/publications/karaivanov2014phrase)
- **Chen, Liu, Song, NeurIPS 2018, "Tree-to-tree Neural Networks for Program Translation".** Reported up to 5 points better token accuracy and up to 15 points better program accuracy than other neural models, and about 20 points better program accuracy on a Java→C# benchmark than the previous state of the art. (B) — [NeurIPS 2018](https://proceedings.neurips.cc/paper/2018/hash/d759175de8ea5b1d9a2660e45554894f-Abstract.html); [arXiv 1802.03691](https://arxiv.org/abs/1802.03691v1)
- **Tran et al., ICPC 2019, "Does BLEU Score Work for Code Migration?".** Argued that BLEU does not work for code migration and proposed RUBY, a metric based on similarity of program dependency graphs and trees. This was the first systematic critique of BLEU for this task. (B) — [arXiv 1906.04903](https://arxiv.org/pdf/1906.04903)
- **TransCoder (Lachaux, Roziere, Chanussot, Lample; NeurIPS 2020; arXiv 2006.03511).** Unsupervised translation between C++, Java and Python, trained on monolingual GitHub code with cross-lingual masked-language-model pretraining, denoising auto-encoding and back-translation. It introduced **computational accuracy (CA)**: whether the translated function produces the same outputs as the reference on test inputs. (B) — [arXiv 2006.03511](https://arxiv.org/abs/2006.03511)
  - [bg] Reported CA (beam 1) ranged from roughly 25% (Python→Java) to roughly 81% (Java→C++), and rose with larger beams. Verify the exact table before quoting.
  - A follow-up critique of the TransCoder test set notes that it lacks important Java features such as defining and using classes, so accuracy on such programs is unknown. (B) — [arXiv 2008.00293](https://arxiv.org/abs/2008.00293)
- [bg] **DOBF (Roziere, Lachaux, Szafraniec, Lample; NeurIPS 2021; arXiv 2102.07492).** A deobfuscation pretraining objective (recover obfuscated identifier names) that improved over TransCoder's MLM pretraining on translation. (B; specific CA numbers not retrieved) — [arXiv 2102.07492](https://arxiv.org/abs/2102.07492)
- **TransCoder-ST (Roziere et al., ICLR 2022; arXiv 2110.06773), "Leveraging Automated Unit Tests for Unsupervised Code Translation".** Used EvoSuite-generated unit tests to filter self-generated translations before self-training. It improved Java/Python/C++ translation by +12.6 CA@1 on average (25.5% relative), with +24 points for Python→C++, and produced 135k parallel functions. (B) — [arXiv 2110.06773](https://arxiv.org/pdf/2110.06773)
- [bg] **CodeBLEU (Ren et al., 2020; arXiv 2009.10297)** adds weighted n-gram, syntax-tree and data-flow matching to BLEU. It was an improvement, but it still measures similarity to a reference, not whether the code behaves correctly. (B) — [arXiv 2009.10297](https://arxiv.org/abs/2009.10297)
- [bg] **Evtikhiev et al., "Out of the BLEU: How should we assess quality of the Code Generation models?" (JSS 2023; arXiv 2208.03133).** Found that BLEU, CodeBLEU and similar metrics often disagree with human judgment and that small score differences are not significant. (B) — [arXiv 2208.03133](https://arxiv.org/abs/2208.03133)
- [bg] **CodeXGLUE (Lu et al., 2021; arXiv 2102.04664)** includes a Java↔C# translation task scored by BLEU and exact match. [bg] CodeT5 (Wang et al., EMNLP 2021; arXiv 2109.00859) and similar encoder-decoder pretrained models reported results on it. These benchmarks are dominated by short, near-parallel methods. (B) — [arXiv 2102.04664](https://arxiv.org/abs/2102.04664); [arXiv 2109.00859](https://arxiv.org/abs/2109.00859)

### Inferences
- The key lesson of this era is **"tests as oracle and as filter"** (TransCoder-ST). Every serious LLM-era system (AlphaTrans, Syzygy, VERT, Flourine, SACTOR, LAC2R) inherits this idea.
- **Reference-similarity metrics (BLEU, CodeBLEU, exact match) are discredited for migration.** Results reported only with BLEU or CodeBLEU, which includes much CodeXGLUE-era work, should be treated as weak evidence of usefulness.
- **Benchmark validity problem:** function-level, standalone, competitive-programming code overstated readiness for real repositories with classes, I/O, libraries, build systems and cross-file dependencies.

### Gaps
- Exact TransCoder and DOBF CA tables were not re-verified (arXiv fetch blocked).
- No peer-reviewed industrial deployment of a neural-era (pre-LLM) translator at legacy-system scale was found.

---

## Q3. LLM era (2023–Dec 2026): key papers, systems and quantitative results

### Takeaway
LLMs made translation broadly usable, but the main research finding is that **unaided LLMs translate real code poorly**. The first large study (Lost in Translation, ICSE 2024) found 2.1–47.3% correct translations. Progress since then has come from **neuro-symbolic scaffolding**:
- decomposing the program in dependency order and translating piece by piece (AlphaTrans, Syzygy, RustMap, EvoC2Rust, Rustine)
- executable oracles such as tests, differential fuzzing and WebAssembly reference programs (VERT, Flourine, LAC2R)
- static analysis and FFI-based validation (SACTOR)
- for COBOL, symbolic-execution test generation plus LLM-as-judge (IBM)

Repository-scale C→Rust reached high compile and test pass rates in 2025–2026, but independent re-testing in Nov 2026 found that some reported successes do not hold. In industry, Google's 2025 report shows LLM-driven *within-language* migrations at monorepo scale, with about 80% of code changes AI-authored and about 50% less time spent.

### Cited Findings
**Empirical foundations**
- **Pan, Ibrahimzada, Krishna, Sankar, Wassi, Merler, Sobolev, Pavuluri, Sinha, Jabbarvand, "Lost in Translation: A Study of Bugs Introduced by Large Language Models while Translating Code", ICSE 2024 (arXiv 2308.03109, Aug 2023).**
  - Covered 1,700 code samples from three benchmarks and two real-world projects, across C, C++, Go, Java and Python.
  - Correct translations ranged from **2.1% to 47.3%** depending on model and language pair.
  - The bug taxonomy has **15 categories in 5 groups** (the v1 preprint had 14 in 4), built from 1,748 unsuccessful GPT-4 translations.
  - A prompt-crafting mitigation based on error symptoms improved results by **5.5% on average**.
  - It compared against non-LLM transpilers (C2Rust, CxGo, JavaToCSharp) and concluded that LLM and non-LLM techniques have different, complementary advantages. (B)
  - Sources: [arXiv 2308.03109](https://arxiv.org/abs/2308.03109); [artifact repo](https://github.com/Intelligent-CAT-Lab/PLTranslationEmpirical); [ICSE'24 slides](https://alirezai.cs.illinois.edu/assets/pdf/presentation_llmempirical_icse24.pdf)

**Repository-level translation (Java→Python)**
- **AlphaTrans (Ibrahimzada, Ke, Pinckney, Sinha, Jabbarvand et al.), FSE 2025 (arXiv 2410.24117, first posted Oct 2024).**
  - Neuro-symbolic and compositional: it translates fragments (fields, methods, tests) in reverse call order and validates each one in isolation using the translated tests.
  - v1: 6,899 fragments, 99.1% syntactically correct.
  - Final (v5): **17,874 fragments, 96.40% syntactically correct**. Human participants needed an average of **20.1 hours** to fix the remaining bugs until all tests passed.
  - Figures change across versions; cite v5. (B)
  - Sources: [arXiv 2410.24117](https://arxiv.org/pdf/2410.24117); [v5 HTML](https://arxiv.org/html/2410.24117v5)
  - Follow-up TRAM (arXiv 2511.21878, Nov 2025) adds context-aware type resolution for validating fragments in isolation, building on AlphaTrans. (B) — [arXiv 2511.21878](https://arxiv.org/pdf/2511.21878v2)
- [bg] The search returned run-time functional-equivalence percentages for AlphaTrans in some versions, but they were not seen in the extracts. Verify the "runtime-behaviour validated" rate before quoting.

**C→Rust (the most active sub-field, driven by memory-safety policy)**
- [bg] **C2Rust (Immunant/Galois)** is a rule-based transpiler. It produces almost entirely `unsafe` Rust that preserves C semantics, and is the starting point for most later work. (B) — [c2rust.com](https://c2rust.com/); [github.com/immunant/c2rust](https://github.com/immunant/c2rust)
- **Emre, Schroeder, Dewey, Hardekopf, "Translating C to Safer Rust", OOPSLA 2021.** Studied the causes of unsafety in C2Rust output and rewrote raw pointers into safe references using the Rust compiler's feedback. Later work (EvoC2Rust) describes such approaches as working well only on small programs (≤100 LoC). (B) — [SPLASH 2021 listing](https://2021.splashcon.org/details/splash-2021-oopsla/25/Translating-C-to-Safer-Rust); [EvoC2Rust](https://arxiv.org/html/2508.04295v2)
- **VERT (Yang et al., arXiv 2404.18852, Apr 2024).**
  - Compiles C/C++/Go to WebAssembly and lifts that to a correct but unreadable "oracle" Rust program; an LLM then writes readable Rust that is checked against the oracle.
  - Evaluated on 1,394 competitive-programming-style programs.
  - With Claude-2, the share passing property-based tests rose from **31% to 54%**, and the share passing bounded model checking from **1% to 42%**. (B)
  - Source: [arXiv 2404.18852](https://arxiv.org/pdf/2404.18852)
- **Flourine (Eniser et al., "Towards Translating Real-World Code with LLMs: A Study of Translating to Rust", arXiv 2405.11514, May 2024).**
  - Checks I/O equivalence between the C source and the Rust translation with cross-language differential fuzzing, and feeds counterexamples back to the LLM. No pre-written tests are needed. (B)
  - Independent re-test (arXiv 2611.23839, Nov 2026): Flourine's reported acceptances disagree with re-testing in **20 of 286 files**, and in some cases Flourine's own log rejected a file that its artifact lists as a success. (B, independent group)
  - Sources: [arXiv 2405.11514](https://arxiv.org/pdf/2405.11514); [arXiv 2611.23839](https://arxiv.org/pdf/2611.23839)
- **Syzygy (Shetty, Jain, Godbole, Sen, Sen — UC Berkeley; arXiv 2412.14234, Dec 2024; LLM4Code @ ICSE 2025).**
  - Translates code and tests together ("dual"), proceeding in dependency order and using dynamic analysis to infer types, aliasing and array sizes.
  - Translated **Zopfli** (C compression library) to safe Rust in about **15 hours for about $2,500** of LLM cost.
  - One LLM corner-case bug in the macro `ZOPFLI_APPEND_DATA` had to be fixed by hand. After that, the Rust code passed about **1,000,000 tests**, but ran **up to 3.67× slower** than the C code.
  - Line count is reported inconsistently: about 7,000 lines (project site, including comments) versus about 4,500 (secondary review). (B)
  - The independent re-test (Nov 2026) found Syzygy's Zopfli compressor **emits nothing on empty input**, where the C version always emits a final block. This is a behavioural divergence the test suite missed. (B)
  - Sources: [arXiv 2412.14234](https://arxiv.org/pdf/2412.14234); [project site](https://syzygy-project.github.io); [ICSE'25 LLM4Code listing](https://conf.researchr.org/details/icse-2025/llm4code-2025-papers/9/Syzygy-Dual-Code-Test-C-to-safe-Rust-Translation-using-LLMs-and-Dynamic-Analysis); [re-test arXiv 2611.23839](https://arxiv.org/pdf/2611.23839)
- **SACTOR (arXiv 2503.12511, Mar 2025), "LLM-Driven Correct and Idiomatic C to Rust Translation with Static Analysis and FFI-Based Verification".**
  - Two steps: an unidiomatic but correct translation first, then an idiomatic refinement.
  - Static analysis guides the LLM, and each translated function is validated by calling it through the foreign-function interface (FFI) inside the original C program. (B; detailed success-rate numbers not retrieved)
  - Source: [arXiv 2503.12511](https://arxiv.org/pdf/2503.12511)
- **RustMap (Cai et al., arXiv 2503.17741, Mar 2025; ICECCS 2025).**
  - Project-scale, dependency-guided LLM translation, evaluated on 126 programs: 125 from Rosetta Code plus a bzip2 implementation of more than 7,000 lines, using GPT-4o.
  - Rewrites pointers as vectors, aliasing as copies, and globals as `lazy_static`.
  - Reports significantly less `unsafe` code than other tools. (B)
  - Source: [arXiv 2503.17741](https://arxiv.org/pdf/2503.17741)
- **LAC2R (arXiv 2505.15858, May 2025).**
  - Agentic: uses Monte Carlo Tree Search over refinement steps with several LLMs (GPT-4o, Gemini-2.0-flash).
  - Introduces Virtual Fuzzing-based equivalence Testing (VFT).
  - Names three obstacles: scarce parallel C/Rust data, ill-defined intermediate steps, and unclear organization of those steps.
  - Reports better safety metrics with competitive success rates. (B; exact numbers not retrieved)
  - Source: [arXiv 2505.15858](https://arxiv.org/abs/2505.15858)
- **EvoC2Rust (arXiv 2508.04295, Aug 2025).**
  - Skeleton-guided, project-level translation.
  - On industrial projects at module level: **92.25% compilation and 89.53% test pass rates**.
  - Improves compilation pass rate over LLM baselines by 17.24–50.84% (v2; v1 reported +23.72% on average).
  - Venue is unclear: one search summary said ICSE, which looks doubtful for an Aug 2025 preprint. Treat it as a preprint. (B)
  - Source: [arXiv 2508.04295](https://arxiv.org/html/2508.04295v3)
- **Rustine (arXiv 2511.20617, Nov 2025), "Translating Large-Scale C Repositories to Idiomatic Rust".**
  - Compared against six prior repository-level tools. Produces fully compilable Rust for all evaluated programs and reaches **87% functional equivalence** (assertion pass rate).
  - Where its automated debugging failed, humans finished the job in **4.5 hours on average**.
  - The search summary stated "2,323 C repositories". This is possibly a mis-extraction (e.g., 23); verify. (B)
  - Source: [arXiv 2511.20617](https://arxiv.org/html/2511.20617)
- **ENCRUST (arXiv 2604.04527, Apr 2026)** encapsulates substitutions and refines them agentically on a live scaffold to reach safe Rust. This is a 2026 continuation of the agentic trend. (B; numbers not retrieved) — [arXiv 2604.04527](https://arxiv.org/pdf/2604.04527)
- **"Re-Testing LLM-Based C-to-Rust Translations Against Their Original C" (arXiv 2611.23839, Nov 2026).**
  - An independent audit that re-tests published translations against the original C programs.
  - Its own scalar test harness catches **88% of 632 planted bugs**.
  - Found false acceptances (Flourine) and behavioural divergences (Syzygy). (B)
  - Source: [arXiv 2611.23839](https://arxiv.org/pdf/2611.23839)
- **DARPA TRACTOR (Translating All C to Rust), launched July 2024; PM Dan Wallach.**
  - Aims for automated, scalable translation of large C codebases to safe Rust, using static and dynamic analysis plus LLMs.
  - Targets correctness, safety, performance and maintainability.
  - MIT Lincoln Laboratory is the independent test and evaluation organization and publishes a benchmark every six months.
  - Performers include UC Berkeley (ForCLift / verified lifting) and UW–Madison. Public competitions are planned. (B)
  - Sources: [DARPA program page](https://www.darpa.mil/research/programs/translating-all-c-to-rust); [MIT LL TRACTOR benchmarks](https://www.ll.mit.edu/tractor); [DARPA news, Jul 2024](https://www.darpa.mil/news/2024/memory-safety-vulnerabilities); [UW–Madison news, Jul 2025](https://www.cs.wisc.edu/2025/07/15/translating-legacy-code-for-a-safer-future); [Intel IDEAS for TRACTOR](https://www.intel.com/content/www/us/en/security/security-practices/blogs/ideas-for-tractor.html)
  - Outside experts called the goal "DARPA hard". (C) — [The New Stack](https://thenewstack.io/can-darpas-tractor-pull-c-to-rust-for-memory-safe-overhaul/)
  - Results from the program's phase-1 evaluation were **not found** in public sources.

**COBOL→Java (IBM watsonx Code Assistant for Z research line)**
- **"Automated Testing of COBOL to Java Transformation" (IBM; arXiv 2504.10548, Apr 2025).** Uses symbolic execution of the COBOL to generate unit tests that check whether the translated Java is functionally equivalent. (B) — [arXiv 2504.10548](https://arxiv.org/abs/2504.10548v1)
- **"Quality Evaluation of COBOL to Java Code Transformation" (IBM; arXiv 2507.23356, Jul 2025; submitted to ASE 2025).** Describes the evaluation system for watsonx Code Assistant for Z, combining analytic checkers with LLM-as-a-judge. It is built into CI for large-scale benchmarking, with less manual review. It states explicitly that proving program equivalence is undecidable, which is why several checkers are combined. (B) — [arXiv 2507.23356](https://arxiv.org/html/2507.23356v1)
- **Robustness of COBOL→Java LLM translation (arXiv 2511.18488, Nov 2025).** Tests how stable translations are when COBOL inputs are perturbed. (B) — [arXiv 2511.18488](https://arxiv.org/abs/2511.18488v1)
- **COBOL-Coder (arXiv 2604.03986, Apr 2026).** Domain-adapted LLMs for COBOL, plus the COBOL-JavaTrans benchmark for translation in both directions. (B) — [arXiv 2604.03986](https://arxiv.org/abs/2604.03986)

**Industrial large-scale LLM migration**
- **Nikolov et al. (Google), "How is Google using AI for internal code migrations?" (arXiv 2501.06972, Jan 2025).**
  - An experience report on within-language migrations (e.g., int32→int64 IDs, JUnit3→4, Joda-Time→java.time) in Google's monorepo.
  - About **80% of code modifications in the landed change lists were purely AI-authored**.
  - Total migration time was estimated to fall by about **50%**, counting human review.
  - About 87% of AI-generated code was committed without changes (per secondary coverage).
  - A figure of up to 89% time savings applies only to one migration (Joda-Time), with limited supporting detail. (B for paper; C for the 87% and 89% relays)
  - Sources: [arXiv 2501.06972](https://arxiv.org/html/2501.06972v1); [The Register, Jan 2025](https://www.theregister.com/2025/01/16/google_ai_code_migration/); [Google Research blog](https://research.google/blog/accelerating-code-migrations-with-ai/)
- **Google Research blog (2024):** on average, more than 75% of AI-generated character changes successfully land in the monorepo. (B) — [Google Research blog](https://research.google/blog/accelerating-code-migrations-with-ai/)
- **Google Cloud: TensorFlow→JAX migration reported as "6x faster"** with AI assistance. (B, vendor blog; methodology not checked) — [Google Cloud blog](https://cloud.google.com/blog/topics/developers-practitioners/6x-faster-migration-from-tensorflow-to-jax)
- [bg] **Amazon:** CEO Andy Jassy (Aug 2024) claimed Amazon Q Code Transformation upgraded about 30,000 Java applications (Java 8/11→17). He claimed savings of about 4,500 developer-years and about $260M per year. (C/B: first-hand executive social post, unaudited) — [Jassy LinkedIn post (verify)](https://www.linkedin.com/posts/andy-jassy-8b1615_one-of-the-most-tedious-but-critical-tasks-activity-7232374162185461760-AdSz)

### Inferences
- **Two distinct problem classes.** Google and Amazon's headline industrial successes are **same-language API or version migrations**: Java→Java, deprecation removal, version upgrades. Academic cross-language work (Java→Python, C→Rust, COBOL→Java) reports much lower end-to-end automation and still needs humans (AlphaTrans: about 20 hours of human fixing; Rustine: about 4.5 hours; Syzygy: manual repair). A software-factory review should not treat the Google 80%/50% figures as evidence for cross-language modernization.
- **Validation claims need independent audit.** The Nov 2026 re-testing paper shows that self-reported equivalence (from fuzzing or the project's own tests) can be wrong at a meaningful rate. In the Flourine case it was about 7% of files (20/286, computed here).
- **Scale progression:** functions (2020–23) → files and small programs (2024) → project and repository level (2025–26: AlphaTrans, RustMap, EvoC2Rust, Rustine). No academic system has yet published end-to-end results on a **multi-million-line** codebase. The largest reported targets are in the thousands to tens of thousands of lines (e.g., bzip2 >7k lines, Zopfli).

### Gaps
- No peer-reviewed Meta paper on LLM cross-language migration was found in this session. Search specifically for Meta's work on automated Kotlin migration from Java, which is known from Meta engineering blogs but was not verified here.
- **Java→Go and Java→Rust specifically:** no dedicated peer-reviewed system was located this session. Lost in Translation covers Go as a target among others.
- TRACTOR phase results, SACTOR and LAC2R numeric success rates, and the exact Rustine benchmark size are unverified.
- Exact IBM watsonx Code Assistant for Z accuracy numbers were not found in the extracts.

---

## Q4. Recurring technical lessons across generations

### Takeaway
The same five problems recur in every generation, and each generation moved the bottleneck rather than removing it:
1. **The oracle problem.** Equivalence is undecidable, so validation needs tests, fuzzing or reference programs.
2. **Semantic and idiom mismatch** between languages: types, memory model, error handling, concurrency.
3. **Library and API mapping.**
4. **Repository-level dependencies and context.**
5. **Over-trusting proxy metrics.**

### Cited Findings
- **Oracle problem.**
  - IBM states that proving equivalence is undecidable and combines several checkers. (B) — [arXiv 2507.23356](https://arxiv.org/html/2507.23356v1)
  - Tests became central first as a filter (TransCoder-ST, +12.6 CA@1) — [arXiv 2110.06773](https://arxiv.org/pdf/2110.06773). They then became an object to be translated alongside the code (Syzygy, AlphaTrans) — [arXiv 2412.14234](https://arxiv.org/pdf/2412.14234); [arXiv 2410.24117](https://arxiv.org/pdf/2410.24117). For COBOL with no tests, they are generated by symbolic execution — [arXiv 2504.10548](https://arxiv.org/abs/2504.10548v1).
  - The pre-LLM counterpart is Feathers' characterization tests ([bg] [Feathers 2004](https://www.oreilly.com/library/view/working-effectively-with/0131177052/)).
- **Test suites themselves are incomplete oracles.** Syzygy passed about 1M tests yet still diverged from C on empty input, and Flourine's fuzzing accepted wrong translations. (B) — [arXiv 2611.23839](https://arxiv.org/pdf/2611.23839)
- **Unsafe code and idiom gap.**
  - Rule-based C2Rust preserves semantics but emits `unsafe` Rust. Emre et al. (2021) analysed the causes of unsafety. (B) — [SPLASH 2021](https://2021.splashcon.org/details/splash-2021-oopsla/25/Translating-C-to-Safer-Rust)
  - LLM systems (RustMap, LAC2R, Rustine, SACTOR) measure success partly by reducing `unsafe`, raw pointers and pointer arithmetic. (B) — [arXiv 2503.17741](https://arxiv.org/pdf/2503.17741); [arXiv 2505.15858](https://arxiv.org/abs/2505.15858); [arXiv 2511.20617](https://arxiv.org/html/2511.20617)
  - VERT and SACTOR both split the job into a *correct-first, then idiomatic* pipeline. (B) — [arXiv 2404.18852](https://arxiv.org/pdf/2404.18852); [arXiv 2503.12511](https://arxiv.org/pdf/2503.12511)
- **Performance regressions.** Syzygy's safe Rust ran up to 3.67× slower than the C. (B) — [syzygy-project.github.io](https://syzygy-project.github.io)
- **Repository-level dependencies.** Translating in dependency or reverse-call order is the dominant approach (AlphaTrans, Syzygy, RustMap, EvoC2Rust skeletons). Type resolution across fragments remains a research problem (TRAM). (B) — [arXiv 2410.24117](https://arxiv.org/pdf/2410.24117); [arXiv 2511.21878](https://arxiv.org/pdf/2511.21878v2); [arXiv 2508.04295](https://arxiv.org/html/2508.04295v3)
- **Data scarcity.** There is little parallel source/target data, most notably for C→Rust. (B) — [arXiv 2505.15858](https://arxiv.org/abs/2505.15858)
- **Benchmark validity.** TransCoder's test set lacks classes — [arXiv 2008.00293](https://arxiv.org/abs/2008.00293). VERT's evaluation uses competitive-programming programs — [arXiv 2404.18852](https://arxiv.org/pdf/2404.18852). (B)
- **Metric validity.** BLEU was discredited for code migration (RUBY, 2019) — [arXiv 1906.04903](https://arxiv.org/pdf/1906.04903); [bg] see also [Evtikhiev et al.](https://arxiv.org/abs/2208.03133).
- **Hybrid beats either side alone.** LLM and non-LLM transpilers have complementary strengths (Lost in Translation) — [arXiv 2308.03109](https://arxiv.org/abs/2308.03109). VERT's rule-based WebAssembly oracle plus an LLM raised bounded-model-checking pass rates from 1% to 42% — [arXiv 2404.18852](https://arxiv.org/pdf/2404.18852).
- **Humans remain in the loop.** Residual human effort is reported explicitly: AlphaTrans about 20.1 hours, Rustine about 4.5 hours, Syzygy a manual macro fix, and Google humans review every change list. (B) — [arXiv 2410.24117v5](https://arxiv.org/html/2410.24117v5); [arXiv 2511.20617](https://arxiv.org/html/2511.20617); [arXiv 2412.14234](https://arxiv.org/pdf/2412.14234); [arXiv 2501.06972](https://arxiv.org/html/2501.06972v1)

### Inferences
- How each generation's bottleneck shifted:

| Generation | What it solved | What it did not solve |
|---|---|---|
| Rule-based | Correctness for a defined language pair | Cost of building rules for every pair and dialect; non-idiomatic output |
| Neural | Rule-writing cost | Correctness and evaluation |
| LLM | Fluency and idioms | Evidence of behavioural equivalence at repository scale |

  The open problem for "software factories" in 2026 is the **verification and oracle layer**, plus decomposition and orchestration for multi-million-line systems, not code generation as such.
- A defensible factory architecture, inferred from the literature, has four layers:
  - characterization and differential testing against the legacy system (Feathers → TransCoder-ST → Syzygy/IBM)
  - dependency-ordered incremental translation (strangler fig at the architecture level; AlphaTrans and RustMap at the code level)
  - a rule-based or compiler-derived correct-but-ugly baseline, refined by an LLM (C2Rust/VERT/SACTOR)
  - independent re-validation, as the Nov 2026 re-test paper shows is needed
- **(D) prediction:** systems that claim end-to-end migration of multi-million-line Java/COBOL estates without human review will likely face the same audit findings seen in the C→Rust re-test. This is a prediction, not evidence.

### Gaps
- No controlled study was found comparing LLM-agent migration with traditional rule-based migration on the same large legacy system and measuring cost, defects and time.
- No longitudinal data was found on the maintainability of LLM-translated code after migration, which is the Lehman-laws question.
