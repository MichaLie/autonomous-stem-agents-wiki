#!/usr/bin/env python3
"""Apply the 2.5.1 patch, idempotently: remove three GitHub licence-API links.

Three records added in 2.5.0 cited https://api.github.com/repos/<owner>/<repo>/license
as evidence that the repository has no licence file. That URL returns 404 by
design, so the weekly live-link audit fails on it. Each record already cites the
repository itself, which shows the same absence. The licence statements are
unchanged. Never publishes.
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATE = "2026-12-05"
REMOVE = {
    "asa-hierarchical-agentic-spm-automation": "https://api.github.com/repos/Slautin/SPM_agent_simple/license",
    "asa-oceanmind": "https://api.github.com/repos/YangLabHKUST/OceanMind/license",
    "asa-vision-language-agents-for-optics-laboratories": "https://api.github.com/repos/ryanlopezzzz/vlm_active_perception/license",
}


def main() -> None:
    path = ROOT / "agents_final.json"
    rows = json.loads(path.read_text(encoding="utf-8"))
    seen = set()
    for row in rows:
        url = REMOVE.get(row["id"])
        if not url:
            continue
        seen.add(row["id"])
        if url in row.get("sources", []):
            row["sources"] = [s for s in row["sources"] if s != url]
            row["date_modified"] = DATE
        evidence = row.get("access_evidence") or {}
        if evidence.get("source_url") == url:
            repo = "https://github.com/" + url.split("/repos/", 1)[1].rsplit("/license", 1)[0]
            evidence["source_url"] = repo
            if repo not in row["sources"]:
                row["sources"].append(repo)
            row["date_modified"] = DATE
        if url in json.dumps(row):
            raise SystemExit(f"{row['id']}: licence-API URL still cited outside sources")
    if seen != set(REMOVE):
        raise SystemExit(f"records not found: {sorted(set(REMOVE) - seen)}")
    path.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    meta_path = ROOT / "resource_metadata.json"
    meta = json.loads(meta_path.read_text(encoding="utf-8"))
    meta.update(resource_version="2.5.1", modified=DATE, release_ref=None)
    meta["evidence_statement"] = meta["evidence_statement"].replace("Local 2.5.0 preview", "Local 2.5.1 preview")
    meta_path.write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Applied {DATE} patch: removed {len(REMOVE)} licence-API links; local preview 2.5.1")


if __name__ == "__main__":
    main()
