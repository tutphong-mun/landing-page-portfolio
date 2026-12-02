# HANDOFF — Portfolio Progress & Cross-Chat Sync

> **For remote agents / other chats:** Always run `git pull --rebase origin main` and read this file before editing. After pushing meaningful changes to `main`, update the **Recent Progress** and **Project Status** sections below so other chats stay in sync.

_Last updated: 2026-12-02 · Branch: `main` · Live URL: https://tutphongmun-wq.github.io/landing-page-portfolio/_

---

## 1. Architecture & Site Rules (Current Decisions)

- **Stack:** Astro static site (`npm run build`), deployed via GitHub Pages (`.github/workflows/deploy-pages.yml`).
- **Asset pipeline:** Optimized `.webp` + `.avif` live in `public/media/` with dimensions indexed in `src/data/media-manifest.json`. `assets-src/` is git-ignored; when adding new images directly, generate `800px` + `min(1600, width)` WebP/AVIF into `public/media/` and merge into `src/data/media-manifest.json` (sorted). Also keep `src/data/projects.ts` and `src/data/layouts.ts` in sync (build validates every project image is placed in `layouts.ts`).
- **Two Case Study Templates** (`src/data/caseStudies.ts` + `src/components/CaseStudyReaders.astro`):
  1. **Group 1 — Gallery / Visual-First (`galleryOnly: true`)**
     - Projects: `03 Thumbnails & Posters`, `04 Article Visuals`, `05 Infographic`
     - Structure: `Cover → Title + 1-line Subtitle + Meta → Artwork Gallery immediately → Tools & Software + Prev/Next`
     - **No** `overviewParagraphs`, **no** `Concept / Challenge`, **no** `Outcome`. Sidebar TOC shows only `Overview` + gallery sections.
  2. **Group 2 — Full Case Study (System / Brand / Product)**
     - Projects: `01 K2O`, `02 Startup Standup`, `06 16 Personalities`, `07 Sybil Husky`
     - Structure: `Cover → Title + Subtitle + Meta → Concept → Project Sections → Outcome → Tools & Software + Prev/Next`
     - **No** duplicate `overviewParagraphs` below Meta (cleared across all 4 projects so `Concept` starts cleanly right after Meta).
     - Heading standardized to **`Concept`** (replacing `The challenge`).

---

## 2. Project Status (All 7 Projects)

| # | Slug / URL Hash | Display Name | Group | Status & Latest Notes |
| :-: | :--- | :--- | :---: | :--- |
| **01** | `k2o` (`#project-k2o`) | K2O Songkran Music Festival *(sidenav: `K2O Festival`)* | Group 2 | Uses `01-k2o-bg-wide` as main page featured cover; `Concept` heading; includes 3D GLB logo, Plan B OOH motion, Merch, and Interactive Festival Map. |
| **02** | `startup-standup` (`#project-startup-standup`) | Startup Standup Comedy | Group 2 | `Concept` heading; Main poster, Logo & color, Mockups, Stage intro motion. |
| **03** | `thumbnails-posters` (`#project-thumbnails-posters`) | Thumbnails & Posters | Group 1 (`galleryOnly`) | Vertical posters (9:16), Netflix Thailand thumbnails (16:9), Highlight thumbnails (3-col grid) with YouTube links on cards & Lightbox. |
| **04** | `visual-content` (`#project-visual-content`) | **Article Visuals** *(renamed from Visual Content)* | Group 1 (`galleryOnly`) | Unified single 3-column 1:1 grid of all **19 Enter to Start article posters** (from Drive `04_Article Poster`). No IG mockup frames; clean square artwork everywhere (including cover & fan). |
| **05** | `infographic` (`#project-infographic`) | Infographic | Group 1 (`galleryOnly`) | Unified single 3-column 4:5 grid of all **8 Enter to Start infographics** (including Fresh-Graduate Credit Cards). |
| **06** | `16-personalities` (`#project-16-personalities`) | 16 Personalities Book Design | Group 2 | `Concept` heading; Identity & system, 16 animated MBTI characters, Editorial spreads, 60-page Interactive flipbook. |
| **07** | `sybil-husky` (`#project-sybil-husky`) | Sybil Husky | Group 2 | `Concept` heading; Dual Day/Night Arctic world, stacked character artworks + `mockup group-2.png`, Live landing page toggle. |

---

## 3. Recent Progress Log (`main`)

- **`2026-12-02`**
  - Removed duplicate `overviewParagraphs` below Meta across all Group 2 projects (`k2o`, `16-personalities`, `sybil-husky`; `startup-standup` was already empty).
  - Renamed Project 04 from `Visual Content` / `Visual Content Design` → **`Article Visuals`** across homepage, bookshelf spine, and case study reader (URL hash `#project-visual-content` preserved).
  - Split case studies into 2 groups (`galleryOnly: true` for 03/04/05; `Concept`-led full case studies for 01/02/06/07).
  - Rebuilt Project 04 (`visual-content`) with all 19 ETS square article posters in one unified 3-column grid without IG mockup templates.
  - Added Stamp A & Stamp B portrait frames with 3-way frame switcher in Hero (`cdb8c2e`).
  - Refined SideNav active font weight and strokeless footer SVG icon circles (`888b64e`).
  - Added Fresh-Graduate Credit Cards infographic and grouped all 8 infographics into one 3-column grid (`26cdae9`).
  - Renamed K2O side nav label to `K2O Festival` (`6137c34`) and set `01-k2o-bg-wide` as main featured cover (`1c7c453`).
  - Updated Sybil Husky with `mockup group-2.png` and zero-gap stacked character artworks (`aa6e9bf`, `aa64613`).
  - Added YouTube links to Netflix Thailand thumbnails, Melo Movie, and Ice Word-Game Shorts (`50fd1e3`, `289e4c4`, `12175a8`).

---

## 4. Workflow Checklist for Every Chat

1. Before starting: `git pull --rebase origin main` and read `HANDOFF.md`.
2. Before pushing: run `npm run build` (and `npm run assets:check` if media changed).
3. Update `HANDOFF.md` if you change site structure, project names, or add major features/assets.
4. Push cleanly to `main` (if rejected due to another chat's push, `git pull --rebase origin main`, re-run `npm run build`, then `git push origin main`).
