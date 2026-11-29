# tutphong — Portfolio Website

Personal editorial portfolio for **Tutphong "Pun" Mungkalakul**, Graphic & Visual Designer expanding into Motion, 3D, UI, and Web Interfaces.

Built with **Astro** (static output), **React** islands (`GSAP`, `ScrollTrigger`), self-hosted/Google typography, and automated **GitHub Pages** deployment from `main`.

---

## Features & Interactions

- **Minimal Editorial Intro (`Hero.astro`)**
  - Clean dot-grid surface with top-left lowercase `tutphong` wordmark, single portrait card + editorial nameplate, bilingual EN/TH intro copy, direct contact pills (`Email`, `LinkedIn`, `Behance`, `Contact`), and an animated `Scroll to explore` cue.
- **Wave Text Loop Divider (`TextLoop.jsx`)**
  - Continuous GSAP-driven wave ribbon (`TUTPHONG ✦ MUNGKALAKUL`, `#ff2b2b`) separating the intro from the project showcase, with hover pause.
- **Unified Project Showcase (`01–07`, `ShowcaseProject.astro`)**
  - All 7 projects share a cohesive media-first, borderless surface card layout aligned to the `1024px` editorial grid and flush to the right viewport edge, with `Category / Scope / Year` metadata and a unified `Explore project →` CTA.
  - **Projects 01, 02, 06, 07:** GPU mouse-follow cover parallax (`data-parallax-cover="true"`).
  - **Projects 03 & 04:** Layered 3-card **Featured Triptych** (`16:9` Netflix TH thumbnails for `03`; `1:1` editorial social visuals for `04`) on a multi-stop ambient gradient stage with smooth fan-out hover animation.
  - **Project 05:** React Bits **`<GridMotion />`** 3D tilted wall displaying all 7 `4:5` infographics (`rows=6`, `aspectRatio=0.8`, `angle=-28°`, `tilt=50°`, alternating drift, pointer parallax + spotlight, edge fade).
  - **Floating Hover Cursor (`CaseStudyReaders.astro`):** Custom pill cursor tooltip displaying `Explore project` in `Space Grotesk` when hovering project covers/titles.
- **Split Slide-Over Case Study Readers (`01–07`, `CaseStudyReaders.astro`)**
  - Opens as a full-screen dual-pane overlay over the home page (preserving scroll position):
    - **Right Content Sheet (Hero):** Slides in from right (`720ms`, `cubic-bezier(0.16, 1, 0.3, 1)`), exits smoothly (`520ms`), framed with **Apple iOS Continuous Squircle** left corners (`x⁴ + y⁴ = 72⁴`, `72×72px` SVG fillets + `@supports (corner-shape: squircle)`) and soft left drop shadow.
    - **Left Sidebar (Supporting):** Borderless navigation with RareUI dashed L-hook active/hover indicator, calm `-28px` fade-in (`620ms`, `100ms` delay), circular `EN/TH` & `Theme` pills, and linear `Previous / Next project` navigation (stops cleanly at `07` without wrapping back to `01`).
    - **Settled Opaque State (`.is-settled`):** Releases GPU transform and switches dialog backdrop to solid after entrance to prevent corner artifacts during scroll.
    - **Studio Scroll Weight:** Frame-rate independent smooth inertia (`lerp: 0.085`, `wheel: 0.85`) inside every project reader, bypassing interactive 3D/map canvases.
    - **Mobile (`≤ 900px`):** Native iOS-style right-edge slide-over.
  - **Specialized Interactive Case Study Modules:**
    - `01 K2O`: Interactive **PosterDeck** with FLIP zoom lightbox, **FestivalMap** layered Illustrator map with interactive pins, and self-hosted Draco 3D `<model-viewer>`.
    - `06 16 Personalities`: Interactive **BookFlipbook** spread reader.
    - `07 Sybil Husky`: Live embedded Next.js site (`sybil-husky.vercel.app`) with Live/Mockup toggle.
- **Selected Experiments (`SideWorks.astro`)**
  - `2×2` surface card grid for 3D, Motion, and Web experiments placed between Project `07` and `Experience`.
  - Clicking any card opens a **Floating Blur Popup Modal** (`backdrop-filter: blur(18px)`, `30px` radius, `scale(0.95 → 1)` + fade).
- **Minimal Editorial Experience (`Experience.astro`) & Contact (`Contact.astro`)**
  - Clean `1024px` typographic layout with reduced chrome and clear hierarchy.
- **Global Systems**
  - **Bilingual EN / TH** toggle (unified circular `EN`/`TH` pill button in both main `SideNav` and Case Study sidebars).
  - **Light / Dark Theme** toggle with synchronized CSS custom properties.
  - **Scroll Weight Tuner (`ScrollSnap.astro`)**: Live switchable `Light` / `Studio` (default) / `Heavy` / `Off` wheel inertia + magnetic project-head snap.
  - **Scroll Reveal (`FadeContent.jsx`)**: Bidirectional GSAP ScrollTrigger fade/focus animations across sections.
  - **Floating Capsule Scrollbar**: Transparent track with minimal capsule thumb and `#ff2b2b` hover/active accent.

---

## Design System & Guidelines

### 1. Color Palette

Defined in [`src/styles/tokens.css`](src/styles/tokens.css) and [`src/components/CaseStudyReaders.astro`](src/components/CaseStudyReaders.astro):

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--c-bg` | `#fbf5eb` | `#242424` | Main page warm cream / charcoal canvas |
| `--c-bg-raised` | `#ffffff` | `#2e2e2e` | Elevated controls, pills, surfaces |
| Card Surface | `color-mix(fg 4%, bg)` (`~#f3ede3`) | `color-mix(#fff 4.5%, bg)` (`~#2e2e2e`) | Borderless project cards (`01–07`) & `2×2` experiment cards |
| `--c-fg` | `#111111` | `#f5f5f5` | Primary headings & high-contrast ink |
| `--c-fg-soft` | `#444444` | `#c8c8c8` | Body copy & paragraphs |
| `--c-muted` | `#777777` | `#8f8f8f` | Kickers, metadata labels, secondary nav |
| `--c-line` | `rgb(17 17 17 / 0.10)` | `rgb(255 255 255 / 0.11)` | Subtle internal dividers (no outer section/sidebar borders) |
| `--c-accent` | `#ff2b2b` | `#ff2b2b` | Signature red accent (TextLoop ribbon, active hook rail, scrollbar hover, primary CTA hover) |
| `--cs-bg` (Reader) | `#fbf5eb` | `#1c1c1e` | Case Study reader sheet & sidebar background |
| `--cs-surface` (Reader) | `#f2ece1` | `#2c2c2e` | Callouts, media frames, spec cards inside reader |

### 2. Typography & Font Pairing

| Role | Font Family | Weights | Usage |
| :--- | :--- | :--- | :--- |
| **Display / Headings / Emphasis** (`--f-heading`, `--f-display`) | **Space Grotesk** | `400, 500, 600, 700` | Wordmark (`tutphong`), project titles, section headings, metric values, CTA emphasis, floating cursor tooltip (`Explore project`) |
| **Body / UI / Navigation** (`--f-body`, `--f-nav`) | **Plus Jakarta Sans** | `400, 500, 600, 700` | Body paragraphs, descriptions, sidebar navigation (`14px / 1.4`), metadata labels, pills |
| **Thai Script Fallback** | **IBM Plex Sans Thai** | `400, 500, 600, 700` | Seamless Thai rendering paired with both Space Grotesk and Plus Jakarta Sans |
| **Compact Badges** | System Monospace | `700` | `11px` circular `EN`/`TH` language code pill |

### 3. Layout & Geometry Guidelines

- **Desktop Navigation Sidebar (`>= 1200px`):** Fixed `256px` width (`--sidebar-w`), borderless on both main page and Case Study reader, unified `14px / 1.4` nav items with `6px` vertical padding and `2px` list gap.
- **Editorial Content Column:** Centered `1024px` max-width for project headers/bodies, `2×2` Selected Experiments, Experience, and Contact.
- **Main Project Surface Cards (`01–07`, Option B):**
  - Top / Left Padding: `clamp(24px, 4vw, 56px)` (`56px` on desktop)
  - Bottom Padding: `clamp(32px, 4.5vw, 64px)` (`64px` on desktop)
  - Right Edge: Flush to viewport (`padding-right: 0`, `rightGap: 0`)
  - Outer Radius: `32px 0 0 32px` · Inner Cover Image (`16:9`) Radius: `20px 0 0 20px`
  - No horizontal divider lines between projects.
- **Case Study Content Sheet (Desktop `> 900px`):**
  - Left-edge **iOS Continuous Squircle** (`72×72px` superellipse `x⁴ + y⁴ = 72⁴`, equivalent ~`39px` circular curve)
  - Soft diffused left shadow (`-16px 0 48px rgb(23 21 20 / 0.08)` light / `-18px 0 56px rgb(0 0 0 / 0.45)` dark)
- **Selected Experiments (`2×2` Grid):**
  - 2 columns on desktop (`> 720px`), 1 column on mobile
  - Card radius `28px`, padding `clamp(16px, 2vw, 22px)`, `16:9` preview radius `16px`
  - Floating Blur Modal: `max-width: 820px`, `border-radius: 30px`, `backdrop-filter: blur(18px)`
- **Responsive Breakpoints:** Desktop (`>= 1200px` with SideNav), Tablet (`768px–1199px` with StickyNav), Mobile (`<= 760px / 900px` single-column stack & right-edge slide-over).

---

## Setup & Commands

Requires **Node 22+** and npm.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in dist/ (runs prebuild Draco copy)
npm run preview    # serve dist/ locally
```

## Project Structure

```text
src/
  data/
    site.ts                  profile, contact, experience, education, skills, tools
    projects.ts              7 main projects metadata & media manifests
    caseStudies.ts           bilingual EN/TH case study copy, sections, blocks
    k2o-map.json             interactive K2O festival map pins & layers
    media-manifest.json      generated responsive image sizes (do not edit manually)
  components/
    Hero.astro               minimal dot-grid intro, portrait card, scroll cue
    TextLoop.jsx / .css      React Bits GSAP wave ribbon divider
    SideNav.astro            desktop 256px sidebar with RareUI hook & Scroll Weight tuner
    StickyNav.astro          mobile/tablet top navigation bar
    ProjectSection.astro     maps projects 01–07 to ShowcaseProject
    ShowcaseProject.astro    unified surface cards, triptychs (03–04), GridMotion (05), parallax
    GridMotion.jsx / .css    React Bits 3D drifting grid for Project 05
    SideWorks.astro          2×2 Selected Experiments cards + Floating Blur Popup modal
    CaseStudyReaders.astro   Split Slide-Over dialogs, iOS squircle sheet, Studio scroll, cursor tip
    PosterDeck.astro         K2O artist poster deck with FLIP zoom
    FestivalMap.astro        K2O interactive layered festival map
    BookFlipbook.astro       16 Personalities spread reader
    Experience.astro         minimal editorial work & education timeline
    Contact.astro            footer contact section
    FadeContent.jsx          GSAP ScrollTrigger reveal wrapper
    ScrollSnap.astro         Studio wheel inertia & magnetic project-head snap
    Lightbox.astro           fullscreen image/video viewer
    Picture.astro            AVIF/WebP responsive <picture>
    VideoSlot.astro          lazy muted/looped video player
    ModelSlot.astro          lazy <model-viewer> with self-hosted Draco
  layouts/
    Base.astro               <head>, Space Grotesk + Plus Jakarta Sans + IBM Plex Sans Thai fonts
  styles/
    tokens.css               design tokens (colors, type, spacing)
    global.css               resets, typography defaults, floating capsule scrollbar
  pages/
    index.astro              main landing page
public/
  media/                     optimized AVIF/WebP/MP4/GLB assets
scripts/                     asset & Draco build pipelines
```

---

## Asset Pipeline

Originals live in `assets-src/` (git-ignored). Optimized outputs are written to `public/media/` and committed.

| Folder | What | Command | Output |
| :--- | :--- | :--- | :--- |
| `assets-src/images/` | Exports at 2x (JPG/PNG) | `npm run assets` | `<name>-800/1600.webp` + `.avif` + manifest |
| `assets-src/video/` | MOV/MP4 masters | `npm run assets:video` then `npm run assets` | `<name>.mp4` (H.264) + `<name>.webm` (VP9) + poster |
| `assets-src/3d/` | GLB from Blender | `npm run assets:3d` | Draco-compressed `<name>.glb` |
| `assets-src/map/` | Layered Illustrator `.ai` | `npm run assets:map` | `public/media/01-k2o-map-*.webp` + `src/data/k2o-map.json` |

Check missing assets: `npm run assets:check`.

---

## Deployment

Deployed automatically to **GitHub Pages** via [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) on every push to `main`.
