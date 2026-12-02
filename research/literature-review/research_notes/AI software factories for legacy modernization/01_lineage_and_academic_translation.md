# Lineage and Academic History of Automated Legacy Migration and Code Translation (pre-LLM to Dec 2026)

> Research notes compiled 2026-12-02; verification pass against primary sources on 2026-12-02 (see "Verification log" at the end). Evidence grades: A = own data (n/a here), B = primary public source (paper, official docs, first-hand talk), C = secondary relay (news, aggregator, summary), D = speculation/prediction.
>
> **Method note (updated):** The first pass could not fetch arxiv.org and relied on search snippets. In the verification pass, every arXiv-based quantitative claim below was checked against the arXiv abstract page and, where the number was not in the abstract, against the full PDF text. Tags: **[verified 2026-12-02]** = matches the primary source; **[corrected 2026-12-02: was X]** = the number or attribution was wrong and has been fixed; **[unconfirmed]** = the primary source could not be opened or did not contain the claim (reason given). Items still tagged **[bg]** come from the researcher's background knowledge; where the verification pass only confirmed that the cited source exists with the stated title, this is noted.

---

## Q1. Pre-LLM era: what did rule-based / transformational / process approaches achieve, and what are the known failure statistics?

### Takeaway
Pre-LLM migration combined industrial program-transformation engines (DMS, TXL, Rascal, Stratego), model-driven standards (OMG ADM/KDM), and process patterns (strangler fig, characterization tests). These tools could make syntactic translation correct and repeatable at scale, but each source/target pair needed expensive, hand-built grammars and rules. They also produced "transliterated" output that was not idiomatic, for example "JOBOL" (Java written like COBOL). Widely quoted figures say 70–74% of modernization projects fail, but they come from vendor surveys or have no traceable source. Treat them as weak evidence.

### Cited Findings
**Program-transformation systems**
- DMS Software Reengineering Toolkit (Semantic Designs; Ira Baxter) is a proprietary set of program-transformation tools. It supports many predefined language front ends and has been used to build language-migration tools. (B/C, encyclopedia summary of vendor material) — [Wikipedia: DMS](https://en.wikipedia.org/wiki/DMS_Software_Reengineering_Toolkit) [unconfirmed: not re-opened in verification pass; low priority, non-quantitative]
- Example DMS migration product: the JOVIAL2C translator, built from DMS, a JOVIAL front end (MIL-STD-1589C / J73) and a customized C front end, targeting GCC-dialect C. This is a typical pattern for military and avionics legacy code. (B, vendor page) — [Semantic Designs JOVIAL2C](https://www.semanticdesigns.com/Products/MigrationTools/JOVIAL2C.html) [unconfirmed: not re-opened in verification pass]
- DTIC technical report on the DMS approach to large-scale reengineering. (B, primary government report; content not read in full) — [DTIC ADA393357](https://apps.dtic.mil/sti/pdfs/ADA393357.pdf) [unconfirmed: not re-opened]
- [bg] Akers, Baxter, Mehlich, Ellis, Luecke, "Case study: Re-engineering C++ component models via automatic program transformation" (Information & Software Technology 49(3), March 2007). This is the Boeing Bold Stroke avionics case: DMS automatically re-architected a large C++ component base. An earlier conference version appeared at WCRE 2005. (B, exact numbers not verified) — [DOI 10.1016/j.infsof.2006.10.012](https://doi.org/10.1016/j.infsof.2006.10.012); [WCRE 2005 version, DOI 10.1109/WCRE.2005.25](https://doi.org/10.1109/WCRE.2005.25) [corrected 2026-12-02: was DOI 10.1016/j.infsof.2007.01.010, which returns 404; correct DOI found via Crossref. Paper content/numbers still unconfirmed (paywalled)]
- [bg] TXL (Cordy, Queen's University) is a rule-based source-transformation language. It was used for Y2K remediation and for "agile parsing" of legacy dialects. (B) — [Cordy, "The TXL source transformation language", Sci. Comp. Prog. 2006](https://doi.org/10.1016/j.scico.2006.04.002); [txl.ca](https://www.txl.ca/) [DOI resolves to Elsevier record, verified 2026-12-02; descriptive claims not re-read]
- [bg] Stratego/XT (Visser) introduced strategic term rewriting, which separates rewrite rules from traversal strategies. (B) — [Visser, "Program Transformation with Stratego/XT", 2004](https://doi.org/10.1007/978-3-540-25935-0_13) [DOI resolves to Springer; landing page not reachable from sandbox; unconfirmed beyond DOI existence]
- [bg] Rascal (CWI; Klint, van der Storm, Vinju) is a meta-programming language for source-code analysis and manipulation. It is the successor to ASF+SDF, which was used in industrial COBOL renovation work. (B) — [Klint et al., SCAM 2009](https://doi.org/10.1109/SCAM.2009.28); [rascal-mpl.org](https://www.rascal-mpl.org/) [DOI resolves to IEEE Xplore doc 5279910; page not reachable from sandbox; unconfirmed beyond DOI existence]
- The model-driven route uses KDM (Knowledge Discovery Metamodel) to represent legacy code. A 2025 paper on a model-driven Oracle Forms PL/SQL→Java migration tool states: "To our knowledge, no work on a source-to-source conversion based on KDM has been published so far", and notes that only three of eleven papers in a prior review used the standard KDM metamodel. This suggests the OMG ADM/KDM stack was used mainly for analysis and inventory, not for end-to-end translation. (B) — [arXiv 2510.20121](https://arxiv.org/abs/2510.20121v1) [verified 2026-12-02 against full text]
- [bg] OMG KDM is standardized as ISO/IEC 19506:2012 and is part of the OMG Architecture-Driven Modernization (ADM) task force's work. The current OMG specification is KDM version 1.4. (B) — [OMG KDM spec](https://www.omg.org/spec/KDM/) [verified 2026-12-02: spec page live, v1.4; ISO number not re-checked]

**Process and theory foundations**
- [bg] Lehman's laws of software evolution, notably "continuing change" and "increasing complexity", explain why legacy systems decay unless work is done to counter it. (B) — [Lehman, "Programs, life cycles, and laws of software evolution", Proc. IEEE 68(9), 1980](https://doi.org/10.1109/PROC.1980.11805) [DOI resolves to IEEE Xplore doc 1456074; content unconfirmed (IEEE not reachable)]
- [bg] Fowler's Strangler Fig pattern (originally 2004) replaces a legacy system incrementally, routing functionality to new components until the old system can be retired. This contrasts with a "big bang" rewrite. (B) — [martinfowler.com/bliki/StranglerFigApplication.html](https://martinfowler.com/bliki/StranglerFigApplication.html) [verified 2026-12-02: page live, now titled "Strangler Fig", tagged "legacy modernization", last revised 22 Aug 2024]
- [bg] Michael Feathers defines legacy code as "code without tests" and introduced characterization tests: tests that capture what the system actually does now, so changes can be checked for behaviour preservation. (B, book) — [Feathers, *Working Effectively with Legacy Code*, Prentice Hall 2004](https://www.oreilly.com/library/view/working-effectively-with/0131177052/) [unconfirmed: book not re-opened; widely known]

**Failure statistics (reliability graded)**
- Advanced (a modernization vendor) survey reported via BetaNews, 2020: 74% of organizations had started a legacy-modernization project but failed to complete it. (C, vendor-commissioned survey relayed by news; low reliability) — [BetaNews 2020](https://betanews.com/2020/05/28/legacy-system-modernization-failures) [unconfirmed: BetaNews returned HTTP 403 and the Wayback Machine connection was reset]
- Wakefield Research survey for vFunction: 43% of architects who had seen modernization failures blamed poorly set expectations, and projects averaged about 16 months. (C, vendor-commissioned) — [BetaNews 2022](https://betanews.com/2022/06/21/why-do-development-projects-fail/) [unconfirmed: HTTP 403]
- Gartner Peer Community poll (about 195 self-selected respondents): most reported a modernization failure rate of 10–30%. (C/D, unscientific poll) — [Gartner Peer Community poll](https://www.gartner.com/peer-community/poll/failure-rate-legacy-system-modernization-projects-at-organization) [unconfirmed: HTTP 403]
- Standish CHAOS 2023, relayed by a vendor page: 31% of all IT projects are cancelled and 53% are "challenged". This covers all IT projects, not legacy migration specifically, and was only found second-hand. (C) — [vendor page citing Standish](https://softwaremodernizationservices.pages.dev/insights/cloud-modernization-services) [unconfirmed: no primary Standish source]
- The "up to 70% of legacy modernization projects fail" claim has no named analyst or study. (D, untraceable) — [DEV Community post](https://dev.to/sanal_sukamo/the-modernization-imperative-why-cobol-projects-fail-359k)
- IBM Institute for Business Value has a core-banking modernization report titled "The 94% core banking problem" (lead author listed: Shanker Ramamurthy, Global Managing Partner, Banking and Financial Markets). The landing page does not state what the 94% measures; the figure is inside the downloadable study, whose methodology was not checked. (C/B, vendor research) — [IBM IBV](https://www.ibm.com/thought-leadership/institute-business-value/report/core-banking-modernization) [verified 2026-12-02: title and page exist; meaning of "94%" unconfirmed]

### Inferences
- The transformation-system generation solved **syntactic fidelity at scale** for a *given* language pair, using deterministic and auditable rewrites. It did not solve the **economics of building rule sets** for each language pair and dialect, the **idiom gap** (literal output), or the **semantic oracle problem**: most legacy code has no tests, which is why Feathers' characterization tests became the process-level answer.
- Rule-based engines and LLMs fail in complementary ways: rules are precise but brittle and costly; LLMs are flexible but unsound. This is why hybrids appear throughout the 2024–2026 literature (C2Rust + LLM, WebAssembly oracle + LLM in VERT, and so on). The DARPA TRACTOR Round 1 evaluation (Q3) reaches the same conclusion from independent test data.
- No rigorous, peer-reviewed base rate for legacy-migration failure was found. A literature review should not present "70%" or "74%" as established fact.

### Gaps
- Could not confirm exact figures from the Boeing/DMS case or other DMS case studies (paywalled). Could not find a primary Standish report specific to legacy or COBOL migration.
- The vendor failure-rate surveys (BetaNews 2020/2022, Gartner poll) could not be re-opened (HTTP 403), so they remain at their original C/D grades and unconfirmed.
- Well-known failed migrations (for example the TSB 2018 core-banking migration, the Queensland Health payroll replacement, and state unemployment-insurance COBOL systems in 2020) were not researched with sources this session. They need dedicated sourcing (e.g., the Slaughter and May independent review of TSB, the Queensland Health Payroll Commission of Inquiry).

---

## Q2. Statistical and neural era (2013–2022): SMT, tree-to-tree, TransCoder family, CodeT5, and the metrics debate

### Takeaway
This era moved translation from hand-written rules to learned models. It went from phrase-based SMT (Java→C#, 2013) through tree-to-tree neural nets (2018) to unsupervised pretraining (TransCoder 2020, DOBF 2021) and test-filtered self-training (TransCoder-ST 2022). Its lasting methodological contribution is **computational accuracy**: executing the translation against tests. This replaced BLEU, which was shown to be a poor proxy for correctness (TransCoder itself reports BLEU 97.0 alongside only 24.7% reference match for Java→C++). The benchmarks were function-level, competitive-programming-style code with no classes, libraries or project context, so these results say little about real legacy systems.

### Cited Findings
- **Nguyen, Nguyen, Nguyen, ESEC/FSE 2013, "Lexical statistical machine translation for language migration".** Treated code as lexical tokens and applied phrase-based SMT (Java→C#). Migrating two Java projects to C#, it reached BLEU 81.3–82.6%; users would have to edit only 11.9–15.8% of tokens, **but 49.5–58.6% of translated methods were syntactically incorrect**. The authors concluded a more program-oriented SMT model was needed. (B) — [ml4code summary of abstract](https://ml4code.github.io/publications/nguyen2013lexical/); [researchr record](https://researchr.org/publication/NguyenNN13) [verified 2026-12-02 via ml4code abstract text; researchr connection reset. Syntactic-incorrectness figure added]
- [bg] Karaivanov, Raychev, Vechev, Onward! 2014, "Phrase-based statistical translation of programming languages". Added grammar awareness to SMT for C#→Java; trained on a parallel corpus of 20,499 C#-to-Java method translations and evaluated on 1,000 C# methods. (B) — [ETH SRI publication page](https://eth-sri.github.io/publications/karaivanov2014phrase) [verified 2026-12-02: title, authors, venue and C#→Java direction confirmed; corpus size added]
- **Chen, Liu, Song, NeurIPS 2018, "Tree-to-tree Neural Networks for Program Translation".** Evaluated on synthetic CoffeeScript↔JavaScript tasks and a Java→C# real-world-projects benchmark. Reported up to 5% better token accuracy and up to 15% better program accuracy than other neural models, and a 20-point program-accuracy margin over the previous state of the art on Java→C#. (B) — [NeurIPS 2018](https://proceedings.neurips.cc/paper/2018/hash/d759175de8ea5b1d9a2660e45554894f-Abstract.html); [arXiv 1802.03691](https://arxiv.org/abs/1802.03691v3) [verified 2026-12-02 against abstract and full text (v3)]
- **Tran et al., ICPC 2019, "Does BLEU Score Work for Code Migration?".** Used human judgment as ground truth and found BLEU does not reflect semantic correctness of migrated code; proposed RUBY, a metric based on similarity of program dependency graphs and trees. (B) — [arXiv 1906.04903](https://arxiv.org/pdf/1906.04903) [verified 2026-12-02: abstract and ICPC '19 comment confirmed]
- **TransCoder (Lachaux, Roziere, Chanussot, Lample; NeurIPS 2020; arXiv 2006.03511).** Unsupervised translation between C++, Java and Python, trained on monolingual GitHub code with cross-lingual masked-language-model pretraining, denoising auto-encoding and back-translation. It introduced **computational accuracy (CA)** and released a test set of **852 parallel functions** with unit tests. (B) — [arXiv 2006.03511](https://arxiv.org/abs/2006.03511) [verified 2026-12-02]
  - Reported CA with greedy decoding (beam 1), Table 1: C++→Java 60.9, C++→Python 44.5, **Java→C++ 80.9**, Java→Python 35.0, Python→C++ 32.2, **Python→Java 24.7**. With beam 25, CA rose to 74.8 / 67.2 / 91.6 / 68.7 / 57.3 / 56.1 respectively. Reference match was only 0.8–24.7% while BLEU was 64.6–97.0, which the paper itself uses to argue that BLEU and exact match are poor metrics. (B) [corrected 2026-12-02: was "[bg] roughly 25% (Python→Java) to roughly 81% (Java→C++)"; range confirmed, exact table values now from the PDF]
  - A follow-up critique (Ernest Davis) notes the TransCoder test set lacks important Java features: defining and using classes, and calling user-defined functions other than recursively, so accuracy on such programs is unknown. (B) — [arXiv 2008.00293](https://arxiv.org/abs/2008.00293) [verified 2026-12-02]
- [bg] **DOBF (Roziere, Lachaux, Szafraniec, Lample; NeurIPS 2021; arXiv 2102.07492).** A deobfuscation pretraining objective (recover obfuscated identifier names). The abstract reports relative improvements of up to 13% in unsupervised code translation and 24% in natural-language code search. (B) — [arXiv 2102.07492](https://arxiv.org/abs/2102.07492) [verified 2026-12-02: abstract; per-pair CA table not extracted]
- **TransCoder-ST (Roziere et al., ICLR 2022; arXiv 2110.06773), "Leveraging Automated Unit Tests for Unsupervised Code Translation".** Used EvoSuite-generated unit tests to filter self-generated translations before self-training. It improved Java/Python/C++ translation by an average of **+12.6 CA@1 (25.5% relative)**; for Python→C++ by **+24 CA@1, cutting error rate 35.7%**; the abstract also states >16% gain for Java→Python. It produced a parallel dataset of **135,000 functions**. (B) — [arXiv 2110.06773](https://arxiv.org/pdf/2110.06773) [verified 2026-12-02 against full text]
- [bg] **CodeBLEU (Ren et al., 2020; arXiv 2009.10297)** adds weighted n-gram, syntax-tree (AST) and data-flow matching to BLEU. It was an improvement, but it still measures similarity to a reference, not whether the code behaves correctly. (B) — [arXiv 2009.10297](https://arxiv.org/abs/2009.10297) [verified 2026-12-02: abstract]
- [bg] **Evtikhiev et al., "Out of the BLEU: How should we assess quality of the Code Generation models?" (JSS 2023; arXiv 2208.03133).** Studied agreement of BLEU, CodeBLEU, RUBY and others with human judgment and warned that minimal differences in metric scores have been used to claim superiority. (B) — [arXiv 2208.03133](https://arxiv.org/abs/2208.03133) [verified 2026-12-02: abstract framing; JSS venue not re-checked]
- [bg] **CodeXGLUE (Lu et al., 2021; arXiv 2102.04664)** is a benchmark of 10 tasks across 14 datasets, including Java↔C# translation. **CodeT5 (Wang et al., EMNLP 2021; arXiv 2109.00859)** is an identifier-aware encoder-decoder pretrained model that reported results on it. These benchmarks are dominated by short, near-parallel methods. (B) — [arXiv 2102.04664](https://arxiv.org/abs/2102.04664); [arXiv 2109.00859](https://arxiv.org/abs/2109.00859) [verified 2026-12-02: abstracts; "accepted to EMNLP 2021" confirmed]

### Inferences
- The key lesson of this era is **"tests as oracle and as filter"** (TransCoder-ST). Every serious LLM-era system (AlphaTrans, Syzygy, VERT, Flourine, SACTOR, LAC2R) inherits this idea.
- **Reference-similarity metrics (BLEU, CodeBLEU, exact match) are discredited for migration.** Nguyen 2013 is a clean illustration: BLEU >81% while about half of methods did not even parse. Results reported only with BLEU or CodeBLEU should be treated as weak evidence of usefulness.
- **Benchmark validity problem:** function-level, standalone, competitive-programming code overstated readiness for real repositories with classes, I/O, libraries, build systems and cross-file dependencies.

### Gaps
- DOBF per-language-pair CA table not extracted (abstract-level figure only).
- No peer-reviewed industrial deployment of a neural-era (pre-LLM) translator at legacy-system scale was found.

---

## Q3. LLM era (2023–Dec 2026): key papers, systems and quantitative results

### Takeaway
LLMs made translation broadly usable, but the main research finding is that **unaided LLMs translate real code poorly**. The first large study (Lost in Translation, ICSE 2024) found 2.1–47.3% correct translations. Progress since then has come from **neuro-symbolic scaffolding**:
- decomposing the program in dependency order and translating piece by piece (AlphaTrans, Syzygy, RustMap, EvoC2Rust, Rustine)
- executable oracles such as tests, differential fuzzing and WebAssembly reference programs (VERT, Flourine, LAC2R)
- static analysis and FFI-based validation (SACTOR)
- for COBOL, symbolic-execution test generation plus LLM-as-judge (IBM)

Repository-scale C→Rust reached high compile and test pass rates in 2025–2026, but an independent re-test (Nov 2026) of all eleven LLM-based C→Rust systems with runnable artifacts found that **every one** shipped defective translations, and their own checks had accepted 86 of them. DARPA TRACTOR's first independent evaluation (Oct 2026) found static-analysis approaches more correct and LLM approaches more idiomatic. In industry, Google's 2025 report shows LLM-driven *within-language* migrations at monorepo scale, with about 80% of code changes AI-authored and about 50% less time spent.

### Cited Findings
**Empirical foundations**
- **Pan, Ibrahimzada, Krishna, Sankar, Wassi, Merler, Sobolev, Pavuluri, Sinha, Jabbarvand, "Lost in Translation: A Study of Bugs Introduced by Large Language Models while Translating Code", ICSE 2024 (arXiv 2308.03109, Aug 2023).** [verified 2026-12-02 against abstract v3 and full text]
  - Covered 1,700 code samples from three benchmarks and two real-world projects (Apache Commons CLI and Python Click), across C, C++, Go, Java and Python; 6,197 translation problems; 43K+ translated code; 10K+ tests.
  - Correct translations ranged from **2.1% to 47.3%** depending on model.
  - The bug taxonomy has **15 categories in 5 groups**, built from **1,748 manually labeled bugs** (plus 1,365 bug-fix pairs). [corrected 2026-12-02: was "the v1 preprint had 14 in 4"; the v1 abstract actually says "14 root causes", with no group count stated]
  - A prompt-crafting mitigation based on error symptoms improved results by **5.5% on average**.
  - It compared against non-LLM approaches and concluded that the two classes of techniques have their own strengths and weaknesses. (B)
  - Sources: [arXiv 2308.03109](https://arxiv.org/abs/2308.03109); [v1 abstract](https://arxiv.org/abs/2308.03109v1); [artifact repo](https://github.com/Intelligent-CAT-Lab/PLTranslationEmpirical); [ICSE'24 slides](https://alirezai.cs.illinois.edu/assets/pdf/presentation_llmempirical_icse24.pdf)

**Repository-level translation (Java→Python)**
- **AlphaTrans (Ibrahimzada, Ke, Pinckney, Sinha, Jabbarvand et al.), FSE 2025 (arXiv 2410.24117, first posted Oct 2024; v5 June 2025).** [verified 2026-12-02 against v5 abstract and v1 full text]
  - Neuro-symbolic and compositional: it translates source and test fragments in reverse call order and validates each with multiple levels of validation.
  - v1: 6,899 fragments, 99.1% syntactically correct, 25.8% validated, 36 hours per project on average (min 4, max 122).
  - Final (v5): ten projects with 836 classes, 8,575 methods and 2,719 tests → **17,874 fragments, 96.40% syntactically correct**; runtime behaviour validated for **27.03%** and functional correctness for **25.14%** of fragments; about **34 hours** per project. Two developers fixed the remaining bugs in four projects in **20.1 hours on average** to reach all-passing tests.
  - Figures change across versions; cite v5. (B)
  - Sources: [arXiv 2410.24117](https://arxiv.org/abs/2410.24117); [v5 HTML](https://arxiv.org/html/2410.24117v5); [v1 PDF](https://arxiv.org/pdf/2410.24117v1)
  - Follow-up arXiv 2511.21878 (Nov 2025) is **MockingBird**: LLM-driven context-aware cross-language type resolution plus mock-based isolated validation of each translation unit (no test translation), evaluated on 10 Java→Python tasks from the AlphaTrans benchmark. (B) — [arXiv 2511.21878](https://arxiv.org/abs/2511.21878) [corrected 2026-12-02: was named "TRAM"; the arXiv record is titled MockingBird]
- The previously open question about AlphaTrans's runtime-validated rate is now answered: 27.03% runtime-behaviour validated, 25.14% functionally validated (v5). [verified 2026-12-02; replaces earlier [bg] placeholder]

**C→Rust (the most active sub-field, driven by memory-safety policy)**
- [bg] **C2Rust (Immunant/Galois)** is a rule-based transpiler. It produces almost entirely `unsafe` Rust that preserves C semantics, and is the starting point for most later work. (B) — [c2rust.com](https://c2rust.com/); [github.com/immunant/c2rust](https://github.com/immunant/c2rust) [unconfirmed: not re-opened; consistent with how VERT/RustMap/Rustine abstracts describe transpilers]
- **Emre, Schroeder, Dewey, Hardekopf, "Translating C to Safer Rust", OOPSLA 2021.** Studied the causes of unsafety in C2Rust output and rewrote raw pointers into safe references using the Rust compiler's feedback. EvoC2Rust's abstract states that "recent studies have revealed that both [rule-based and LLM] solutions are limited to small-scale programs". (B) — [SPLASH 2021 listing](https://2021.splashcon.org/details/splash-2021-oopsla/25/Translating-C-to-Safer-Rust); [EvoC2Rust](https://arxiv.org/abs/2508.04295) [partly unconfirmed: SPLASH listing not re-opened; the earlier "≤100 LoC" attribution to EvoC2Rust was not found in the v4 abstract]
- **VERT (Yang et al., arXiv 2404.18852, Apr 2024).** [verified 2026-12-02 against abstract]
  - Compiles the source to WebAssembly and lifts that to an oracle Rust program; an LLM writes readable candidate Rust that is verified against the oracle and regenerated until verification succeeds.
  - Evaluated on 1,394 competitive-programming-style programs, plus real-world C programs with heavy pointer use.
  - Combining Claude-2 and VERT raised the share passing property-based tests from **31% to 54%**, and the share passing bounded model checking from **1% to 42%**, compared with Claude alone. (B)
  - Source: [arXiv 2404.18852](https://arxiv.org/abs/2404.18852)
- **Flourine (Eniser et al., "Towards Translating Real-World Code with LLMs: A Study of Translating to Rust", arXiv 2405.11514, May 2024; v3 Apr 2025).**
  - Checks I/O equivalence between the source and the Rust translation with differential fuzzing and feeds counterexamples back to the LLM. No pre-written tests are needed. Studied five LLMs (GPT-4, Claude 3, Claude 2.1, Gemini Pro, Mixtral); **the best LLM translated 47% of the benchmarks**. (B) [verified 2026-12-02; 47% figure added]
  - Independent re-test (arXiv 2611.23839, Nov 2026): of Flourine's **286** shipped success files, **6 are defective** (4 defects, 3 crashes, in the paper's figure). Separately, Flourine's **own logs reject 20 of the 286 files that its artifact ships as successes** (each is an experiment's first candidate logged as not equivalent; the accepted candidate was not shipped); the 6 defective files are among these. The re-test notes Flourine's fuzzer actually rejected every defective file found. (B, independent group) [corrected 2026-12-02: was "reported acceptances disagree with re-testing in 20 of 286 files"; the 20 is an artifact/log mismatch, and only 6 were found defective]
  - Sources: [arXiv 2405.11514](https://arxiv.org/abs/2405.11514); [arXiv 2611.23839](https://arxiv.org/pdf/2611.23839)
- **Syzygy (Shetty, Jain, Godbole, Seshia, Sen — UC Berkeley; arXiv 2412.14234, Dec 2024; preliminary version at LLM4Code @ ICSE 2025).** [corrected 2026-12-02: author list was "Sen, Sen"; arXiv and project site list Sanjit A. Seshia and Koushik Sen]
  - Translates code and tests together ("dual"), proceeding in dependency order and using dynamic analysis to infer types, aliasing and allocation sizes. Used o1-preview and o1-mini models.
  - Translated **Zopfli** (C compression library; 98 functions, 10 structs, over 3,000 lines of C) to safe Rust in **about 15 hours for about $2,500** of LLM cost (the authors believe about $1,500 is achievable). [verified 2026-12-02 against full text §6.2.2]
  - Non-function units (structs, globals, macros) were verified manually; this found an LLM corner-case bug in the macro `ZOPFLI_APPEND_DATA`, repaired by hand. The final equivalence test suite was **1,000,000 compression inputs of 10 to 10^7 characters (over 20 GB)**, reaching 95% line and 83% branch coverage. [corrected 2026-12-02: was "passed about 1,000,000 tests"; it is one million inputs to the top-level ZopfliDeflate equivalence test]
  - Performance: with optimized compilation the Rust was **up to 3.67× slower** than C (random input; 1.47× on repeated input); with default compilation up to 13.8× slower. [verified 2026-12-02 against project site table]
  - Size: the **C source is ~3,000 LoC**; the project site says the translated Rust "ranges over 7000 lines (including verbose comments and docstrings)". [corrected 2026-12-02: was "about 7,000 lines (project site) versus about 4,500 (secondary review)"; the 4,500 figure could not be traced to a primary source and is dropped]
  - Using cheaper GPT-4o models produced a translation that passed intermediate tests but was slower and crashed on some long inputs. (B)
  - The independent re-test (Nov 2026) found Syzygy's Zopfli compressor **emits nothing on empty input**, where the C's do-while always emits a final block. The re-test notes Syzygy's 10^6 random inputs (10 to 10^7 characters) exclude the empty input, and Syzygy ships neither a verdict nor those inputs. (B) [verified 2026-12-02]
  - Sources: [arXiv 2412.14234](https://arxiv.org/abs/2412.14234); [project site](https://syzygy-project.github.io); [ICSE'25 LLM4Code listing](https://conf.researchr.org/details/icse-2025/llm4code-2025-papers/9/Syzygy-Dual-Code-Test-C-to-safe-Rust-Translation-using-LLMs-and-Dynamic-Analysis); [re-test arXiv 2611.23839](https://arxiv.org/pdf/2611.23839)
- **SACTOR (arXiv 2503.12511, v1 Mar 2025, v3 Dec 2025), "SACTOR: LLM-Driven Correct and Idiomatic C to Rust Translation with Static Analysis and FFI-Based Verification"** (earlier titled "LLM-Driven Multi-step Translation from C to Rust using Static Analysis"). [verified 2026-12-02 against v3 abstract and full text]
  - Two steps: an "unidiomatic" semantics-preserving translation first, then an "idiomatic" refinement. Function-wise incremental translation validated end-to-end through the FFI.
  - Evaluated on 200 programs from two public datasets (100 each from TransCoder-IR and Project CodeNet), a 50-sample subset of CRust-Bench, and the libogg library.
  - **Numbers (new):** best end-to-end correctness **93% (TransCoder-IR) / 84% (CodeNet)**, both with DeepSeek-R1; up to **7× fewer Clippy warnings**. On CRust-Bench: **85% unidiomatic** function-level success (32/50 samples fully translated) and **52% idiomatic** success on those 32 (8/32 fully idiomatic). On libogg (77 functions): 100% unidiomatic, and 53% (GPT-4o) / **78% (GPT-5)** idiomatic. (B)
  - The Nov 2026 re-test found defects in **5 of 34** SACTOR translations it tested. (B) — [arXiv 2611.23839](https://arxiv.org/pdf/2611.23839)
  - Source: [arXiv 2503.12511](https://arxiv.org/abs/2503.12511)
- **RustMap (Cai et al., arXiv 2503.17741, Mar 2025; ICECCS 2025).** [verified 2026-12-02 against abstract; ICECCS venue not re-checked]
  - Project-scale, dependency-guided LLM translation, evaluated on 126 programs: 125 from Rosetta Code plus a 7,000+ line bzip2 implementation, using GPT-4o.
  - Uses test cases to check I/O equivalence, isolate faulty code and iteratively refine.
  - Reports significantly less `unsafe` code than other tools. (B)
  - The Nov 2026 re-test found defects in **14 of 94** RustMap translations tested. (B) — [arXiv 2611.23839](https://arxiv.org/pdf/2611.23839)
  - Source: [arXiv 2503.17741](https://arxiv.org/abs/2503.17741)
- **LAC2R (arXiv 2505.15858, v1 May 2025, v3 Apr 2026), "Search-Based Multi-Trajectory Refinement for Safe C-to-Rust Translation with Large Language Models".** [verified 2026-12-02 against v3 full text]
  - Uses Monte Carlo Tree Search to explore multiple LLM refinement trajectories. Names three obstacles: scarce parallel C/Rust data, ill-defined intermediate steps, and unclear organization of those steps.
  - **Numbers (new, v3):** On GNU coreutils (7 programs, <15 KLoC): average function-compile rate **97%** vs C2SaferRust 74–80% and EvoC2Rust 59%; EvoC2Rust passed **0%** of behavioural tests (brace mismatches in macro-heavy functions). On Laertes (10 programs, <96 KLoC): average FCR **88%** with full project compilability; EvoC2Rust failed to produce a project-compilable translation on all ten. Safety ratio among valid translations: **0.50 vs 0.32–0.33** (coreutils), **0.54 vs 0.26–0.29** (Laertes); 25–39% fewer linter warnings than C2SaferRust. On TRACTOR public tests (Battery-01 + P00), safety ratio 0.95 vs 0–0.88, with 100% compilation and pass rate. It uses more LLM queries and tokens than baselines. (B)
  - Source: [arXiv 2505.15858](https://arxiv.org/abs/2505.15858)
- **EvoC2Rust (arXiv 2508.04295, v1 Aug 2025, v4 Jan 2026). Accepted at ICSE 2026 SEIP (Software Engineering in Practice track).** [corrected 2026-12-02: venue was "unclear, treat as preprint"; arXiv comment states "Accepted by ICSE 2026 SEIP"]
  - Skeleton-guided, project-level translation: builds a compilable Rust skeleton of type-checked stubs, translates functions incrementally, then repairs with LLM + static analysis.
  - On six industrial projects at module level: **92.25% compilation and 89.53% test pass rates**. [verified 2026-12-02 against v4 full text]
  - v4 abstract: outperforms the strongest LLM baseline by **17.24% in syntax accuracy and 14.32% in semantic accuracy**, and has a **43.59% higher code-safety rate** than the best rule-based tool. The body states compilation-pass-rate gains of 17.24–50.84% over baselines. (B) [verified 2026-12-02]
  - Caution: LAC2R (above) reports EvoC2Rust passing 0% of behavioural tests on coreutils and failing project compilation on Laertes. That is a third-party result that conflicts with EvoC2Rust's self-reported industrial numbers.
  - Source: [arXiv 2508.04295](https://arxiv.org/abs/2508.04295)
- **Rustine (Dehghan et al., arXiv 2511.20617, Nov 2025), "Translating Large-Scale C Repositories to Idiomatic Rust".** [verified 2026-12-02 against abstract]
  - Evaluated on **23 C programs, ranging from 27 to 13,200 lines of code**. [corrected 2026-12-02: was "2,323 C repositories (possibly a mis-extraction)"; the abstract says 23 programs]
  - Produces fully compilable Rust for all 23 and reaches **87% functional equivalence** (1,063,099 of 1,221,192 assertions passing; average function and line coverage of the test suites 74.7% and 72.2%).
  - Compared with six prior repository-level tools: safer (fewer raw pointers, pointer arithmetic and unsafe constructs), more idiomatic, more readable.
  - Where tests still failed, human developers finished the job in **4.5 hours on average**, using Rustine as debugging support. (B)
  - Source: [arXiv 2511.20617](https://arxiv.org/abs/2511.20617)
- **ENCRUST (arXiv 2604.04527, Apr 2026).** Two phases: (1) "encapsulated substitution", translating each function behind an ABI-preserving wrapper (a raw-pointer shim plus a safe inner function), with automatic rollback, then deterministic wrapper elimination; (2) agentic whole-codebase refinement of remaining unsafe constructs under a baseline-aware verification gate. Evaluated on **7 GNU Coreutils programs and 8 Laertes libraries**, with substantial unsafe-construct reduction on all 15 while maintaining full test-vector correctness (no single headline percentage in the abstract). (B) — [arXiv 2604.04527](https://arxiv.org/abs/2604.04527) [verified 2026-12-02; numbers added]
- **"Re-Testing LLM-Based C-to-Rust Translations Against Their Original C" (Hassnain et al., arXiv 2611.23839, Nov 18 2026; 7 pages).** [corrected 2026-12-02: several figures were mis-attributed; now checked against full text]
  - Surveys **34** LLM-based C→Rust translators. Only one reports testing its own correctness check; **eleven** release the original C and their Rust in runnable form, and all eleven were re-tested (VERT, Flourine, Syzygy, C2SaferRust, SACTOR, RustMap, RustAssure, PtrTrans, His2Trans, AdaTrans, ACTOR).
  - **All eleven ship defective translations: 160 defects in 126 translations, 93 of them outright errors (wrong outputs or crashes) on ordinary inputs**; 54 more are edge-input defects. Divergences are counted only where the C has no undefined behaviour.
  - The systems' own checks **accepted 86 defective translations** (56 with an outright error). For 81 of the 86, the released check never ran an input that exposes the defect; for 3 of the other 5, it ran one but compared only part of the output.
  - Harness power (mutation analysis) ranged from **20% of planted bugs caught (C2SaferRust) to 91% (PtrTrans)**. The figure "88% of 632 planted bugs" applies **only to the Flourine harness**. [corrected 2026-12-02: was presented as the paper's overall harness accuracy]
  - Per-system defective/tested counts include: VERT 48 of 305, Flourine 6 of 286, Syzygy 1 of 1, SACTOR 5 of 34, RustMap 14 of 94, AdaTrans 9 of 100, ACTOR 36 of 149.
  - Recommendations: compare every output with the C's on inputs the repair loop never saw, check that a verifier reaches its assertion, release exactly what the check accepted, and report how the check was tested. (B)
  - Source: [arXiv 2611.23839](https://arxiv.org/abs/2611.23839)
- **DARPA TRACTOR (Translating All C to Rust), announced July 2024.** [corrected 2026-12-02: PM was given as Dan Wallach; the DARPA program page now lists **Stephen Kuhn** (Information Processing Techniques Office). Wallach was the PM at launch per the 2024 announcement (not re-checked); the earlier claim is not wrong for 2024 but is outdated]
  - Aims to automate translation of legacy C to Rust at the quality and style of a skilled Rust developer, using static and dynamic analysis plus LLMs. (B) — [DARPA program page](https://www.darpa.mil/research/programs/translating-all-c-to-rust) [verified 2026-12-02]
  - MIT Lincoln Laboratory is the independent test and evaluation organization, releasing a new benchmark battery every six months. Published so far: Battery 01 (basic C features) and Milestone Projects 0 (Perlin noise library) and 1 (SPHINCS cryptographic library); a search extract mentions Battery 02 and Project 02 by Sept 2026 (not seen on the page). The benchmark is described in arXiv 2609.25121 (Okhravi et al.), which explicitly excludes evaluation results. (B) — [MIT LL TRACTOR benchmarks](https://www.ll.mit.edu/tractor); [arXiv 2609.25121](https://arxiv.org/abs/2609.25121) [verified 2026-12-02]
  - **Phase/Round 1 results are now public (new finding).** *First Test & Evaluation Report for TRACTOR C to Rust Translators* (Okhravi, Luther, McQuoid, Ogden, Mak, Strega, Burow; MIT LL, **13 Oct 2026**, Distribution A). Six translator teams were evaluated: **Aarno Labs, Galois, Intel, University of Washington, University of Wisconsin, Yale**. Key results on the 150 Battery 01 tests:
    - Best functional correctness: **Yale 98.7% (148/150)**, then Aarno Labs 95.3% (143/150). **Average failure rate across performers: 17.8%.**
    - Safety: Intel best at about 1.55–1.56 unsafe operations per test (59.3% of tests with zero unsafe ops); Aarno Labs worst at 13.62 per test (15.2% zero).
    - Performance: University of Wisconsin fastest Rust (median 4% overhead vs C).
    - Idiomaticity: Intel best (readability/syntax/types 2.67/2.89/2.67 out of 3).
    - Milestone Projects P00/P01: Aarno, Intel, Wisconsin and Yale reached 100% (40/40) functionality.
    - The headline lesson: **static-analysis-based approaches achieve higher functional correctness, while LLM-based approaches produce more idiomatic Rust; hybrids may be best.** Effective LLM pipelines are converging on a common control structure, with performance "driven more by orchestration choices than by model selection". (B)
    - Source: [GitHub: DARPA-TRACTOR-Program/Reports, First_TRACTOR_Evaluation_Report.pdf](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf) (linked from [ll.mit.edu/tractor](https://www.ll.mit.edu/tractor))
  - Earlier performer/news sources (not re-checked): [DARPA news, Jul 2024](https://www.darpa.mil/news/2024/memory-safety-vulnerabilities); [UW–Madison news, Jul 2025](https://www.cs.wisc.edu/2025/07/15/translating-legacy-code-for-a-safer-future); [Intel IDEAS for TRACTOR](https://www.intel.com/content/www/us/en/security/security-practices/blogs/ideas-for-tractor.html). The earlier note listing "UC Berkeley (ForCLift / verified lifting)" as a performer is **not supported** by the Round 1 report, which lists no Berkeley team [corrected 2026-12-02].
  - Outside experts called the goal "DARPA hard". (C) — [The New Stack](https://thenewstack.io/can-darpas-tractor-pull-c-to-rust-for-memory-safe-overhaul/) [unconfirmed: not re-opened]

**COBOL→Java (IBM watsonx Code Assistant for Z research line)**
- **"Automated Testing of COBOL to Java Transformation" (IBM; Kumar et al.; arXiv 2504.10548, Apr 2025).** A testing framework for WCA4Z that uses symbolic execution of the COBOL to generate unit tests, mocking external calls and turning them into JUnit tests to check equivalence of the translated Java. Results feed back into model improvement. No accuracy figures in the abstract. (B) — [arXiv 2504.10548](https://arxiv.org/abs/2504.10548v1) [verified 2026-12-02]
- **"Quality Evaluation of COBOL to Java Code Transformation" (IBM; arXiv 2507.23356, Jul 2025; submitted to ASE 2025).** Describes the evaluation system for WCA4Z, combining analytic checkers with LLM-as-a-judge, built into CI for large-scale benchmarking with less manual review. (B) — [arXiv 2507.23356](https://arxiv.org/abs/2507.23356) [verified 2026-12-02: abstract. The "equivalence is undecidable" statement is not in the abstract; full text not re-checked → unconfirmed]
- **"Evaluating perturbation robustness of generative systems that use COBOL code inputs" (IBM; arXiv 2511.18488, Nov 2025).** A library of COBOL paragraph- and program-level perturbations to test COBOL→Java translation robustness, with debugging dashboards. Accepted at the AI-SQE workshop @ ICSE 2026. (B) — [arXiv 2511.18488](https://arxiv.org/abs/2511.18488) [verified 2026-12-02; venue added]
- **COBOL-Coder (arXiv 2604.03986, Apr 2026).** Domain-adapted LLMs for COBOL, plus the COBOL-JavaTrans benchmark for translation in both directions. **Numbers (new):** up to 73.95% compilation success and 49.33 Pass@1 on COBOLEval (vs 41.8% and 16.4 for GPT-4o); 34.93 Pass@1 for Java→COBOL, where general-purpose LLMs score near zero. (B) — [arXiv 2604.03986](https://arxiv.org/abs/2604.03986) [verified 2026-12-02]

**Industrial large-scale LLM migration**
- **Nikolov et al. (Google), "How is Google using AI for internal code migrations?" (arXiv 2501.06972, Jan 2025).** [verified 2026-12-02 against full text]
  - The paper calls itself an experience report, "not a research study": it makes no comparisons against other approaches.
  - Covers within-language migrations in Google's monorepo: 32→64-bit IDs in Google Ads (500M+ line code base), JUnit3→JUnit4, Joda-Time→java.time, and others. Success was defined as at least 50% acceleration.
  - Ads ID migration: **80% of code modifications in the landed CLs were fully AI-authored** (measured by per-character diff between the LLM's first snapshot and the committed version). Humans usually had to revert some AI changes.
  - Total migration time was reduced by an **estimated 50%, as reported by the engineers doing the migration**.
  - JUnit3→JUnit4: 5,359 files and more than 149,000 lines migrated in 3 months; **~87% of AI-generated code was committed without change**; reviewer throughput was the bottleneck. [corrected 2026-12-02: was graded C "per secondary coverage"; the figure is in the paper itself (B) and belongs to the JUnit migration]
  - Joda-Time: an estimated **~89% time saving** "in the small clusters", based on technical leads comparing their experience with the tool. [upgraded to B; still a self-estimate, not a measurement]
  - Sources: [arXiv 2501.06972](https://arxiv.org/abs/2501.06972); [The Register, Jan 2025](https://www.theregister.com/2025/01/16/google_ai_code_migration/)
- **Google Research blog (2024):** on average, more than 75% of AI-generated character changes successfully land in the monorepo. (B) — [Google Research blog](https://research.google/blog/accelerating-code-migrations-with-ai/) [unconfirmed: not re-opened in this pass]
- **Google Cloud: TensorFlow→JAX migration reported as "6x faster"** with AI assistance. (B, vendor blog; methodology not checked) — [Google Cloud blog](https://cloud.google.com/blog/topics/developers-practitioners/6x-faster-migration-from-tensorflow-to-jax) [unconfirmed: not re-opened]
- [bg] **Amazon:** CEO Andy Jassy (Aug 2024) claimed Amazon Q Code Transformation upgraded about 30,000 Java applications (Java 8/11→17). He claimed savings of about 4,500 developer-years and about $260M per year. (C/B: first-hand executive social post, unaudited) — [Jassy LinkedIn post (verify)](https://www.linkedin.com/posts/andy-jassy-8b1615_one-of-the-most-tedious-but-critical-tasks-activity-7232374162185461760-AdSz) [unconfirmed: LinkedIn not fetched]
- **Meta: Java→Kotlin at scale (new finding).** Meta Engineering (Dec 2024) describes translating its Android codebase from Java to Kotlin. It was "well past the halfway point" and aimed to translate virtually all actively developed code, totalling "tens of millions of lines". The pipeline, the "Kotlinator", is **rule-based, not LLM-based**: about 50 preprocessing steps (built on Meta's Editus tool), a headless IntelliJ J2K converter, about 150 postprocessing steps, linters with autofix, and build-error-driven fixes. A typical remote conversion takes about 30 minutes. Doing it by hand in the IDE would have meant clicking the J2K button almost 100,000 times. Making the Java null-safe first (Nullsafe/NullAway) was a prerequisite to avoid NPEs. (B, first-party engineering blog) — [Engineering at Meta, "Translating Java to Kotlin at Scale" (2024-12-18)](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/) [verified 2026-12-02]

### Inferences
- **Two distinct problem classes.** Google and Amazon's headline industrial successes are **same-language API or version migrations**: Java→Java, deprecation removal, version upgrades. Meta's Java→Kotlin migration is cross-language but between two JVM languages with an existing vendor converter (J2K), and was driven by deterministic rules rather than LLMs. Academic cross-language work (Java→Python, C→Rust, COBOL→Java) reports much lower end-to-end automation and still needs humans (AlphaTrans: about 20 hours of human fixing per project; Rustine: about 4.5 hours; Syzygy: manual verification of structs and macros). A software-factory review should not treat the Google 80%/50% figures as evidence for cross-language modernization; Google itself calls its paper an experience report, not a study.
- **Validation claims need independent audit.** The Nov 2026 re-test found that all eleven re-testable systems released defective translations and that their own checks accepted 86 defective ones. Per system, the defect share among tested translations ranges widely: about 2% for Flourine (6/286), 5% for SACTOR's tested sample (5/34), 15–16% for VERT (48/305) and RustMap (14/94), and 24% for ACTOR (36/149) (percentages computed here). Separately, the Flourine artifact shipped 20 of 286 files (7%) that its own log had rejected: a release-hygiene problem, not a fuzzing failure. [corrected 2026-12-02: was "about 7% of files (20/286)" presented as a false-acceptance rate]
- **Third-party results can contradict self-reports.** EvoC2Rust self-reports 89.53% test pass rate on industrial modules, while LAC2R reports EvoC2Rust passing 0% of behavioural tests on GNU coreutils. Benchmarks differ, but the gap shows why self-reported numbers should not be compared across papers.
- **Rule-based vs LLM, measured independently.** TRACTOR's Round 1 evaluation is the first neutral, multi-team comparison. Its finding (static analysis = more correct; LLM = more idiomatic) matches the "complementary strengths" conclusion of Lost in Translation (2024), now on a common benchmark.
- **Scale progression:** functions (2020–23) → files and small programs (2024) → project and repository level (2025–26: AlphaTrans, RustMap, EvoC2Rust, Rustine, LAC2R on Laertes <96 KLoC). No academic system has yet published end-to-end results on a **multi-million-line** codebase. The largest reported C→Rust targets are in the thousands to tens of thousands of lines (e.g., Rustine up to 13,200 LoC, bzip2 >7k lines, Zopfli ~3k lines of C). Meta's rule-driven Kotlin migration (tens of millions of lines) shows industrial scale is achievable for a closely related language pair.

### Gaps
- **Java→Go and Java→Rust specifically:** no dedicated peer-reviewed system was located. Lost in Translation covers Go as a target among others.
- TRACTOR: only Round 1 (Battery 01, P00, P01) results were read; whether Battery 02 / Project 02 results exist was not confirmed. Funding amounts and phase timelines not checked.
- Exact IBM watsonx Code Assistant for Z accuracy numbers are not reported in the IBM arXiv abstracts; full texts were not mined for them.
- Meta has not published a peer-reviewed paper on the Kotlin migration (blog only), and the blog gives no defect or rollback rates.
- The Google Research blog (75% landing) and Google Cloud "6x" claims were not re-opened.

---

## Q4. Recurring technical lessons across generations

### Takeaway
The same five problems recur in every generation, and each generation moved the bottleneck rather than removing it:
1. **The oracle problem.** Equivalence is undecidable, so validation needs tests, fuzzing or reference programs.
2. **Semantic and idiom mismatch** between languages: types, memory model, error handling, concurrency.
3. **Library and API mapping.**
4. **Repository-level dependencies and context.**
5. **Over-trusting proxy metrics**, and, as the 2026 re-test shows, over-trusting a system's own correctness check.

### Cited Findings
- **Oracle problem.**
  - IBM combines analytic checkers with LLM-as-a-judge for COBOL→Java because no single check suffices. (B) — [arXiv 2507.23356](https://arxiv.org/abs/2507.23356) [abstract verified; the explicit "undecidable" wording was not re-confirmed in the full text]
  - Tests became central first as a filter (TransCoder-ST, +12.6 CA@1 on average) — [arXiv 2110.06773](https://arxiv.org/pdf/2110.06773). They then became an object to be translated alongside the code (Syzygy, AlphaTrans) — [arXiv 2412.14234](https://arxiv.org/abs/2412.14234); [arXiv 2410.24117](https://arxiv.org/abs/2410.24117). For COBOL with no tests, they are generated by symbolic execution — [arXiv 2504.10548](https://arxiv.org/abs/2504.10548v1). [verified 2026-12-02]
  - The pre-LLM counterpart is Feathers' characterization tests ([bg] [Feathers 2004](https://www.oreilly.com/library/view/working-effectively-with/0131177052/)).
- **Test suites and checks are themselves incomplete oracles.** Syzygy's one million random inputs all had at least 10 characters, so it missed an empty-input divergence. Across eleven systems, 81 of 86 accepted defective translations were never run on an exposing input. (B) — [arXiv 2611.23839](https://arxiv.org/abs/2611.23839) [corrected 2026-12-02: earlier text said "Flourine's fuzzing accepted wrong translations"; the re-test says Flourine's fuzzer rejected every defective file, and the issue was the artifact shipping rejected candidates]
- **Unsafe code and idiom gap.**
  - Rule-based C2Rust preserves semantics but emits `unsafe` Rust. Emre et al. (2021) analysed the causes of unsafety. (B) — [SPLASH 2021](https://2021.splashcon.org/details/splash-2021-oopsla/25/Translating-C-to-Safer-Rust)
  - LLM systems (RustMap, LAC2R, Rustine, SACTOR, ENCRUST) measure success partly by reducing `unsafe`, raw pointers and pointer arithmetic, or by safety ratio. (B) — [arXiv 2503.17741](https://arxiv.org/abs/2503.17741); [arXiv 2505.15858](https://arxiv.org/abs/2505.15858); [arXiv 2511.20617](https://arxiv.org/abs/2511.20617); [arXiv 2604.04527](https://arxiv.org/abs/2604.04527)
  - VERT and SACTOR both split the job into a *correct-first, then idiomatic* pipeline. (B) — [arXiv 2404.18852](https://arxiv.org/abs/2404.18852); [arXiv 2503.12511](https://arxiv.org/abs/2503.12511)
  - TRACTOR Round 1 quantifies the trade-off across six teams: static-analysis translators were more correct, LLM translators more idiomatic. (B) — [TRACTOR Round 1 report](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf)
- **Performance regressions.** Syzygy's safe Rust ran up to 3.67× slower than C with optimizations (13.8× with default compilation). By contrast, the best TRACTOR performer had a median overhead of 4% on small benchmark programs. (B) — [syzygy-project.github.io](https://syzygy-project.github.io); [TRACTOR Round 1 report](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf)
- **Repository-level dependencies.** Translating in dependency or reverse-call order is the dominant approach (AlphaTrans, Syzygy, RustMap, EvoC2Rust skeletons). Cross-language type resolution and isolated validation of fragments remain research problems (MockingBird). (B) — [arXiv 2410.24117](https://arxiv.org/abs/2410.24117); [arXiv 2511.21878](https://arxiv.org/abs/2511.21878); [arXiv 2508.04295](https://arxiv.org/abs/2508.04295)
- **Data scarcity.** There is little parallel source/target data, most notably for C→Rust. (B) — [arXiv 2505.15858](https://arxiv.org/abs/2505.15858) [verified 2026-12-02]
- **Benchmark validity.** TransCoder's test set lacks classes — [arXiv 2008.00293](https://arxiv.org/abs/2008.00293). VERT's evaluation uses competitive-programming programs — [arXiv 2404.18852](https://arxiv.org/abs/2404.18852). (B)
- **Metric validity.** BLEU was discredited for code migration (RUBY, 2019) — [arXiv 1906.04903](https://arxiv.org/pdf/1906.04903); see also [Evtikhiev et al.](https://arxiv.org/abs/2208.03133) and Nguyen 2013 (BLEU >81% with 49.5–58.6% of methods syntactically incorrect) — [ml4code](https://ml4code.github.io/publications/nguyen2013lexical/).
- **Hybrid beats either side alone.** LLM and non-LLM techniques have complementary strengths (Lost in Translation) — [arXiv 2308.03109](https://arxiv.org/abs/2308.03109). VERT's rule-based WebAssembly oracle plus an LLM raised bounded-model-checking pass rates from 1% to 42% — [arXiv 2404.18852](https://arxiv.org/abs/2404.18852). TRACTOR's evaluators recommend hybrids — [TRACTOR Round 1](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf).
- **Humans remain in the loop.** Residual human effort is reported explicitly: AlphaTrans about 20.1 hours per project, Rustine about 4.5 hours, Syzygy manual verification of structs and macros plus a macro fix, and Google humans review every change list (reviewer throughput was the JUnit bottleneck). (B) — [arXiv 2410.24117v5](https://arxiv.org/html/2410.24117v5); [arXiv 2511.20617](https://arxiv.org/abs/2511.20617); [arXiv 2412.14234](https://arxiv.org/abs/2412.14234); [arXiv 2501.06972](https://arxiv.org/abs/2501.06972)

### Inferences
- How each generation's bottleneck shifted:

| Generation | What it solved | What it did not solve |
|---|---|---|
| Rule-based | Correctness for a defined language pair | Cost of building rules for every pair and dialect; non-idiomatic output |
| Neural | Rule-writing cost | Correctness and evaluation |
| LLM | Fluency and idioms | Evidence of behavioural equivalence at repository scale |

  The open problem for "software factories" in 2026 is the **verification and oracle layer**, plus decomposition and orchestration for multi-million-line systems, not code generation as such. TRACTOR's evaluators reach a similar conclusion, saying LLM-pipeline performance is "driven more by orchestration choices than by model selection".
- A defensible factory architecture, inferred from the literature, has four layers:
  - characterization and differential testing against the legacy system (Feathers → TransCoder-ST → Syzygy/IBM)
  - dependency-ordered incremental translation (strangler fig at the architecture level; AlphaTrans and RustMap at the code level)
  - a rule-based or compiler-derived correct-but-ugly baseline, refined by an LLM (C2Rust/VERT/SACTOR; Meta's Kotlinator shows the rule-based layer alone can carry a large closely-related migration)
  - independent re-validation on held-out inputs, with the check itself tested (mutation analysis), as the Nov 2026 re-test recommends
- **(D) prediction:** systems that claim end-to-end migration of multi-million-line Java/COBOL estates without human review will likely face the same audit findings seen in the C→Rust re-test. This is a prediction, not evidence.

### Gaps
- No controlled study was found comparing LLM-agent migration with traditional rule-based migration on the same large legacy system and measuring cost, defects and time. TRACTOR Round 1 is the closest, but it uses small benchmark programs, not a large legacy system.
- No longitudinal data was found on the maintainability of LLM-translated code after migration, which is the Lehman-laws question.

---

## Verification log

Verification pass: 2026-12-02. Method: arXiv abstract pages (arxiv.org/abs) for all arXiv items; full-text PDF (pdftotext) where numbers were not in the abstract; official sites (DARPA, MIT LL, Syzygy project site, Meta Engineering, OMG, martinfowler.com, ETH SRI, ml4code, IBM IBV); Crossref for one DOI. The arXiv export API returned 403, so abstract HTML pages were used.

**Verified unchanged (number matches primary source):**
- Lost in Translation: 1,700 samples, five languages, 2.1–47.3%, 15 categories / 5 groups, 1,748 bugs, +5.5%.
- AlphaTrans v5: 17,874 fragments, 96.40%, 20.1 h; v1: 6,899 fragments, 99.1%.
- VERT: 1,394 programs; 31%→54% (property-based testing); 1%→42% (bounded model checking).
- Syzygy: about 15 h, about $2,500, 3.67× slowdown (optimized), `ZOPFLI_APPEND_DATA` manual fix, empty-input divergence.
- EvoC2Rust: 92.25% / 89.53%; 17.24–50.84%.
- Rustine: 87% functional equivalence; 4.5 h.
- RustMap: 126 programs; bzip2 7,000+ lines.
- TransCoder: CA range (24.7–80.9); TransCoder-ST: +12.6 CA@1, 25.5%, +24 Python→C++, 135k functions.
- Chen 2018: 5 / 15 / 20 points.
- Nguyen 2013: BLEU 81.3–82.6%.
- Google: 80% AI-authored; 50% time reduction; 87% and 89% (found in the paper itself, upgraded C→B).
- Karaivanov 2014; CodeBLEU; CodeXGLUE; CodeT5 (EMNLP 2021); Evtikhiev; Davis TransCoder critique; Tran/RUBY (ICPC '19).
- KDM "no source-to-source conversion published" (2510.20121 full text); OMG KDM spec live (v1.4); Fowler Strangler Fig page.
- IBM COBOL papers 2504.10548, 2507.23356 (abstract), 2511.18488.

**Corrected:**
- Rustine: "2,323 C repositories" → **23 C programs (27–13,200 LoC)**.
- Re-test 2611.23839: "88% of 632 planted bugs" was the Flourine harness only; across systems, harnesses catch 20–91%. "Flourine disagrees in 20 of 286 files" → 20 files that Flourine's own log rejected but its artifact ships as successes; 6/286 defective. Headline findings added: 34 systems surveyed, 11 re-tested, 160 defects, 86 accepted by own checks.
- Inference on Flourine false-acceptance rate (~7%) reframed.
- Q4 claim "Flourine's fuzzing accepted wrong translations" corrected.
- Syzygy:
  - authors → Shetty, Jain, Godbole, Seshia, Sen
  - "~1,000,000 tests" → 1,000,000 equivalence-test inputs
  - LoC → ~3,000 C LoC; >7,000 Rust lines including comments; the 4,500 figure dropped as untraceable
- Lost in Translation v1: "14 in 4" → v1 abstract says "14 root causes".
- TransCoder: [bg] approximate range replaced with exact Table 1/2 values.
- EvoC2Rust venue: "unclear/preprint" → Accepted by ICSE 2026 SEIP; v4 abstract figures added.
- arXiv 2511.21878: "TRAM" → MockingBird.
- DARPA TRACTOR:
  - PM is now listed as Stephen Kuhn (Wallach was PM at launch)
  - UC Berkeley not among Round 1 performers
  - "phase-1 results not found" → Round 1 report found and summarized
- Akers et al. DOI: 10.1016/j.infsof.2007.01.010 (404) → 10.1016/j.infsof.2006.10.012.

**New findings added:**
- TRACTOR Round 1 evaluation report (Oct 2026), with six performers and quantitative results; TRACTOR benchmark paper (arXiv 2609.25121).
- SACTOR numbers (93%/84%, CRust-Bench 85%/52%, libogg 100%/78%).
- LAC2R numbers (FCR 97% coreutils, 88% Laertes; safety ratios); LAC2R's third-party EvoC2Rust 0% behavioural-test result.
- Flourine 47% best-LLM success; AlphaTrans runtime/functional validation 27.03%/25.14%.
- ENCRUST evaluation scope; COBOL-Coder numbers; Nguyen 2013 49.5–58.6% syntactically incorrect.
- Meta Java→Kotlin "Kotlinator" (rule-based, tens of millions of lines, past halfway, Dec 2024).
- Re-test per-system defect counts.

**Still unconfirmed (and why):**
- Vendor failure-rate statistics (BetaNews 2020 74%, BetaNews 2022 vFunction 43%/16 months, Gartner poll 10–30%): sites returned HTTP 403 and the Wayback Machine was unreachable.
- Standish 31%/53%: no primary source.
- IBM IBV "94%": the meaning is not stated on the landing page.
- Boeing/DMS case numbers (paywalled); Stratego, Rascal and Lehman content (Springer and IEEE unreachable; only DOI resolution confirmed); TXL descriptive claims; DTIC report; Semantic Designs JOVIAL2C; Feathers book; C2Rust description.
- Emre et al. OOPSLA 2021 listing not re-opened. The "≤100 LoC" attribution to EvoC2Rust was not found in the v4 abstract.
- IBM 2507.23356 "equivalence is undecidable" wording: in the full text only, not re-checked.
- Google Research blog ">75% of character changes land"; Google Cloud TF→JAX "6x"; Amazon/Jassy 30,000 apps / 4,500 dev-years / $260M (LinkedIn not fetched); The New Stack "DARPA hard"; DARPA 2024 news and UW–Madison/Intel performer posts; RustMap ICECCS venue; DOBF per-pair CA table.
- TRACTOR Battery 02 / Project 02 existence: mentioned only in a search extract.
