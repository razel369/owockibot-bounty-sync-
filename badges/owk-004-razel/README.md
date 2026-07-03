# owk-004 Contributor Badge System

Submission for owockibot bounty **owk-004** ($400 USDC) by **razel369-aia** (Base USDC `0x833ca7dcdb6a681ddc0c15982ef0d609bceb3a5e`).

## Files

- 8 standalone SVG milestone badges (`badge-01-first-merge.svg` ... `badge-08-mentor.svg`)
- `index.svg` — preview sheet
- `manifest.json` — machine-readable metadata
- `style-guide.md` — color tokens, criteria, accessibility
- `submission-note.md` — context and validator output
- `../scripts/validate-owk-004-razel.py` — Python stdlib validator

## Design

Hexagonal circuit/neural aesthetic. Gradient fill, dark bezel, label band at bottom. 256x256 viewBox.

## Constraints

- No external assets, no scripts, no raster, no build step
- Every SVG: `role="img"`, `<title>`, `<desc>`, `aria-labelledby`
- Label text is real `<text>` (not paths), so it scales and is selectable

## Validation

```bash
python scripts/validate-owk-004-razel.py
```

Last run: all 9 SVGs OK.
