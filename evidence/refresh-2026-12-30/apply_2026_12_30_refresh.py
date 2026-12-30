#!/usr/bin/env python3
"""Apply the adjudicated 2026-12-30 Autonomous Science Agents 2.6.0 draft refresh.

Idempotent, self-contained against evidence/refresh-2026-12-30/decisions.json,
preserves stable IDs and untouched verification dates, enforces tombstone
integrity (0 active leaks, 0 cycles), updates reader annotations and approved
vocabulary/governance hygiene fixes, and never publishes.
"""
from __future__ import annotations

import json
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
PAYLOAD = HERE / "decisions.json"

EDAM_CARVEOUT = (
    "The adapted search vocabulary (`search_terms.json` and the corresponding vocabulary "
    "block embedded in generated HTML readers) adapts selected terms from Research Tool "
    "Navigator and the [EDAM](https://edamontology.org/) and EDAM Bioimaging contributors "
    "and remains separately licensed under "
    "[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) with attribution to "
    "those contributors."
)


def read_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, value) -> None:
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def validate_tombstones(active_ids: set[str], tombstones: list[dict]) -> None:
    by_id: dict[str, dict] = {}
    for entry in tombstones:
        tid = entry["id"]
        if tid in by_id:
            raise SystemExit(f"Duplicate tombstone ID: {tid}")
        if tid in active_ids:
            raise SystemExit(f"Tombstone ID leaked into active catalog: {tid}")
        by_id[tid] = entry
    for tid, entry in by_id.items():
        repl = entry.get("replacement_id")
        if repl is None:
            continue
        if repl not in active_ids:
            raise SystemExit(f"Broken tombstone replacement: {tid} -> {repl}")
        seen = {tid}
        cur = repl
        while cur in by_id:
            if cur in seen:
                raise SystemExit(f"Tombstone cycle detected at {cur}")
            seen.add(cur)
            cur = by_id[cur].get("replacement_id")


def dedup_preserve(items: list[str]) -> list[str]:
    seen: set[str] = set()
    out: list[str] = []
    for item in items:
        if item not in seen:
            seen.add(item)
            out.append(item)
    return out


def main() -> None:
    payload = read_json(PAYLOAD)
    date = payload["review_date"]
    version = payload["proposed_version"]
    baseline_commit = payload["baseline_commit"]

    # 1. Update deprecated_ids.json idempotently
    tombstones = read_json(ROOT / "deprecated_ids.json")
    tomb_by_id = {t["id"]: t for t in tombstones}
    restored = set(payload.get("restored_ids", []))
    tombstones = [t for t in tombstones if t["id"] not in restored]
    tomb_by_id = {t["id"]: t for t in tombstones}
    for new_t in payload.get("deprecated_additions", []):
        if new_t["id"] in tomb_by_id:
            tombstones = [new_t if t["id"] == new_t["id"] else t for t in tombstones]
        else:
            tombstones.append(new_t)
        tomb_by_id[new_t["id"]] = new_t
    retired_ids = {t["id"] for t in tombstones}

    # 2. Update agents_final.json idempotently
    rows = read_json(ROOT / "agents_final.json")
    updates = {r["id"]: r for r in payload["records"]}
    if len(updates) != len(payload["records"]):
        raise SystemExit("Duplicate IDs in reviewed payload")
    if retired_ids & set(updates):
        raise SystemExit(
            "Refusing to resurrect retired IDs: " + ", ".join(sorted(retired_ids & set(updates)))
        )

    # Remove newly deprecated IDs, apply retained updates in place, append new additions once
    filtered_rows = [updates.get(r["id"], r) for r in rows if r["id"] not in retired_ids]
    existing_ids = {r["id"] for r in filtered_rows}
    new_additions = [r for r in payload["records"] if r["id"] not in existing_ids]
    final_rows = filtered_rows + new_additions
    active_ids = {r["id"] for r in final_rows}
    if len(active_ids) != len(final_rows):
        raise SystemExit("Duplicate active IDs after applying migration")

    validate_tombstones(active_ids, tombstones)

    write_json(ROOT / "agents_final.json", final_rows)
    write_json(ROOT / "deprecated_ids.json", tombstones)

    # 3. Update reader_links.json idempotently
    reader_links = read_json(ROOT / "reader_links.json")
    rl_updates = payload.get("reader_links_updates", {})
    for rem_id in rl_updates.get("remove_notes", []):
        reader_links.get("notes", {}).pop(rem_id, None)
    source_notes = reader_links.setdefault("source_notes", {})
    for sn_id, sn_val in rl_updates.get("upsert_source_notes", {}).items():
        source_notes[sn_id] = sn_val
    # Keep source_notes keys sorted for deterministic output
    reader_links["source_notes"] = {k: source_notes[k] for k in sorted(source_notes)}
    write_json(ROOT / "reader_links.json", reader_links)

    # 4. VOCAB-REC-02: Deduplicate repeated evidence strings in search_terms.json
    st_path = ROOT / "search_terms.json"
    st_data = read_json(st_path)
    for term in st_data.get("terms", []):
        if "evidence" in term and isinstance(term["evidence"], list):
            term["evidence"] = dedup_preserve(term["evidence"])
    write_json(st_path, st_data)

    # 5. VOCAB-REC-03: task_search.js L139 plural 'llms?' consistency fix
    ts_path = ROOT / "task_search.js"
    ts_text = ts_path.read_text(encoding="utf-8")
    old_guard = r"&& !/\b(?:models?|llm) locally\b/.test(query)"
    new_guard = r"&& !/\b(?:models?|llms?) locally\b/.test(query)"
    if old_guard in ts_text:
        ts_text = ts_text.replace(old_guard, new_guard, 1)
        ts_path.write_text(ts_text, encoding="utf-8")
    elif new_guard not in ts_text:
        raise SystemExit("Expected task_search.js local-model guard pattern not found")

    # 6. EDAM-GAP-01: Add explicit CC BY-SA 4.0 EDAM carve-out to LICENSE-CONTENT.md
    lic_path = ROOT / "LICENSE-CONTENT.md"
    lic_text = lic_path.read_text(encoding="utf-8")
    if "CC BY-SA 4.0" not in lic_text:
        marker = "Maintenance and build software are separately licensed under the MIT License in `LICENSE-CODE`."
        if marker not in lic_text:
            raise SystemExit("Expected MIT marker not found in LICENSE-CONTENT.md")
        lic_text = lic_text.replace(marker, EDAM_CARVEOUT + "\n\n" + marker, 1)
        lic_path.write_text(lic_text, encoding="utf-8")

    # 7. Update resource_metadata.json with exact derived counts (no preview wording!)
    added_count = len(payload["additions_ids"])
    reverified_count = len(payload["fully_reverified_retained_ids"])
    targeted_count = len(payload["targeted_update_retained_ids"])
    deprecated_added_count = len(payload["deprecated_additions"])
    verified_on_date = sum(1 for r in final_rows if r["verified"] == date)
    if verified_on_date != added_count + reverified_count:
        raise SystemExit(
            f"Verified-date count mismatch: {verified_on_date} != {added_count} + {reverified_count}"
        )

    meta_path = ROOT / "resource_metadata.json"
    meta = read_json(meta_path)
    meta.update(
        resource_version=version,
        modified=date,
        evidence_review_date=date,
        baseline_commit=baseline_commit,
        baseline_commit_url=meta["repository"].rstrip("/") + "/commit/" + baseline_commit,
        release_ref=None,
        evidence_statement=(
            f"Release {version}. The latest catalogue review was on 30 December 2026. "
            f"Of {len(final_rows)} records, {verified_on_date} carry that verification date "
            f"({added_count} newly added and {reverified_count} fully re-verified retained records), "
            f"{targeted_count} retained records received targeted publication, revision, or redirect "
            f"updates while keeping their earlier verification dates, and {deprecated_added_count} "
            f"exact duplicate was retired with a stable-ID tombstone. The original evidence dates "
            f"remain visible on individual records."
        ),
    )
    write_json(meta_path, meta)

    cats = Counter(r["category"] for r in final_rows)
    acc = Counter(r["access"] for r in final_rows)
    print(
        f"Applied {date} ({version} draft): {len(final_rows)} active records "
        f"(+{added_count} added, {reverified_count} re-verified, {targeted_count} targeted updates, "
        f"-{deprecated_added_count} deprecated -> {len(tombstones)} tombstones); "
        f"verified={date}: {verified_on_date}"
    )
    print("Categories:", dict(cats))
    print("Access:", dict(acc))


if __name__ == "__main__":
    main()
