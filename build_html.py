#!/usr/bin/env python3
"""Build a self-contained reader over the versioned Autonomous Science Agents data.

Usage: python3 build_html.py [agents_final.json] [docs/index.html]
The page, search and direct links work from a file and on GitHub Pages.
"""
from collections import Counter
from datetime import date
import html
import json
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit

from fair_metadata import (
    build_jsonld,
    fair_head,
    load_resource_metadata,
    publish_fair_artifacts,
)

ROOT = Path(__file__).resolve().parent
CATEGORIES = {
    "crossdomain": "Cross-domain",
    "biology": "Biology & medicine",
    "chemistry": "Chemistry & materials",
    "physics": "Physics, astronomy & engineering",
    "benchmark": "Benchmarks & lists",
}
ACCESS = {
    "open-source": "Open source",
    "source-available": "Source available",
    "open-data": "Open data",
    "platform": "Platform / API",
    "lab-gated": "Lab-gated",
    "paper-only": "Paper-only",
    "list": "List",
    "check": "Check access",
}
LEVELS = {
    "A1": "A1 Assistant",
    "A2": "A2 Tool agent",
    "A3": "A3 Workflow agent",
    "A4": "A4 In silico",
    "A5": "Can reach A5",
    "B": "B Benchmark / list",
}


def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def script_json(value):
    """Keep record text inside its non-executable JSON element."""
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")


def upper_level(label):
    if label == "B":
        return label
    if not re.fullmatch(r"A[1-5](?:-A[1-5])?", label):
        raise ValueError(f"Unknown autonomy label {label!r}")
    ends = label.split("-")
    if len(ends) > 1 and ends[0] >= ends[1]:
        raise ValueError(f"Invalid autonomy range {label!r}")
    return ends[-1]


def record_urls(row):
    urls = set(row["sources"])
    urls.update(link["url"] for group in ("repo_links", "paper_links") for link in row[group])
    if row.get("access_evidence"):
        urls.add(row["access_evidence"]["source_url"])
    return urls


def reader_data(rows, retired, links):
    """Validate reader-only labels and navigation against the current snapshot."""
    if set(links) != {"tasks", "routes", "alerts", "notes", "source_notes"}:
        raise ValueError("Check reader configuration keys")
    records = {row["id"]: row for row in rows}
    prior = {row["id"] for row in retired}
    if len(records) != len(rows) or len(prior) != len(retired) or prior & records.keys():
        raise ValueError("Check repeated or conflicting record IDs")
    for item in retired:
        if item["replacement_id"] is not None and item["replacement_id"] not in records:
            raise ValueError(f"Unknown replacement for {item['id']}")
    for row in rows:
        key = row["id"]
        level = upper_level(row["autonomy"])
        if not re.fullmatch(r"asa-[a-z0-9]+(?:-[a-z0-9]+)*", key):
            raise ValueError(f"Invalid record ID {key}")
        if (row["category"] not in CATEGORIES or (row["category"] == "benchmark") != (level == "B")
                or row["access"] not in ACCESS or row["access"] == "check"):
            raise ValueError(f"Review catalogue labels for {key}")
        for address in record_urls(row):
            url = urlsplit(address)
            if url.scheme not in ("https", "http") or not url.netloc:
                raise ValueError(f"Expected an HTTP or HTTPS address for {key}")

    labels = set()
    for task in links["tasks"]:
        ids, label = task["ids"], task["label"].strip()
        if (not label or label in labels or not ids or len(ids) != len(set(ids))
                or not set(ids) <= records.keys()):
            raise ValueError(f"Check the example set for {label!r}")
        labels.add(label)
    unknown = set().union(*(links[k] for k in ("routes", "alerts", "notes", "source_notes"))) - records.keys()
    if unknown:
        raise ValueError(f"Review stale reader entries {sorted(unknown)}")
    for key, route in links["routes"].items():
        url = urlsplit(route["url"])
        if (not route["label"].strip() or url.scheme != "https"
                or url.netloc != "michalie.github.io" or url.query):
            raise ValueError(f"Check collection URL for {key}")
        if url.path == "/life-science-benchmarks/index.html":
            if (records[key]["category"] != "benchmark"
                    or route.get("shared_source") not in record_urls(records[key])
                    or not re.fullmatch("item-[a-z0-9-]+", url.fragment)):
                raise ValueError(f"Review benchmark evidence and anchor for {key}")
        elif url.path != "/agent-risk-atlas/" or not re.fullmatch("[A-Z][0-9]+", url.fragment):
            raise ValueError(f"Review companion address for {key}")

    for key, alert in links["alerts"].items():
        row = records[key]
        urls = set(alert["unavailable"])
        if (row["access"] != alert["listed"] or not alert["text"].strip() or not urls
                or not urls <= record_urls(row)
                or date.fromisoformat(alert["checked"]) < date.fromisoformat(
                    max(row["verified"], row.get("date_modified", "")))):
            raise ValueError(f"Review the access alert for {key}")
    for key, note in links["source_notes"].items():
        row = records[key]
        if (note["source"] not in row["sources"] or not note["text"].strip()
                or date.fromisoformat(note["checked"]) < date.fromisoformat(
                    max(row["verified"], row.get("date_modified", "")))):
            raise ValueError(f"Review the source note for {key}")
    for key, note in links["notes"].items():
        row = records[key]
        if (note["modified"] != row.get("date_modified") or not note["text"].strip()
                or row["verified"] >= note["modified"]):
            raise ValueError(f"Review the dated note for {key}")

    return {
        "rows": rows, "retired": retired, **links,
        "categories": CATEGORIES, "access": ACCESS, "levels": LEVELS,
    }


def counts(rows, alerts):
    lab = [r for r in rows if upper_level(r["autonomy"]) == "A5"]
    exact = sum(r["autonomy"] == "A5" for r in lab)
    benchmarks = sum(r["category"] == "benchmark" for r in rows)
    listed = sum(r["access"] == "open-source" for r in rows)
    excluded = sum(r["access"] == "open-source" and r["id"] in alerts for r in rows)
    return {
        "TOTAL": len(rows), "SYSTEMS": len(rows) - benchmarks, "BENCHMARKS": benchmarks,
        "ALL_A5": len(lab), "A5_ONLY": exact, "A5_RANGE": len(lab) - exact,
        "A5_PAPER": sum(r["access"] == "paper-only" for r in lab),
        "LISTED": listed, "EXCLUDED": excluded, "OPEN": listed - excluded,
    }


def access_summary(totals, alerts):
    message = f"The catalogue lists {totals['LISTED']} records as open source."
    if totals["EXCLUDED"]:
        message += (f" The reader shows {totals['OPEN']} after setting aside "
                    f"{totals['EXCLUDED']} for an access check.")
    if alerts:
        message += " Select <strong>Check access</strong> to see dated alerts."
    return message


def build(source, target):
    rows = read_json(source)
    resource = load_resource_metadata()
    catalogue = build_jsonld(resource, str(source), len(rows))
    content = reader_data(rows, read_json(ROOT / "deprecated_ids.json"),
                          read_json(ROOT / "reader_links.json"))
    logo = (ROOT / "assets/elixir-cz-logo.svg").read_text(encoding="utf-8")
    totals = counts(rows, content["alerts"])
    fields = {
        **{k: str(v) for k, v in totals.items()},
        "ACCESS_SUMMARY": access_summary(totals, content["alerts"]),
        "FAIR_HEAD": fair_head(resource, catalogue),
        "ELIXIRSVG": logo.split("?>", 1)[-1],
        "VERSION": html.escape(resource["resource_version"]),
        "MODIFIED": html.escape(resource["modified"]),
        "EVIDENCE": html.escape(resource["evidence_statement"]),
        "READER_STYLE": (ROOT / "index_reader.css").read_text(encoding="utf-8"),
        "READER_DATA": script_json(content),
        "SEARCH_TERMS": script_json(read_json(ROOT / "search_terms.json")),
        "TASK_SCRIPT": (ROOT / "task_search.js").read_text(encoding="utf-8"),
        "READER_SCRIPT": (ROOT / "index_reader.js").read_text(encoding="utf-8"),
    }
    template = (ROOT / "index_reader.html").read_text(encoding="utf-8")
    body = re.sub(r"__([A-Z0-9_]+)__", lambda m: fields[m[1]], template)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(body, encoding="utf-8")
    publish_fair_artifacts(resource, catalogue, data_path=str(source), output_path=str(target))
    print(f"Wrote {target} ({len(rows)} records, {len(content['alerts'])} access alerts)")
    print("Categories:", dict(Counter(r["category"] for r in rows)))


if __name__ == "__main__":
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else Path("agents_final.json"),
          Path(sys.argv[2]) if len(sys.argv) > 2 else Path("autonomous_stem_agents_wiki.html"))
