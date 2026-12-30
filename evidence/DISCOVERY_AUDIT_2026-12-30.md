# Autonomous Science Agents discovery audit — 2026-12-30

## Local draft candidate and result

This is an unpublished **2.6.0 draft local candidate**, derived from commit `9a7c3c3` (the published 2.5.3 release; full SHA `9a7c3c393f9c6a5c75acf66731b1350e2fbb67d6` in `refresh-2026-12-30/decisions.json`). `release_ref` remains `null`. No push, release, tag, deployment, or remote write was performed.

- Baseline: **697** active records and **6** retired-ID tombstones.
- Added: **45** systems and benchmarks (**41** new discoveries from 2026-12-04 to 2026-12-30, plus **4** promoted December held leads: Agent-E2MD, El Agente Fármaco, KnowEvo, and Stateless Language Agents).
- Deprecated: **1** exact duplicate (`asa-chemagent-self-updating-memory` → `replacement_id: "asa-chemagent-ai4chem"`), raising retired-ID tombstones from **6** to **7** (0 active leaks, 0 cycles).
- Updated existing retained records: **44** (**17** fully re-verified records bumped to `verified: 2026-12-30`; **27** targeted publication, revision, or canonical-redirect updates carrying `date_modified: 2026-12-30` while strictly preserving their prior `verified` dates).
- Untouched retained records: **652** (100% byte-identical to v2.5.3).
- Current catalog: **741 records**: **107** cross-domain, **155** biology, **127** chemistry, **155** physics, and **197** benchmarks.

| Category | Added this cycle |
|---|---|
| Benchmarks (18) | AI4Sci-Bench, AutoResearch Arena, ChemVerse, EvolvingResearch Benchmark, HER-Bench, HistoGym, Lab-Games, LiveGeneBench, MatMicroBench, OligoBench, OpenPhysics-Bench, OpticsLab, Paper2ALE (ALE-factory), RSI-Compass, RSI4S-Bench, SEM-FASTGym, VitaKernels, vEM-Bench |
| Biology (4) | CellScientist, DxSkill, IS-MAN, KnowEvo |
| Chemistry (8) | Agent-E2MD, AUQChem, CatPaw, El Agente Fármaco, Martini-3 Agentic Parameterization, PRISM (PXRD structure determination), SOFIA (SOFt-matter Intelligent Agent), SpecDeck |
| Cross-domain (6) | BenchSage, Hydra (Perplexity), Kernel Design Agents (KDA), Multivac-RSI, Ramulux (Ramulus), Stateless Language Agents (SLA) |
| Physics, engineering, maths (9) | Agentic Nanoindentation, Auto-PWA, AutoPhysicist-T, Autonomous Ellipsometry AI Scientist, DeePTB Pilot, EveAgent, PlanetGearDiag-Agent, Qusager, Syxplain |

Access of the 45 additions: **34** open-source (root licence text confirmed), **8** source-available (with populated `access_evidence`), **2** paper-only, and **1** open-data (`asa-el-agente-farmaco`, GPL-3.0 publication artifacts and offline reproduction scripts). Four additions demonstrate a real physical/laboratory feedback loop: **IS-MAN** (robotic ultrasound, A5, partial public Apache-2.0 release with withheld clinical components disclosed), **Agentic Nanoindentation** (Bruker Hysitron TI 990 TriboIndenter, A5, source-available unlicensed emulator/benchmarks), **Autonomous Ellipsometry AI Scientist** (J.A. Woollam M-2000DI spectroscopic ellipsometer across 118 physical samples, A5, paper-only), and **Qusager** (TransportLab cryogenic heat-and-charge transport on flux-grown CeCd3P3 crystals, A4–A5, paper-only). Both paper-only additions satisfy the real physical-hardware loop bar, and every physical-loop entry discloses its human and safety gates. Total A5 systems rise from 75 (43 A5 alone, 32 range ending at A5, 16 paper-only) to **79** (**46** A5 alone, **33** range ending at A5, **18** paper-only).

All 45 new records and 17 fully re-verified retained records carry `verified: 2026-12-30` (**62** total records verified on 2026-12-30). The 27 targeted updates carry `date_modified: 2026-12-30` and keep their earlier `verified` dates.

## Method and adversarial adjudication

Two disjoint discovery and verification lanes ran independently over the 2026-12-04 to 2026-12-30 window against the 697-record baseline, the 6 tombstones, the 2026-12-04 held-lead register, and a workspace-wide cross-catalogue identity index:

- **Chemistry & physics lane (`asa-evidence-chem`):** owned 266 retained records (120 chemistry, 146 physics), audited 6/6 tombstones, checked 216/216 arXiv IDs and 180/180 root GitHub repositories via automated triage, verified 15 restricted DOIs via Crossref/DOI Handle API, deeply re-verified 14 retained records, scanned 179 chemistry/physics December held leads, and proposed 17 additions, 23 retained updates, and 1 deprecation.
- **Biology, cross-domain & benchmarks lane (`asa-evidence-bio`):** owned 431 retained records (151 biology, 101 cross-domain, 179 benchmarks), checked 328/328 arXiv IDs and 356/356 root GitHub repositories via automated triage, reviewed 25 restricted rows and 17 owner/repo redirects in `link_audit.tsv`, deeply audited 39 retained records, scanned 252 lane-relevant December held leads, and proposed 28 deduplicated additions and 21 retained updates (incorporating benchmark handoffs from the chemistry/physics and foundation-model lanes).

An independent adversarial verifier audited every proposal, cross-lane boundary, and cross-catalogue collision before editing. Key adjudications applied:

- **`asa-syxplain` (cross-lane deduplication):** retained as a single record under `category: "physics"` (matching existing symbolic-regression agents `asa-llm-sr`, `asa-sr-scientist`, `asa-autosr`, and `asa-srharness`); cross-domain duplicate dropped.
- **`asa-el-agente-farmaco` (hold promotion adjudicated):** promoted under `category: "chemistry"`, `access: "open-data"`, `autonomy: "A3-A4"` after live verification that `marcelmbn/farmaco-artifacts` is public under GPL-3.0 (satisfying the 2026-12-04 hold condition while explicitly disclosing that the agent runtime itself is unreleased).
- **`asa-prism-pxrd` (cross-catalogue alias disambiguation):** bare alias `"PRISM"` removed in favor of `aliases: ["PRISM-PXRD"]` so there is zero strict name/alias collision with Biological Foundation Models `bfm-prism`.
- **`asa-benchsage` (autonomy/category reclassification):** reclassified from `benchmark`/`B` to `category: "crossdomain"`, `autonomy: "A3"` because BenchSage is an autonomous four-role benchmark-construction agent pipeline rather than a fixed evaluation benchmark, preserving `B` strictly for evaluation benchmarks/harnesses.
- **`asa-chemagent-self-updating-memory` (intra-catalogue exact duplicate):** deprecated in `deprecated_ids.json` with `replacement_id: "asa-chemagent-ai4chem"` (both cite arXiv:2501.06590 and `github.com/gersteinlab/chemagent`); `"ChemAgent (self-updating memory)"` and `"ChemAgent"` preserved in `asa-chemagent-ai4chem.aliases`.

Complete canonical records, decisions, holds, rejections, and coverage records are archived in [`refresh-2026-12-30/decisions.json`](refresh-2026-12-30/decisions.json). No catalogued system was installed or executed; every judgement rests on primary papers, repositories, licence texts, and official documentation.

## Retained-record audit and updates

### Fully re-verified retained records (17 records; `verified: 2026-12-30`)

- **Critical `open-source` downgrades (2):**
  - **CRAFTS (`asa-crafts`):** `open-source` → `paper-only`. The repository moved to `Galigeigei-Z/CRAFTS-process-simulation`, where a 2026-12-20 commit replaced contents with a 482-byte overview-only README stating code and OpenIDAES-450 will be shared later, with no licence file.
  - **JutulGPT (`asa-jutulgpt`):** `open-source` → `source-available`. `SINTEF-agentlab/JutulGPT` carries no licence file and no licence metadata in `pyproject.toml`, `Project.toml`, or `README.md`.
- **Access upgrades (10):**
  - **CASCADE (`asa-cascade`):** `paper-only` → `open-source` (MIT-licensed `CederGroupHub/CASCADE` released; Nature Machine Intelligence DOI `10.1038/s42256-026-01350-5` added).
  - **BehaveAgent (`asa-behaveagent`):** `paper-only` → `open-source` (MIT-licensed end-user codebase released at `alms93/BehaveAgent` on 2026-12-22) and `A3` → `A3-A4` (autonomous Discovery mode).
  - **AI-Researcher (`asa-ai-researcher`)** and **Scientist-Bench (`asa-scientist-bench`):** `source-available` → `open-source` after `HKUDS/AI-Researcher` added a standalone root MIT `LICENSE` on 2026-12-18 (and canonicalized repo URL casing on `asa-scientist-bench`).
  - **MLS-Bench (`asa-mls-bench`):** `source-available` → `open-source` after `Imbernoulli/MLS-Bench` added a standalone root Apache-2.0 `LICENSE` on 2026-12-20.
  - **QAgent (`asa-qagent`):** `paper-only` → `source-available` (`fuzhenxiao/QAgent` carries non-OSI `MIT + NO CLAUDE License (MITNC-1.0)`).
  - **AutoDFT (`asa-autodft`):** `paper-only` → `source-available` (public `penghui-yang/AutoDFT` without licence file; accepted at KDD 2027).
  - **ChemHAS / ChemAmp (`asa-chemhas-chemamp`):** `paper-only` → `source-available` (`Chang-pw/ChemAmp` README declares MIT but `LICENSE` returns 404; ACL 2026 Findings).
  - **Dr.Sai (`asa-dr-sai`):** `paper-only` → `source-available` (Science Bulletin DOI `10.1016/j.scib.2026.10.072`; public `hepai-lab/drsai` without root licence file).
  - **GRACE (`asa-grace`):** `paper-only` → `open-data` (MIT-licensed benchmark run-data repository `just5034/GRACE_whitepaper_data`; agent source code unreleased).
- **Reconciliation, status, redirect, and dedup updates (5):**
  - **OPERA (`asa-opera`):** reconciled notes and MIT `access_evidence` with arXiv v2 (2026-12-14) and `AGI-2030/OPERA-v1` (resolved the 2026-12-18 editorial drift note in `reader_links.json`).
  - **Qiushi Engine (`asa-qiushi-engine`):** documented `oxelra.com` → `unknowncore.com` rebrand and updated source URLs.
  - **Bolzano (`asa-bolzano`):** confirmed `bolzano.app` continued returning HTTP 502 across 19, 20, and 30 December 2026 while Codeberg `ejdrien/bolzano` remains live and unlicensed (`source-available`).
  - **SciLink (`asa-scilink`):** documented owner archival of `ziatdinovmax/SciLink` on 2026-12-14 (`source-available` unchanged).
  - **ChemAgent (AI4Chem) (`asa-chemagent-ai4chem`):** merged aliases `["ChemAgent", "ChemAgent (self-updating memory)"]` on deprecation of duplicate `asa-chemagent-self-updating-memory` (`source-available` unchanged).

### Targeted updates preserving prior `verified` dates (27 records; `date_modified: 2026-12-30` only)

- **14 peer-reviewed journal DOIs added:** `asa-foam-agent` (CMAME), `asa-accelerator-assistant` (Phys. Rev. Research), `asa-mada` (Phys. Rev. E), `asa-dive` (Chemical Science), `asa-pace-sims` (Digital Discovery), `asa-el-agente-q` (Matter), `asa-openfoamgpt` (Physics of Fluids), `asa-madd` (EMNLP 2025 Findings), `asa-llm-agent-for-chemical-process-simulations` (Digital Chemical Engineering), `asa-autosurrogate` (Advanced Engineering Informatics), `asa-biomni` (Science), `asa-tooluniverse` (Nature Methods), `asa-ecoxai` (Bioinformatics), and `asa-scivisagentbench` (IEEE TVCG).
- **5 revision/venue updates:** `asa-deltascience` (arXiv v4, expanded to 120 private / 15 public example tasks), `asa-chemworld` (arXiv v2, PHENOMOS-Bench 0.3.0), `asa-paperorchestra` (COLM 2026), `asa-discoverphysics` (NeurIPS 2026 E&D), and `asa-reclaim` (arXiv v2).
- **8 canonical repository/platform redirects:** `asa-internagent-1-5` and `asa-internagent-novelseek` (`InternScience/InternAgent` → `InternScience/SageAgent`), `asa-aria-coreweave` (`wandb.ai/site/agent/` → `coreweave.com/products/coreweave-forge/aria`), `asa-autonomous-science-bench` (`Yibo-Wen/as-bench` → `Open-SSI/autonomous-science-bench`, site → `asb.open-ssi.org`), `asa-denario` (`AstroPilot-AI/Denario` → `Denario-AI/Denario`), `asa-perturbtrace` (`HSZD-Team/PerturbTrace` → `DeepAutonomy-AI/PerturbTrace`), `asa-colacare` (`PKU-AICare/ColaCare` → `MedX-PKU/ColaCare`), and `asa-bioprobench` (`YuyangSunshine/bioprotocolbench` → `YuyangSunshine/bioprobench`).

## Reader annotations and vocabulary hygiene

- **`reader_links.json`:** removed the resolved `notes.asa-opera` drift notice; refreshed `source_notes.asa-bolzano` (`checked: "2026-12-30"`, HTTP 502 on 19, 20, and 30 December 2026); added `source_notes.asa-icloudbiofoundry` (`checked: "2026-12-30"`, documenting consecutive timeouts on 4 December and 30 December 2026 while preserving the record).
- **`search_terms.json` (`VOCAB-REC-02`):** removed duplicate `"searching"` in `retrieve.evidence` and duplicate `"analyses"` in `analysis.evidence`; zero record IDs present; EDAM URIs and CC BY-SA 4.0 credit preserved unchanged.
- **`task_search.js` (`VOCAB-REC-03`):** updated line 139 guard `(?:models?|llm) locally` → `(?:models?|llms?) locally` to maintain byte-level parity across all three standalone readers.
- **`LICENSE-CONTENT.md` (`EDAM-GAP-01`):** added explicit CC BY-SA 4.0 carve-out paragraph for adapted Research Tool Navigator / EDAM / EDAM Bioimaging search vocabulary (`search_terms.json` and embedded HTML reader vocabulary block).
- **`MAINTENANCE.md`:** preserved Search_preview's newer `## Monthly reader search checks` section intact (did not apply the hash-drifted instruction patch).

## Held leads, rejections, and curator referrals

- **54 new holds recorded in `refresh-2026-12-30/decisions.json`:**
  - **16 chemistry/physics holds:** AutoCVD, auto-MLWFs (skill-pack policy hold), ACTA, PoreScale (private repo 404), AnalogTriage (double-blind no-redistribution notice), ESRF ID01 `id01-agents-toolkit` (`gitlab.esrf.fr` timeout), MOFAgent, Chemically Grounded Agentic NMR Elucidation, AIMS-Matter, PolyCoSci, SiliCatrix, Evidence-Guided Scientific Agents for Molecular Photophysics, Agentic Orchestration of Hybrid Physics-ML Solvers for Periodic Wake Flows, Litchi, El Agente Seguro (ChemRxiv 403), and FlowPilot (ChemRxiv 403).
  - **38 biology/cross-domain/benchmark holds:** RealQ-Bench, Clinico-Genomic Data Analysis Benchmark (ChatBPC), AlienLab, FEAL, Codar-Bio-Bench, EarthDataBench, Digital Tycho, DecodingTrust-Lab, Physics First Exam, RSI-Index (repo 404), RushHour, CTLR-Bench, TraceCoach, EgoChem, SciHelix, REEF (simulation-only, simulator unreleased), Amnesic Orchestration (`labrat`, formal-proof-orchestrator scope hold), Pinocchio, scAI Scientist, MetaLM, BioMedEureka, CombiCast, MARS, Polyphonic Agents (repo 404), AgentAgora, KVM-Based Computer-Use Agents for Lab Instruments, Clotho-v1.x, FigArchitect, Mini-Me Desktop, CropMaestro, TCM-IntelliGraph, EvoAgent-CDT, Nature Machine Intelligence `10.1038/s42256-026-01350-5` (subsequently matched in the chemistry lane to existing `asa-cascade`, upgraded to open-source MIT above), Nature Methods `10.1038/s41592-026-03312-6`, MolDiscoveryBench, CADFlow, SILICONBENCH-V1.0, and MetaEDA-Bench.
- **23 rechecked December 2026 held leads kept on hold** (conditions unmet as of 2026-12-30; e.g., CytoCoScientist, Agora, VeriLoop, LongVerse, ScienceIDE, OpenDiscoveryTrace, PharmAgents2, EPOCH, DeepQuest, MatToolBench, Sci-MMR, AutoScreen, CosmoAgent, DREAMS MOF, Lens-Orchestra, Photonics-GCCE, LongChang, TDEaseNexus, El Agente Gráfico, El Agente Estructural, TMCS, AI Theorist, plus formal Lean 4 proof orchestrators and EDA/engineering benchmarks awaiting owner scope rulings).
- **1 withdrawn December hold dropped:** **SciLENS** (`arXiv:2609.03338v2`, withdrawn 2026-12-25: "submitted by a non-first author without the consent of all co-authors").
- **12 scope/other-catalogue rejections** (5 chemistry/physics: PolySync, Vibe-LCAO-DFT, VibeMaquis, Vibe-Attention, ABRAgent; 7 biology/cross-domain/benchmark including withdrawn SciLENS, QEDCheck, PaperPush, OpenMS Skills, MolCompose, Nature Methods spatial molecular brain FM routed to Biological Foundation Models, and COITAL-BENCH).
- **Curator referrals (no unilateral removals performed):**
  - **`asa-ether0-futurehouse`** (chemistry): cross-catalogue overlap with Biological Foundation Models `bfm-ether0` — notes describe a 24B RL-trained reasoning model used inside FutureHouse agents rather than a standalone multi-step agent. Referred for curator scope ruling.
  - **`asa-chai-2`** (biology): cross-catalogue overlap with Biological Foundation Models `bfm-chai-2` — notes already flag it as a borderline generative protein-design platform rather than a multi-step agentic loop. Referred for curator scope ruling.
  - **`asa-icloudbiofoundry`** (biology): platform host `https://icloudbiofoundry.illinois.edu` timed out for the second consecutive cycle (2026-12-04 and 2026-12-30); retained with a dated `reader_links.json` `source_notes` warning and referred for availability monitoring.
  - **Cross-catalogue duplicate resolved cleanly in favor of ASA:** `asa-scchat` (`source-available`, `li-group/scChat`) is retained in ASA while Biological Foundation Models flags `bfm-scchat` for curator removal; `asa-txgemma-agentic-tx` is confirmed cleanly distinct from `bfm-txgemma`.
  - **Pending class scope rulings:** formal Lean 4 proof orchestrators (carried from 2026-12-04, plus `labrat` and curator verification of `asa-ramulux` alignment), passive single-task Agent Skill packs (`TSFLab`, `auto-MLWFs`, `OpenMS Skills`), and CAD/EDA engineering benchmarks (`EngiWorld`, `CADFlow`, `SILICONBENCH-V1.0`, `MetaEDA-Bench`).

## Uncovered scope and coverage limits

This refresh is a bounded discovery and verification sweep with adversarial cross-checking; it is **not a systematic literature review and does not assure that every system was found**. Explicit coverage limits:

- **Untouched retained records:** 392/431 retained biology/cross-domain/benchmark records underwent automated arXiv revision/withdrawal and GitHub `README`/`LICENSE` triage only, and 252/266 retained chemistry/physics records did not undergo a full manual semantic re-read of every paper and claim. All untouched retained records strictly keep their earlier `verified` dates.
- **Unrechecked December holds:** 236/252 lane-relevant 2026-12-04 biology/cross-domain/benchmark held leads without automated arXiv/GitHub triggers were not individually re-investigated.
- **API and host rate limits / bot blocks:** shared-IP HTTP 429 rate-limiting on `export.arxiv.org` and the 60 req/hr unauthenticated `api.github.com` limit bounded automated discovery (very late December 28–30 arXiv papers not yet indexed by OpenAlex may be missed). bioRxiv/medRxiv full texts, ChemRxiv direct pages, Zenodo redirects (via raw Python clients), and paywalled publisher Code Availability sections returned HTTP 403/202; `gitlab.esrf.fr` timed out (HTTP 0). Blocked papers without independently verifiable public licensed repositories were held rather than guessed.
- **Link audit scope:** All 362 unique URLs added or belonging to the 89 added/updated records plus `asa-icloudbiofoundry` were live-audited on 2026-12-30 via `scripts/audit_links.py`'s fetcher and merged with the 2026-12-20 release snapshot for untouched baseline URLs (`evidence/link_audit.tsv`: 2,401 unique URLs across 4,022 occurrences; 0 missing, 0 stale, 0 unsafe rows). Untouched baseline URLs remain scheduled for full live re-audit before public release.
- **Governance boundary:** `release_ref` remains `null`. Publication, Git push, Pages deployment, release tagging, and public FAIR claims remain strictly with Michaela Liegertová.

## Local verification

- **Idempotent migration (`evidence/refresh-2026-12-30/apply_2026_12_30_refresh.py`):** second run left all 7 target files (`agents_final.json`, `deprecated_ids.json`, `reader_links.json`, `search_terms.json`, `task_search.js`, `LICENSE-CONTENT.md`, `resource_metadata.json`) byte-identical.
- **Deterministic build (`build.py`):** `DETERMINISM PASS: 15 generated artifacts are byte-stable`.
- **Preview validation (`validate_catalog.py`):** `PASS: 0 errors, 1 warning(s)` (only the expected draft `release_ref: null` warning).
- **Release validation (`validate_catalog.py --release`):** `FAILED: 1 error(s), 0 warning(s)` — strictly and only the expected draft `release_ref: null` error (`ERROR: published release reference is unresolved (expected a human-created tag or release URL)`).
- **Full JSON Schema 2020-12 & normalized invariants (`maintenance/run_maintenance.py` `schema_and_invariants` + `deprecated_ids.schema.json`):** 0 failures across 741 active records and 7 tombstones.
- **Unit tests (`python3 -B -m unittest discover -s maintenance -p 'test_*.py'`):** **58/58 PASS** (`0.080s`).
- **Playwright browser checks (Chromium `149.0.7827.55`, offline `file:`):**
  - `node maintenance/check_task_search.cjs`: **PASS** (`asa passed added, changed, removed, ID, keyword and offline checks`).
  - `node maintenance/check_reader.cjs chromium`: **PASS** (`actions`, `identities`, `filters`, `examples`, `sorting`, `details`, `addresses`, `layouts` + 390×844 mobile actions — 1,819 searches, 102 short titles, 4 ambiguous titles, 211 filter combinations, 11 tasks, 4 sort buttons, 741 records, 741 direct links, 7 retired IDs, 20 layout widths, 0 external requests, 0 browser errors).
- **Link audit (`evidence/link_audit.tsv` + `refresh-2026-12-30/link_recheck.json`):** 2,401 unique URLs / 4,022 occurrences — **2,370** reachable, **29** restricted (bot/API blocks), **1** `http_error` (`https://bolzano.app/`, HTTP 502, documented in `reader_links.json`), **1** `network_error` (`https://icloudbiofoundry.illinois.edu`, timeout, documented in `reader_links.json`), **0** `missing`. Among the 362 freshly checked unique URLs on 2026-12-30: 358 reachable, 2 restricted (GitHub API 403 on pre-existing `asa-qiushi-engine` sources), 1 HTTP 502 (`bolzano.app`), 1 timeout (`icloudbiofoundry.illinois.edu`), 0 missing.
- **Whitespace hygiene (`git diff --check`):** clean (exit 0).
- **Pending before release:** full 2,401-URL live link audit if required at release time, owner review of draft candidate and curator referrals, and setting `release_ref` during an explicitly authorized release step.
