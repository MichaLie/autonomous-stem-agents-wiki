# Autonomous Science Agents discovery audit — 2026-12-04

## Local preview and result

This is an unpublished **2.5.0 preview** on branch `agent/v2.5.0-2026-12-refresh`, derived from commit `e8fb713` (the published 2.4.0 release; full SHA in `refresh-2026-12-04/decisions.json`). `release_ref` remains null. No push, release, tag or remote write was performed.

- Baseline: 610 records.
- Added: 87 systems and benchmarks (42 from discovery, 45 promoted from November's held leads).
- Corrected existing records: 20 (9 after a licence or content check, 11 to remove licence-API links that cannot resolve).
- Current catalog: **697 records**: 101 cross-domain, 151 biology, 120 chemistry, 146 physics and 179 benchmarks.

| Category | Added this cycle |
|---|---|
| Benchmarks (29) | AbsorbBench-36, ACED-Bench, AgentActionBench, AgentHop, Agentic Observer Hackathon, AutoPDEBench, Beyond Accuracy, BioXArena-Pro, CAE-Bench, DeltaScience, Dream-Folding-Bench, EurekaBench, FantasticML, HEP-Ex-Bench, NeutronGym, PersonaScienceBench, PhiLiveBench, PhysDesignBench, ProteinGeoBench, pXRD-Bench, REE (Research Entrance Exam), Science Prediction Universe, Scientist World, SciResearch-Eval, TB-MathModel, TrialAgentBench, TwinLab-Bench, VerioBench, Wellocate |
| Biology (13) | Agent K, AgentFold, AutoDNA, Automahout, BioMARS (paper-only), CucurbitAgent, DE-Rigor-Agent, Distributed Agents, gemot, MDClaw, Orbit (Galaxy agentic workbench), StoiAgent, TCMScience |
| Chemistry (15) | agent-authored deposition recipes (APS Control Community), ChatAtom, CoRAgent, DeepRetro2, GVIM 2.0, MatHarness, MATSIM-AGENTS, PerovAgent, PolyReader, ReTRACE, RxnMiner, SEISMO, Self-Building Labs (paper-only), SpecXMaster, VibeSyn |
| Cross-domain (9) | AgenticEvolve, ARIS (Auto-Research-In-Sleep), auto-psych, Autonomous Research Agents (Fujimura), AutoScientists, DiscoveryAgent, Group Evolution, Organon, SwarmRSI |
| Physics, engineering, maths (21) | ADROIT, agent-orchestrated neutral-atom processor control (BAQIS, paper-only), agentic active learning for ASAS-SN variable-star anomalies, agentic SLS (CMU), AI Buckingham, AI-Donkey, Bolzano, COMPASS (paper-only), EAA, FeynFacet, FormalGen, GeoAgent, hierarchical agentic SPM automation, LatticeMind, LegoSR, MechFoundry, OceanMind, QORA (paper-only), Residual Agents, VISION-CC, vision-language agents for optics laboratories |

Access of the additions: 56 open-source (licence text confirmed), 20 source-available, 5 paper-only, 4 platform, 2 open-data. Thirteen claim a physical loop: AutoDNA, the BAQIS neutral-atom agent, QORA, COMPASS, VISION-CC, Self-Building Labs, the optics-laboratory agents and the SPM agent at A5; BioMARS, VibeSyn, auto-psych and the deposition-recipe agent at A4–A5; EAA at A3–A5. Each rests on closure reported in the paper, with human gates stated in the notes. The five paper-only additions (BioMARS, BAQIS, QORA, COMPASS, Self-Building Labs) each drove laboratory or accelerator hardware in a closed loop, which is the bar for admitting paper-only systems.

New records carry `verified: 2026-12-04`. Corrected records carry `date_modified: 2026-12-04` and keep their earlier verification dates, because a targeted check is not a complete re-verification.

## Method

Five discovery lanes ran independently: cross-domain systems, benchmarks/harnesses, biology/medicine, chemistry/materials, and physics/engineering/mathematics. The main window was 2026-11-06 to 2026-12-04. Lanes reported about 12,700 screened metadata records and 327 candidates; queries overlap, so this is not the number of distinct papers. Each lane checked candidates against a baseline of the 610 records, the tombstoned identifiers and November's 310 held leads.

All 310 held leads from November were re-reviewed in batches against their recorded conditions: 55 proposed for promotion, 231 kept on hold, 23 rejected on scope, 1 matched an existing record.

Every proposed addition and promotion went to a separate agent instructed to refute it. It re-fetched the primary sources and checked identity (including withdrawal notices and same-name collisions), scope, observed autonomy, licence and access, category, every URL and the wording. All 42 discovery proposals were confirmed (37 with corrections, which were applied). Of 55 proposed promotions, 47 were confirmed and 8 sent back to hold. The orchestrator held two more confirmed promotions: TSFLab, because a September 2026 ruling keeps skill-pack candidates held until their scope is settled, and FormalFlow, a Lean 4 proof orchestrator, because the scope of that class awaits an owner ruling (see below). A refuted proposal was never admitted.

Every addition was also matched against all earlier evidence in this repository, back to July 2026. Apart from promoted held leads, which carry their own earlier decisions by design, no addition had an earlier decision; the name matches found were mentions inside other records (for example "DiscoveryAgent" inside "BioDiscoveryAgent").

The refuters were tested with ten planted controls across the three catalogs: real systems or tools whose records were correct except for one field. The four ASA controls carried an autonomy level one step too high (three, including a purely in-silico system labelled A5) or an open-source label on a repository without a licence (one). All four were caught with the correct value. The controls are not in any payload.

After review, every arXiv and bioRxiv identifier, GitHub repository and Hugging Face model cited by an addition was resolved again at the source by a script: all resolve, and the resolved titles match the records.

Decisions, rationales, claim sources, and the proposing and reviewing agents' URL-level evidence are in [`refresh-2026-12-04/decisions.json`](refresh-2026-12-04/decisions.json). No system was executed. Every judgement rests on reading papers, repositories, licence files and documentation.

## Licence check

The GitHub licence API was queried for every repository linked from this catalog and the foundation-model index (908 repositories). Flags whose record and repository were unchanged since an agent judged them in November were not re-sent. The 13 new or changed flags each went to a licence agent, and every proposed change to a second agent.

- **Open-source after a licence was added:** HERA (MIT, 12 Nov 2026), NNStar (MIT, 18 Nov 2026), LabClaw (MIT, 27 Nov 2026).
- **AfS (Agent for Science): open-source → source-available.** Its root Apache-2.0 licence file was removed on 13 Nov 2026 (release v0.5.16) and not restored.
- **AI-HOPE: source-available → paper-only.** The only code location named by the paper no longer exists (404, no redirect).
- **DiscoveryRSI and MOSAIC** keep open-source and gained an `access_evidence` object naming the licence text that GitHub does not recognise.
- Six flagged records keep their label unchanged.

## Other corrections

- **11 records cited a GitHub licence-API URL as evidence that a repository has no licence.** Those URLs return 404 by design, so the weekly link audit could never pass. Each record already cites the repository itself, which shows the same absence, so the API URL was removed (TrialAtlas's `access_evidence` now points to its repository). The licence statements are unchanged.
- **ClimateAgent: paper-only → open-source.** arXiv v2 names the official repository, which has carried an Apache-2.0 licence since August 2026.
- **OpenScientist:** the peer-reviewed Nature Medicine version (16 Nov 2026) is linked, and the notes no longer imply a single supported model.

## Held and rejected candidates

- 407 holds: 166 new discovery leads, 231 November leads whose conditions are still unmet, the 8 promotions sent back by reviewers, TSFLab and FormalFlow. Typical reasons are a missing or unlicensed release, an inaccessible full text, or unresolved scope. Holds are leads, not claims that a system or paper is flawed.
- **Formal proof orchestrators.** Agents that drive Lean 4 provers through multi-step proof campaigns (TheoremOS, a community submission received as GitHub issue #7; OpenGauss, OpenProver, FormalFlow, ProofLoom, AIProver, BudgetPV) are held until the owner rules whether that class is in scope. The catalog already lists research-mathematics agents that work without a proof assistant.
- 132 scope rejections (109 from discovery, 23 earlier leads).
- 6 candidates matched existing records and were not duplicated.

## Coverage limits

This is a bounded discovery sweep with adversarial verification of every admission. It is **not a systematic literature review and does not assure that every system was found**. bioRxiv and medRxiv full texts returned HTTP 403 to scripted access, so their availability statements were read through the bioRxiv API, Europe PMC and the repositories instead. Each agent had a small web-search allowance, so discovery leaned on structured APIs and listing pages. The 13 licence flags were re-checked; the 29 flags unchanged since November were not.

## Local checks

- The dated migration (`scripts/apply_2026_12_04_refresh.py`) is idempotent: a second run left every canonical JSON file byte-identical.
- `build.py`: generated artifacts byte-stable. `validate_catalog.py`: pass after the link audit (one expected warning, null release reference). `git diff --check`: clean.
- Link audit: 2,152 unique URLs across 3,643 occurrences: 3,310 occurrences reachable, 328 restricted (bot blocks, not verification), 0 missing and 5 network errors. Re-checked the same day with curl: the medRxiv and Europe PMC pages answer 200; the iCloudBioFoundry platform host (`asa-icloudbiofoundry`, lab-gated) did not answer, as in the pre-change audit of 2026-12-04, and is flagged for the next cycle. The 11 licence-API links and the two November 404s (the AI-HOPE repository, the AfS licence file) are gone. Details: [`refresh-2026-12-04/link_recheck.json`](refresh-2026-12-04/link_recheck.json).
- Maintenance harness (`maintenance/run_maintenance.py --mode release --skip-links`, the CI gate): every check passes except the release build's expected stop on the null release reference.
- `validate_catalog.py --release` is expected to fail only on the null release reference. Governance was not weakened.

Publication remains a separate step that needs the owner's explicit approval.
