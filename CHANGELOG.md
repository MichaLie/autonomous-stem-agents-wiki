# Changelog

All notable public changes to this resource are documented here.

## 2.6.0 — 2026-12-30

- Pinned a FROGENT citation to the [same manuscript in the authors’ repository](https://raw.githubusercontent.com/SZU-ADDG/FROGENT/f780ec1908e3e8e501999a13d715c43a3e2e0d32/docs/manuscript/revision-source/main.tex) after the file left the default branch. The record’s verification date is unchanged.

- Added 45 source-reviewed systems and benchmarks (41 new discoveries from 2026-12-04 to 2026-12-30 plus 4 promoted December held leads: Agent-E2MD, El Agente Fármaco, KnowEvo, and Stateless Language Agents) across chemistry (8), physics (9), biology (4), cross-domain (6, including BenchSage classified as A3 workflow agent), and benchmarks (18). Four additions demonstrate a real physical/laboratory loop (IS-MAN, Agentic Nanoindentation, and Autonomous Ellipsometry AI Scientist at A5; Qusager at A4–A5), each with human/safety gates disclosed. Every admission passed independent cross-lane adversarial verification.
- Updated 44 retained records:
  - **17 fully re-verified records** bumped to `verified: 2026-12-30`, including two critical access downgrades (**CRAFTS**: `open-source` → `paper-only` after the renamed repository was replaced with an overview-only README without licence; **JutulGPT**: `open-source` → `source-available` due to missing licence text), six access upgrades (**CASCADE** `paper-only` → `open-source` MIT; **BehaveAgent** `paper-only` → `open-source` MIT and `A3` → `A3-A4`; **AI-Researcher**, **Scientist-Bench**, and **MLS-Bench** `source-available` → `open-source` after standalone root licence files were added; **QAgent**, **AutoDFT**, **ChemHAS / ChemAmp**, and **Dr.Sai** `paper-only` → `source-available`; **GRACE** `paper-only` → `open-data`), v2 reconciliation of **OPERA** (resolving the 2026-12-18 editorial drift note), rebrand/redirect update for **Qiushi Engine** (`oxelra.com` → `unknowncore.com`), archival notice for **SciLink**, refreshed outage check for **Bolzano** (`bolzano.app` HTTP 502), and alias consolidation into **ChemAgent (AI4Chem)**.
  - **27 targeted updates** keeping their earlier verification dates (`date_modified: 2026-12-30` only): 14 peer-reviewed journal DOIs added (10 chemistry/physics, 4 biology/cross-domain/benchmark), 5 revision/venue updates (DeltaScience, ChemWorld, PaperOrchestra, DiscoverPhysics, RECLAIM), and 8 canonical repository/platform redirects (InternAgent-1.5, InternAgent / NovelSeek, ARIA CoreWeave, Autonomous Science Bench, Denario, PerturbTrace, ColaCare, BioProBench).
- Deprecated exact duplicate `asa-chemagent-self-updating-memory` in `deprecated_ids.json` with `replacement_id: "asa-chemagent-ai4chem"` (6 → 7 tombstones; 0 active leaks, 0 cycles), preserving `ChemAgent (self-updating memory)` and `ChemAgent` in `asa-chemagent-ai4chem.aliases`.
- Updated `reader_links.json`: removed the resolved `asa-opera` v2 drift note, refreshed the `asa-bolzano` HTTP 502 source check to 2026-12-30, and added a dated `source_notes` warning for `asa-icloudbiofoundry` (platform host timed out on 4 December and 30 December 2026).
- Applied adjudicated reader/vocabulary hygiene fixes: deduplicated repeated evidence entries in `search_terms.json` (`retrieve.evidence`, `analysis.evidence`), aligned `task_search.js` line 139 (`(?:models?|llms?)`) with the companion readers, and added an explicit CC BY-SA 4.0 EDAM/EDAM Bioimaging vocabulary carve-out to `LICENSE-CONTENT.md`.
- Recorded method, coverage limits, 54 new holds (16 chemistry/physics, 38 biology/cross-domain/benchmark), 23 rechecked December holds kept, 1 withdrawn hold dropped (SciLENS), 12 scope rejections, and 2 cross-catalogue curator referrals (`asa-ether0-futurehouse`, `asa-chai-2`) in `evidence/DISCOVERY_AUDIT_2026-12-30.md` and `evidence/refresh-2026-12-30/`.

## 2.5.3 — 2026-12-20

- Corrected access for Science Sandboxes to **Platform / API**. The Broad Institute identifies both benchmarks and cites the original paper on its project site. The old repository and licence links returned 404. The ID, aliases, category, autonomy and original verification date remain unchanged. See the [access review](evidence/2026-12-20-access-review.md).
- Updated the reader with precise name and alias matching, task examples, direct links, retired IDs, benchmark comparisons and dated source notices. The A5 filter separates A5 alone from ranges ending in A5. The [19 December review](evidence/2026-12-19-reader-preview.md) describes the earlier interface candidate.
- Added plain-text AI reading guide (`llms.txt`, synced to `docs/llms.txt` by `build.py` and linked from `README.md`, `docs/index.html`, and `docs/sitemap.xml`), a querying section in `README.md` (plus `source-available` in `## Taxonomy`), and read-only query signposts in `AGENTS.md`, `CLAUDE.md`, and `MAINTENANCE.md`. No catalog records, labels, or verification dates changed.
- Cleaned stale preview wording in `resource_metadata.json` (`evidence_statement`) and the rendered page banner (`Release 2.5.2 (evidence reviewed 2026-12-04).`), and guarded `evidence_statement` against preview wording in `validate_catalog.py --release`. No catalog records, labels, verification dates, or `metadata.jsonld` changed.

## 2.5.2 — 2026-12-18

- OPERA: the GitHub link now points to the repository named in version 2 of the paper (14 December 2026), `AGI-2030/OPERA-v1`, which carries an MIT licence. The earlier repository returns 404; its Zenodo archive is unchanged. The record's notes still describe version 1 of the paper and are due for re-verification.
- Lila Sciences: the Catalyst page now forwards to the home page. It is replaced by the Solutions page, which carries the platform-access statement it was cited for.
- Science Sandboxes (MPRAbox / CodonBox): the repository returns 404 and no successor was found. The record is unchanged and needs an access decision at the next review.
- The weekly link check reported these three records. Verification dates are unchanged.

## 2.5.1 — 2026-12-05

- Removed three GitHub licence-API links that 2.5.0 cited as evidence of a missing licence (SPM agent, OceanMind, vision-language agents for optics laboratories). They return 404 by design and failed the weekly link check; each record still cites the repository itself, and the licence statements are unchanged.
- Set the immutable release reference after owner review and publication authorization.

## 2.5.0 — 2026-12-04

- Added 87 source-reviewed systems and benchmarks: 42 from five discovery lanes and 45 November held leads whose conditions are now met. Every admission passed a separate review agent instructed to refute it. Eight additions demonstrate an A5 physical loop.
- Re-reviewed all 310 November held leads and the 13 new or changed flags from a GitHub licence check. HERA, NNStar and LabClaw move to open-source after gaining MIT licences; AfS moves to source-available because its licence file was removed; AI-HOPE moves to paper-only because its repository no longer exists; ClimateAgent moves to open-source after its official Apache-2.0 repository was found.
- Removed 11 GitHub licence-API links that were cited as evidence of a missing licence; they return 404 by design and broke the weekly link check. Each record still cites the repository itself. 20 records corrected in total; corrected records keep their earlier verification dates.
- Recorded method, coverage limits, 407 holds and 132 scope rejections in `evidence/DISCOVERY_AUDIT_2026-12-04.md` and `evidence/refresh-2026-12-04/`.
- Set the immutable release reference after owner review and publication authorization.

## 2.4.0 — 2026-11-06

- Added 68 source-reviewed systems and benchmarks: 42 from five discovery lanes and 26 October held leads whose conditions are now met. Every admission passed a separate review agent instructed to refute it. Four additions demonstrate an A5 physical loop (Auctopus, HERA, QUANTA, Qiushi Engine).
- Re-reviewed all 220 October held leads and the 30 records flagged by a GitHub licence check. PUDA moves to open-source after gaining an MIT licence; the other flagged records keep their labels with licence evidence recorded.
- RoboRXN / IBM RXN for Chemistry moves from platform to paper-only: the hosted service went offline on 2026-10-28. OpenAI Deep Research records the shutdown of its dedicated API models. RE-Bench records its deprecation and archived repository. Journal versions added for The AI Scientist, The AI Scientist-v2 and Google AI Co-Scientist. 17 records corrected in total; corrected records keep their earlier verification dates.
- Recorded method, coverage limits, 310 holds and 81 scope rejections in `evidence/DISCOVERY_AUDIT_2026-11-06.md` and `evidence/refresh-2026-11-06/`.
- Set the immutable release reference after owner review and publication authorization.

## 2.3.0 — 2026-10-10

- Added 82 source-reviewed systems and benchmarks: 66 from five discovery lanes and 16 earlier held leads whose conditions are now met. Every admission passed a separate review agent instructed to refute it.
- Restored Periodic Labs (lab-gated, A2–A3) and FARS (open-data, A4) under their reserved IDs after new first-party evidence; Periodic Labs' earlier A5 label is not restored.
- Checked the licence of every record labelled open-source. 58 records move to source-available, 3 to paper-only and 2 to open-data, because their repositories carry no licence text or carry non-commercial or content-only terms.
- Corrected 13 further records, including two autonomy reclassifications (InternAgent A4–A5 → A4; Claw AI Lab from benchmark to an A4 research platform). Corrected records keep their earlier verification dates.
- Added a separate `evidence_review_date` to the resource metadata so presentation-only patches no longer move the evidence-review line.
- Recorded method, coverage limits, 220 held leads and 73 scope rejections in `evidence/DISCOVERY_AUDIT_2026-10-10.md` and `evidence/refresh-2026-10-10/`.
- Audited 1,316 unique catalog URLs. None are missing; GitHub pages that returned 503 under load were confirmed through the GitHub API.
- Set the immutable release reference after owner review and publication authorization.

## 2.2.0 — 2026-09-11

- Added 21 source-reviewed systems and benchmarks, with explicit license, partial-release, human-gate and computational/physical boundaries.
- Corrected six existing records, preserving untouched verification dates and the selected-infrastructure precedent after separate source review.
- Moved Periodic Labs to a reversible hold because the current official development-goal description does not substantiate the prior A5 label; retained its stable ID and full prior row.
- Recorded discovery coverage, 43 held leads, scope rejections and source-level evidence in `evidence/DISCOVERY_AUDIT_2026-09-11.md` and its companion JSON files.
- Rebuilt all distributions and audited 819 unique catalog URLs: 789 reachable, 30 restricted and no missing URLs. Set the immutable release reference after owner review and publication authorization.

## 2.1.1 — 2026-08-14

- Added a visible version-and-date badge to the index header, generated from
  `resource_metadata.json`, so the most recent published update is legible at
  a glance and refreshes automatically with every release.
- No catalog records, autonomy or access labels, or data distributions changed.

## 2.1.0 — 2026-08-13

- Added 67 verified records from three independent discovery lanes — cross-domain systems and benchmarks, biology and medicine, and chemistry, materials, physics and engineering — each candidate individually checked against primary sources before acceptance.
- Amended the El Agente Q record to record its El Agente Quntur successor as an alias and additional paper rather than a duplicate row.
- Removed FARS on availability grounds after its only official source stopped responding, keeping the stable ID as a documented, reversible tombstone.
- Made the link audit politer to individual hosts and fixed artifact upload in the continuous quality workflow.
- Documented method, constraints, held and rejected candidates, and the editorial posture of this refresh in `evidence/DISCOVERY_AUDIT_2026-08-13.md`.

No DOI is assigned to this release.

## 2.0.1 — 2026-07-14

- Increased the index's main reading text, explanatory details, and column headings for more comfortable use while preserving the compact research-table layout.
- Kept badges, filters, metadata, catalog records, and evidence classifications unchanged.

## 2.0.0 — 2026-07-14

- Refreshed the catalog across scientific domains and autonomy levels through separate delegated review lanes with adversarial coordinator cross-checking.
- Clarified autonomy, access, evidence, and physical-versus-computational closure classifications.
- Added schema-validated JSON, JSON-LD metadata, provenance, evidence dates, content and code licences, and release-level metadata.
- Added a reproducible agent-neutral maintenance protocol, deterministic builds, strict release validation, link auditing, and continuous quality checks.
- Redesigned the interactive index for clearer filtering, responsive use, and accessibility.

No DOI is assigned to this release.
