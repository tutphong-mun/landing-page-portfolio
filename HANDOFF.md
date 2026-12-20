# HANDOFF — Portfolio Progress & Cross-Chat Sync

> **For remote agents and other chats** — Read this file and verify your branch and worktree before editing. Follow Section 7 for Passport collaboration and production work.

_Last updated 2026-12-20 · Codex **dev-3.0-codex** · AGY **dev-3.0** · Production **main** at https://tutphong.com_

## เริ่มแชทใหม่ที่นี่ · Designer Passport 3D

**จบ CP09.1E ที่ `f39c919` แล้ว** งานถัดไปที่เสนอคือ **CP09.2A สำรวจดีไซน์ปก** ยังไม่ได้เริ่มหรืออนุมัติแบบ อ่านส่วนนี้ก่อนประวัติเก่าในข้อ 1–6 และทำตามข้อ 7 ตอนส่งงาน คุยกับเจ้าของงานเป็นภาษาไทย

### เปิดให้ถูกที่

บน Mac เครื่องเดิมใช้ worktree ด้านล่าง ถ้าอยู่เครื่องอื่นให้เปิด checkout ของ `dev-3.0-codex` จาก GitHub โดยตรง อย่าแก้ในโฟลเดอร์หลักของ AGY หรือดึง main มารวม ตรวจไฟล์ค้างและ branch ก่อนเขียนเสมอ

```sh
cd "$HOME/.codex/worktrees/dev-3.0-codex/landing-page-portfolio"
git status --short --branch
git diff --cached
git log -3 --oneline
git merge-base --is-ancestor f39c919 HEAD
cat AGENTS.md PASSPORT-EDITING.md
```

ถ้า branch ผิดหรือไม่มีฐาน CP09.1E ให้ตรวจ `git worktree list` และเทียบกับ `origin/dev-3.0-codex` ก่อนทำต่อ ผู้เขียนหลักคือ Codex ส่วน AGY ตรวจแบบอ่านอย่างเดียวใน branch นี้ ขอคำสั่งแยกก่อน merge หรือ deploy

- เปิด `npm run dev -- --host 127.0.0.1 --port 4323` แล้วใช้ URL ที่ Astro แจ้ง ถ้ามี preview เก่าบนพอร์ตนี้ ให้ตรวจว่าเป็น build ล่าสุด
- **เปิด `/`** เพื่อดู Three.js บน Desktop ใช้ WebGPU และมี WebGL2 สำรอง จอเล็กใช้ HTML Story ส่วน `/passport` เป็น CSS รุ่นเปรียบเทียบ
- ลอง `/?format=archive#passport-work-a` → เลือก Linen → Industrial → Resume ต้องกลับ Work I พร้อม hash เดิม รีโหลดเพื่อตรวจการจำสี
- ดู [คู่มือแก้ข้อมูล](PASSPORT-EDITING.md) และ [หน้าหลัก](src/pages/index.astro) เริ่มที่ [รูปเล่ม](src/data/book-format.ts), [วัสดุ](src/data/cover-samples.ts), [รายละเอียดปก](src/lib/passport3d/cover-detail.ts), [พื้นผิว](src/lib/passport3d/textures.ts), [คู่หน้า](src/data/passport-book.ts) และ [เนื้อหาโปรเจกต์](src/data/cases)

### สิ่งที่เสร็จและต้องรักษาไว้

- CP01–03 แก้ตำแหน่งของแทรก URL และโฟกัส ปรับหนัง ฟอยล์ สัน ขอบกระดาษ และการหมุนจากพื้นโต๊ะ
- CP04–07 จัดหน้า Work และพื้นที่คลิกขณะหมุน ปรับหน้าภายในสองภาษา เพิ่ม Story บนมือถือ หยุดเรนเดอร์เมื่ออ่านนิ่ง และเลื่อนการโหลด 3D สายรัด K2O จนใกล้เห็น
- CP08 `64416f0` จัดคู่หน้า Story และ Case Study จากข้อมูล CP08.1 `68d0a18` เพิ่ม 6 ทรง passport, grimoire, spellbook, archive, binder, notes และซูม 70–110%
- CP09.1A–E ทำวัสดุ 5 แบบ รวม 18 คู่สีบน Desktop ค่าเริ่มต้นผู้ใช้ใหม่ Passport · Deep Navy จำสกินล่าสุดและสีแยกแต่ละสกิน เปลี่ยนระหว่างอ่านแล้วปิดเล่มพร้อมปุ่มอ่านต่อ มือถือยังใช้ปกหนัง 6 สี ดูผลวัดและ commit ย่อยในข้อ 4
- ยังต้องทดสอบเครื่องสัมผัสจริง Safari เพิ่มเติม ความแปรปรวนตอนเปิดครั้งแรก ความร้อนและแบตเตอรี่ภายใต้เงื่อนไขเดียวกัน ผล idle 5 นาทีเป็นข้อมูลการเรนเดอร์เท่านั้น

### CP09.2A · เมื่อผู้ใช้สั่งให้ลุย

ทำภาพแนวคิด **5 วัสดุ × 3 แบบ = 15 ปก** ส่งให้เลือกก่อนแก้โค้ด จัดภาพเทียบทีละวัสดุ มีรหัส A/B/C ใช้ทรงเล่ม มุมกล้อง แสง และสีฐานเดียวกันในแต่ละชุด เห็นขอบปกครบ ลอง A เน้นตัวอักษร B เน้นตรา และ C เน้นกรอบหรือลวดลาย คงโครงร่วม ชื่อ Tutphong Mungkalakul โลโก้ t จุด และ DESIGNER PASSPORT เป็นฐาน แยกความต่างด้วยวิธีพิมพ์และผิวสัมผัส

| วัสดุ | แนวภาพที่เสนอ | สีที่มี |
|---|---|---|
| Passport | หนังลายเม็ด ฟอยล์เงิน ตราประจำตัวและเลขเล่ม | Deep Navy, Cobalt Blue, Oxblood Burgundy, Emerald Pine, Saddle Cognac, Slate Graphite |
| Grimoire | หนังเก่า ลายทอง มุมโลหะ | Oxblood, Moss, Chestnut |
| Linen | ผ้าทอ ตัวพิมพ์สวิส หมึกซึมตามเส้นใย | Natural, Cobalt, Vermilion |
| Thai Codex | กระดาษสา ลายเส้นไทยร่วมสมัย ตราหมึกแดง | Charcoal, Ivory, Earth |
| Industrial | โลหะปัดลาย ป้ายกัด CNC หมุดและบาร์โค้ด | Silver, Gunmetal, Bronze |

ภาพเทียบบน Mac อยู่ที่ `~/.codex/visualizations/2026/12/14/01a274ac-25fe-7462-9345-98a708da693a/` เปิด `CP09-1E/Preview.html`, `CP09-1E/Editions.jpg` และ `CP09-1C/All-18.jpg` ได้ถ้ายังมีไฟล์ อ้างอิงเพิ่มเติมในโฟลเดอร์ข้างโปรเจกต์หลัก `URL Portfolio Website/3.0 REF/` ได้แก่ `cover_concepts.pdf`, `Book REF 2/` และ `imtsh-search-ref.mov` ไฟล์เหล่านี้อยู่ในเครื่อง หากไม่มีให้ใช้ภาพจากเว็บที่รันเองและตารางด้านบน

### แผนหลังเลือกแบบ · ยังปรับได้

เป้าหมายคือให้เปลี่ยนทรง วัสดุ สี งานพิมพ์ การเข้าเล่ม ฉาก คู่หน้า และโปรเจกต์ได้แยกกัน โดยใช้ระบบเดิม

| ขั้น | ผลงานและเกณฑ์ตรวจ |
|---|---|
| CP09.2B | แยกข้อมูลตำแหน่งโลโก้ ตัวอักษร กรอบ และลายออกจากวัสดุ ทดสอบปรับแบบเดียวข้ามทรง |
| CP09.2C | ทำปกหน้าตามแบบที่เลือกทั้ง 5 วัสดุ ตรวจความชัดและความต่างของหมึกทุกสี |
| CP09.2D | จัดปกหลังและสันให้สัมพันธ์กับปกหน้า ตรวจขณะหมุนและพลิก |
| CP09.2E | เทียบ 18 คู่สี × 6 ทรง ตรวจซูม การอ่านต่อ EN/TH สว่าง/มืด WebGPU และ WebGL2 |
| CP09.3 | ปรับความหนาปก ชั้นกระดาษ สันโค้ง รอยเย็บ ริบบิ้น คลิป โปสการ์ดและสติกเกอร์ ทดลองห่วงโลหะเฉพาะถ้าเลือกแนว Binder |
| CP10 | ปรับแสง เงาใบไม้และพื้นโต๊ะ ตรวจการหยุดเรนเดอร์เมื่ออยู่นิ่ง |
| CP11 | ปรับ Profile, Experience, Skills, Contact และตรวจการอ่านสองภาษา |
| CP12 | ปรับ Selected Works ให้ภาพเด่น ตรวจจุดคลิกหลังหมุนและเพิ่มลดงานจากข้อมูล |
| CP13 | ปรับ Case Study เต็ม ตรวจเปิดปิดครบ 7 งานและกลับคู่หน้าเดิม |
| CP14 | ปรับ Story ตรวจการปัด เลื่อน สารบัญ โฟกัส และเครื่องจริง |
| CP15 | วัดโหลดครั้งแรก อ่านนิ่ง 5 นาที พลิกต่อเนื่อง เปิดปิดงาน และเทียบความร้อนกับแบตเตอรี่ก่อนสรุป |

เมื่อมีการแก้โค้ด รัน `node --test scripts/test-passport-book.mjs scripts/test-passport-format.mjs scripts/test-cover-skins.mjs` ตรวจภาพก่อนและหลังตามขอบเขต แล้วรัน `npm run build` ให้ผ่านก่อน commit และรันใหม่ก่อน push ทุกครั้ง บันทึกผล ข้อจำกัด และงานต่อที่ checkpoint สำคัญ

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

## 4. Recent Progress Log (`main`, `dev`, `dev-2.0` & `dev-3.0`)

- **2026-12-20 — Passport 3D CP09 Part 1 · Desktop cover skins on `dev-3.0-codex` (base `68d0a18`)**
  - **A–B** (`5e152a7`, `6c627aa`) added five materials with coordinated front, back, spine, rim and print. **C** (`3757911`) added the bilingual Skin picker for 18 combinations across Passport, Grimoire, Linen, Thai Codex and Industrial. Desktop starts with Deep Navy or imports the old leather choice once, then remembers each skin’s colour in `pp-cover-skins-v1`. Story retains its six colours under `pp-cover-color`.
  - **D** (`28d981a`) keeps a temporary bookmark when a new colour or skin closes an open spread. Resume restores that spread and hash after rotating, trying more covers or changing the format. Navigating elsewhere clears the bookmark. Try `/?format=archive#passport-work-a`, pick Linen then Industrial, and resume Work I.
  - **E** (`f39c919`) split [shared leather colours](src/data/passport-colors.ts) from the [desktop catalogue](src/data/cover-samples.ts) and lazy-loaded the picker with the renderer. The uncompressed index entry fell from 30,266 to 23,976 bytes. A cold 390px Story load requested none of the picker, desktop catalogue, scene or Three.js modules. Reduced glare on Industrial and separated the Resume label from the chapter name for assistive technology. See [editing instructions](PASSPORT-EDITING.md).
  - **Coverage** 12 Node tests including 108 format/colour pairs, targeted strict TypeScript and production build passed. Chrome 159 captured 108 WebGPU covers in EN/light and 43 forced WebGL2 covers in TH/dark. Reviewed 70% and 110% zoom on the cover and Work I across all formats, 1440×900, 1280×720 and 1024×640, plus Desktop/Story transitions through 820 → 768 → 390. Native Safari WebGPU smoke test covered Work I → Linen Cobalt → Resume and the restored hash.
  - **Local performance** Apple M1 Pro, macOS 27.0.1, headless Chrome 159 WebGPU, 1280×720 at DPR 2. Three fresh contexts per build, median navigation to first rendered canvas attachment 712 ms at `68d0a18` and 782 ms with skins. The first baseline run was 4.36 s. Across 20 changes, median click to renderer return was 4.2 ms for legacy leather recolouring versus 18.1 ms for full material switches. Texture counts after each five-skin cycle stayed at 36 for four cycles (baseline 35). At Work I over 300 s in a visible tab, zero additional animation frame requests or GPU queue submissions. ArrowRight resumed rendering at Work II. Timings were sampled after splitting the modules, before the final Industrial roughness and accessibility adjustments.
  - **Next** Codex owns follow-up after AGY’s read-only review. Physical touch devices, a wider Safari matrix, cold-load variance and controlled battery/temperature measurements remain open. At CP09.1E the work was local. The handoff targets only `origin/dev-3.0-codex`. The CSS comparison route and v2 files were left alone.

- **2026-12-19 — Passport 3D CP08.1 · Dynamic Book Format on `dev-3.0-codex` (base `64416f0`)**
  - The lower-left Format button on desktop `/` switches between six physical editions and adjusts zoom from 70% to 110%. Passport remains the default. Try `/?format=archive#passport-work-a` or `/?format=grimoire`. Format is in the URL, zoom lasts for the current view. Changing format rebuilds the 3D scene at the current spread. Zoom and cover motion reuse the scene.
  - Edit [book-format.ts](src/data/book-format.ts) for page trim, overhang, board and spine thickness, corner radius and closed/open scale. [book-size.ts](src/lib/passport3d/book-size.ts) derives paper spacing, fits the desk, and maps the raster and pointer coordinates. Wider gallery cards share their geometry with hit targets. See [the guide](PASSPORT-EDITING.md) for adding an edition.
  - Eight Node tests, targeted strict TypeScript, Astro build and Chrome checks passed. Switched all six presets under WebGPU and forced WebGL2. Opened all seven case studies with pointer clicks at 70% or 110% and verified return links. Checked EN/TH, light/dark, cover and shadow persistence, rotation, drag, keyboard zoom, desktop widths 820–1440 and Story transitions at 768, 390, 375 and 320. Observed zero new frame requests across a 2.35-second idle sample.
  - The same cover art and binding design are used for all six sizes. Separate cover designs and ring hardware remain future art direction. Story and `/passport` retain their original formats. Recheck native Safari, touch devices and larger custom editions. No publish or AGY merge.

- **2026-12-18 — Passport 3D CP08 on `dev-3.0-codex` (base `12782cc`)**
  - Edit [passport-book.ts](src/data/passport-book.ts) for chapter order, gallery cards, visibility, crop, pagination and optional bilingual journal spreads. The same compiled order drives the boards, sheets, hit targets, navigation, accessibility panels, Story and reader selection. The default edition still has 14 faces and seven projects.
  - Full projects now live in [src/data/cases](src/data/cases), one file per slug. The shared reader follows Passport selection on `/` and keeps catalog order on `/passport`. Full case content remains shared. See [the editing guide](PASSPORT-EDITING.md) for hiding a print, section or block, adding a project and inserting a journal spread. Content changes require a rebuild.
  - Verified all seven extracted objects against CP07. Ran the pagination tests, strict targeted TypeScript check (temporary matching Three r183 types), Astro build and headless Chrome at 1280×720 and 390×844. Exercised 14 default faces, an 18-face reordered fixture with a new case, hidden project and journal, and a four-face single-spread book with no projects. Checked reader links, next/previous and close on the book and reader navigation on the CSS route. Fixtures are outside the repo.
  - Recheck real touch devices, Safari, and GPU memory with larger editions. Each 3D print still has its own texture. AGY should coordinate edits to the shared reader and case files before integration. No production publish or merge.

- **2026-12-18 — Passport 3D CP07 on `dev-3.0-codex` (base `6821bfc`)**
  - On `/`, pause the internal Three r183 animation clock between renders, share deformation results across resting sheets and skip identical resize events. The private clock adapter falls back to native Three behavior on other revisions. Recheck it on upgrades.
  - Reuse one full-size raster canvas for all 12 separate page textures. Send exposed faces to the renderer immediately, then prepare remaining prints one per idle task. Repaint the same mat texture on theme changes. The shared K2O wristband component now imports WebGL near its viewport, with owner approval.
  - M1 Pro, in-app WebGPU browser, 1280×720, DPR 2, local builds. Median navigation-to-first-render-return over three reloads fell from 727.1 to 450.4 ms. Estimated 2D canvas allocation (width × height × 4, not total RAM or VRAM) fell from 135.29 to 64.11 MiB. At 390×844, initial decoded JS fell from 1,151 to 445 KiB. The temporary measurement harness was outside the shipped app.
  - On 00 → 01 → 02 → 07 → 00, sheet update time totaled 499.1 vs 270.8 ms. Median frame spacing stayed at 16.7 ms and p95 moved from 17.6 to 18.6 ms in this sample. CP06 had 667 internal ticks but zero renders in 5.6 s at rest. CP07 had zero ticks, frame requests or extra renders over 305.6 s on Work I, then resumed on navigation. System thermal readings were nominal in all ten samples. Power and total device GPU activity cannot be attributed to this page.
  - Verified 574 sheet poses plus 28 stack copies, 100 clock cycles, page texture uploads and cleanup, bilingual Work and Contact, mobile K2O wristbands and case return. Chrome Guest and Safari exercised WebGPU idle and navigation. The forced WebGL2 test also resumed from idle. First observed Safari load was 10.97 s vs 0.795 s median across three reloads. Investigate this separately. Build and diff checks passed.
  - AGY can review the local Codex branch read-only. Fresh Safari startup, physical touch, clipboard permissions and controlled battery and thermal comparisons remain pending. No push, merge back or production deployment.

- **2026-12-17 — Passport 3D CP06 on `dev-3.0-codex` (base `e4abf7f`)**
  - Added a bilingual 14-page full-screen Story on `/` at widths up to 800px and up to 960px for coarse pointers. The desktop scene loads dynamically on wider screens and is disposed when switching to Story. The separate CSS route `/passport` is unchanged.
  - `PassportStory.astro` and `mobile-story.ts` handle page turns, vertical reading, the index and seven project cards. The index also contains the cover and shadow controls. `passport-state.ts` shares preferences, spread links and visited stamps without loading the renderer. The current side of a spread is stored in history state. Closing a case restores its card and focus.
  - Checked all pages for horizontal overflow in English/light and Thai/dark at 320×568, 375×667 and 390×844, plus Thai/dark at 768×1024. Verified seven case returns, index focus, reload, preference changes and switching between Story and 3D. Chrome device emulation at 390×844 covered taps, vertical scrolling and swipes across cards in both directions. Ten local gesture checks passed. Chrome previews include Work before and after, Cover and Profile.
  - Suggested CP07 for Codex is performance and device QA. Safari, physical touch, clipboard permissions, temperature and battery use still need testing on hardware.

- **2026-12-17 — Passport 3D CP05 on `dev-3.0-codex` (base `feb9574`)**
  - Redesigned four spreads on `/` in `inner-pages.ts`. Profile uses the blue halftone portrait and two MRZ lines. Experience has four visa stamps, full job summaries and two education records. Skills pairs seven disciplines with nine perforated tool stamps. Contact has larger targets, a cobalt page and a gold seal.
  - Thai word segmentation and measured text layout replace fixed line limits. Contact artwork and pointer targets use shared coordinates. The accessible text follows the selected language. Copy confirmation and sound wait for the clipboard result.
  - Captured all four spreads before and after in Chrome at 1440×900 with Cobalt Blue and Window Light at 72%. In-app checks covered Thai and English, light and dark themes, 1280×720 and 1024×640, four hover targets and keyboard focus. A local mock verified copy success, rejection, missing API, repeated clicks, disposal and timeout. Build and diff checks passed.
  - Codex next takes CP06 Mobile Story. The two-page Contact view is still too small at 390×844. Safari, physical touch, real clipboard permissions and thermal measurements remain pending.

- **2026-12-17 — Passport 3D CP04 on `dev-3.0-codex` (base `0a3d3ff`)**
  - Reworked Selected Work on `/`. Work I pairs coral paper with four larger prints. Work II uses a cream and mint archive spread with the Supreme illustration on a full-page Sybil Husky collector’s card. All nine images come from existing assets.
  - `work-pages.ts` supplies card positions, crops, bilingual captions, page links and keyboard order. Pointer targets follow the rotated prints and their raised state. A hinge-centered bounding sphere keeps the far edges clickable after a turn. Each spread tracks visited projects using the existing storage key.
  - Chrome comparisons at 1440×900 used Cobalt Blue and Window Light at 72%. In-app checks covered all seven project dialogs and return URLs, ENTRY and VISITED marks, saved counts after reload, keyboard focus restoration for Sybil Husky, Thai and English, light and dark modes. Local checks passed for 392 card points and 36 sheet rays. Build and diff checks passed.
  - Next for Codex is CP05 (Profile, Experience, Skills and Contact). The two-page view has small captions at phone widths. Mobile Story remains CP06. Safari, real touch devices and thermal measurements remain pending.

- **2026-12-17 — Passport 3D CP03 on `dev-3.0-codex` (base `1a1332c`)**
  - On `/`, drag the mat to inspect the whole book and release to return. Drag the book to turn a page. Shift + arrows hold a viewing angle in 30° steps. Escape resets the view. The gesture stays locked to the starting surface.
  - Added a centered rotation pivot, camera fit, shadow response and page edges that follow each stack. Rotation stops scheduling frames at rest. Kept the cover colors, shadow controls and CSS comparison route.
  - Build and diff checks passed. Chrome at 1440×900 confirmed closed and open views with Deep Navy and Window Light at 72%. In-app checks covered spine and page edges, drag vs flip, keyboard return, K2O back to Work I and a 390×844 back-cover drag. A local numerical check passed 576 pose and reset cases including reduced motion.
  - Codex owns follow-up after visual review. Safari, physical touch input and thermal testing remain pending. Mobile Story remains CP06.

- **2026-12-17 — Passport 3D CP02 on `dev-3.0-codex` (base `eccfb39`)**
  - Deep Navy is the initial dye on `/` when no saved choice exists. The original five colors, four shadow presets, intensity slider and storage keys remain available. Reused the existing leather and shadow assets.
  - Registered the foil artwork across all material maps, added a studio reflection to the baked environment, rounded the spine, refined the joint and stitching, strengthened the back deboss and gave the postcard a paper reverse.
  - Build and diff checks passed. Tested selection of all 24 color/shadow combinations, saved settings after reload, Thai and English labels, dark mode, Contact and toolbar fit at 320–1440 px. Chrome desktop comparison used Window Light at 72%. No Safari, thermal or physical mobile testing this round.
  - Next for Codex is CP03 free rotation. Verify the cover, spine and inserts at low viewing angles. Mobile Story remains CP06.

- **2026-12-17 — Passport 3D CP01 on `dev-3.0-codex` (integration baseline `930fae2`)**
  - On `/`, tuck the postcard and sticker under the Contact endpaper, stagger covers around multi-page jumps and prevent competing drag and keyboard turns. Restore the Work spread URL and keyboard focus after closing a reader. Wrap long focus labels and narrow-screen controls.
  - `npm run build` and `git diff --check` passed. Chrome confirmed the Contact heading, K2O and Infographic returns and Contact reload. In-app browser checks covered all seven project returns, switching 04 to 05, keyboard navigation both ways, back cover dragging, Thai dark Contact, and 320 px focus labels.
  - Codex owns CP02 (cover materials). Keep CSS v3 at `/passport` for comparison. The small-screen 3D spread still needs the planned mobile Story. Safari and physical device testing remain pending.

- **2026-12-15 — Passport CSS checkpoint and Codex handover (`dev-3.0-codex`)**
  - CSS v3 at `/passport` reached CP05 (`876914f`). Both cover edges now follow the hinge (`4fa0493`). Local recovery branch `codex/backup-css-v3-4fa0493` points to that commit.
  - Codex owns the separate integration worktree for this review. Keep AGY's `dev-3.0` at `fc58b27` as the Three.js baseline for `/`. Compare both routes before refactoring. Keep the v2.0 edits and untracked reference folder in the original checkout.
  - Preflight verified both remote heads and the incoming file list. Build and audit results go in the integration handoff. No merge back to `dev-3.0` or production release is planned in this step.


- **`2026-12-14` — Web Portfolio 3.0 (`dev-3.0` — WebGPU 3D Passport at `/passport-3d` & Unified HUD)**
  - **WebGPU 3D Passport (`src/pages/passport-3d.astro`, `src/lib/passport3d/PassportScene3D.ts`, `src/lib/passport3d/textures.ts`, `src/types/three-webgpu.d.ts`):** Built real-time 3D hardcover passport using `three/webgpu` (`WebGPURenderer` with automatic `WebGL2` fallback, `PCFSoftShadowMap`, `ACESFilmicToneMapping`), extruded cobalt leather boards, curved 5-sheet paper stack, and bilingual (`EN/TH`) `InnerPageTextureStore` canvas textures.
  - **Phase B Interactivity & Physics (`src/lib/tilt-spring.ts`):** Added Motion-Primitives spring tilt (`stiffness: 26.7`, `damping: 4.1`, `mass: 0.2`) on closed cover hover, pointer-following `hoverGlowLight`, real-time drag-to-flip, active-spread raycasting (`CaseStudyReaders`, click-to-copy email, social links), `VISITED ✓` / `ENTRY · CLEARED` stamps, and `#passport-*` URL hash sync.
  - **Unified HUD & CSS Parity (`src/components/passport/PassportDesk.astro`, `PassportBook.astro`, `src/lib/passport-engine.ts`):** Unified `/passport-3d` and `/passport` HUD with a `3D WebGPU | CSS v3` switcher, spring tilt, brighter glow, and photographic leaf shadow (`public/media/passport/leaf-shadow-real.webp`).
  - **Rules for AI Collaborators:**
    1. Always import Three.js from `'three/webgpu'` in `src/lib/passport3d/*` — never mix `'three'` and `'three/webgpu'`.
    2. Never put CSS `filter` on `.pp-book` (breaks `transform-style: preserve-3d` in `/passport`).
    3. Never modify `/` (`v2.0` production) files (`FullscreenStage.astro`, `ParallaxSlider.*`) when working on `dev-3.0`.
    4. Run `npm run build` before committing or pushing.

- **`2026-12-13` — Web Portfolio 3.0 (`dev-3.0` — Designer Passport WIP at `/passport`)**
  - **Branched `dev-3.0` from `dev-2.0`** and removed legacy `src/pages/v3/` preview route.
  - **Data & MRZ (`src/data/passport.ts`, `src/lib/mrz.ts`):** 8-spread typed model (`cover`, `profile`, `work-a`, `work-b`, `experience`, `skills`, `contact`, `back`) + ICAO 9303 TD3 2×44 MRZ generator with real check digits.
  - **Desk, Book, Curved 3D Flip & SFX (`PassportDesk.astro`, `PassportBook.astro`, `passport-engine.ts`, `passport-sfx.ts`):** Emerald cutting mat (`1..21 × 1..11` ruler + matte `mat-grain.webp`), over-book dappled leaf shadows (`leaf-shadow-a/b.webp`), Daylight ↔ Night Desk Lamp, cobalt leather rim + stitched spine + asymmetric rounded outer corners, 8-strip chained 3D curved page-flip (`CurveFlipRig`), closed-cover 3D mouse hover tilt, Mobile Single-Page Booklet, Index Flap, and procedural Web Audio SFX (Default OFF).
  - **8 Spreads, Tactile Primitives & Assets (`src/components/passport/spreads/*`, `primitives/*`, `public/media/passport/*`):** Cobalt pebbled leather (`leather-cobalt.webp`), silver foil dotted `'t'`, peeking Bangkok postcard (`postcard-bangkok.webp`), die-cut `BKK STUDIO` sticker (`sticker-bkk-craft.webp`), build-time 45° cobalt halftone portrait (`scripts/make-passport-halftone.mjs`), organic flecked paper grain (`scripts/make-passport-grains.mjs` → `paper-grain.webp`), 4 career visa stamps, 9 perforated tool postage stamps, click-to-copy email, embossed 2026 Gold Seal.
  - **Case Study Integration (`src/pages/passport.astro`, `CaseStudyReaders.astro`):** Configurable return label/target (`← Back to passport` → `.pp-desk`), `ENTRY` stamp pre-curtain hook, `cs:closed` auto-flip to last viewed project + `VISITED ✓` (`localStorage`), backwards-compatible with v2.0 `/`.
  - **Status:** Early WIP snapshot pushed to `origin/dev-3.0` — needs further visual, layout, asset, and bug polish in future focused single-agent iterations.

- **`2026-12-10` – `2026-12-12` — Web Portfolio 2.0 (`dev-2.0` — Horizontal Fullscreen Gallery + Curved Curtain)**
  - **Rauno × ObsidianUI Horizontal Fullscreen Exhibition (`FullscreenStage.astro`, `ParallaxSlider.tsx`, `ParallaxSlider.css`, `sliderProjects.ts`):**
    - Replaced vertical 7-project scroll on `/` with a single-viewport (`100dvh`) bounded (`01` → `07`) horizontal parallax gallery: large frameless sharp landscape frames (`clamp(540px, 66vw, 960px)` × `clamp(320px, 64vh, 580px)`, zero border/radius/shadow), halved `clamp(18px, 2.25vw, 34px)` gap, smooth LERP glide (`0.095`) with inner-image horizontal parallax (`0.2`), zero vertical jitter (`overscroll-behavior: none`), and center-only `smoothstep` fade for understated bottom-left project titles.
    - Top bar features `tutphong` home reset, minimal 7-line tick indicator (clickable to jump), `ABOUT` overlay toggle, `EN/TH` toggle, and Light/Dark theme toggle.
    - Single-viewport `About` overlay (`100dvh`, zero desktop scroll overflow) with circular portrait, concise bilingual bio, Education, Experience, Skills & Tools, and contact links.
  - **Dennis Snellenberg Curved Curtain Page Transition (`CurvedCurtain.astro`, `CaseStudyReaders.astro`):**
    - Added GSAP curved dome wipe transition using Top-Layer Popover API (`popover="manual"`) so the curtain sweeps cleanly above native `<dialog>.showModal()` Case Studies on open, switch (`Next`/`Prev`), and close (`← All projects` returning to the exact active slide).
  - **Remaining for v2.0 before merging to `main`:** Mobile (`390px`) / tablet (`768px`) touch-swipe & responsive QA, optional gentle center snap or `rauno.me`-style click-to-copy email if desired.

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

## 6. Web Portfolio 3.0 Roadmap & References (historical proposal, superseded by the roadmap above)

- **Notion Plan & Reference Hub:** [`Web Portfolio 3.0 — Designer Passport Plan & References`](https://app.notion.com/p/434e9bc27b358146aac7efe6d5c89efa) (under `Portfolio Library`) and [`Components` Database](https://app.notion.com/p/420e9bc27b35802aa52fc3dcdfb05363).
- **Primary Concept & Drive Reference:** Google AI Studio 2026 Builder Passport ([Passport Idea — Google Drive](https://drive.google.com/drive/folders/1ICbs0M_yYB20gQjxqT98dk1EVzS8aO4j)) — pebble navy leather passport on an architectural green cutting mat (`1..21` × `1..11` ruler grid) with animated dappled leaf shadows, blue halftone portrait, MRZ code, clickable tilted project cards + pull-out index flap, career visa stamps, skill postage stamps, die-cut stickers, and gold embossed seal, wired via `CurvedCurtain.astro` to all 7 `CaseStudyReaders.astro` dialogs.
- **Additional Collected References (v2.0 & v3.0):**
  - `rauno.me` (ultra-clean horizontal gallery, zero-stroke frames, top minimap ticks)
  - `obsidianui.dev/docs/parallax-slider` (inner-image horizontal parallax + LERP physics)
  - `aristidebenoist.com` (full-viewport exhibition + slide-down About overlay)
  - `dennissnellenberg.com` (Curved Curtain Page Transition)
  - `motion.dev` (MIT open-source spring/gesture/layout animation library — already installed in `package.json`)
  - `bencho.dev/sounds` (UI sound effects — candidate for tactile paper-flip/stamp SFX in v3.0)
- **Open Decisions (Deferred to v3.0 Kickoff):**
  1. *Spread density:* Compact 8-spread vs. Full 12-spread (TBD when starting v3.0).
  2. *Branching & timing:* Wait until `v2.0` (`dev-2.0`) is finalized and shipped, then branch `dev-3.0`.
  3. *Tactile audio SFX:* Revisit `bencho.dev/sounds` later.
  4. *Stickers & textures:* Revisit later — likely **Hybrid** (Nano Banana custom stickers/leather + SVG/CSS stamps).

---

## 7. Workflow and Checkpoints

### Gemini AGY and Codex on Portfolio 3.0

1. **Use one writer per checkout.** For the current handover Codex works on `dev-3.0-codex` in its own worktree. AGY reviews the result. When sharing the original `dev-3.0` checkout, take turns. Pick one active editor per task or work session. The other agent can read and review during that session. The active editor handles file edits and Git operations that change the shared checkout or branch, including staging, committing, pulling, merging, and pushing.
2. **Hand off before switching editors.** The outgoing editor stops editing and reports the task scope, changed files, staged or unfinished work, checks run, and the latest relevant commit if available. The incoming editor verifies `git status --short --branch` and `git diff --cached` before editing. Preserve unrelated changes and agree on any overlapping work before changing the same files.
3. **Verify before committing or pushing.** Review the diff and stage only the files for the task. Run `npm run build` successfully before every commit and push. If the remote branch has advanced, compare the matching upstream and coordinate before retrying. Keep Codex work on `dev-3.0-codex` until integration is requested.
4. **Keep the Passport safeguards.** Leave `FullscreenStage.astro`, `ParallaxSlider.css`, and `ParallaxSlider.tsx` untouched and unstaged. Stage only explicitly named files and review the staged diff before committing. Never use `git add .` or `git add -A`. Import Three.js only from `'three/webgpu'` in `src/lib/passport3d/*` and keep CSS `filter` off `.pp-book`.

### When to record a checkpoint

- Record a checkpoint when a milestone is ready for testing, a blocker affects the next person, a significant structure or workflow change lands, or unfinished work needs to be handed over. Keep routine edits such as small CSS or copy fixes in the commit message or handoff summary.
- The active editor records a shared checkpoint once in **Recent Progress Log** before handing over `dev-3.0`. For parallel work on a separate branch, share progress in the handoff summary or PR and have the person integrating it record the shared checkpoint. Update `Last updated` whenever the contents of this file change.
- Include the date (`YYYY-MM-DD`), branch, commit or PR reference if available, work completed, checks run and their results, and remaining work or blockers with the next owner.

### Build and production

- Run `npm run build` successfully before every commit and every push. Run `npm run assets:check` if media changed.
- For work explicitly targeting `main`, run `git pull --rebase origin main` from the `main` checkout before editing. If a push to `main` is rejected because the remote advanced, sync that checkout and rerun the build before retrying. For meaningful production changes, update **Recent Progress Log** and **Project Status** as applicable.
