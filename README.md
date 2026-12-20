# Autonomous Science Agents

A researcher-oriented index of AI systems that act across scientific workflows: literature, hypothesis generation, experiment or simulation planning, code execution, laboratory automation, analysis, and reporting. The index also includes benchmarks and evaluation harnesses.

**[Open the interactive index](https://michalie.github.io/autonomous-stem-agents-wiki/)**

![Autonomous Science Agents index](assets/readme-preview.png)

## Using the index

Search for a system by name, alias or stable ID. Try **PaperQA2**. A precise match appears on its own, with a separate option to show other mentions. If a filter excludes the record, the page explains why. **Clear filters** keeps the search. **Reset all** restores the whole index.

**Browse by task** shows the examples listed for each task. Use **Research systems** to leave out benchmarks, evaluation tools and lists. Expand any record for its full description, evidence date, links, later edits and notes on access. Choose the ID to get a direct link to that record. For example, the fragment `#asa-lab-bench` opens LAB-Bench. Retired IDs show the reason for removal and a replacement when the register names one.

**Can reach A5** includes systems labelled A5 alone and systems whose reported range ends at A5. You can inspect each group separately. A physical feedback loop may depend on particular equipment, a specific configuration and human approvals. Even a paper-only record can qualify. Check whether you can actually access the system.

Access reflects the evidence at review. When a later access alert exists, **Check access** sets the affected records aside. Their original `access` values remain in [the canonical catalogue](agents_final.json). The [reader annotations](reader_links.json) carry dates, affected sources and links to other catalogues. A resource link may lead to data or a project page. **Paper-only** means a runnable public implementation could not be confirmed at review.

For Science Sandboxes, [the access review](evidence/2026-12-20-access-review.md) explains why the catalogue lists a platform and preserves the earlier evidence date.

## Taxonomy

Autonomy is described from **A1 assistant** through **A5 physical-laboratory scientist**, with **B** reserved for benchmarks and harnesses. Access is distinguished as open-source, source-available, open-data, platform/API, lab-gated, paper-only, or list resource. These labels support comparison; they are not claims of scientific validity or operational approval.

## Machine-readable access

- [Catalog JSON](https://michalie.github.io/autonomous-stem-agents-wiki/agents_final.json)
- [JSON Schema](https://michalie.github.io/autonomous-stem-agents-wiki/schema.json)
- [JSON-LD metadata](https://michalie.github.io/autonomous-stem-agents-wiki/metadata.jsonld)
- [Human-readable Markdown](https://michalie.github.io/autonomous-stem-agents-wiki/autonomous_stem_agents_wiki.md)
- [Deprecated ID tombstones](https://michalie.github.io/autonomous-stem-agents-wiki/deprecated_ids.json)
- [AI reading guide (`llms.txt`)](https://michalie.github.io/autonomous-stem-agents-wiki/llms.txt)

## Querying this catalog (for AI assistants and scripts)

See [`llms.txt`](llms.txt) for the full plain-text reading guide. Key rules when answering questions from this repository:

- **Parse [`agents_final.json`](agents_final.json) directly** (Python or `jq`) in a local checkout or shell. The JSON exceeds GitHub's 1 MB REST Contents API inline limit and some web-fetch tools truncate large files after an initial slice; fetch-only assistants must read on in slices or state that they saw only part of the catalog, and must never report a system as absent after a partial read.
- **Match case-insensitively across `id` (`asa-*`), `name`, and `aliases` (when present)**, and check [`deprecated_ids.json`](deprecated_ids.json) if an older `asa-*` ID is missing (each tombstone has `id`, `removed`, `reason`, and nullable `replacement_id`).
- **Controlled vocabularies:** `category` (`crossdomain`, `biology`, `chemistry`, `physics`, `benchmark`), `autonomy` (`A1` assistant through `A5` real physical/laboratory loop, ranges such as `A3-A4`, or `B` for benchmarks, harnesses, and curated `list` resources — simulation/HPC closure is not `A5`), and `access` (`open-source`, `source-available`, `open-data`, `platform`, `lab-gated`, `paper-only`, `list`). `open-source` requires a confirmed software licence; optional `access_evidence` is populated on a subset of records and its absence does not mean a licence is unverified.
- **Report `name`, `id`, `verified` (plus `date_modified` when present and newer), `access` (plus `access_evidence` when present), and flag `paper-only` entries explicitly.** Check [`evidence/link_audit.tsv`](evidence/link_audit.tsv) (snapshot from the last release) and open [`link-check` issues](https://github.com/MichaLie/autonomous-stem-agents-wiki/issues?q=is%3Aissue+is%3Aopen+label%3Alink-check) (when present after a scheduled run) before confirming live availability: a broken repository found since `verified` may appear there before the record itself is edited, and finding no open issue does not prove every URL is live.
- **Report later alerts separately.** Read [the reader annotations](reader_links.json) for access alerts, source checks and editorial notes before describing current availability. Match by ID and report the original access field and its evidence date.

## Contribute

Suggest an agent, benchmark, or correction through the [structured issue form](https://github.com/MichaLie/autonomous-stem-agents-wiki/issues/new?template=add-agent.yml). Contributions should point to current primary or first-party sources; inclusion and autonomy classification are reviewed against the documented policy.

## Maintain or fork

This repository includes its own reproducible maintenance system:

- [`MAINTENANCE.md`](MAINTENANCE.md) is the canonical update, validation, and release protocol.
- [`AGENTS.md`](AGENTS.md) and [`CLAUDE.md`](CLAUDE.md) map coding agents to that protocol.
- [`build.py`](build.py) creates synchronized public distributions.
- [`validate_catalog.py`](validate_catalog.py) enforces schema, provenance, licence, and release checks.
- [`.github/workflows/quality.yml`](.github/workflows/quality.yml) runs the deterministic quality gate on GitHub.

Forks should replace the resource identity, creator, publisher, licence, and provenance metadata with claims they are authorized to make.

## Responsible use

Autonomous outputs are leads, not validated scientific results. Use orthogonal validation and domain review; physical-laboratory operation requires the relevant institutional safety and governance processes.

## Stewardship and licences

Curated and published by **Michaela Liegertová** ([michaela.liegertova@img.cas.cz](mailto:michaela.liegertova@img.cas.cz)), affiliated with the [Institute of Molecular Genetics of the Czech Academy of Sciences](https://www.img.cas.cz/en/). Dedicated to the [ELIXIR-CZ](https://www.elixir-czech.cz/) community.

IMG affiliation and the ELIXIR-CZ dedication provide context; they do not imply institutional publication authority or endorsement.

Catalog data, metadata, and original documentation are licensed under [CC BY 4.0](LICENSE-CONTENT.md). Maintenance and build software are licensed under the [MIT License](LICENSE-CODE). Indexed papers, software, datasets, services, logos, and trademarks retain their own terms.

See [`CHANGELOG.md`](CHANGELOG.md) for version history.
