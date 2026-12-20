# Autonomous Science Agents reader review · 19 December 2026

**Historical preview.** The [20 December access review](2026-12-20-access-review.md) supersedes the Science Sandboxes alert and the link results below.

OpenAI Codex prepared this interface candidate from commit `216a39ab24a9efedf9d081ef5c14127e9a91ef37`. This note records local checks. It grants no publication approval.

## What changes for a reader

The 697 entries comprise 518 research systems and 179 benchmarks, evaluation tools and lists. The interface distinguishes exact names, aliases and IDs from mentions in other records. A short title before a parenthetical description is a search hint. It does not become an alias. When titles overlap, as with ArIA and ARIA, the reader offers another named record. It checks all six retired IDs and follows the one recorded replacement only when the reader chooses it.

Eleven example sets now select the IDs behind all the names they display. Elicit has no corresponding record or alias in this snapshot, so the literature example lists only the indexed systems. These examples carry no ranking. Search, filters and record expansion run in the browser. A record link carries only its stable ID.

The top-level autonomy filter uses the highest level reported for each record. Of the 75 records ending in A5, 43 list A5 alone and 32 give a range. Six of the first group and ten of the second are paper-only. The label describes a reported physical feedback loop. It does not establish practical availability or independence from human approvals.

Ten benchmark links point to specific entries in the [Life Science Benchmarks directory](https://michalie.github.io/life-science-benchmarks/). Each entry shares a project or publication address with its counterpart in the [public directory data](https://michalie.github.io/life-science-benchmarks/index.json). LAB-Bench identifies the same preprint, with the directory pinning version 3. The link to the Risk Atlas points to a general reporting risk. It makes no claim that the system committed that error. No companion page was edited.

## Access and source checks

**The live-link gate fails for one record.** The two historical GitHub addresses for Science Sandboxes returned HTTP 404 in the audit and on recheck. The public repository API also returned 404. This does not distinguish a private repository from a moved or deleted one. The reader keeps the paper available and presents both old addresses as historical text. It sets this entry aside under **Check access**, giving 369 displayed open-source records against 370 in the data. A later editorial review must resolve the record's access, licence and source links. See the [18 December changelog](../CHANGELOG.md) and [reader annotations](../reader_links.json).

The link audit covered 3,640 occurrences and 2,149 distinct addresses. It reported 2,117 reachable, 28 restricted, two server errors and two missing addresses. A separate public recheck received HTTP 200 from three of the restricted addresses. Twenty-one returned 403, one redirected without a usable result and three returned non-authoritative responses. These 25 remain inconclusive. An HTTP response alone cannot establish the validity of a claim or a licence.

The two repeated server failures were the Bolzano web platform and a Europe PMC full-text endpoint for Google AI Co-Scientist. The other project or article links remain available in their records. One AutoMat dataset link redirects to another hosting account. The interface marks these three observations separately from access labels. OPERA retains a dated editorial note because the December repository correction relates to a later paper version than the description.

## Verification and boundary

- Both HTML copies embed the same 697 canonical records and the retired ID register. The SHA-256 of both the canonical and distributed `agents_final.json` is `620bcdef552cb65686cfc343ff122a146a8a32794244c34adfb42c4bafdc742a`.
- The deterministic build, preview validator, strict structural validator, schema and immutability checks, 56 Python tests and seven synthetic maintenance scenarios passed. The separate live-link verdict above remains a failure.
- The [browser checks](../maintenance/check_reader.cjs) covered local files and a local HTTP server in Chromium, Firefox and WebKit. Each run checked 1,699 IDs, names and aliases, 95 short titles including five with multiple interpretations, 232 filter combinations, 11 tasks, four sort controls, 697 expanded records, 697 direct links, six retired IDs and 20 layout widths. The browser test blocked external requests and logged none during these interactions.
- Additional checks covered mobile touch, the no-JavaScript fallback, visible navigation targets, keyboard focus and the two HTML locations. Automated accessibility checks found no violations in seven states at two widths. Additional checks at both ends of the background gradient passed. Actual devices and assistive technologies still need human judgement.
- Review [test instructions](../maintenance/README.md#checking-the-interactive-reader) and the [December evidence audit](DISCOVERY_AUDIT_2026-12-04.md) separately. This interface review did not execute the indexed systems, repeat scientific or licence review, change any catalogue label, redate evidence or create a release. The reader retains the existing v2.5.2 dataset reference.
