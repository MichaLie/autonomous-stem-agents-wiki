"""Offline checks for the catalogue reader and its source annotations."""
from copy import deepcopy
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from build_html import access_summary, counts, read_json, reader_data, script_json, upper_level  # noqa: E402


class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.hrefs = []
        self.data = []
        self.collect = False

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            self.ids.append(values["id"])
        if tag == "a":
            self.hrefs.append(values["href"])
        if tag == "script" and values.get("id") == "catalogue-data":
            self.collect = values.get("type") == "application/json"

    def handle_data(self, value):
        if self.collect:
            self.data.append(value)

    def handle_endtag(self, tag):
        if tag == "script":
            self.collect = False


class TestReader(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = read_json(ROOT / "agents_final.json")
        cls.retired = read_json(ROOT / "deprecated_ids.json")
        cls.links = read_json(ROOT / "reader_links.json")
        cls.body = (ROOT / "docs/index.html").read_text(encoding="utf-8")
        cls.doc = Document()
        cls.doc.feed(cls.body)
        cls.doc.close()

    def test_published_data_is_canonical(self):
        for name in ("agents_final.json", "deprecated_ids.json", "schema.json", "llms.txt", "metadata.jsonld"):
            self.assertEqual((ROOT / name).read_bytes(), (ROOT / "docs" / name).read_bytes(), name)
        self.assertEqual((ROOT / "autonomous_stem_agents_wiki.html").read_bytes(),
                         (ROOT / "docs/index.html").read_bytes())

    def test_embedded_data_includes_every_record_and_annotation(self):
        data = json.loads("".join(self.doc.data))
        self.assertEqual(data, reader_data(self.rows, self.retired, self.links))
        self.assertEqual(data["rows"], self.rows)
        self.assertEqual(data["retired"], self.retired)
        self.assertNotRegex(self.body, r"__(?:READER|CAT|FAIR|ELIXIR|A5)[A-Z0-9_]*__")

    def test_supporting_files_work_in_both_locations(self):
        self.assertEqual(len(set(self.doc.ids)), len(self.doc.ids))
        for href in self.doc.hrefs:
            if href.startswith("#"):
                self.assertIn(href[1:], self.doc.ids)
            elif not href.startswith("https://"):
                for parent in (ROOT, ROOT / "docs"):
                    self.assertTrue((parent / href).is_file(), href)
        for folder in (ROOT, ROOT / "docs"):
            self.assertTrue((folder / "assets/fonts/SourceSans3-Variable.ttf").is_file())

    def test_local_script_and_json_safety(self):
        value = {"text": "</script> & <b> __READER_DATA__ \u2028 〈Example〉"}
        embedded = script_json(value)
        self.assertNotIn("<", embedded)
        self.assertEqual(json.loads(embedded), value)
        script = (ROOT / "index_reader.js").read_text(encoding="utf-8")
        self.assertIsNone(re.search(r"\b(?:fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage)\b", script))

    def test_counts_respect_ranges_and_alerts(self):
        data = counts(self.rows, self.links["alerts"])
        self.assertEqual(data["SYSTEMS"] + data["BENCHMARKS"], len(self.rows))
        self.assertEqual(data["BENCHMARKS"], sum(r["autonomy"] == "B" for r in self.rows))
        self.assertEqual(data["ALL_A5"], data["A5_ONLY"] + data["A5_RANGE"])
        self.assertEqual(data["A5_ONLY"], sum(r["autonomy"] == "A5" for r in self.rows))
        self.assertEqual(data["A5_RANGE"], sum(r["autonomy"].endswith("-A5") for r in self.rows))
        self.assertEqual(data["A5_PAPER"], sum("A5" in r["autonomy"] and r["access"] == "paper-only"
                                              for r in self.rows))
        self.assertEqual(data["OPEN"], sum(r["access"] == "open-source" and r["id"] not in self.links["alerts"]
                                          for r in self.rows))
        self.assertEqual(data["LISTED"], data["OPEN"] + data["EXCLUDED"])

    def test_access_guide_only_invites_real_filters(self):
        totals = {"LISTED": 3, "OPEN": 3, "EXCLUDED": 0}
        self.assertNotIn("Check access", access_summary(totals, {}))
        self.assertNotIn("setting aside", access_summary(totals, {}))
        self.assertIn("Check access", access_summary(totals, {"asa-example": {}}))
        flagged = {**totals, "EXCLUDED": 1, "OPEN": 2}
        self.assertIn("shows 2", access_summary(flagged, {"asa-example": {}}))

    def test_invalid_level_never_defaults_to_a_workflow_agent(self):
        for value in ("A5-A2", "A6", "B-A4", "A2-A2", "", "Unknown"):
            with self.subTest(value=value), self.assertRaises(ValueError):
                upper_level(value)
        self.assertEqual(upper_level("A3-A5"), "A5")
        self.assertEqual(upper_level("B"), "B")

    def test_ids_do_not_collide_with_retired_records(self):
        with self.assertRaises(ValueError):
            reader_data(self.rows, self.retired + [dict(id=self.rows[0]["id"])], self.links)
        with self.assertRaises(ValueError):
            reader_data(self.rows + [self.rows[0]], self.retired, self.links)
        with self.assertRaises(ValueError):
            reader_data(self.rows, [dict(id="asa-old", replacement_id="asa-missing")], self.links)

    def test_invalid_shortcut_fails_the_build(self):
        for ids in ([], ["asa-unknown-example"], [self.rows[0]["id"]] * 2):
            links = deepcopy(self.links)
            links["tasks"][0]["ids"] = ids
            with self.assertRaises(ValueError):
                reader_data(self.rows, self.retired, links)

    def test_unrelated_or_untrusted_routes_rejected(self):
        key = next(k for k, v in self.links["routes"].items() if "shared_source" in v)
        for change in ({"shared_source":"https://example.org/other"},
                       {"url":"https://michalie.github.io.example.org/index.html#item-fake"},
                       {"url":"https://michalie.github.io/life-science-benchmarks/"}):
            links = deepcopy(self.links)
            links["routes"][key].update(change)
            with self.assertRaises(ValueError):
                reader_data(self.rows, self.retired, links)

    def test_old_alert_cannot_hide_new_access(self):
        alert = {"listed": "check", "checked":"2000-01-01", "text":"Example",
                 "unavailable":["https://example.org/no-longer-cited"]}
        links = deepcopy(self.links)
        links["alerts"][self.rows[0]["id"]] = alert
        with self.assertRaises(ValueError):
            reader_data(self.rows, self.retired, links)

    def test_source_notes_require_a_cited_url(self):
        links = deepcopy(self.links)
        links["source_notes"][self.rows[0]["id"]] = {
            "checked": "2026-01-01", "text": "Test", "source": "https://example.org/other"
        }
        with self.assertRaises(ValueError):
            reader_data(self.rows, self.retired, links)

    def test_stale_entries_and_unexpected_keys_are_rejected(self):
        for group in ("notes", "alerts", "source_notes", "routes"):
            links = deepcopy(self.links)
            links[group]["asa-missing"] = {}
            with self.subTest(group=group), self.assertRaises(ValueError):
                reader_data(self.rows, self.retired, links)
        with self.assertRaises(ValueError):
            reader_data(self.rows, self.retired, {**self.links, "rows":[]})

    def test_unsafe_record_link_is_rejected(self):
        row = deepcopy(self.rows[0])
        row["sources"].append("data:text/plain,example")
        with self.assertRaises(ValueError):
            reader_data([row] + self.rows[1:], self.retired, self.links)


if __name__ == "__main__":
    unittest.main()
