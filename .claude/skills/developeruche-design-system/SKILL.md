---
name: developeruche-design-system
description: Design system for the Developer Uche brand (developeruche.github.io) — navy ink on vellum off-white, plus a "dark paper" dark theme; VT323 pixel display, Source Serif 4 reading text, IBM Plex Mono meta. Load when building UI, styling pages, or theming CSS in this brand.
---

# Developer Uche Design System

**Source of truth (December 2026 refresh):** the live site's
`assets/css/tokens.css` and `assets/css/site.css`. The `tokens.css`,
`DESIGN.md`, `components.md` and `design-system.html` files in this folder
describe the earlier all-caps "terminal" version; where they disagree with the
rules below, **the rules below win**.

## Identity in one line
An engineer who writes papers: a pixel wordmark (terminal) set against a book
serif (scholarship), with mono only for the machine-ish bits (dates, tags, code).

## Core rules
- **Palette.** Light: vellum `#F3F4F0` page, `#FBFBF9` surfaces, navy ink
  `#0B1A2E`, navy accent `#1B3A6B`, muted `#4E5A6D`, rules `#D3D8DF`.
  Dark ("dark paper", follows the OS, header toggle overrides): `#1B1915` page,
  cream ink `#ECE5D5`, dusty slate accent `#8E9BAF`. No new hues.
- **Three type roles, strictly.**
  - VT323 (pixel): wordmark, page titles, home section titles. Nothing else —
    never post titles, card titles or body text.
  - Source Serif 4: everything people read — bios, excerpts, post and card
    titles (600 weight, sentence case), article bodies (18px / 1.7).
  - IBM Plex Mono: dates, tags, counts, nav, buttons, code, small uppercase
    labels (12px, 0.08em tracking).
- **Body is 17px, sentence case.** Never set reading text in all caps or below 16px.
- **Structure must be true.** Labels and numbers state real facts (a date, a
  count like "All 31 posts →", a type like "Note"). No decorative numbering
  (01/02/03) unless the content is an actual sequence.
- **Flat and ruled.** Hairline rules (1px) and a heavier ink rule under section
  titles. Cards: 6px radius, border only, border darkens on hover — no lift,
  no shadow.
- **Buttons.** Squared (4px), mono 13px, min 40px tall. One filled primary per
  view; other actions are outlined or plain underlined text links.
- **Tags** are plain lowercase mono text separated by middots, not chips.

## Do not reintroduce (these read as template / AI-generated)
- `//` code-comment prefixes on labels, headings or messages.
- Gradient-filled text or gradient buttons; text-shadow "glows".
- Masked blueprint-grid page backgrounds.
- Fade/slide-in-on-scroll for every section; shimmer placeholders.
- Pill buttons in rows of four with ↗ on each; arrows on every footer link.
- Repeating the author's name as metadata on his own site.

## Motion and accessibility
Color/border transitions only (150–200ms). Respect `prefers-reduced-motion`.
Keep visible focus rings (2px accent, 3px offset). Text contrast ≥ 4.5:1 in
both themes; tap targets ≥ 40px on phones.

## Files
- `assets/css/tokens.css`, `assets/css/site.css` (site root) — current system.
- `tokens.css`, `DESIGN.md`, `components.md`, `design-system.html` — earlier
  version, kept for reference only.
