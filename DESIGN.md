# Design System — tutphong.com

> Structured following the [Awesome DESIGN.md](https://github.com/VoltAgent/awesome-design-md) specification.
> Source of truth in code: `src/styles/tokens.css`, `src/styles/global.css`, `src/layouts/Base.astro`, and core layout components (`Hero.astro`, `SideNav.astro`, `StickyNav.astro`, `ShowcaseProject.astro`, `CaseStudyReaders.astro`).

---

## 1. Visual Theme & Atmosphere

**Editorial Warm-Monochrome Portfolio.** `tutphong.com` pairs a tactile warm-cream paper canvas (`#fbf5eb`) and subtle dot-grid hero surface with near-black typographic ink (`#171514`) and soft squircle containers — keeping the UI chrome strictly monochrome so vibrant 3D, motion, key visual, and illustration case studies own 100% of the color.

- **Mood:** Calm, curated, studio-grade, craft-focused — lets vibrant 3D, motion, key visual, and illustration case studies carry the visual weight without UI chrome competing for attention.
- **Density:** Generous whitespace with gallery-style framing (`max-width: 1024px` reading/media column inside a `256px` left sidebar layout on desktop).
- **Theme parity:** Light-first default (`#fbf5eb` / `#171514`) with a smooth radial View Transition toggle into warm charcoal dark mode (`#242424` / `#fbf5eb`).
- **Bilingual parity:** Seamless EN / TH toggle (`data-lang="en" | "th"`) using Space Grotesk + Plus Jakarta Sans paired with IBM Plex Sans Thai so Thai and Latin copy share identical visual rhythm.

---

## 2. Color Palette & Roles

### Brand & Accent (Pure Monochrome UI)
| Role | Token | Light Hex | Dark Hex | Usage |
| :--- | :--- | :--- | :--- | :--- |
| Primary Accent (indicators/hovers) | `--c-accent` | `#171514` | `#fbf5eb` | Active sidebar bounce dot, hover link states, scroll cue arrow, reader accents |
| Primary Accent Fill (button hover) | `--c-accent-fill` | `#332f2b` | `#e3dace` | Subtle tonal shift on hover for solid primary CTAs paired with `--c-bg` text |
| Semantic Error State | `--c-danger` | `#c41e1e` | `#d52321` | Strictly reserved for error feedback (e.g., clipboard copy failure with `#ffffff` text) |
| Legacy Hero Crimson | `--c-hero` | `#ff2b2b` | `#ff2b2b` | Legacy fixed token retained for parked components only (not used in active chrome) |

### Surfaces & Borders
| Role | Token | Light Hex | Dark Hex | Usage |
| :--- | :--- | :--- | :--- | :--- |
| Canvas Background | `--c-bg` | `#fbf5eb` | `#242424` | Page background, sticky topbar, sidebar base |
| Raised Surface | `--c-bg-raised` | `#ffffff` | `#2d2d2d` | Elevated controls, pills, surface language switcher |
| Hairline Divider | `--c-line` | `#e4ddd2` | `rgb(251 245 235 / 0.12)` | Subtle borders, topbar bottom rule, metadata dividers |
| Placeholder / Media Stage | `--c-ph-a` / `--c-ph-b` | `#f0e9dd` / `#e9e0d3` | `#2b2b2b` / `#313131` | Loading states, subtle card surfaces |

### Text & Ink
| Role | Token | Light Hex | Dark Hex | Usage |
| :--- | :--- | :--- | :--- | :--- |
| Primary Ink | `--c-fg` | `#171514` | `#fbf5eb` | Wordmark, headings, primary buttons (inverted), active nav labels |
| Soft Running Copy | `--c-fg-soft` | `#3b3732` | `#d6d0c6` | Paragraphs, case study narratives, secondary copy |
| Muted Metadata | `--c-muted` | `#6b655e` | `#9e988e` | Labels (`TAGS`, `YEAR`, `ROLE`), inactive nav items, icon buttons, footer |

### Elevation Shadows
| Role | Token | Light | Dark |
| :--- | :--- | :--- | :--- |
| Strong Shadow | `--c-shadow` | `rgb(40 20 10 / 0.22)` | `rgb(0 0 0 / 0.55)` |
| Soft Shadow | `--c-shadow-soft` | `rgb(40 20 10 / 0.14)` | `rgb(0 0 0 / 0.35)` |

---

## 3. Typography Rules

### Font Families
- **Display / Headings / Wordmark (`--f-display`, `--f-heading`):** `'Space Grotesk', 'IBM Plex Sans Thai', system-ui, sans-serif`
  - Wordmark `tutphong`: Bold `700`, lowercase, `letter-spacing: -0.03em`, `line-height: 1`.
- **Body / UI / Navigation (`--f-body`, `--f-nav`):** `'Plus Jakarta Sans', 'IBM Plex Sans Thai', system-ui, -apple-system, 'Segoe UI', sans-serif` (inherited explicitly by `button, input, select, textarea`).
- **Monospace Utility (Language badge `EN` / `TH`):** `700 11px / 1 ui-monospace, 'SFMono-Regular', 'Cascadia Mono', Menlo, monospace` (`letter-spacing: 0.03em`).

### Type Scale
| Token | Value | Role |
| :--- | :--- | :--- |
| `--fs-0` | `0.875rem` (14px) | Nav items, metadata, footer, captions |
| `--fs-1` | `1rem` (16px) | Base body copy (`line-height: 1.6`) |
| `--fs-2` | `1.125rem` (18px) | Lead paragraphs, card subheads |
| `--fs-3` | `clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem)` | Section subtitles |
| `--fs-4` | `clamp(2rem, 1.4rem + 3vw, 3.5rem)` | Project titles (`line-height: 0.96`, `letter-spacing: -0.025em`) |
| `--fs-5` | `clamp(1.875rem, 0.55rem + 7.1vw, 6rem)` | Display / section titles |

### Typographic Principles
- Tight negative tracking (`-0.025em` to `-0.03em`) on Space Grotesk display headlines; never apply tight tracking to Thai script body copy.
- Single semantic `<h1>` per page (`Hey, I’m Tutphong.` on homepage; dialog case studies use `<h2 class="cs-h1">`).
- Centered, regular-weight editorial figcaptions (`18px` gap below media) in Case Study Readers.
- Use `text-wrap: balance` on centered hero subcopy on mobile/tablet.

---

## 4. Component Stylings

### Navigation
- **Desktop (`>= 1200px`) — `SideNav.astro`:** Fixed `256px` left sidebar (`z-index: 45`), hidden over Hero and revealed across Work/Experience/Contact. Features `tutphong` wordmark at top, BounceSidebar with `6px` crimson indicator dot (`--c-accent`) and auto-expanding Work sub-list, and bottom utility row (Email, LinkedIn, Behance, circular `EN/TH`, circular Theme toggle at `34px`).
- **Tablet & Mobile (`< 1200px`) — `StickyNav.astro`:** Unified `54px` opaque topbar (`background: var(--c-bg)`, `1px solid var(--c-line)` bottom rule) showing full lowercase **`tutphong`** wordmark on the left (no abbreviated `"t"`), clean empty center, and `44×44px` hit-area (`34px` visual circle via `5px` `background-clip: content-box`) circular `EN/TH` + Theme toggle buttons on the right.
- **Hero Topbar (`Hero.astro`):** Full-width header with lowercase `tutphong` wordmark on the left and `[EN | TH]` pill + Theme toggle on the right (`>= 1200px`); below `1200px`, matches `StickyNav` height (`54px`), padding, and circular controls pixel-for-pixel.

### Buttons & Interactive Controls
- **Primary Pill CTA (`.hc-pill.is-primary`, `.wr-cta`):** Full pill (`border-radius: 999px`), `min-height: 44px`, solid `--c-fg` background with `--c-bg` text (`View Work ↓` on Hero, `Explore Work →` on cards); hover shifts tonally to `--c-accent-fill` (`#332f2b` light / `#e3dace` dark) with `--c-bg` text and `-1px` vertical lift.
- **Secondary Pill CTA (`.hc-pill`):** Soft tonal fill (`color-mix(in srgb, var(--c-fg) 6%, var(--c-bg))`), `min-height: 44px`, `--c-fg-soft` text (`Contact` beside `View Work ↓` on Hero).
- **Circular Utility Buttons (`.sn-ico-btn`, `.cs-ico-btn`, `.hero-ico-btn`):** `44×44px` tap target with `5px` padding + `background-clip: content-box` creating a crisp `34px` circular fill (`color-mix(in srgb, var(--c-fg) 6%, transparent)` idle, `12%` hover, `scale(0.94)` active).
- **Focus Ring (`--focus`):** Dual-ring high-contrast outline (`0 0 0 3px var(--c-bg), 0 0 0 6px var(--c-fg)`).

### Showcase Cards & Case Study Readers
- **Homepage Project Cards (`ShowcaseProject.astro`):** Soft card surface with `32px` squircle outer corners (locked via `data-home-radius="32" data-home-squircle="on"`), `16:9` desktop media (`4:3` on mobile `<= 760px`) with subtle GPU scroll parallax (`0.38×`), clean metadata stack (`ROLE`, `TAGS`, `YEAR`), and `Explore Work →` pill CTA.
- **Case Study Reader (`CaseStudyReaders.astro`):** Full-viewport `<dialog>` sliding smoothly via Web Animations API (`640ms` desktop / `580ms` mobile, `cubic-bezier(0.4, 0, 0.2, 1)`), clean `.cs-topbar` (`← All work` left, circular `EN/TH` + Theme right), `864px` editorial header/prose column + `1024px` gallery media column, `12px` squircle media corners, `8px` grid gaps, click-to-FLIP Lightbox zoom, and Prev/Next project footer.

---

## 5. Layout Principles

- **Core Tokens:** `--max-w: 1280px`, `--gutter: 40px` (`20px` below `640px`), `--gap: 16px` (`12px` below `640px`), `--section-y: clamp(72px, 10vw, 140px)`.
- **Desktop Offset:** `--sidebar-w: 256px` applied to `.with-sidebar` at `min-width: 1200px`.
- **Hero Stage:** `100svh` centered dot-grid (`24px × 24px` radial dots at `13%` ink) with 3D pointer-tilting `4:5` portrait card beside concise intro copy (`min-width: 860px` two-column; centered stack below `860px`).
- **Scroll Behavior:** Brisk smooth-scroll inertia (`lerp: 0.21`) + progressive `data-reveal` fade/slide entrances, fully disabled under `prefers-reduced-motion: reduce`.

---

## 6. Shapes, Depth & Elevation

- **Corner Language:** Progressive `corner-shape: squircle` where supported, with clean rounded fallbacks:
  - Homepage outer cards: `32px` (clamped down to `22px` on mobile)
  - Homepage inner media: `16px`–`24px` (`14px` on mobile)
  - Case study media & tiles: `12px`
  - Pills, tags, utility buttons, scrollbar thumb: `999px`
- **Depth Philosophy:** Flat editorial separation using hairline borders (`--c-line`) and subtle tonal fills (`4%`–`12%` `color-mix`) instead of heavy drop shadows. Reserve soft shadows (`--c-shadow-soft`) strictly for tactile hero objects (3D portrait card, lightboxes).

---

## 7. Do's and Don'ts

### Do
- Keep the chrome monochrome warm-paper (`#fbf5eb` / `#171514` or `#242424` / `#fbf5eb`) so portfolio artwork provides the color.
- Maintain `>= 44×44px` interactive tap targets on all buttons, links, and toggles.
- Use `assetUrl()` from `src/lib/media.ts` for all media/icon paths so subpath deployments (GitHub Pages) never break.
- Provide matching bilingual copy (`data-lang-text="en"` and `data-lang-text="th"`) for all editorial prose and UI labels.
- Respect `prefers-reduced-motion: reduce` on all transitions, parallax, and view transitions.

### Don't
- Don't introduce generic AI-slop styling (purple/cyan neon gradients, glowing orbs, decorative gradient text, emoji prefixes on UI labels, or heavy drop-shadow glassmorphism cards).
- Don't abbreviate the `tutphong` wordmark to `"t"` in the topbar; always show the full lowercase `tutphong` wordmark.
- Don't add decorative chromatic UI accents to active chrome — keep the site monochrome so portfolio artwork owns the color, reserving `--c-danger` strictly for error feedback.
- Don't expose internal project notes, pricing, or unapproved client drafts in public case study copy.

---

## 8. Responsive Behavior

| Breakpoint | Layout & Navigation Behavior |
| :--- | :--- |
| `>= 1200px` (Desktop) | `SideNav` (`256px`) visible past Hero; `StickyNav` hidden; `Hero` topbar uses `[EN \| TH]` pill + theme toggle; 2-column showcase cards and 5-column storyboard grids. |
| `761px – 1199px` (Tablet) | `SideNav` hidden; unified `StickyNav` (`tutphong` left, circular `EN/TH` + theme right) matches `Hero` topbar; fluid `clamp(15px, 2.5vw, 27px)` horizontal inset; cards stack cleanly with symmetric padding. |
| `<= 760px` (Mobile) | Same unified `StickyNav` (zero layout jump across `760px`), `4:3` showcase media (`14px` radius), `12px` outer gutter, `2`-column storyboard strips, `1`-column media duos. |
| `<= 859px` (Hero Stack) | Hero portrait card and intro copy stack and center horizontally (`max-width: 420px`). |

---

## 9. Agent Prompt Guide

Quick reference when asking an AI agent to build or refine pages/components in this repo:

- **Palette cheat sheet:** Light ground `#fbf5eb`, raised `#ffffff`, divider `#e4ddd2`, primary ink / accent `#171514`, hover fill `#332f2b`, soft copy `#3b3732`, muted `#6b655e`. Dark ground `#242424`, raised `#2d2d2d`, primary ink / accent `#fbf5eb`, hover fill `#e3dace`, muted `#9e988e`. Semantic error only: `--c-danger` (`#c41e1e` light / `#d52321` dark).
- **Fonts:** Space Grotesk (display/headings, `-0.03em` tracking) + Plus Jakarta Sans (UI/body) + IBM Plex Sans Thai (Thai fallback).
- **Example prompt:**
  > *"Follow `DESIGN.md` to build a new section/component for `tutphong.com`: use existing monochrome CSS custom properties from `src/styles/tokens.css`, 32px squircle outer / 12px inner radii, warm paper light + charcoal dark parity, bilingual EN/TH copy via `data-lang-text`, `>= 44px` touch targets, and zero decorative accent colors or heavy shadows."*
