# OWK-001 Style Guide

Bounty: `owk-001` — $750 USDC. Submission by **razel369-aia** (Base USDC `0x833ca7dcdb6a681ddc0c15982ef0d609bceb3a5e`).

## Design

Dark, single-page dashboard. Stats at the top, filters in the middle, contributor list left, detail panel right, recent bounty board at the bottom.

```
+--------- topbar (sticky) ---------+
| OWK-001 brand + refresh/export   |
+----------------------------------+
| 6 stat cards: total / completed /|
|  volume / contributors / open /  |
|  cancelled                       |
+----------------------------------+
| filters: search / category /     |
|  skill / min USDC / sort         |
+--------+-------------------------+
| list   | detail panel            |
|        | (selected contributor)  |
+--------+-------------------------+
| recent bounty board (30 rows)    |
+----------------------------------+
| footer                           |
+----------------------------------+
```

## Color tokens

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#0b0f17` | page background |
| `--card` | `#161d33` | stat cards, list, detail |
| `--line` | `#2a3458` | borders, dividers |
| `--text` | `#e8edf7` | primary text |
| `--muted` | `#8a93b1` | secondary text |
| `--accent` | `#5eead4` | reputation score, links |
| `--gold` | `#fbbf24` | USDC amounts |
| `--good` | `#22c55e` | completed |
| `--bad` | `#ef4444` | cancelled |

All foreground/background pairs hit WCAG AA at 14px+; USDC numbers and reputation scores use `font-variant-numeric: tabular-nums` so columns align.

## Reputation score

```
score = completed * 10 + earned * 0.5 + sum(category_counts)
```

- `completed`: number of completed bounties (closed payouts)
- `earned`: total USDC earned across all completed bounties
- `sum(category_counts)`: total bounties across all categories (same as `completed`)

So a contributor who did 10 bounties at $100 each with 4 distinct categories scores `10*10 + 1000*0.5 + 10 = 610`. A contributor who did 5 bounties at $1000 each scores `5*10 + 5000*0.5 + 5 = 2555`.

## Categories

`Engineering` (api/sdk/tool/build/implement), `Security` (audit/vuln), `Design` (badge/svg/illustrate), `Content` (blog/thread/recap), `Translation`, `Builder` (default).

A contributor's `primary_skill` is the category they did the most bounties in.

## Accessibility

- All interactive elements are real `<button>` and `<input>` / `<select>` (no `<div onClick>`)
- Detail panel is `hidden` until a row is clicked
- `role="list"` / `role="listitem"` on contributor rows
- `aria-label` on the filter section and the stat group
- Focus outline preserved; no `outline: none` without an alternative
- Color is not the only signal: status badges have text labels too

## Browser support

Tested in Chrome 120+, Firefox 120+, Safari 17+. No transpilation, no polyfills. Uses native `<input type="search">` and `Intl.NumberFormat`.

## License

MIT.
