# HANDOFF — Portfolio Progress & Cross-Chat Sync

> **For remote agents / other chats:** Always run `git pull --rebase origin main` and read this file before editing. After pushing meaningful changes to `main`, update the **Recent Progress** and **Project Status** sections below so other chats stay in sync.

_Last updated: 2026-12-15 · Release: **`v1.1.0`** (Web Portfolio 1.1 — Work Terminology, Mobile Polish & Performance) · Branches: `main` & `dev` synced · Backup snapshot: `backup/2026-12-02` · Live URL: https://tutphong.com · Next milestone: **Web Portfolio 2.0 (coming soon)**_

---

## 1. Architecture & Site Rules (v1.0.0 Final)

- **Stack & Hosting:** Astro static site (`npm run build`), hosted on **Cloudflare Workers Static Assets** (`wrangler.jsonc` with `"previews": {}`) with custom domains **`https://tutphong.com`** & **`https://www.tutphong.com`** (production on `main`; automatic preview builds on `dev` → `https://dev-landing-page-portfolio.tutphong-mun.workers.dev`), plus GitHub Pages mirror (`.github/workflows/deploy-pages.yml`). GitHub repo: `tutphong-mun/landing-page-portfolio`.
- **Public Launch SEO:** `noindex, nofollow` removed from `src/layouts/Base.astro` (`fcf31c4`).
- **Asset pipeline:** Optimized `.webp` + `.avif` live in `public/media/` with dimensions indexed in `src/data/media-manifest.json` (123 entries, 0 missing). `assets-src/` is git-ignored; when adding new images directly, generate `800px` + `min(1600, width)` WebP/AVIF into `public/media/` and merge into `src/data/media-manifest.json`. Keep `src/data/projects.ts` and `src/data/layouts.ts` in sync.
- **Page Title:** `Tutphong Mungkalakul | Graphic & Visual Designer` (`src/data/site.ts`).
- **Favicons (Full Cross-Platform Set):** Generated from `public/favicon.svg` (lowercase Space Grotesk Bold `'t'` in `#FFFFFF` on `#000000` circle) → `public/favicon.ico` (16/32/48px), `public/favicon-32x32.png`, `public/favicon-16x16.png`, and `public/apple-touch-icon.png` (180×180px), wired in `src/layouts/Base.astro` (`fc0e08c`).
- **Navigation Motion (RareUI BounceSidebar):**
  - Homepage `SideNav` (`src/components/SideNav.astro`) uses RareUI's `BounceSidebar` (`motion`'s `animate()` + `arc()`), auto-expands `Projects` sub-list while scrolling `#work`, and uses `font-weight: 600` on active items.
- **Unified Editorial Gallery Case Study Layout (Option B — All 7 Projects, `src/data/caseStudies.ts` + `src/components/CaseStudyReaders.astro`):**
  - All 7 projects share a cohesive full-width reader (`hideToc: true`, `metaFirst: true`, `hideSectionHeadings: true`, `wideColumn: true`):
    - **Topbar (`.cs-topbar`):** Clean `58px` bar with `← All projects`, `EN/TH` toggle, and Light/Dark theme toggle (left TOC sidebar code remains intact in `CaseStudyReaders.astro`; see Section 5 to re-enable).
    - **Header & Copy Column (`.cs-pad`):** `864px` max-width centered (`720px` flush-left Overview prose), ordered **`Title → Role / Tags (pills) / Year → Overview`**.
    - **Media Gallery Column (`.cs-article`):** Breaks out to **`1024px`** (Dribbble-inspired gallery scale) with no bulky H2 headings, uniform regular-weight centered `figcaption`s (`18px` gap below media), and universal FLIP zoom Lightbox.
    - **Cover Banners:**
      - **Projects `01, 02, 06, 07`:** Full-bleed `486px` flush-top photo cover with GPU `0.38×` scroll parallax (`112%` overscan, zero edge gap).
      - **Projects `03, 04, 05`:** Coverless (`hideCover: true`) — opens directly to `Title → Role / Tags / Year → Overview → Gallery` above the fold.

---

## 2. Locked Design Tokens (v1.0.0 Final — 2026-12-09)

Live A/B tuner UI panels have been removed from the live site (preserved in Git history at `6455485`; all underlying `data-*` CSS hooks remain intact):
- **Homepage (`Base.astro` + `ScrollSnap.astro` + `ShowcaseProject.astro`):**
  - `Scroll Weight`: **`Brisk`** (`lerp: 0.21`, `wheel: 1.28`, single-event wheel clamp `±420px`)
  - `Magnet`: **`OFF`** (`magnetEnabled = false`)
  - `Spacing`: **`Default`**
  - `Card Radius`: **`32px`** (`data-home-radius="32"` on `<html>`)
  - `Squircle`: **`ON`** (`data-home-squircle="on"` on `<html>`, `@supports (corner-shape: squircle)`)
- **Inside All 7 Case Studies (`CaseStudyReaders.astro` + `Lightbox.astro` + `PersonalityCast.astro`):**
  - `Scroll Weight`: **`Brisk`** (`STUDIO_LERP = 0.21`, `STUDIO_WHEEL = 1.28`) across all 7 projects (`01`–`07`)
  - `Content Width`: **`Opt 2`** (`data-content-width="opt2"` — `864px` header / `720px` flush-left prose + `1024px` media gallery)
  - `Image Radius`: **`12px`** (`data-media-radius="12"` across all images, bento cards, K2O identity/merch cards, palettes, and poster decks)
  - `Grid Gap`: **`8px`** (`data-grid-gap="8"`)
  - `Sheet Radius`: **`0px`** (`data-sheet-radius="0"`)
  - `Squircle`: **`ON`** (`data-squircle="on"`)
  - `Lightbox`: **`12px` + Squircle** on standard & FLIP-zoomed images (`0px` preserved on transparent 3D holo shirt cutouts)
  - `16P Spotlight Card (`.pcs-stage`)`: Dedicated **`32px` + Squircle** corners
  - `Meta Grid`: Standardized **`Role / Tags (pills) / Year`** (max 3 tags per project) on both homepage cards and case study headers.

---

## 3. Project Status (All 7 Projects — v1.0.0 Shipped)

| # | Slug / URL Hash | Display Name | Cover | Role & Tags | Latest v1.0.0 Highlights |
| :-: | :--- | :--- | :---: | :--- | :--- |
| **01** | `k2o` (`#project-k2o`) | K2O Songkran Music Festival *(sidenav: `K2O Festival`)* | Full-bleed Parallax | Graphic & Visual Designer · `Branding`, `Key Visual`, `Merch` | Asymmetric 8:5 Identity Hero Bento (hover-only overlays); 2+4 split 6-color Palette; 6-artist PosterDeck; Plan B OOH motion; 2-layer interactive Merch Bento (softer hover drop-shadow, Lightbox `Mockup/Front/Back` tabs, live 3D `WristbandStack3D`); 120-frame 360° Blender turntable; Interactive Festival Map. |
| **02** | `startup-standup` (`#project-startup-standup`) | Startup Standup Comedy | Full-bleed Parallax | Graphic & Motion Designer · `Event Branding`, `Key Visual`, `Motion` | Updated `SSC_Logo_Main.svg` vector mark; Option B gallery layout (`864px` header / `1024px` media); clean copy without hex codes or redundant section prose. |
| **03** | `thumbnails-posters` (`#project-thumbnails-posters`) | Thumbnails & Posters | Coverless | Freelance Graphic Designer · `Thumbnails`, `Posters` | Opens directly to Title → Meta → Overview → 9:16 vertical posters & 16:9 Netflix TH thumbnails (`1024px` grid) with hover-only titles & YouTube links. |
| **04** | `visual-content` (`#project-visual-content`) | **Article Visuals** | Coverless | Graphic & Visual Designer · `Article`, `Collage`, `Social Media` | All 19 Enter to Start square collage posters shown together in a single `1024px` asymmetric Bento gallery (topic filter pills removed). |
| **05** | `infographic` (`#project-infographic`) | Infographic | Coverless | Graphic Designer · `Infographic`, `Data`, `Editorial` | All 8 `4:5` infographics in a `1024px` Asymmetric 3-Col Bento + 50/50 Duo layout with hover-only captions. |
| **06** | `16-personalities` (`#project-16-personalities`) | 16 Personalities Book Design | Full-bleed Parallax | Book Designer & Illustrator · `Character Design`, `Book Design` | New full-bleed diagonal flatlay cover (`06-16p-cover-banner`); redesigned `PersonalityCast` (locked `556px` height, `32px` squircle left card, full-body +20% animated character with live studio floor reflection & contact shadow, Space Grotesk H3 `01`–`16` badge, centered balanced copy without trait tags, 4×4 eye-line-aligned static circular avatars with click-to-select UX); printed mockups; 60-page interactive `BookFlipbook`. |
| **07** | `sybil-husky` (`#project-sybil-husky`) | Sybil Husky | Full-bleed Parallax | Brand, Character & UI Designer · `Web Design`, `Character Design`, `Brand Identity` | `07-sybil-mac-mockup` parallax cover; `ImageCompare` Day/Night Arctic world; stacked character & NFT tiers; live Next.js site framed inside notch-free MacBook Pro 14" mockup (`16:9` exact fit). |

---

## 4. Recent Progress Log (`main` & `dev`)

- **`2026-12-13` – `2026-12-15` — Web Portfolio `v1.1.0` (`4cec830` → `164efff`, synced on `main` & `dev`)**
  - **Work Terminology & SEO (`4cec830`, `c47f1fb`):** Switched navigation, reader chrome, and CTAs from `Projects` / `All projects` / `Previous/Next project` / `Explore project` to **`Work`**, **`All work`**, **`Previous` / `Next`**, and **`Explore Work →`** across `SideNav.astro`, `StickyNav.astro`, `ShowcaseProject.astro`, `CaseStudyReaders.astro`, `Hero.astro`, and `index.astro`. Updated SEO meta description in `src/data/site.ts` to `Selected creative work by Tutphong Mungkalakul...` (removed `"Pun"`).
  - **Intro-Style Social Preview & JSON-LD (`c47f1fb`):** Replaced legacy red `PORT FOLIO` `public/og.jpg` with a `1200×630` Intro-styled OG image matching the live Hero (warm cream dot-grid, portrait, `Hey, I’m Tutphong.`, `tutphong.com`); pointed JSON-LD `Person.image` in `src/layouts/Base.astro` to `media/about-portrait-920.webp`.
  - **Contact Copy Email & Accessibility (`c47f1fb`, `164efff`):** Added borderless surface-matched **Copy** email button (`EN`/`TH`, `Copied ✓` feedback) beside `tutphong.mun@gmail.com` in `Contact.astro`, wrapped copyright in a `<footer>` landmark, and raised mobile Contact link tap targets to `44px`.
  - **Desktop & Reader UX Fixes (`c47f1fb`):** Added top-right `EN/TH` + Light/Dark toggles to `Hero.astro`; fixed desktop Work card scrollbar bleed via `container-type: inline-size` (`100cqi`) and added right padding on `06 16 Personalities` book bento to prevent clipping; cleaned K2O Interactive Map raw layer names (`aw` → `Venue Artwork`, etc. in `src/data/k2o-map.json`), expanded inline legend room so no items clip, preloaded `2400w` map layers before fullscreen `sizes` upgrade to stop blanking, and fixed mobile K2O Merch Bento half-column gaps (`slot-2` & `slot-4`).
  - **Mobile Polish Pass (`6e0b051` → `9ce6985`):** Centered mobile/tablet Hero copy block (`margin-inline: auto; text-align: center`) under the portrait; redesigned mobile `StickyNav` to match the reader `.cs-topbar` (standalone contrast `'t'` mark without circle bg, clean open center, circular `34×34px` `EN/TH` & theme buttons, solid theme background); centered mobile Work cards with symmetric `12px` outer margins, `16px` card padding, `4:3` feature media, tighter vertical spacing, and scaled corner radii (`22px` card / `14px` media & 16P cover / `10px` inner triptych & 16P spreads).
  - **Performance Optimization (`c47f1fb`):** Switched `WristbandStack3D.astro` to dynamic `await import('three')` on viewport intersection (~700 KB removed from initial load); added lightweight CSS + `IntersectionObserver` `src/components/FadeContent.astro` replacing React+GSAP (`~326 KB`) across homepage sections; deferred Sybil Husky `ImageCompare` to `client:visible`.

- **`2026-12-10` – `2026-12-12` — Transitions, Cleanup & SEO (`main` & `dev` synced at `5fe4c8f`)**
  - **Case-study transitions (`ccb74ae` → `3ab381e`):** `CaseStudyReaders.astro` now uses the Web Animations API with `cubic-bezier(0.4, 0, 0.2, 1)`; slide in/out `640ms` desktop / `580ms` mobile, project switch `360ms`. Root cause of the old "pops mid-screen then bounces" bug was `showModal()` auto-focus scrolling the dialog (`scrollLeft`); fixed with `overflow: clip` + resetting scroll after open.
  - **Tuner panels removed (`f750b9a`):** Border-radius/squircle tuner UI removed from `SideNav.astro` and `CaseStudyReaders.astro` (locked tokens unchanged). Supersedes the "tuner UI intact" commit note in section 5; restore from `6455485` if ever needed.
  - **Behance link (`76f1360`):** `contact.behance.href` in `src/data/site.ts` now points to `https://www.behance.net/gallery/212437889/PORTFOLIO-2026`.
  - **SEO (`5fe4c8f`):** `public/robots.txt` changed from `Disallow: /` to `Allow: /` + sitemap; added static `public/sitemap.xml` (home only); `Base.astro` has JSON-LD `Person` + `WebSite`, `og:site_name`/`og:locale`, `twitter:title/description/image`, `meta robots` (`/v3/*` = `noindex,follow`).
  - **Google Search Console / Cloudflare (done by Pun):** Domain property `tutphong.com` verified via DNS TXT (do NOT delete it); sitemap `https://tutphong.com/sitemap.xml` submitted; homepage already indexed (old "blocked by robots.txt" status is stale). Cloudflare Redirect Rule `www to apex` (301, wildcard `https://www.tutphong.com/*` → `https://tutphong.com/${1}`, preserve query) is live; `http://www` is not covered yet.
  - **Pending:** Google snippet/favicon refresh (days to weeks; keep favicon files/URLs stable); add `tutphong.com` link to LinkedIn, Behance, GitHub bio; phone number on Contact **not added** (waiting for Pun's decision + number; `site.ts` says phone is intentionally unpublished).
  - **Docs:** Interview script Google Doc "Portfolio Presentation Script & Interview Guide — Tutphong" (`https://docs.google.com/document/d/15zurXdfTu9U3FQFCROTkFiPnMhssMmpxEnntFKD7VE0/edit`).

- **`2026-12-08` – `2026-12-09` — Web Portfolio v1.0.0 Public Launch (`main` & `dev` synced at `fc0e08c`)**
  - **Public Launch & Favicons (`fcf31c4`, `fc0e08c`):** Removed `noindex, nofollow` from `Base.astro`, fast-forward merged all 40 `dev` commits into `main`, and generated full cross-platform favicon set (`favicon.ico`, `favicon-32x32.png`, `favicon-16x16.png`, `apple-touch-icon.png`).
  - **Brisk Smooth Scroll (`d9a39af`, `240a154`):** Upgraded both homepage (`ScrollSnap.astro`) and all 7 case studies (`CaseStudyReaders.astro`) to `Brisk` inertia (`lerp: 0.21`, `wheel: 1.28`, `±420px` clamp) for faster, snappier scrolling while preserving silky damping.
  - **Cover Scroll Parallax (`38a9b9d`):** Added 60fps GPU-composited `0.38×` scroll parallax (`112%` overscan) to full-bleed photo covers on Projects `01`, `02`, `06`, and `07`.
  - **Locked Final Radius, Gap & Squircle Tokens (`15bab2c`):** Locked Homepage to `32px` Squircle + `Default` spacing, Case Studies to `12px` Squircle + `8px` Grid Gap + `0px` Sheet Radius, synced Lightbox images & K2O identity/merch bento cards (fixed `--cs-media-r` typo), and archived live tuner UI panels.
  - **Unified Editorial Gallery Case Studies (`1289792` → `572508f`):** Rolled out Option B (`metaFirst`, no H2 headings, `864px` flush-left header/prose + `1024px` Dribbble-inspired media column, centered regular-weight figcaptions with `18px` gap, clean `.cs-topbar` without TOC sidebar) across all 7 projects; hid internal covers on gallery-only Projects `03–05`.
  - **16 Personalities Polish (`9e37719` → `35fbdaa` → `5fc5b1d`):** Replaced cover with full-bleed diagonal flatlay (`06-16p-cover-banner`) and finalized `PersonalityCast.astro` collectible-card spotlight (`32px` squircle card, +20% uncropped full-body character, synced animated floor reflection + studio shadow, Space Grotesk H3 `01`–`16` badge, centered copy without trait pills, 4×4 eye-line-aligned static circular avatars).
  - **Hero, Contact & Metadata Overhaul (`d840c73` → `c2ee5d7`):**
    - Symmetrically centered EN-only Hero (`Hero.astro`) with Source Serif 4 italic `"different."`, 3D hover-tilt portrait card, centered nameplate without `"Pun"`, and 5-second rotating role (`Graphic Designer` ↔ `Visual Designer`).
    - Updated Experience/Contact (`Experience.astro`, `Contact.astro`): removed red kickers, added `128×128px` borderless close-up circular avatar above `"Let's Work Together."` + Bangkok availability caption.
    - Standardized all 7 projects to `Role / Tags (pills) / Year` across homepage & case studies; split K2O 6-color palette into 2+4 rows; finalized K2O Option 1 asymmetric Identity Hero Bento; updated Startup Standup main SVG logo (`02-standup-logo-main.svg`); trimmed verbose section copy across Projects `01–07`.
- **`2026-12-07` (`dev` branch — preview at `https://dev-landing-page-portfolio.tutphong-mun.workers.dev`)**
  - Created `dev` branch from `main` (`d7af695`) for staging/preview changes before merging to `main`.
  - Added `"previews": {}` to [`wrangler.jsonc`](wrangler.jsonc) (`461001c`) so Cloudflare Workers `npx wrangler preview` builds succeed automatically on non-production branches.
  - Simplified Hero CTA buttons in [`src/components/Hero.astro`](src/components/Hero.astro) (`77ac647`) to keep only the primary **`Contact ↓`** button.
- **`2026-12-06`**
  - Registered **`tutphong.com`** via Cloudflare Registrar, added [`wrangler.jsonc`](wrangler.jsonc) for Cloudflare Workers Static Assets, connected **`tutphong.com`** & **`www.tutphong.com`** to Production (`main`) with automatic Preview builds enabled, and set `astro.config.mjs` default `site` to `https://tutphong.com`.
  - Renamed GitHub account to **`tutphong-mun`** and updated all references (`src/data/site.ts`, `.github/workflows/deploy-pages.yml`, `HANDOFF.md`).
  - Upgraded **01 K2O** 360° turntable to a **120-frame 24fps alpha WebP sequence** (`public/media/k2o-turntable/f000.webp`–`f119.webp`), removed the 1px dark border stroke, and added inverse-smoothstep velocity linearization (`Turntable360.astro`) so rotation loops seamlessly with zero ease pause.
  - Added **Lightbox `Mockup / Front / Back` view tabs** (`Lightbox.astro` `.lb-views`) for all 3 K2O/S2O shirts using rendered `.ai` print artworks (`public/media/01-k2o-art-*`); removed the separate 3×2 print grid so the Merch Bento stays compact.
  - Added live 60fps Three.js **`WristbandStack3D.astro`** in Merch Bento slot 5 using 6 cropped `.ai` wristband textures (`public/media/k2o-wristbands/*`, 124.8 KB total).
  - **5-item portfolio polish pass:** Sidebar Auto-Expand/Collapse, Hero copy & typography, em-dash removal, and borderless visual containers.
- **`2026-12-05`**
  - Replaced **01 K2O** 3D logo video loop with interactive linearized 360° turntable (`Turntable360.astro`), unified K2O/S2O merch into Bento Option B, framed **07 Sybil Husky** inside notch-free MacBook Pro 14" mockup, rolled out bidirectional scroll reveal, and finalized `bento-gallery` for Projects `04` & `05`.
- **`2026-12-02` – `2026-12-04`**
  - Initial Astro portfolio build, RareUI `BounceSidebar`, Space Grotesk `'t'` favicon, Group 1/2 case study structure, and `backup/2026-12-02` snapshot.

---

## 5. Parked / Archived Features (Ready to Reuse in v2.0)

- **Case Study Sticky Left TOC Sidebar (RareUI BounceSidebar)** — Previously enabled on K2O and all case studies; disabled across all 7 projects via `hideToc: true` in `src/data/caseStudies.ts` (`572508f`).
  - **All markup, CSS, and scroll-sync JS remain intact** in `src/components/CaseStudyReaders.astro`.
  - **How to restore:** Remove `hideToc: true` on any project in `src/data/caseStudies.ts`.
- **Live Design Option Tuners (Homepage `.scroll-tuner` & Case Studies `.cs-width-tuner` + No-TOC Topbar Popover)** — Interactive panels for live A/B testing `Spacing`, `Card Radius`, `Content Width`, `Image Radius`, `Grid Gap`, `Sheet Radius`, and `Squircle`.
  - **Latest commit with restored live tuner UI intact:** `6455485` (and original full scroll-weight tuner at `e1ade1f`).
  - **Quick token tweak (no UI needed):** All `data-*` CSS rules are still live — edit `data-home-radius` / `data-home-squircle` in `src/layouts/Base.astro` or `data-content-width` / `data-media-radius` / `data-grid-gap` / `data-sheet-radius` / `data-squircle` on `<dialog>` in `src/components/CaseStudyReaders.astro`.
- **K2O Real-Time WebGL 3D `.glb` Viewer (`src/components/ModelSlot.astro` + `public/media/01-k2o-logo.glb`)** — Last active at commit `40ad7aa`; all assets & component remain intact.
- **Selected Experiments (`src/components/SideWorks.astro`)** — 2×2 surface card grid + floating blur modal (`#experiments`), preserved in `src/components/SideWorks.astro`.
- **Red Wave Intro Ribbon (`src/components/TextLoop.jsx`)** — Last present at commit `7e301f1`.

---

## 6. Workflow Checklist for Every Chat

1. Before starting: `git pull --rebase origin main` and read `HANDOFF.md`.
2. Before pushing: run `npm run build` (and `npm run assets:check` if media changed).
3. Update `HANDOFF.md` if you change site structure, project names, or add major features/assets.
4. Push cleanly to `main` (if rejected due to another chat's push, `git pull --rebase origin main`, re-run `npm run build`, then `git push origin main`).
