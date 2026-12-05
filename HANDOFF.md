# HANDOFF — Portfolio Progress & Cross-Chat Sync

> **For remote agents / other chats:** Always run `git pull --rebase origin main` and read this file before editing. After pushing meaningful changes to `main`, update the **Recent Progress** and **Project Status** sections below so other chats stay in sync.

_Last updated: 2026-12-03 · Branch: `main` · Backup snapshot: `backup/2026-12-02` · Live URL: https://tutphongmun-wq.github.io/landing-page-portfolio/_

---

## 1. Architecture & Site Rules (Current Decisions)

- **Stack:** Astro static site (`npm run build`), deployed via GitHub Pages (`.github/workflows/deploy-pages.yml`).
- **Asset pipeline:** Optimized `.webp` + `.avif` live in `public/media/` with dimensions indexed in `src/data/media-manifest.json`. `assets-src/` is git-ignored; when adding new images directly, generate `800px` + `min(1600, width)` WebP/AVIF into `public/media/` and merge into `src/data/media-manifest.json` (sorted). Also keep `src/data/projects.ts` and `src/data/layouts.ts` in sync (build validates every project image is placed in `layouts.ts`).
- **Favicon:** `public/favicon.svg` — exact lowercase `'t'` vector glyph extracted from `Space Grotesk Bold 700` (matching the `tutphong` brand logo) in white `#FFFFFF` on a `#000000` circle.
- **Navigation Motion (RareUI BounceSidebar):**
  - Both the **main homepage SideNav** (`src/components/SideNav.astro`) and **all 7 case study sidebars** (`src/components/CaseStudyReaders.astro`) use RareUI's `BounceSidebar` powered by `motion`'s `animate()` + `arc({ strength: Math.min(0.8, 14 / distance), direction: delta > 0 ? 'ccw' : 'cw' })` (`duration: 0.25`, `ease: 'easeOut'`).
  - Active sidebar items use `font-weight: 600` (2 levels bolder than `400`).
- **Two Case Study Templates** (`src/data/caseStudies.ts` + `src/components/CaseStudyReaders.astro`):
  1. **Group 1 — Gallery / Visual-First (`galleryOnly: true`)**
     - Projects: `03 Thumbnails & Posters`, `04 Article Visuals`, `05 Infographic`
     - Structure: `Cover → Title + Subtitle + Meta → Artwork Gallery immediately → Tools & Software + Prev/Next`
     - **No** `overviewParagraphs`, **no** `Concept / Challenge`, **no** `Outcome`. Sidebar TOC shows only `Overview` + gallery sections.
  2. **Group 2 — Full Case Study (System / Brand / Product)**
     - Projects: `01 K2O`, `02 Startup Standup`, `06 16 Personalities`, `07 Sybil Husky`
     - Structure: `Cover → Title + Subtitle + Meta → Concept (prose only, no callout boxes) → Project Sections → Outcome → Tools & Software + Prev/Next`
     - **No** duplicate `overviewParagraphs` below Meta and **no** redundant 2-column Concept callout boxes.
     - Heading standardized to **`Concept`** (replacing `The challenge`).

---

## 2. Active Live Design Tuners (In-Review Preview Controls)

The user is currently A/B testing layout tokens live on the deployed site before locking final defaults:
- **Homepage SideNav (`SideNav.astro` + `ShowcaseProject.astro`):**
  - `Scroll Weight`: `Light / Studio / Heavy / Off` + `Magnet: ON/OFF`
  - `Card Radius`: `4 / 12 / 20 / 32 / 40` (concentric `outer = inner + 12px`: `16/4`, `24/12`, `32/20`, `44/32`, `52/40`; default `12`)
  - `Squircle`: `ON / OFF` (`corner-shape: squircle` on `.wr-wrap`, `.wr-media`, Bento & Triptych cards; default `ON`)
- **Inside Case Studies (`CaseStudyReaders.astro` — synced across all 7 dialogs):**
  - `Content Width`: `Opt 2` (default — flush-left `864px` grid with `720px` prose) / `Opt 3` (`720px` centered headings & prose) / `Orig` (`720px` centered left-aligned)
  - `Image Radius`: `4px / 12px / 20px` (default `12px`) — covers all images, palettes, poster decks, character cards, `ImageCompare` (`.cmp`), videos, 3D, map, and browser frames
  - `Grid Gap`: `4px / 8px / 16px` (default `16px`) — covers all galleries, mockups, palettes, and character grids
  - `Sheet Radius`: `0px / 24px / 38px` (default `38px`) — controls `.cs-pane` left corner
  - `Squircle`: `ON / OFF` (default `ON`) — controls `corner-shape: squircle` across `.cs-pane` and all project media/cards

---

## 3. Project Status (All 7 Projects)

| # | Slug / URL Hash | Display Name | Group | Status & Latest Notes |
| :-: | :--- | :--- | :---: | :--- |
| **01** | `k2o` (`#project-k2o`) | K2O Songkran Music Festival *(sidenav: `K2O Festival`)* | Group 2 | `01-k2o-bg-wide` featured cover; `Concept` heading (no callouts, no duplicate overview); 3D GLB logo, Plan B OOH motion, Merch, Interactive Festival Map. |
| **02** | `startup-standup` (`#project-startup-standup`) | Startup Standup Comedy | Group 2 | Updated Thai/EN narrative copy (visual direction + Key Visual → posters/banners/standees/motion); `Concept` heading; dark-mode palette white stroke fixed. |
| **03** | `thumbnails-posters` (`#project-thumbnails-posters`) | Thumbnails & Posters | Group 1 (`galleryOnly`) | Updated Option 2 storytelling & composition copy (MollageBKK / Netflix Thailand); YouTube links on cards & Lightbox. |
| **04** | `visual-content` (`#project-visual-content`) | **Article Visuals** *(renamed from Visual Content)* | Group 1 (`galleryOnly`) | Unified 3-col 1:1 grid of all **19 Enter to Start article posters** (no IG mockups); updated `Social Media Design` category & "Why Collage" copy. |
| **05** | `infographic` (`#project-infographic`) | Infographic | Group 1 (`galleryOnly`) | Unified 3-col 4:5 grid of all **8 Enter to Start infographics**; updated beginner-friendly finance/crypto copy. |
| **06** | `16-personalities` (`#project-16-personalities`) | 16 Personalities Book Design | Group 2 | Tight 2-line subtitle + 1-paragraph AR interactive `Concept` (no callouts); fixed `#16-personalities` SideNav scroll bug (`getElementById`); dark-mode palette stroke fixed. |
| **07** | `sybil-husky` (`#project-sybil-husky`) | Sybil Husky | Group 2 | `Concept` heading (no callouts); `ImageCompare` Day/Night synced with `Image Radius` & `Squircle`; stacked character artworks + `mockup group-2.png`; live Next.js preview toggle. |

---

## 4. Recent Progress Log (`main`)

- **`2026-12-04`**
  - Removed the 16-spread matrix figure (`06-16p-all-pages`) from `16 Personalities` (`spreads` section) in `caseStudies.ts`.
  - Temporarily removed **Selected Experiments** (`<SideWorks />`) from `index.astro` and `SideNav.astro` (component file `src/components/SideWorks.astro` is preserved in the repo for future reuse).
- **`2026-12-03`**
  - Added smooth floating hover lift on gallery cards for Projects `03`, `04`, `05` (`CaseStudyReaders.astro`) and simplified `16 Personalities` flipbook dock to top pager only (`BookFlipbook.astro`).
  - Resized homepage `Explore project →` CTA button to `224×61px` (`20px` Space Grotesk).
  - Switched **main homepage SideNav** (`SideNav.astro`) from dashed Hook Sidebar to RareUI `BounceSidebar` (`motion` `arc()`) matching the inner project sidebars.
  - Expanded homepage `Card Radius` switcher to `4 / 12 / 20 / 32 / 40` (`ShowcaseProject.astro`) + added homepage `Squircle: ON / OFF` toggle.
  - Applied RareUI `BounceSidebar` to **all 7 case study sidebars** (`CaseStudyReaders.astro`) with `font-weight: 600` on active TOC item.
  - Removed bright white border stroke on Color Palette cards in Dark Mode (`Palette.astro`).
  - Added synced case study preview tuners (`Content Width`, `Image Radius`, `Grid Gap`, `Sheet Radius`, `Squircle`) covering all media/cards including `ImageCompare` (`.cmp`).
- **`2026-12-02`**
  - Replaced `public/favicon.svg` with white lowercase Space Grotesk 700 `'t'` on black circle; fixed `#16-personalities` SideNav scroll in `ScrollSnap.astro`.
  - Updated copy across `02 Startup Standup`, `03 Thumbnails & Posters`, `04 Article Visuals`, `05 Infographic`, `06 16 Personalities`; removed redundant Concept callouts on `01/06/07` and duplicate overview paragraphs across Group 2.
  - Split case studies into Group 1 (`galleryOnly`) and Group 2 (`Concept`-led); renamed Project 04 to **Article Visuals** with all 19 ETS posters; created `backup/2026-12-02` branch & tag.

---

## 5. Parked / Archived Features (Ready to Reuse)

- **Selected Experiments (`src/components/SideWorks.astro`)** — 2×2 surface card grid + floating blur detail modal (`#experiments`) for 3D & side experiments (Refractive Glass Emblem, Kinetic Display Motion, Soft Fur & Clay Lettering, Chrome Ribbon WebGL Lab).
  - **How to restore:** Re-import `SideWorks` and add `<SideWorks />` between `#work` and `<Experience />` in `src/pages/index.astro`, and add the `#experiments` link back into `src/components/SideNav.astro`.

---

## 6. Workflow Checklist for Every Chat

1. Before starting: `git pull --rebase origin main` and read `HANDOFF.md`.
2. Before pushing: run `npm run build` (and `npm run assets:check` if media changed).
3. Update `HANDOFF.md` if you change site structure, project names, or add major features/assets.
4. Push cleanly to `main` (if rejected due to another chat's push, `git pull --rebase origin main`, re-run `npm run build`, then `git push origin main`).
