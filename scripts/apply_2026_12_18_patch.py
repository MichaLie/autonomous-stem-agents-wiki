#!/usr/bin/env python3
"""Apply the 2.5.2 patch, idempotently: replace two links that moved.

The weekly live-link audit of 14 December 2026 reported these as missing; each
was requested again on 18 December 2026 and the replacement was opened then.

- OPERA: github.com/ningxu1995/OPERA returns 404. Version 2 of the paper
  (arXiv:2608.05990v2, 14 December 2026) gives the code location as
  github.com/AGI-2030/OPERA-v1 under the MIT License; that repository is
  public and carries an MIT licence file. The Zenodo archive of the earlier
  repository is unchanged.
- Lila Sciences: lila.ai/lila-catalyst now forwards to the home page. The
  platform-access statement it was cited for is on lila.ai/solutions.

Science Sandboxes is left as it is: github.com/asr2210/science-sandbox returns
404 and no successor was found. It needs an access decision, recorded in the
patch report. No label or note changes; `verified` dates are untouched.
Never publishes.
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATE = "2026-12-18"
OLD_VERSION = "2.5.1"
NEW_VERSION = "2.5.2"
REPLACE = {
    "asa-opera": {
        "https://github.com/ningxu1995/OPERA": "https://github.com/AGI-2030/OPERA-v1",
    },
    "asa-lila-sciences": {
        "https://www.lila.ai/lila-catalyst": "https://www.lila.ai/solutions",
    },
}


def main() -> None:
    path = ROOT / "agents_final.json"
    rows = json.loads(path.read_text(encoding="utf-8"))
    seen = set()
    replaced = 0
    for row in rows:
        mapping = REPLACE.get(row["id"])
        if not mapping:
            continue
        seen.add(row["id"])
        changed = False
        sources = []
        for url in row.get("sources", []):
            new = mapping.get(url, url)
            changed = changed or new != url
            if new not in sources:
                sources.append(new)
        row["sources"] = sources
        for field in ("repo_links", "paper_links"):
            for link in row.get(field, []):
                if link.get("url") in mapping:
                    link["url"] = mapping[link["url"]]
                    changed = True
        if changed:
            row["date_modified"] = DATE
            replaced += 1
        text = json.dumps(row)
        for old in mapping:
            if json.dumps(old) in text:
                raise SystemExit(f"{row['id']}: moved link still cited: {old}")
    if seen != set(REPLACE):
        raise SystemExit(f"records not found: {sorted(set(REPLACE) - seen)}")
    path.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    meta_path = ROOT / "resource_metadata.json"
    meta = json.loads(meta_path.read_text(encoding="utf-8"))
    if meta["resource_version"] == OLD_VERSION:
        meta.update(resource_version=NEW_VERSION, modified=DATE, release_ref=None)
        meta["evidence_statement"] = meta["evidence_statement"].replace(
            f"Local {OLD_VERSION} preview", f"Local {NEW_VERSION} preview"
        )
        meta_path.write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Applied {DATE} patch: {replaced} of {len(REPLACE)} records changed in this run; local preview {NEW_VERSION}")


if __name__ == "__main__":
    main()
