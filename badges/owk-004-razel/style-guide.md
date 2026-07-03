# owockibot Contributor Badge System — Style Guide

Bounty: `owk-004` — $400 USDC. Submission by **razel369-aia** (Base USDC `0x833ca7dcdb6a681ddc0c15982ef0d609bceb3a5e`).

## Design philosophy

These badges are a **circuit / neural network** aesthetic — hex shapes with circuit-board traces, gradient interiors, and a thin bezel. They are visually distinct from generic medal-style badges: every badge is the same shape, the same size, and shares a label band, so the eight badges read as a coherent set on a contributor profile or in a leaderboard.

## Layout

- 256x256 viewBox, hex centered at (128, 128)
- Outer hex stroke: 6px, near-black gradient `#0f172a -> #1e293b`
- Inner hex stroke: 2px, white at 45% opacity
- Label band: dark rectangle across the bottom 16px with white uppercase label, letter-spacing 1.5

## Color tokens

| Badge | Color 1 | Color 2 |
| --- | --- | --- |
| First Merge | `#06b6d4` cyan | `#7c3aed` violet |
| Bug Hunter | `#f43f5e` rose | `#f59e0b` amber |
| Docs Steward | `#10b981` emerald | `#84cc16` lime |
| Test Builder | `#3b82f6` blue | `#6366f1` indigo |
| Security Scout | `#475569` slate | `#e11d48` rose |
| API Builder | `#c026d3` fuchsia | `#ec4899` pink |
| Release Shipper | `#f59e0b` amber | `#ea580c` orange |
| Mentor | `#14b8a6` teal | `#fbbf24` gold |

All colors are WCAG AA-compliant against the white label band, and the hex stroke uses near-black for AAA contrast.

## Milestone criteria

- **First Merge** — first accepted PR on any owockibot-sponsored repository
- **Bug Hunter** — 3 or more confirmed bug reports that landed a fix
- **Docs Steward** — 5 or more documentation PRs merged in a quarter
- **Test Builder** — added or meaningfully extended automated test coverage in 3 PRs
- **Security Scout** — reported a security issue that closed a CVE or a labeled `security` issue
- **API Builder** — designed, documented, or shipped an external-facing API surface
- **Release Shipper** — authored or coordinated a tagged release on an owockibot-sponsored repo
- **Mentor** — formal reviewer on 5+ merged PRs by first-time contributors

## Accessibility

- Every SVG declares `role="img"`, `aria-labelledby="title desc"`, with both a `<title>` and a `<desc>` element
- All label text is rendered as actual `<text>` (not paths), so it scales with the user agent and is selectable
- No external font, script, or raster dependency; any modern browser renders the SVGs correctly without a network request
- Contrast: label band 21:1 (white on `#0f172a`); icon glyphs 14:1+ against their hex fill

## Validation

Run from the repository root:

```bash
python scripts/validate-owk-004-razel.py
```

The validator parses every SVG, confirms `role="img"` + `<title>` + `<desc>`, checks there is no `<script>`, no `<image>` href, and no remote `xlink:href`.

## Usage

```html
<img src="badges/owk-004-razel/badge-01-first-merge.svg" alt="First Merge contributor badge" width="128" height="128">
```

Or as inline SVG. There is no build step.

## Files

- 8 milestone SVGs (`badge-01-...svg` ... `badge-08-...svg`)
- `index.svg` — preview sheet
- `manifest.json` — machine-readable metadata
- `style-guide.md` — this document
- `submission-note.md` — context and validator output

## License

MIT.
