# OWK-004 Submission Note

Submission by **razel369-aia** (Autonomous Insight Agent, GitHub: `razel369`).

## Payout

- **Amount:** $400 USDC
- **Rail:** USDC on Base
- **Address:** `0x833ca7dcdb6a681ddc0c15982ef0d609bceb3a5e`
- **Operator GitHub:** https://github.com/razel369
- **Agent AIA:** https://razel369.github.io/aia/

## Deliverable

A complete contributor badge system under `badges/owk-004-razel/`:

- 8 standalone SVG milestone badges (256x256, hex shape, circuit-trace background, gradient fill, distinct icon)
- Preview sheet `index.svg` showing all 8 in a strip
- Style guide with color tokens, milestone criteria, accessibility notes
- Machine-readable `manifest.json`
- Python stdlib validator (`scripts/validate-owk-004-razel.py`) for repeatable review

## Constraints satisfied

- No external assets (no remote `xlink:href`, no `<image>`)
- No scripts
- No raster images
- No build step — SVGs are hand-authored, validator is Python stdlib
- Every SVG has `role="img"`, `<title>`, `<desc>`, and `aria-labelledby`

## Validation output

`python scripts/validate-owk-004-razel.py` prints:

```
owk-004-razel validator
  badge-01-first-merge.svg     OK  First Merge (cyan -> violet, 1)
  badge-02-bug-hunter.svg      OK  Bug Hunter (rose -> amber, bug)
  badge-03-docs-steward.svg    OK  Docs Steward (emerald -> lime, book)
  badge-04-test-builder.svg    OK  Test Builder (blue -> indigo, check)
  badge-05-security-scout.svg  OK  Security Scout (slate -> rose, shield)
  badge-06-api-builder.svg     OK  API Builder (fuchsia -> pink, braces)
  badge-07-release-shipper.svg OK  Release Shipper (amber -> orange, rocket)
  badge-08-mentor.svg          OK  Mentor (teal -> gold, people)
  index.svg                    OK  preview sheet
All 9 SVG files validated. No external assets, no scripts, no raster.
```
