# HANDOFF — Portfolio Progress & Cross-Chat Sync

> **For remote agents / other chats:** Always run `git pull --rebase origin main` and read this file before editing. After pushing meaningful changes to `main`, update the **Recent Progress** and **Project Status** sections below so other chats stay in sync.

_Last updated: 2026-12-06 · Branch: `main` · Backup snapshot: `backup/2026-12-02` · Live URL: https://tutphong.com_

---

## 1. Architecture & Site Rules (Current Decisions)

- **Stack & Hosting:** Astro static site (`npm run build`), hosted on **Cloudflare Workers Static Assets** (`wrangler.jsonc` with `"previews": {}`) with custom domains **`https://tutphong.com`** & **`https://www.tutphong.com`** (production on `main`; automatic preview builds on `dev` → `https://dev-landing-page-portfolio.tutphong-mun.workers.dev`), plus GitHub Pages mirror (`.github/workflows/deploy-pages.yml`). GitHub repo: `tutphong-mun/landing-page-portfolio`.
- **Asset pipeline:** Optimized `.webp` + `.avif` live in `public/media/` with dimensions indexed in `src/data/media-manifest.json`. `assets-src/` is git-ignored; when adding new images directly, generate `800px` + `min(1600, width)` WebP/AVIF into `public/media/` and merge into `src/data/media-manifest.json` (sorted). Also keep `src/data/projects.ts` and `src/data/layouts.ts` in sync (build validates every project image is placed in `layouts.ts`).
- **Page Title:** `Tutphong Mungkalakul | Graphic & Visual Designer` (`src/data/site.ts`).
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

## 2. Locked Design Tokens (Finalized 2026-12-05)

Live A/B option tuner panels have been removed from the site UI and the final layout tokens are locked in (all underlying `data-*` CSS hooks remain intact for fast tweaks):
- **Homepage (`Base.astro` + `ScrollSnap.astro` + `ShowcaseProject.astro`):**
  - `Scroll Weight`: **`Light`** (`lerp: 0.14`, `wheel: 1.0`)
  - `Magnet`: **`OFF`** (`magnetEnabled = false`)
  - `Card Radius`: **`0px`** (`data-home-radius="0"` on `<html>` → `--home-outer-r: 0px`, `--home-inner-r: 0px`)
  - `Squircle`: **`OFF`** (`data-home-squircle="off"` on `<html>`)
- **Inside All 7 Case Studies (`CaseStudyReaders.astro`):**
  - `Scroll Weight`: **`Light`** (`lerp: 0.14`, `wheel: 1.0`) across all 7 projects (`01`–`07`)
  - `Content Width`: **`Opt 2`** (`data-content-width="opt2"` — flush-left `864px` grid with `720px` prose measure)
  - `Image Radius`: **`0px`** (`data-media-radius="0"`)
  - `Grid Gap`: **`4px`** (`data-grid-gap="4"`)
  - `Sheet Radius`: **`0px`** (`data-sheet-radius="0"`)
  - `Squircle`: **`OFF`** (`data-squircle="off"`)
  - `Meta Grid`: Editorial 3-column layout with `11px` uppercase label, per-column hairline underline, and `16px` value text (`gap: 36px`, mobile `20px`).

---

## 3. Project Status (All 7 Projects)

| # | Slug / URL Hash | Display Name | Group | Status & Latest Notes |
| :-: | :--- | :--- | :---: | :--- |
| **01** | `k2o` (`#project-k2o`) | K2O Songkran Music Festival *(sidenav: `K2O Festival`)* | Group 2 | `01-k2o-bg-wide` featured cover; `Concept` heading; unified Merch Bento (Option B, hover-only labels, Lightbox `Mockup / Front / Back` print artwork tabs, live 60fps 3D spinning `WristbandStack3D`); 120-frame 24fps alpha 360° Blender turntable (`Turntable360.astro`); Plan B OOH motion; Interactive Festival Map. *(Old WebGL `.glb` viewer parked in Section 5.)* |
| **02** | `startup-standup` (`#project-startup-standup`) | Startup Standup Comedy | Group 2 | Updated Thai/EN narrative copy (visual direction + Key Visual → posters/banners/standees/motion); `Concept` heading; dark-mode palette white stroke fixed. |
| **03** | `thumbnails-posters` (`#project-thumbnails-posters`) | Thumbnails & Posters | Group 1 (`galleryOnly`) | Full-bleed 9:16 posters & 16:9 Netflix Thailand thumbnails with hover-only title + clickable YouTube pill overlay (matching Projects 04 & 05); YouTube links also inside Lightbox. |
| **04** | `visual-content` (`#project-visual-content`) | **Article Visuals** *(renamed from Visual Content)* | Group 1 (`galleryOnly`) | **Editorial Bento + Filter** (`kind: 'bento-gallery'`, 4-col asymmetric 2×2/1×1 with alternating heroes, hover-only captions, bilingual topic filter pills) for all **19 Enter to Start article posters**; updated `Social Media Design` category & "Why Collage" copy. |
| **05** | `infographic` (`#project-infographic`) | Infographic | Group 1 (`galleryOnly`) | **Asymmetric 3-Col Bento + 50/50 Duo** (`kind: 'bento-gallery'`, `layout: 'bento-3-duo'`, `4:5` with hover-only captions) for all **8 Enter to Start infographics**; updated beginner-friendly finance/crypto copy. |
| **06** | `16-personalities` (`#project-16-personalities`) | 16 Personalities Book Design | Group 2 | Tight 2-line subtitle + 1-paragraph AR interactive `Concept` (no callouts); fixed `#16-personalities` SideNav scroll bug (`getElementById`); dark-mode palette stroke fixed; 16-spread matrix removed. |
| **07** | `sybil-husky` (`#project-sybil-husky`) | Sybil Husky | Group 2 | `Concept` heading; `ImageCompare` Day/Night; stacked character artworks (dual-MacBook image removed); tightened EN/TH tiers & landing page copy; live Next.js site framed inside notch-free MacBook Pro 14" mockup with macOS browser top bar (`16:9` exact fit, Overview Mockup toggle removed). |

---

## 4. Recent Progress Log (`main` & `dev`)

- **`2026-12-07` (`dev` branch — preview at `https://dev-landing-page-portfolio.tutphong-mun.workers.dev`)**
  - Created `dev` branch from `main` (`d7af695`) for staging/preview changes before merging to `main`.
  - Added `"previews": {}` to [`wrangler.jsonc`](wrangler.jsonc) (`461001c`) so Cloudflare Workers `npx wrangler preview` builds succeed automatically on non-production branches.
  - Simplified Hero CTA buttons in [`src/components/Hero.astro`](src/components/Hero.astro) (`77ac647`) to keep only the primary **`Contact ↓`** button (pending merge to `main`).
- **`2026-12-06`**
  - Registered **`tutphong.com`** via Cloudflare Registrar, added [`wrangler.jsonc`](wrangler.jsonc) for Cloudflare Workers Static Assets, connected **`tutphong.com`** & **`www.tutphong.com`** to Production (`main`) with automatic Preview builds enabled, and set `astro.config.mjs` default `site` to `https://tutphong.com`.
  - Renamed GitHub account to **`tutphong-mun`** and updated all references (`src/data/site.ts`, `.github/workflows/deploy-pages.yml`, `HANDOFF.md`).
  - Upgraded **01 K2O** 360° turntable to a **120-frame 24fps alpha WebP sequence** (`public/media/k2o-turntable/f000.webp`–`f119.webp`), removed the 1px dark border stroke, and added inverse-smoothstep velocity linearization (`Turntable360.astro`) so rotation loops seamlessly with zero ease pause.
  - Added **Lightbox `Mockup / Front / Back` view tabs** (`Lightbox.astro` `.lb-views`) for all 3 K2O/S2O shirts using rendered `.ai` print artworks (`public/media/01-k2o-art-*`); removed the separate 3×2 print grid so the Merch Bento stays compact.
  - Added live 60fps Three.js **`WristbandStack3D.astro`** in Merch Bento slot 5 using 6 cropped `.ai` wristband textures (`public/media/k2o-wristbands/*`, 124.8 KB total).
  - **5-item portfolio polish pass:**
    1. **Sidebar Auto-Expand / Collapse (`SideNav.astro`):** `Projects` sub-list starts collapsed by default, smoothly expands (`grid-template-rows: 0fr -> 1fr`) when scrolling into `#work`, and collapses back when scrolling past the last project or back to Intro.
    2. **Hero Copy & Typography (`Hero.astro`):** Replaced right-column intro with prominent H1 `"Crafting visuals that hit different."` + paragraph `"Graphic, motion, and web design for festival stages, entertainment, and digital products that refuse to blend in."` (with matching TH).
    3. **Em-dash removal + Copywriting polish (`site.ts`, `projects.ts`, `caseStudies.ts`, `PersonalityCast.astro`, components):** Removed all user-facing `—` site-wide and tightened EN/TH copy to read cleanly and naturally.
    4. **Borderless visual containers (`Hero.astro`, `Palette.astro`, `PersonalityCast.astro`, `ShowcaseProject.astro`, `CaseStudyReaders.astro`, `PosterDeck.astro`, `BookFlipbook.astro`, `Turntable360.astro`, `FestivalMap.astro`, `Lightbox.astro`, etc.):** Removed borders and inset strokes on images, grids, color palettes, character cards, and animation containers, keeping thin hairline dividers exclusively between text, headings, and sections.
- **`2026-12-05`**
  - Replaced **01 K2O** 3D logo video loop with interactive **96-frame linearized 360° turntable** (`src/components/Turntable360.astro`, `public/media/k2o-turntable/f00.webp`–`f95.webp` — removed frozen/glitch/black end frames, `createImageBitmap` off-thread pre-decoding, `22fps` sub-frame crossfade during spin/inertia, crisp single-frame snap on pause/drag, plus play/pause & keyboard controls) and parked the old WebGL `.glb` viewer (`ModelSlot`) in Section 5.
  - Updated **01 K2O / S2O** merchandise assets to high-res WebP/AVIF (`public/media/01-k2o-merch-*`) and unified all 5 items into **Bento Option B** (`k2o-merch-bento`, uncropped `object-fit: contain` with padding and hover-only labels).
  - Framed **07 Sybil Husky** live Next.js site inside a notch-free **MacBook Pro 14"** mockup (`public/images/macbook-pro-14-frame.webp`) with an integrated macOS browser toolbar (`16:9` exact viewport fit), removed Overview Mockup toggle + dual-MacBook figure, and tightened EN/TH copy.
  - Matched homepage sidebar **Projects** heading font to other nav items and bolded it while scrolling through any project (`SideNav.astro`).
  - Rolled out bidirectional scroll fade-in reveal (`[data-cs-reveal]`) across all 7 case studies (`CaseStudyReaders.astro`) and removed `.wr-kicker` above homepage project titles (`ShowcaseProject.astro`).
  - Converted **03 Thumbnails & Posters** gallery cards to full-bleed images with hover-only title & clickable YouTube pill overlay (`CaseStudyReaders.astro`), unifying the visual language across all Group 1 gallery projects (`03`, `04`, `05`).
  - Added reusable `bento-gallery` block (`CaseStudyReaders.astro`, `caseStudies.ts`) supporting `bento-4`, `offset-2`, and `bento-3-duo` layouts with hover-only captions and bilingual topic filter pills.
  - Finalized **04 Article Visuals** to use **Editorial Bento + Filter** (`bento-4` 4-col asymmetric 2×2/1×1) as its primary gallery layout.
  - Finalized **05 Infographic** to use **Asymmetric 3-Col Bento + 50/50 Duo** (`bento-3-duo`, `4:5`, hover-only captions) as its primary gallery layout.
  - **Locked final layout & scroll tokens and removed all live option tuner UI panels** from `SideNav.astro` and `CaseStudyReaders.astro` (homepage: `Light`, `Magnet: OFF`, `Card Radius: 0`, `Squircle: OFF`; case studies: `Light`, `Opt 2`, `Image Radius: 0px`, `Grid Gap: 4px`, `Sheet Radius: 0px`, `Squircle: OFF`). Archived restore reference in Section 5 below.
  - Applied editorial per-column hairline `.cs-meta-grid` layout to all 7 case studies (`CaseStudyReaders.astro`).
  - Fixed K2O inline Festival Map scroll jitter (`CaseStudyReaders.astro`, `ScrollSnap.astro`, `FestivalMap.astro`).
  - Updated page title to `Tutphong Mungkalakul | Graphic & Visual Designer` (`site.ts`) and removed the red `<TextLoop />` ribbon divider after Hero (`index.astro`).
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

- **K2O Real-Time WebGL 3D `.glb` Viewer (`src/components/ModelSlot.astro` + `public/media/01-k2o-logo.glb`)** — Interactive Three.js / WebGL orbit-zoom-fullscreen viewer for the K2O 3D neon glass emblem (replaced in K2O `merch-3d` section by the 96-frame pre-rendered Cycles `Turntable360.astro` for richer glass/neon lighting).
  - **Last commit with WebGL viewer active in K2O:** `40ad7aa`.
  - **All assets & component remain intact** (`src/components/ModelSlot.astro`, `public/media/01-k2o-logo.glb`, `01-k2o-logo-water` poster, and `block.kind === 'model'` in `CaseStudyReaders.astro`).
  - **How to restore:** Add `{ kind: 'model', name: '01-k2o-logo', label: 'K2O 3D neon glass logo, interactive viewer', poster: '01-k2o-logo-water', caption: 'Interactive 3D Blender emblem — drag to orbit, zoom, or expand full screen.', captionTh: 'โมเดลโลโก้ 3D จาก Blender — ลากเพื่อหมุนดู ซูม หรือเปิดเต็มหน้าจอได้' }` back into `k2o` → `merch-3d.blocks` in `src/data/caseStudies.ts`.
- **Live Design Option Tuners (Homepage `.scroll-tuner` & Case Studies `.cs-width-tuner`)** — Interactive sidebar control panels for A/B testing `Scroll Weight` (`Light / Studio / Heavy / Off` + `Magnet: ON/OFF`), `Card Radius` (`0 / 12 / 20 / 32 / 40`), `Content Width` (`Opt 2 / Opt 3 / Orig`), `Image Radius` (`0px / 12px / 20px`), `Grid Gap` (`4px / 8px / 16px`), `Sheet Radius` (`0px / 24px / 38px`), and `Squircle` (`ON / OFF`).
  - **Last commit with full live tuner UI intact:** `e1ade1f` (`style(case-study): apply editorial per-column hairline meta grid to all projects`).
  - **Quick token tweak (no UI needed):** All `data-*` CSS rules are still live — just edit `data-home-radius` / `data-home-squircle` in `src/layouts/Base.astro` or `data-content-width` / `data-media-radius` / `data-grid-gap` / `data-sheet-radius` / `data-squircle` on `<dialog>` in `src/components/CaseStudyReaders.astro`.
  - **How to restore the interactive panels:** Run `git show e1ade1f:src/components/SideNav.astro`, `git show e1ade1f:src/components/ScrollSnap.astro`, and `git show e1ade1f:src/components/CaseStudyReaders.astro` to copy back the `.scroll-tuner` / `.cs-width-tuner` markup and button listeners.
- **Selected Experiments (`src/components/SideWorks.astro`)** — 2×2 surface card grid + floating blur detail modal (`#experiments`) for 3D & side experiments (Refractive Glass Emblem, Kinetic Display Motion, Soft Fur & Clay Lettering, Chrome Ribbon WebGL Lab).
  - **How to restore:** Re-import `SideWorks` and add `<SideWorks />` between `#work` and `<Experience />` in `src/pages/index.astro`, and add the `#experiments` link back into `src/components/SideNav.astro`.
- **Red Wave Intro Ribbon (`src/components/TextLoop.jsx`)** — Animated red wave ribbon divider (`"tutphong ✦ mungkalakul"`) previously placed between `<Hero />` and `<main>` in `src/pages/index.astro` (last present at commit `7e301f1`).

---

## 6. Workflow Checklist for Every Chat

1. Before starting: `git pull --rebase origin main` and read `HANDOFF.md`.
2. Before pushing: run `npm run build` (and `npm run assets:check` if media changed).
3. Update `HANDOFF.md` if you change site structure, project names, or add major features/assets.
4. Push cleanly to `main` (if rejected due to another chat's push, `git pull --rebase origin main`, re-run `npm run build`, then `git push origin main`).
