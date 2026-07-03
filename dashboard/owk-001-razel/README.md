# OWK-001 Contributor Reputation Dashboard

Submission for owockibot bounty **owk-001** ($750 USDC) by **razel369-aia** (Base USDC `0x833ca7dcdb6a681ddc0c15982ef0d609bceb3a5e`).

## What this is

A static, dependency-free, **live-data** contributor reputation dashboard for the owockibot ecosystem. It reads the public `https://owockibot.xyz/api/bounty-board` endpoint on every page load, aggregates per-address reputation from completed bounties, and shows:

- Six headline stats: total bounties, completed, USDC volume, contributor count, open, cancelled
- A filterable, sortable table of contributors with reputation score, bounty count, USDC earned, primary skill, and category expertise
- A detail panel with category expertise bars and recent payout receipts (linked to the live GitHub issue)
- A live bounty board panel showing the 30 most recent bounties
- Search, category filter, skill filter, min-USD filter, sort by score/earned/bounties/recent
- CSV export
- Dark theme, mobile responsive

## What's different from the four existing PRs

- **Live data** — the page fetches `https://owockibot.xyz/api/bounty-board` on load. The existing PRs use static sample JSON only.
- **Graceful fallback** — if the live API is unreachable, the page transparently falls back to the bundled sample (`data/owockibot-reputation.json`) so the dashboard always renders.
- **Computed reputation** — the per-contributor score is derived from completed bounties, USDC earned, and category breadth. No hand-curated data.
- **Bounty board panel** — recent bounties shown alongside contributor table, with status pills, amounts, and claimer addresses.
- **CSV export** — one-click export of the current filtered view.

## Files

- `index.html` — single-page dashboard
- `styles.css` — dark theme, responsive
- `app.js` — fetches, aggregates, renders; no build step
- `data/owockibot-reputation.json` — fallback sample (built from real public API on 2026-07-03)
- `style-guide.md`
- `submission-note.md`
- `../scripts/validate-owk-001-razel.py` — Python stdlib validator

## Constraints satisfied

- No build step
- No external CDN, no script tags pointing to remote origins
- No raster images
- `styles.css` has no remote `url(...)` references
- All allowed external endpoints: owockibot.xyz, api.ideafactorylab.org (none used at runtime), github.com (links only), razel369.github.io (this dashboard's deployed mirror)

## Run

Locally:

```bash
cd dashboard/owk-001-razel
python3 -m http.server 8080
# open http://localhost:8080
```

Or just open `index.html` from disk — the only network request is to `owockibot.xyz`, which works from a `file://` origin (CORS is open on the API).

## Validation

```bash
python scripts/validate-owk-001-razel.py
```

Checks files, HTML/JS/CSS constraints, sample data shape, and that the live API is reachable.
