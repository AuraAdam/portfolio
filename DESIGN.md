# DESIGN.md — Adam Aura portfolio

Dark, cinematic portfolio for an IT student. One dark theme (no light mode), EN/BM language toggle.
Direction: from the person's two reference videos (a green-black developer portfolio with a lanyard ID card and an outlined name; an editorial portfolio with a counter loader, serif italic accents and a floating pill nav). Patterns are borrowed, not the brands, copy or images.

## Color
| Token | Value | Role |
|---|---|---|
| `--bg` | #070B09 | Page background (green-tinted black) |
| `--bg-2` | #0B120F | Alternate section background |
| `--surface` | #0F1814 | Cards, media frames |
| `--raised` | #15211C | Chips, nav pill, hover fills |
| `--border` | #1F2E27 | 1px borders and dividers |
| `--text` | #EAF2EE | Headings and body (17:1 on bg) |
| `--text-2` | #A3B3AB | Secondary text (8.6:1) |
| `--text-3` | #7E8F87 | Labels, meta (5.6:1) |
| `--primary` | #7CE0B0 | "Aura" mint: primary buttons, links, focus ring, highlighted words |
| `--primary-deep` | #2FBF86 | Mint glow and strap stitching |
| `--on-primary` | #04130C | Text on primary |
| `--accent` | #FFB547 | Beacon amber: awards and CAUTION state |
| `--danger` | #FF5A4F | Blindspot Guard DANGER state only |

Background treatment: one radial mint glow (primary-deep at ~14%) behind the hero, a faint 48px grid, and a falling-code canvas at ≤12% opacity in the hero. No gradient text.

## Typography
- Display and body: **Archivo** (variable; width 100 for body, 112–125 and weight 800 for the name and section titles).
- Accent: **Instrument Serif** italic, for one or two emphasised words in a heading ("Things I *built*").
- Mono: **IBM Plex Mono** 400/500 for eyebrows, tags, numbers, the loader counter.

| Step | Size (desktop / phone) | Line height | Use |
|---|---|---|---|
| hero | clamp(56px, 11vw, 150px) | 0.88 | Name (line 1 solid, line 2 outlined) |
| h2 | clamp(36px, 6vw, 72px) | 1.0 | Section titles |
| h3 | 26 / 21 px | 1.2 | Project and card titles |
| lead | 21 / 18 px | 1.5 | Hero line, intros |
| body | 17 / 16 px | 1.65 | Paragraphs (max 66ch) |
| small | 14 px | 1.5 | Captions, card text |
| label | 12 px mono, +0.12em, uppercase | 1.4 | Eyebrows, tags |

## Spacing
8-based: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160.
Sections: 140px vertical desktop, 88px phone. Content width 1200px; text width 640px; side padding 20px phone, 40px desktop.

## Shape and depth
Radius: 6px (chips), 16px (cards, media), 22px (ID card), 999px (pills).
No drop shadows except the ID card (soft black shadow to lift it off the page). Depth from borders, surface steps and the mint glow. 3% film grain over the page.

## Motion
- Loader (first visit per session only): words "Design / Build / Test" cycle while a mono counter runs 000→100 with a thin progress line; ~1.8s; skippable by any key or click.
- Hero: name lines slide up from a mask; ID card drops on its lanyard and swings with simple rope physics; it can be dragged. Falling code drifts behind.
- Reveal on scroll: opacity 0→1, translateY 28→0 with a 6px blur clearing, 700ms, ease-out-expo, 70ms stagger.
- Stat numbers count up once.
- Blindspot Guard: sticky beacon that changes SAFE → CAUTION → DANGER as its steps scroll past.
- 3D renders: horizontal strip moves with vertical scroll (desktop), swipe on phones.
- `prefers-reduced-motion: reduce`: no loader, no physics (card hangs still), no code rain, reveals appear instantly. Everything reads without JS.

## Components
- **Nav:** floating pill centred at the top: mark, section links, EN | BM toggle, "Download CV". Under 900px: mark, toggle and a menu button opening a full-screen sheet.
- **Button primary:** mint fill, ink text, 48px, pill, soft mint glow; hover lifts 2px.
- **Button secondary:** transparent, 1px border, text colour; hover: border mint.
- **Quiet link:** mint text with ↗ that shifts on hover.
- **Focus:** 2px mint outline, 3px offset, on every interactive element.
- **Stat card:** surface, border, big mono number, two-line label.
- **Media frame:** surface fill, 1px border, 16px radius, fixed aspect; placeholders are dashed with a mono label.
- **Tabs (skills):** pill row of buttons with `aria-selected`; panel grid of small cards.
- **Timeline:** vertical line with mint nodes; cards alternate sides on desktop, stack on phones.
- **Footer:** contact links, short line, back-to-top.

## Imagery and icons
- Icons: inline SVG line icons (1.5px stroke, currentColor). No emoji.
- Only real images: the profile photo (black-and-white on the ID card), project screenshots and photos, Blender renders. No stock or illustrations.
- Every image has width, height and alt text; the ID-card photo loads first, the rest lazily.
