# HANDOFF — Tutphong Portfolio v3.0 · ส่งคืนงานให้ Codex (หลัง CP09.2A.12)

_Last updated 2026-12-29 (Asia/Bangkok) · Desktop A5 ผ่าน CP09.2A.12 และ Push ขึ้น `origin/dev-3.0-codex` แล้ว · ฐานโค้ดล่าสุด `adac534` · สิทธิ์เขียนคืนให้ **Codex**_

> **สถานะล่าสุด (คืนงานจาก AGY → Codex)**
> - **Worktree:** `/Users/macbook/.codex/worktrees/dev-3.0-codex/landing-page-portfolio`
> - **Branch / HEAD:** `dev-3.0-codex` synced `0/0` กับ `origin/dev-3.0-codex` (working tree สะอาด ไม่เหลือไฟล์ค้าง)
> - **สิทธิ์รอบนี้:** AGY หยุดเขียนแล้วและคืนสิทธิ์ single-writer ให้ **Codex** บน `dev-3.0-codex` (checkout หลัก `dev-3.0` ที่ `/Users/macbook/Documents/🐰 My Space/Vibe Code/Antigravity/landing-page-portfolio` คงอยู่ที่ `06167b1` พร้อม 3 ไฟล์ v2 เดิม ไม่ถูกแตะ)
> - **Dev Server:** รันอยู่ที่ `http://127.0.0.1:4324/` (`pid 21855` ณ เวลาส่งคืน)
> - **Commit ที่ AGY ทำต่อจากฐาน `d335e37` (2 commits โค้ด + commit เอกสารส่งคืนนี้):**
>   1. `01cb4c6` — รวมงาน 33 ไฟล์ของ `CP09.2A.01–11F` + อัปเกรดฟอนต์ (`Space Grotesk` / `Plus Jakarta Sans` / `IBM Plex Sans Thai`) + ลบ fake shadow รอบรูกระดาษ + เพิ่ม hover-lift ทั้ง CPU/GPU (ครึ่งความสูง) + ตั้งค่าเริ่มต้น `/` เป็น A5 Gunmetal พื้นดำ `#000000`
>   2. `adac534` — `CP09.2A.12`: เสียง Foley จริง 2 ไฟล์, ล็อก Light Mode, Clean Print (`PCFSoftShadowMap` แก้ IGN shadow acne + Retina 2×), กระดาษ `0.25 mm`, ลบฟุตเตอร์/Fake Gutter, BG Solid 7 โปรเจคจากสีเฉลี่ยจริง, ปลดล็อก Shadow 100%, ขอบปก `2.75 mm` สมมาตร, ถอดปุ่ม Work, และ Liquid Glass UI + Bottom Nav 3 ก้อนแบบ fix width

<a id="codex-resume"></a>

## 0.0 สรุปคำตัดสินใจของเจ้าของงานที่ล็อกไว้แล้ว (ห้ามย้อนกลับโดยไม่ถาม)

1. **Default หน้าแรก `/`:** เปิดมาเป็น **Desktop A5 Archival Binder (Gunmetal)** บนพื้นหลัง **สีดำล้วน (`#000000`)**
2. **Light Mode เท่านั้น:** ล็อก `document.documentElement.dataset.theme = 'light'` ใน `src/layouts/Base.astro` และถอด `<ThemeToggle />` ออกจากทุกหน้าที่ใช้งาน (`index.astro`, `CaseStudyReaders.astro`, `PassportDesk.astro`) *(ห้ามแตะ `FullscreenStage.astro` ของ v2)*
3. **เสียง Foley จริง (`public/audio/page-flip.mp3`, `public/audio/book-close.mp3`):**
   - `flip`: `gain: 0.86` (-25%), `rate: 1.25` (+25% เร็วขึ้น), `offset: 0.41`
   - `close`: `gain: 0.42`, `rate: 1`, `offset: 0.02`
   - ปกแข็งเปิด **เงียบ** (ไม่มีเสียงกระดาษ), พลิกแผ่นในเล่น `flip`, ปิดปกเล่นเฉพาะ `close` (`book-motion.ts`)
4. **Clean Print & Shadow (`archive-studio.ts`, `archive-print.ts`, `archive-scene.ts`, `archive-inserts.ts`):**
   - ใช้ `T.PCFSoftShadowMap` + `bias: -0.00025`, `normalBias: 0.012` (ห้ามกลับไปใช้ `PCFShadowMap` ที่เกิดลายทแยง IGN shadow acne บนหน้ากระดาษ/แท็บ/สลิป)
   - เนื้อกระดาษละเอียด `1024×1448` (`±26`) วาด **ใต้ตัวหนังสือ** (`overlay 0.10` / ID card `0.08`) ไม่ทับบนหมึก; `bumpScale = 0.0022` บนกระดาษ/ปกใน, ถอด `bumpMap` ออกจากแท็บแดงและสลิปบาร์โค้ด
   - ความคม Retina: `SCALE = 2` (`1776×2520`), แท็บแดง `512×768`, สลิปและป้ายชื่อ `2×`, `anisotropy = 8`
   - ไม่มี fake shadow รอบรูกระดาษ, ไม่มี Fake Gutter Shadow แนวสันห่วง, ไม่มีเส้นขอบหลอก 3 ด้าน, และไม่มีฟุตเตอร์/เลขหน้าล่าง
5. **มิติเล่มและสีพื้นหน้าโปรเจค:**
   - ความหนากระดาษ A5: **`0.25 mm`** (`archiveThickness` = `Math.min(0.005, size.step * 0.8)`) ซิงก์ทั้ง CPU, GPU/TSL, ขอบตัด และแท็บ
   - ขอบปก A5: **`2.75 mm`** (`overhang: 0.055`) พร้อมกรอบ Gunmetal สมมาตรบนปกในขวา (`page 21`) และแท็บแดง `0.33` จัดศูนย์เลขทั้งฝั่งซ้าย-ขวา (`reverse ? 52 : 76`)
   - BG ฝั่งรูปโปรเจคทั้ง 7 งาน: **สี Solid จากค่าเฉลี่ยจริงของรูป 3 ใบ** (`['#4c5965', '#445754', '#665859', '#596e77', '#3c494b', '#ced7cb', '#b6b2ab']`) แทนรูปซ้ำเดิม
6. **UI & HUD (`index.astro`, `BookFormat.astro`, `ArchiveBackground.astro`, `CoverPicker.astro`):**
   - มุมขวาบนเหลือเฉพาะ **Sound + `EN/TH`** (ถอดปุ่ม `Work` และ Dark Mode ออกแล้ว)
   - Bottom Nav แยกเป็น **3 ก้อนลอย**: ปุ่มลูกศรวงกลมซ้าย (`42×42`), กล่องชื่อหน้าความกว้างคงที่ (`248×42`), ปุ่มลูกศรวงกลมขวา (`42×42`)
   - UI ลอยและ popover ทั้งหมดใช้ **Frosted Liquid Glass** (`--glass-surface` / `--glass-popover` / `--glass-blur` / `--glass-shadow`) อ่านง่ายทั้งบนพื้นดำ `#000000`, พื้นขาว `#ffffff` และพื้นโต๊ะลายต่างๆ
   - เงาใบไม้/หน้าต่างใน Gunmetal ปลดล็อกเป็น **100% เต็มสเกล** (เอาตัวคูณ `.24` ออกแล้ว)
7. **Hover-lift (`book-motion.ts`, `book-paper.ts`, `archive-bend.ts`):** แง้มปก/มุมกระดาษเบาๆ เมื่อ hover ฝั่งตรงข้าม (`COVER_PEEK = 0.034`, `SHEET_PEEK = 0.032`) รองรับ CPU + GPU/TSL, 0 idle frames เมื่อนิ่ง
8. **ทิศทางงานศิลป์หากจะปรับเลย์เอาต์หน้าในเพิ่ม:** เจ้าของงานไม่ชอบเลย์เอาต์ที่เป็นระเบียบแบบ UX template เรียบๆ แต่อยากได้ฟีลสนุก เท่ เป็นตัวเองตามโฟลเดอร์อ้างอิง `/Users/macbook/Documents/🐰 My Space/Vibe Code/Antigravity/URL Portfolio Website/webfolio 3.0/03 Book References/03 Archival Binder`

### ไฟล์ที่ AGY เพิ่ม/แก้นอกเหนือจากฐาน 33 ไฟล์ของ Codex (เทียบจาก `d335e37..adac534`)
- **ไฟล์ใหม่ 2 ไฟล์:** `public/audio/page-flip.mp3`, `public/audio/book-close.mp3`
- **ไฟล์ tracked ที่แก้เพิ่ม 4 ไฟล์:** `src/layouts/Base.astro`, `src/lib/passport-sfx.ts`, `src/components/CaseStudyReaders.astro`, `src/components/passport/PassportDesk.astro`
- **ไฟล์ในชุดฐาน 33 ไฟล์ที่ AGY ปรับต่อ:** `HANDOFF.md`, `scripts/test-book-motion.mjs`, `scripts/test-archive-backgrounds.mjs`, `src/data/archive-backgrounds.ts`, `src/data/book-format.ts`, `src/pages/index.astro`, `src/components/passport/{ArchiveBackground,BookFormat,CoverPicker}.astro`, `src/lib/passport3d/{archive-inserts,archive-print,archive-scene,archive-studio,archive-bend,archive-hardware,book-motion,book-paper}.ts`
- **ผลตรวจล่าสุด ณ `adac534`:** `node --test scripts/test-*.mjs` ผ่าน **41/41**, `npm run build` ผ่าน (`dist/index.html`, `dist/passport/index.html`, `dist/audio/*.mp3`), live WebGPU QA (CPU + GPU/TSL) บนพื้นดำ/ขาว/Blueprint ไร้ console error
- **ข้อสังเกตเล็กที่ยังเปิดไว้ (pre-existing / minor):**
  - แท็บ `07` มีจังหวะโผล่ฝั่งตรงข้ามแวบหนึ่งหลังกระโดด hash เร็วๆ
  - เคยพบการกด `B` สลับ `CPU → GPU` ที่ `#passport-k2o` ทำ hash หลุด 1 ครั้งในการทดสอบรอบก่อน (`GPU → CPU` คง hash ปกติ)
  - งานที่เหลือตามแผน: รีวิวเลย์เอาต์สร้างสรรค์/เนื้อหา EN/TH และ Case Study 7 งาน (`CP11`–`CP13`), **Mobile A5** (`CP14` 11 หน้า Opt C), และวัด Performance / Safari QA / Integration ขึ้น `main` (`CP15`)

---

> _หมายเหตุ: ข้อ 0.1–0.8 ด้านล่างเก็บประวัติใบส่งต่อจาก Codex ณ 22 ธ.ค. 2026 ไว้เพื่ออ้างอิงโครงสร้างโค้ดและกติกา — ให้ยึดสถานะ Git, HEAD และข้อตัดสินใจล่าสุดในส่วนบน (0.0) เป็นหลักครับ_

<a id="agy-start"></a>

## 0.1 เปิดงานและเริ่มตรวจได้ทันที

1. เปิดโฟลเดอร์นี้ใน AGY โดยตรง ตรวจ branch, Git root และรายการไฟล์ก่อนแก้ทุกครั้ง ลำดับนี้อ่านอย่างเดียว

```sh
cd "$HOME/.codex/worktrees/dev-3.0-codex/landing-page-portfolio"
git status --short --branch
git diff --cached
git rev-parse --show-toplevel
git worktree list
git log -1 --format='%H %s'
git status --short --untracked-files=all
git diff --stat
cat AGENTS.md PASSPORT-EDITING.md
```

2. ณ วันส่งต่อควรอยู่ `dev-3.0-codex` ที่ `d335e3732ae991e4a25279f5f653c1e5622193aa`, staged ว่าง, M 8 และ ?? 25 รวม 33 ไฟล์ ดูรายการข้อ 0.4 โดยเฉพาะ `src/lib/passport3d/archive-scene.ts` และ `public/media/passport/desks/` ถ้าเห็นแค่ไฟล์ v2 สามไฟล์ให้เปิดโฟลเดอร์ด้านบนใหม่ ถ้าสถานะเปลี่ยนให้ตรวจงานที่เจ้าของหรือผู้เขียนคนก่อนเพิ่ม ห้ามสั่งล้างเพื่อให้ยอดตรง
3. เปิด [K2O / แผ่นรองตัด](http://127.0.0.1:4324/?format=a5&bg=cutting#passport-k2o), [ปก A5](http://127.0.0.1:4324/?format=a5&bg=auto), [K2O / GPU](http://127.0.0.1:4324/?format=a5&bend=gpu&bg=graphite#passport-k2o) บน Desktop พอร์ต 4324 ตอบ HTTP 200 จาก worktree นี้ตอนตรวจ ถ้ายังไม่มี server ใช้ `npm run dev -- --host 127.0.0.1 --port 4324` แล้วใช้พอร์ตจริงที่ Astro แจ้ง ตรวจเจ้าของพอร์ตด้วย `lsof -nP -iTCP:4324 -sTCP:LISTEN` และ `lsof -a -p <PID> -d cwd` ถ้าชนงานอื่นอย่าปิด process นั้น
4. เทียบภาพปัจจุบันกับ `11F-EN.jpg` และ `11F-TH.jpg` ในข้อ 0.8 แล้วตรวจปก → Profile → Index → K2O → View Full Work → Esc → Experience → Back Cover ลองลากหน้า สลับ B และเปลี่ยน BG ขณะอยู่ K2O ตรวจว่าอยู่คู่เดิม การเปลี่ยน Format หรือ Design ต้องกลับปก
5. **หลังตรวจฐาน ให้เริ่มจากรีวิวงานพิมพ์ .12** จดรายการแก้รายหน้าก่อนเริ่มเขียนตามคำสั่งถัดไปของผู้ใช้ งานรอบส่งต่อนี้เป็นเอกสารและการตรวจสอบ ยังไม่มีการลงมือทำ .12 หรืออนุมัติปิดงานภาพทั้งเล่ม ห้ามถือว่าภาพตัวอย่างหรือข้อเสนอคือคำอนุมัติให้เผยแพร่
6. เมื่อคืนงานให้ Codex ให้หยุดเขียน แจ้งไฟล์ที่ตนเพิ่มจากฐาน 33 ไฟล์ ผลทดสอบ งานค้าง และ HEAD ล่าสุด แยก diff ของตนจากงานที่รับมาโดยเทียบกับสำเนาในข้อ 0.8 เพราะ `git diff` อย่างเดียวไม่แสดงเนื้อหาไฟล์ใหม่

## 0.2 ภาพรวมและขอบเขต

- Portfolio ของ **Tutphong Mungkalakul (Pun)** นักออกแบบ Graphic & Visual จุดหมายของ v3 คือเปิดดูประวัติ ผลงานจริง 7 โปรเจกต์ ประสบการณ์ และติดต่อได้ผ่านหนังสือ 3D ที่พลิกได้ รองรับไทย/อังกฤษ ธีมสว่าง/มืด และเข้าอ่าน Case Study ได้โดยกลับมาหน้าเดิม
- `/` เป็น Three.js บน Desktop มี Passport เดิมเป็นค่าเริ่มต้นและ A5 Archival Binder เป็นตัวเลือก จอเล็กใช้ HTML Story เดิมตามเงื่อนไขด้านล่าง `/passport` คือ CSS 3D รุ่นเปรียบเทียบ ไม่มี route `/passport-3d` ใน build นี้
- งานที่กำลังส่งคือ **Desktop A5, Edition 02 ที่ปรับเป็น A5 ขอบบางสมมาตร** ใช้งานจริงของเจ้าของจากข้อมูลใน repo ยึดวัสดุและงานภาพก่อนวัดความเร็ว เลี่ยงเปลี่ยนเนื้อหา ชื่อ เครดิต หรือลำดับผลงานโดยไม่มีข้อมูลจากเจ้าของ
- v1 เป็นเว็บผลงานแนว editorial ที่มี reader และสื่อหลายชนิด v2 เป็นการทดลอง fullscreen parallax ทั้งสองสายมีประวัติแยกจาก v3 อ่านข้อ 1–6 เมื่อเกี่ยวข้องเท่านั้น สถานะ production บน GitHub แยกจากสิ่งที่เห็นที่ localhost ไม่มีการเผยแพร่รอบนี้

## 0.3 สถานะ Git และ GitHub ที่ตรวจจริง

ตรวจในวันที่ 22 ธ.ค. 2026 เวลาประมาณ 12.26–12.31 น. ไทย ด้วย `git ls-remote --symref` และ `git fetch --no-tags --no-recurse-submodules --no-write-fetch-head origin` จาก [tutphong-mun/landing-page-portfolio](https://github.com/tutphong-mun/landing-page-portfolio) อัปเดตเฉพาะข้อมูล remote-tracking และวัตถุ Git ไม่ได้ pull หรือเลื่อน local HEAD นับ ahead / behind ด้วย `git rev-list --left-right --count` เฉพาะ commit ไม่รวมไฟล์ค้าง

| Branch | Local HEAD | GitHub | Ahead / behind | สถานะ |
|---|---|---|---|---|
| [dev-3.0-codex](https://github.com/tutphong-mun/landing-page-portfolio/tree/dev-3.0-codex) | `d335e37` | `d335e37` | 0 / 0 | เปิดใน worktree ที่ให้ AGY รับช่วง มีไฟล์ค้าง 33 ไฟล์ |
| [dev-3.0](https://github.com/tutphong-mun/landing-page-portfolio/tree/dev-3.0) | `06167b1` | `06167b1` | 0 / 0 | โฟลเดอร์หลัก AGY มี v2 ค้าง 3 ไฟล์ |
| `dev-2.0` | `6fff76a` | `6fff76a` | 0 / 0 | เก็บประวัติ v2 |
| `main` | `c18497f` | `2758c45` | 0 / 22 | GitHub default และสาย production มีงานใหม่ อย่าใช้ local main เป็นฐานเปรียบเทียบ production |
| `dev` | ไม่มี branch ในเครื่อง | `d98724e` | ไม่มี upstream ให้เทียบ | อยู่เหนือ `origin/main` 1 commit เป็น Work 08 G&LDH — THE APPLE ฉบับร่าง งานนี้ยังมีเพียง 7 งาน |
| `codex/backup-css-v3-4fa0493` | `4fa0493` | ไม่มี branch ชื่อเดียวกัน | ไม่มี upstream | commit นี้อยู่ในประวัติ `origin/dev-3.0-codex` แล้ว |

- ล่าสุดของ Codex คือ `d335e37` วันที่ 20 ธ.ค. “docs(passport): hand off CP09.1E and map cover exploration through CP15” ตัวงานที่ commit แล้วล่าสุดคือ `f39c919` (CP09.1E) ล่าสุดของ AGY คือ `06167b185760d023fd7a82eed30127777e09a53a` ปรับ `.gitignore` ให้ข้าม `reference/`
- **ไม่มี commit ใน local branches ที่ GitHub ยังไม่มี** ผล `git rev-list --branches --not --remotes=origin --count` เป็น 0 ทั้งสอง worktree ไม่มี staged และไม่มี stash ที่บันทึกอยู่ การ push อย่างเดียวไม่พางาน A5 ขึ้น GitHub พบ `origin/backup/2026-12-02` ที่ `6171618` ใน cache เครื่อง แต่ไม่ปรากฏเป็น branch ใน `ls-remote` จึงไม่ใช้เป็นสำเนาบน GitHub
- `dev-3.0-codex...dev-3.0` มี 24 / 1 commit เฉพาะฝั่ง ฐานร่วม `fc58b27` ฝั่ง AGY เพิ่มเพียง commit ignore ข้างต้น ส่วน 24 commit ของ Codex อยู่บน GitHub ใน branch ของตัวเองแล้ว ห้ามเข้าใจว่าเป็น 24 commit รอ push และอย่า merge หรือสลับ branch เพื่อเปิด A5
- `dev-3.0-codex...origin/main` ต่าง 36 / 22 และ `dev-3.0...origin/main` ต่าง 13 / 22 ฐานร่วม `c18497f` ส่วน `dev-3.0-codex...origin/dev` ต่าง 36 / 23 ไฟล์ที่แก้ทั้งฝั่ง v3 Codex และ `origin/main` เมื่อเทียบฐานร่วมมี `HANDOFF.md`, `src/pages/index.astro`, `src/components/CaseStudyReaders.astro`, `src/components/FestivalMap.astro`, `src/components/WristbandStack3D.astro` ควรตรวจรายไฟล์เมื่อได้รับคำสั่ง integration ข้อมูลนี้เป็นการเทียบ path ยังไม่ได้ทดลอง merge
- โฟลเดอร์รับงานคือ `/Users/macbook/.codex/worktrees/dev-3.0-codex/landing-page-portfolio` ส่วนโฟลเดอร์หลักที่ต้องเว้นไว้คือ `/Users/macbook/Documents/🐰 My Space/Vibe Code/Antigravity/landing-page-portfolio` มี unstaged `src/components/FullscreenStage.astro` (+135/−0), `src/components/ParallaxSlider.css` (+106/−38), `src/components/ParallaxSlider.tsx` (+100/−56) รวม +341/−94 ไม่มี untracked **ห้ามแก้ สั่ง stage ลบ ย้าย หรือรวม 3 ไฟล์นี้ในงาน A5**
- ตรวจซ้ำก่อนตัดสินใจเรื่อง Git ด้วย `git worktree list --porcelain`, `git branch -avv`, `git ls-remote --symref origin HEAD 'refs/heads/*'`, `git rev-list --left-right --count HEAD...@{upstream}` และ `git log --oneline @{upstream}..HEAD` ผลข้างต้นเป็น snapshot ตามเวลาตรวจ ไม่ยืนยันสถานะ Cloudflare, Actions, PR หรือเนื้อหาที่ deploy จริง

<a id="local-files"></a>

## 0.4 ไฟล์ค้างทั้งหมดใน worktree รับช่วง

M = tracked ที่แก้จาก `d335e37` แต่ยังไม่ stage, ?? = ยังไม่อยู่ใน index รายการนี้รวมการแก้ของทุก checkpoint หลัง .1E ไม่ใช่ไฟล์ที่แก้เฉพาะวันส่งต่อ วันนี้แก้ใน repo เฉพาะ `HANDOFF.md`

| สถานะ | Path จาก root | หน้าที่ / สิ่งที่เปลี่ยน |
|---|---|---|
| M | `HANDOFF.md` | ประวัติ .01–.11F และใบส่งต่อฉบับนี้ |
| M | `PASSPORT-EDITING.md` | วิธีแก้ข้อมูล ทรง ปก A5 หน้า BG และโหมดดัดกระดาษ |
| M | `scripts/test-cover-skins.mjs` | ทดสอบสกินเดิมและคู่ที่ A5 รองรับ |
| M | `src/components/passport/BookFormat.astro` | เพิ่ม A5 และ Design Skin ในเมนู Format |
| M | `src/components/passport/CoverPicker.astro` | รองรับการซ่อนตัวเลือกวัสดุ Classic เมื่อเข้า A5 |
| M | `src/data/book-format.ts` | เพิ่มสัดส่วน A5 มิติจริง ขอบและความหนา |
| M | `src/lib/passport3d/PassportScene3D.ts` | แยก motion/paper ไปใช้ร่วมกัน คง Classic, environment และ demand clock การลบโค้ดจำนวนมากใน diff ต้องอ่านพร้อมสองโมดูลใหม่ |
| M | `src/pages/index.astro` | เลือก scene, เปลี่ยนทรง/ดีไซน์, BG, Bend, pager, ภาษา, a11y, URL, reader และตรวจภาพก่อน build |
| ?? | `src/components/passport/ArchiveBackground.astro` | ปุ่ม BG, popover, ภาพตัวอย่างและป้ายสองภาษา |
| ?? | `src/data/book-design.ts` | ตารางคู่ที่รองรับ, ลำดับ 7 งาน, ภาพ, navigation และการย้ายแท็บ |
| ?? | `src/data/archive-backgrounds.ts` | ชื่อไทย/อังกฤษ, สี, ID, Auto และการตรวจค่าลิงก์ |
| ?? | `src/lib/passport3d/book-motion.ts` | กล้อง, zoom, หมุน, ลาก, wheel, keyboard, จังหวะพลิกและระดับกอง |
| ?? | `src/lib/passport3d/book-paper.ts` | grid, ค่าความโค้งกลาง, CPU deformation, grip, recoil และจุดติดแท็บ |
| ?? | `src/lib/passport3d/archive-scene.ts` | mount/destroy A5, วงจรเรนเดอร์, cache งานพิมพ์, raycast, state, URL, BG และ B |
| ?? | `src/lib/passport3d/archive-bend.ts` | TSL บน GPU, ผิวหน้า/หลัง, normal และ sync วัสดุกับ CPU |
| ?? | `src/lib/passport3d/archive-print.ts` | Canvas งานพิมพ์ 22 หน้า ตำแหน่งรูป ข้อความ เทป ซองบัตรและแผนที่ผิว |
| ?? | `src/lib/passport3d/archive-hardware.ts` | ปก ห่วง รู สกรู สัน ขอบกระดาษ แท็บและตัวป้ายห้อย |
| ?? | `src/lib/passport3d/archive-charm.ts` | การแกว่งและการคืนตัวของพวงกุญแจ |
| ?? | `src/lib/passport3d/archive-inserts.ts` | ใบ Barcode TM 04 และแถบ CMYK/เทาใต้ปกหลัง |
| ?? | `src/lib/passport3d/archive-studio.ts` | แสง ผิววัสดุ พื้นโต๊ะ และเงาสัมผัสแยกปก |
| ?? | `scripts/make-archive-desks.mjs` | สร้างพื้นลาย 6 แบบและภาพตัวอย่างด้วย Sharp รันเฉพาะตอนปรับลาย เพราะเขียนทับไฟล์ปลายทาง |
| ?? | `scripts/test-archive.mjs` | ทรง/ดีไซน์ จำนวนหน้า ลำดับแท็บ |
| ?? | `scripts/test-archive-bend.mjs` | การสลับระบบ หน้าสัมผัสและการคืนทรัพยากร |
| ?? | `scripts/test-archive-charm.mjs` | การแกว่ง การหยุดและ Reduce Motion |
| ?? | `scripts/test-book-motion.mjs` | Gesture, หมุน, ตำแหน่งห่วงและแท็บ, การพลิก ย้อนทาง ความหนาและขอบแผ่น |
| ?? | `scripts/test-archive-backgrounds.mjs` | URL, fallback, สีล้วนและขนาดไฟล์ภาพ |
| ?? | `public/media/passport/desks/graphite.webp` | A · Graphite |
| ?? | `public/media/passport/desks/cutting.webp` | B · Cutting Mat |
| ?? | `public/media/passport/desks/concrete.webp` | C · Warm Grey Concrete |
| ?? | `public/media/passport/desks/walnut.webp` | D · Walnut |
| ?? | `public/media/passport/desks/burgundy.webp` | E · Burgundy Leather |
| ?? | `public/media/passport/desks/blueprint.webp` | F · Blueprint |
| ?? | `public/media/passport/desks/samples.webp` | ภาพรวมตัวอย่าง 6 แถวตามลำดับ A–F |

**สิ่งที่ควรเก็บเมื่อเจ้าของอนุมัติ Git** เก็บ 33 ไฟล์นี้เป็นชุดที่ build ได้ (25 ไฟล์ใหม่ประมาณ 5.9 MiB รวมภาพจริง) หากเก็บแค่ tracked จะขาด imports และพื้นโต๊ะ หากเก็บแค่เอกสารจะไม่มีตัวงาน A5 บน GitHub ตรวจ diff รวมทั้งไฟล์ใหม่ ใช้ชื่อ path ชัดเจนทุกไฟล์ ห้าม `git add .` หรือ `git add -A` ห้ามรวม v2, `node_modules/`, `dist/`, `.astro/`, `public/draco/`, ภาพ QA หรือไฟล์อ้างอิงนอก repo รัน build ก่อนทุก commit และรันใหม่ก่อนทุก push เมื่อได้รับอนุมัติแยกแล้วจึงส่งไป `origin/dev-3.0-codex` ยังไม่ต้องรวมกับ `dev-3.0` หรือ `main` ผู้รวมงานค่อยเพิ่มรายการ shared log ในข้อ 4 ตอน integration

## 0.5 ทำเสร็จแล้วและข้อเลือกที่ต้องรักษา

| ช่วง | ผลลัพธ์ที่มีอยู่ |
|---|---|
| ฐาน v3 ก่อนแยก | ต้นแบบ CSS `/passport`, เสียง, Three.js ที่ `/`, WebGL2 fallback, เงาใบไม้ 4 แบบ, PMREM และการขอเฟรมเมื่อมีการเคลื่อนไหว ฐานร่วม `fc58b27` รวมเข้า Codex ที่ `930fae2` |
| CSS รุ่นเปรียบเทียบ | ถึง `4fa0493` ทำปกมีความหนา ฟอยล์ รอยตรา ภาพพิมพ์ ลาก/แตะ อ่านงานและกลับหน้า ชื่อ CP01–05 ในประวัติ CSS เป็นคนละชุดกับ 3D |
| 3D CP01–03 | `eccfb39` แก้ของแทรก URL และ focus, `1a1332c` หนัง/ฟอยล์/สันและ Deep Navy, `0a3d3ff` หมุนเล่มโดยลากพื้นและเห็นขอบกระดาษ |
| CP04–07 | `feb9574` จัด Selected Works และ hit ตามมุมหมุน, `e4abf7f` หน้าภายในสองภาษา/คัดลอกอีเมล, `6821bfc` HTML Story จอเล็ก, `12782cc` หยุดขอเฟรมเมื่ออยู่นิ่ง ใช้ canvas ซ้ำ เลื่อนโหลด 3D ของ K2O |
| CP08 / .1 | `64416f0` ใช้ข้อมูลสร้างคู่หน้า Story และ reader, `68d0a18` หกทรงและซูม 70–110% ทีละ 5% |
| CP09.1A–E | `5e152a7`, `6c627aa`, `3757911`, `28d981a`, `f39c919` วัสดุ Passport, Grimoire, Linen, Thai Codex, Industrial รวม 18 ชุดสี × 6 ทรง = 108 คู่เดิม บันทึกสีแยกวัสดุ Resume เมื่อเปลี่ยนปกระหว่างอ่านและเลื่อนโหลดสกิน |
| สำรวจแบบ A5 | พัก 15 ปกเดิม ผู้ใช้ชอบปกเข้มและขอบสัน Edition 02, รูปบุคคลใหญ่ ปรับขอบสมมาตรตามภาพอ้างอิง เลิกใช้รูหน้าต่างปกแบบ Edition 03, แท็บรุ้งและแท่งกระบอกสัน ต้นแบบ Desktop 22 หน้า และ Mobile Opt C พื้นกระดาษ 11 หน้าอยู่ข้างนอก repo |
| .2A.01–08 ในเครื่อง | เพิ่ม A5 แยกจาก `binder` และ `archive` เดิม ใช้ Design Skin ที่จับคู่ได้เท่านั้น ปก Gunmetal ห่วง 6 จุด แท็บแดงอ่อน→เข้ม 01–07 คลิกเปิดงานได้และพลิกไปกับแผ่นจริง รวม 109 คู่เมื่อรวม A5 |
| .09–10 และฮาร์ดแวร์ | ใช้ระบบพลิกและหมุนร่วม Passport ปกแข็งแยกจากแผ่นกระดาษ ลดห่วงวงนอก 25.2 → 17.8 มม. ลวด 2.7 → 1.8 มม. เล่ม 14 → 10 มม. เพื่อคืนพื้นที่พิมพ์ รักษาแนวรูห่วงตาม `04-Hardware.png` |
| .11 / .11A | ปกปัดลายโลหะ โลโก้ t จุดหลุมตื้น สกรู บาร์โค้ด แถบสี พวงกุญแจสีน้ำเงินที่ห่วงแรก แกว่งตามแรงและเก็บใต้เล่มเมื่ออ่าน .11A เป็นเครื่องมืออ้างอิง Three.js/TSL/physics แบบ local ใน `~/.codex/skills/` ไม่มี dependency ใหม่หรือ API key ในเว็บ |
| .11B–D | แผ่นโก่งตามแรง น้ำหนักและแรงคืนตัว จับบน/กลาง/ล่าง สะบัด ย้อนทาง ยกเลิก เก็บทั้ง CPU และ GPU/TSL กด B ระหว่างพลิกค้างได้ ค่าเริ่มต้น CPU |
| .11E | เพิ่มการทิ้งปลายกระดาษ เหลื่อมกอง ค่าความหนาร่วมประมาณ 0.40 มม. รายละเอียดขอบแท็บ สกรู ป้ายอะคริลิก รูปเคลือบ เทป ซองบัตร ไฟและเงาตามระยะ |
| .11F | BG เฉพาะ A5 Desktop มี A–F ตามตารางไฟล์และ `white` (#ffffff) / `black` (#000000) บวก Auto คืนพื้นเดิม สีล้วนปิด vignette และ overlay เงาใบไม้ แต่มีเงาตัวเล่ม คงหน้ากับซูมไว้เมื่อเปลี่ยน BG |

## 0.6 แผนที่โค้ดและกติกาตอนพัฒนา

**สภาพแวดล้อมที่ตรวจ** Node v24.22.1, npm 11.19.1 โครงการกำหนด Node ≥22.18 ใช้ `package-lock.json` และ `npm ci` เฉพาะตอนต้องตั้งเครื่องใหม่ มี `node_modules` ใน worktree นี้แล้ว Astro 7.3.8 static + TypeScript, `@astrojs/react` 7.1.0, React/DOM 19.3.1, motion 14.14.0, GSAP, Sharp 0.35.5 และ `@google/model-viewer` 4.4.0 ดึง Three.js 0.183.2 เข้ามา ตรวจด้วย `npm ls three` ก่อนเปลี่ยน lockfile อย่าอัปเกรดเพียงเพื่อให้ตรงตัวอย่าง r186+

| เรื่อง | จุดที่ไปแก้ / สิ่งที่ต้องทดสอบตาม |
|---|---|
| Entry และการสลับโหมด | `src/pages/index.astro` มี `syncEdition`, `switchEdition`, `layout`, lifecycle, ภาษา/ธีม, วงจร reader, pager และข้อความสำหรับ screen reader เลือก Desktop เมื่อไม่ตรง `(max-width: 800px), (max-width: 960px) and (pointer: coarse)` ต้องมี canvas เดียว ถอน listener, dispose texture และหยุด clock ตอนเปลี่ยนโหมด |
| Classic | `src/data/passport-book.ts` → `src/lib/passport3d/book-model.ts` (`compileBook`) → `work-pages.ts`, `inner-pages.ts`, `textures.ts`, `PassportScene3D.ts` และ Story ขณะนี้มี Profile, Work I/II, Experience, Skills, Contact กับสองปก แก้สกินที่ `src/data/cover-samples.ts`, `passport-colors.ts` และ `src/lib/passport3d/cover-{picker,material,detail}.ts` |
| รูปเล่ม | `src/data/book-format.ts` กำหนดทรง `passport`, `grimoire`, `spellbook`, `archive`, `binder`, `notes` ใช้ `classic` และ `a5` ใช้ `archival` เท่านั้น `src/data/book-design.ts` → `pairs` / `edition()` คัดคู่ที่รองรับ ปัจจุบันแต่ละทรงมีดีไซน์เดียว เมนู Design Skin จึงมีตัวเลือกเดียวตามทรง ส่วน Skin เปลี่ยนวัสดุใน Classic ได้ตามเดิม |
| เรขาคณิตและการควบคุม | `src/lib/passport3d/book-size.ts` แปลงขนาดกับ fit, `book-inspection.ts` คุม pivot, `book-motion.ts` คุมกล้อง timeline และ input, `book-paper.ts` คุมการโก่งของ grid 40×20 A5 กระดาษ 2.96×4.20 หน่วย เทียบ 148×210 มม. ที่ 50 มม./หน่วย มี 9 แผ่นยืดหยุ่น + ปกแข็ง 2 แผ่น พิมพ์สองด้านรวม 22 หน้า |
| Rendering | `archive-scene.ts` ใช้ `createStudioEnvironment` และ `demandClock` ร่วม Classic ใช้ `three/webgpu` เท่านั้นใน `src/lib/passport3d/*` ร่วมกับ `T.TSL` จากโมดูลเดียวกัน WebGPU และ WebGL2 เป็น backend คนละเรื่องกับ CPU/GPU Bend GPU ยังใช้ CPU เป็นผิวอ้างอิงสำหรับขอบ ห่วง แท็บและการคลิก ระวัง normal, UV หลัง, cache และการกลับมาใช้ CPU ระหว่างลาก |
| สิ่งพิมพ์ A5 | `archive-print.ts` → `ink` สร้าง canvas 888×1260 ใช้ `paint`, `label`, `paragraph`, `image`, `layouts` งานพิมพ์อิง Arial/Menlo และ fallback ไทย การห่อบรรทัดใช้ `Intl.Segmenter` แผนที่ผิวเสริมใช้ช่อง R ความนูนและ G ความหยาบ ระวังแผนที่สี sRGB กับแผนที่ข้อมูล linear เวลาสลับภาษาและคืน texture |
| เนื้อหา | `src/data/site.ts` โปรไฟล์ เครื่องมือ ทักษะ ประสบการณ์และช่องทางติดต่อ, `projects.ts` ชื่อ description/role EN/TH, `cases/<slug>.ts` เนื้อหางานเต็ม, `caseStudies.ts` โหลดด้วย glob ตัวอ่าน `src/components/CaseStudyReaders.astro` รับ `selection={cards}` ในหน้าแรก มี `Lightbox.astro`, `FestivalMap.astro`, `ModelSlot.astro` และ `WristbandStack3D.astro` ตามชนิดสื่อ ตรวจ `src/data/media-manifest.json` กับ `public/media/` และ `src/lib/media.ts` เมื่อแก้ภาพ |
| Mobile / CSS | `src/components/passport/PassportStory.astro` + `src/lib/passport3d/mobile-story.ts` เป็น Story จากหนังสือเดิม ปกหนัง 6 สี `src/pages/passport.astro` + `src/components/passport/PassportBook.astro` + `src/lib/passport-engine.ts` เป็น CSS 3D ห้ามใส่ CSS `filter` บน `.pp-book` เพราะทำให้ preserve-3d แบน เสียงอยู่ที่ `src/lib/passport-sfx.ts` |
| Build / Hosting | `astro.config.mjs` ใช้ `ASTRO_SITE` (ค่าเดิม `https://tutphong.com`) และ `ASTRO_BASE` (ค่าเดิม `/`), `predev` และ `prebuild` เรียก `scripts/copy-draco.mjs` เพื่อวางไฟล์ใน `public/draco/` ส่วน Astro build ออก `dist/` ใช้ `wrangler.jsonc` สำหรับ Cloudflare Static Assets และ `.github/workflows/deploy-pages.yml` สำหรับ Pages เมื่อ push main หรือรันด้วยมือ เฉพาะการตั้งค่าใน repo ไม่มีการตรวจ production ในรอบนี้ |

**พฤติกรรมที่ต้องรักษา**

- ผู้ใช้ใหม่เข้าที่ `/` ได้ Passport · Deep Navy ถ้ามีการตั้งค่าสกินแล้วใช้ค่าที่จำไว้ เปลี่ยน Format หรือ Design กลับปกทุกครั้ง เปลี่ยนวัสดุ Classic ระหว่างอ่านมี Resume คืนคู่เดิม ทดสอบ `/?format=archive#passport-work-a` → Linen → Industrial → Resume การเปลี่ยน BG หรือ Bend ใน A5 ต้องไม่ปิดเล่ม
- `?format=a5&bg=blueprint&bend=gpu#passport-k2o` เปิดตรงได้ `design` ตรวจผ่าน `pairs` ค่า BG จาก URL มาก่อน `pp-a5-background` เลือก Auto เพื่อล้างค่าจำ `bend=gpu` อยู่ใน URL เมื่อเปลี่ยนออกจาก A5 ลบ `bg` และ `bend` เก็บสีเดิมแยกด้วย `pp-cover-skins-v1` / `pp-cover-color` เงาภาพใช้ `pp-shadow-preset` และ `pp-shadow-opacity`
- ลากแผ่นตรงมุมบน กลาง ล่างเพื่อกำหนด grip ปล่อยช้า/สะบัด/ย้อนทางได้ ลากพื้นโต๊ะเพื่อหมุน ปล่อยเพื่อคืนตำแหน่ง ลูกศรซ้ายขวาและ wheel เปลี่ยนหน้า Shift + ลูกศรใช้ตรวจมุม Esc ยกเลิก ลดการเคลื่อนไหวตามระบบ เป้าหมายขณะอ่านนิ่งคือไม่มีเฟรมที่ขอต่อเนื่อง ห้ามเพิ่ม loop ตลอดเวลา
- `#passport-<id>` เป็นมุมมองของหนังสือ ปกหน้าปกติไม่มี hash ส่วน `#project-<slug>` เป็น reader เต็มและยังมีเส้นทางเดิม `#read-` อย่าทับ hash ของ reader ขณะเปิดอยู่ ตรวจ close, Back, focus และการสลับงาน

**สารบัญจริงบน A5** ลำดับ `archiveNavigation` เริ่ม 0 ปุ่มแท็บใช้เลข 1–7 แล้วแปลงเป็น spread ด้วย `tabSpread(tab) = tab + 2` แท็บที่อ่านถึงย้ายไปซ้ายตามแผ่น

| Spread | หน้าพิมพ์ | id / slug | เนื้อหา |
|---|---|---|---|
| 0 | 01 | `cover` | ปก Gunmetal |
| 1 | 02–03 | `profile` | รูป halftone ในซองใหญ่ ชื่อ ประวัติและเครื่องมือ |
| 2 | 04–05 | `index` | Selected Works + สารบัญกดได้ |
| 3 | 06–07 | `k2o` | K2O Songkran Music Festival |
| 4 | 08–09 | `startup-standup` | Startup Standup Comedy |
| 5 | 10–11 | `thumbnails-posters` | Netflix Thailand |
| 6 | 12–13 | `visual-content` | Article Visuals |
| 7 | 14–15 | `infographic` | Infographic |
| 8 | 16–17 | `16-personalities` | 16 Personalities |
| 9 | 18–19 | `sybil-husky` | Sybil Husky |
| 10 | 20–21 | `experience` | Experience และ Contact ในคู่เดียวกัน |
| 11 | 22 | `back` | ปกหลัง |

## 0.7 งานค้าง ข้อจำกัด และลำดับถัดไป

**P0 · รับช่วงและป้องกันงานสูญหาย** เปิด worktree ตามข้อ 0.1 ตรวจไฟล์ใหม่ให้ครบ สำเนานอก Git ช่วยเทียบงานได้ แต่ recovery จาก GitHub อย่างเดียวหยุดที่ CP09.1E ตรวจ diff อีกครั้งก่อนขออนุมัติเก็บ checkpoint โดยเฉพาะส่วนที่แยกออกจาก `PassportScene3D.ts` ยังไม่มีการรับรองว่า .11F เป็นงานภาพ final ผู้ใช้ยังไม่ได้เลือกให้เปลี่ยน BG หรือ Bend เริ่มต้น

**P1 · CP09.2A.12 เป็นข้อเสนอสำหรับรอบพัฒนาถัดไป** ตรวจ layout และ typography 22 หน้า EN/TH หลังเจ้าของส่งงานให้ทำต่อ

1. เปิด `archive-print.ts` คู่กับ `archive-scene.ts` และ `src/pages/index.astro` ตรวจภาพขนาดจริงทั้งปก Profile และ K2O เป็นชุดนำร่อง เน้นสมมาตรของขอบกระดาษ ระยะจากห่วง ความคมชื่อและบรรทัดไทย ความต่างผิวพิมพ์/เทป และพื้นที่หายใจของรูป ไม่เปลี่ยนงานจริงหรือครอปสาระสำคัญทิ้ง
2. ตรวจชื่อยาว เช่น Startup Standup, ภาพหลายสัดส่วนของ Netflix และ Infographic, ปุ่ม View Full Work, ข้อมูลท้ายหน้า 20–21 และปกหลังในสว่าง/มืด ที่ 70, 100, 110% จดปัญหาเป็นรายหน้า แยกการแก้พิมพ์จากการแก้ motion หรือ BG
3. เมื่อย้ายงานพิมพ์ให้อัปเดต `hit()` ด้วย หน้า 05 ใช้ `indexY=310`, `indexStep=108`, หน้า 07–19 เลขคี่ใช้ `workY=1004` สูง 100 ช่วง x 96–808, หน้า 21 ใช้แถบ y 634–1100 แบ่งที่ 790 และทุก 103 หน่วย พิกัดอิง 888×1260 ตรวจทั้งเมาส์และปุ่ม a11y ใน DOM ให้เปิดจุดเดียวกัน
4. เกณฑ์เสนอให้ปิด .12 คือ 12 มุมมอง × 2 ภาษา ไม่มีข้อความขาด/ชนขอบ/เล็กผิดปกติ สารบัญและแท็บตรง 7 งาน ปุ่มเปิดและปิดกลับถูกหน้า Contact ใช้ได้ พลิกไปกลับไม่หลุดห่วง เปรียบเทียบ CPU/GPU และภาพก่อน–หลัง พร้อมบันทึกข้อจำกัดจริง กรณีต้องใช้ clipboard หรือลิงก์ภายนอกให้ทดสอบโดยไม่ส่งข้อความ

**P2 · หลัง Desktop** เก็บ regression เรื่อง resize, URL, การคืน focus, การเปิดปิดซ้ำ, theme/ภาษา และการเปลี่ยนข้ามเล่ม ทำ Mobile A5 แยกเมื่อผู้ใช้พร้อม ยึด Opt C ล่าสุด พื้นกระดาษ ระยะขอบสมมาตร UI บนล่างน้อย ไม่มีแท็บข้างหรือรูเจาะ 11 หน้าคือ Profile, Index, 7 งาน, Experience, Contact ยังไม่ได้ทำเป็นโหมดบนเว็บ อย่าเพิ่ม back cover เป็นหน้าที่ 12 โดยพลการ

**P3 · แผนระยะถัดไป** พักงานสำรวจปก 5 × 3 แบบจนผู้ใช้เรียกกลับมา CP09.2B–E เป็นสายงานปกเดิมแบบมีเงื่อนไข CP09.3 และ CP10 มีบางส่วนทำเฉพาะ A5 แล้ว ตรวจส่วนที่เหลือก่อนทำซ้ำ CP11–14 ครอบคลุมเนื้อหา งาน reader และ Story ตามตารางถัดไป CP15 ค่อยวัดความเร็ว ความร้อนและหน่วยความจำตามที่ผู้ใช้จัดลำดับ ยังไม่ตัด CPU หรือ GPU ออก

**ประเด็นเปิดจากโค้ดและการตรวจ**

- รายการ A5 ผูก `archiveWorks`, `archivePhotos`, `layouts` และ `reds` ตาม index ส่วน reader รับ cards จาก Classic มีค่าคงที่ 7 งานและเลขหน้าหลายจุดใน print, scene, a11y ถ้าจะเพิ่ม/ซ่อน/สลับต้องตรวจทุกแหล่งและแก้ tests ด้วย เปลี่ยน `passport-book.ts` อย่างเดียวไม่เปลี่ยน A5
- Canvas บางหัวข้อ ชื่อ และปีเป็นข้อความอังกฤษคงที่ `paragraph` ลดขนาดถึง 15 และ `fillText` จำกัดความกว้าง อาจบีบคำไทย ข้อความยาวและฟอนต์ fallback ต่างระบบยังต้องตรวจ ไม่มีข้อสรุปว่าทุกหน้าเสียหรือแปลครบทุกบรรทัด
- GPU ใช้ค่าประมาณการหดตามแนวสูง หน้าสัมผัส CPU ยังจำเป็น ไม่รับประกันความเหมือนทุกพิกเซลหรือความเร็วสูงกว่าบนทุกเครื่อง ฟิสิกส์เป็นแบบจำลองตามเวลาและสปริง ไม่มีระบบตรวจการชนของทุกชิ้น
- สลับ Desktop A5 ไป Story ใช้คนละชุด id โดยเฉพาะชื่อโปรเจกต์กับ `work-a` / `work-b` ทดสอบเปิด–ปิด canvas แล้ว ยังต้องตรวจตำแหน่งที่กลับมาครบทุก hash บนเครื่องสัมผัสจริง
- `/media/` บางจุดใน `archive-print.ts` และ `archive-studio.ts` เป็น absolute path จาก root ก่อนใช้ Pages ที่มี base path ต้องตรวจภาพกับ `ASTRO_BASE` เพิ่ม การ build ที่ root ยังยืนยันเรื่องนี้ไม่ได้
- `assets-src/` เป็นไฟล์ต้นฉบับนอก Git ไม่มี ledger `assets-src/images/.standins.json` ใน worktree นี้ ไม่รัน `assets:standins` เพื่อแก้ตัวเลขตรวจ เพราะอาจสร้างไฟล์แทนที่ไม่ต้องการ ให้ตามต้นฉบับจากเจ้าของหากต้องปรับภาพจริง

## 0.8 สิ่งที่ตรวจแล้ว หลักฐาน และวิธีตรวจซ้ำ

**ตรวจซ้ำ 22 ธ.ค. 2026 ก่อนส่งต่อ** โค้ดเว็บชุดเดิม ไม่ได้แก้หน้าเว็บหรือ dependencies รอบนี้

| วิธีตรวจ | ผลและขอบเขต |
|---|---|
| `git status --short --branch`, `git diff --cached` และ `git diff --check` | ตรวจทั้งสอง worktree และเทียบรายการไฟล์ก่อนส่งต่อ ไม่มี staged ในทั้งสองที่ ตรวจไฟล์ใหม่แยกเพราะ diff ปกติไม่รวมไฟล์เหล่านั้น |
| `node --test scripts/test-*.mjs` | ผ่าน 38/38 ไม่มี skip ครอบคลุมข้อมูลหนังสือ สกิน ทรง A5, motion, bend, charm และ BG |
| `npm run build` | ผ่านทั้ง prebuild ที่คัดลอก Draco และ Astro static ได้ `dist/index.html` และ `dist/passport/index.html` การ build ไม่ได้ deploy |
| TypeScript 5.9.3 เฉพาะส่วน | ผ่าน noEmit ตามคำสั่งด้านล่าง ใช้เครื่องมือชั่วคราวในเครื่อง ไม่ใช่การตรวจ Astro ทั้งโครงการ |
| `npm run assets:check` | ออกด้วยรหัส 0 แต่ผ่านเกณฑ์ 52/72 ความกว้างต่ำกว่า 1200 px อีก 20 รายการ ไม่มีไฟล์ขาดในชุดที่ตรวจ งาน 01–07 มีคำเตือนตามลำดับ 2, 2, 3, 0, 4, 7, 2 ตัวเลขนี้คนละขอบเขตกับ manifest สื่อทั่วไป 123 รายการ |
| Sharp ตรวจไฟล์จริง A5 | พบ `public/media/<name>-800.webp` ครบทั้ง 21 รูปใน `archivePhotos` กว้าง 800 px และมี `profile-halftone.webp` ในชุดคำเตือน 20 รายการ ชื่อที่ตรงกับภาพ A5 คือ `02-standup-kv` (960), `05-info-ev-sales` และ `05-info-skills` (1024) ต้นฉบับของการ์ด `07-sybil-card-supreme` กับ `07-sybil-card-mage` กว้าง 900 และอยู่นอกชุดตรวจดังกล่าว ตรวจภาพที่ซูมจริงก่อนตัดสินใจขอไฟล์เพิ่ม |
| Chrome headless ผ่าน Playwright, WebGPU, 1440×900 | เปิด `/?format=a5&bg=cutting` ตั้งลดการเคลื่อนไหว เลือกทีละมุมมอง 0–11 สองรอบ EN + CPU และ TH + GPU ตรวจ hash, โหมด, หนึ่ง canvas และเก็บภาพครบ 24 ภาพ ดูภาพรวมแล้ว ตรวจช่วงนิ่ง 500 ms หลังถึงปกหลังพบคำขอเฟรมเพิ่ม 0 ครั้ง เป็นตัวอย่างสั้น ๆ |
| Chrome WebGL2 สำรอง | ปิดการมองเห็น `navigator.gpu` ในหน้าทดสอบ เปิด `/?format=a5&bg=graphite#passport-k2o` คลิก View Full Work จริงครบ 7 งาน เข้า `#project-…` และ Esc กลับ `#passport-…` งานเดิมครบ ไม่พบ page error หรือ console error ในสองรอบ Chrome |
| จอเล็กและ CSS | ย่อเป็น 390×844 แล้ว A5 canvas ถูกถอน ปุ่ม BG ซ่อน มี Story ตรวจ `/passport` พบ `.pp-book` หนึ่งเล่ม เป็นการตรวจเปิดหน้าเบื้องต้น |

หากมี TypeScript 5.9.3 ให้ใช้ `tsc` ใน PATH แทนตำแหน่งชั่วคราวนี้เมื่อจำเป็น

```sh
/private/tmp/cp092a-tp/node_modules/.bin/tsc --noEmit --target es2022 --lib es2022,dom,dom.iterable --moduleResolution bundler --module esnext --allowImportingTsExtensions --skipLibCheck src/lib/passport3d/archive-*.ts src/lib/passport3d/book-motion.ts src/data/archive-backgrounds.ts src/data/book-design.ts
```

**ผลเดิมในบันทึก .09–.11F** เคยตรวจการลาก/หมุน ย้อนทาง หยุดนิ่ง แกว่งห้อย สลับ CPU → GPU → CPU ระหว่างจับหน้า เลือกพื้น 8 แบบกับ Auto การจำค่าหลังโหลดใหม่ สลับเร็ว แป้นพิมพ์ ซูม และสีขาว/ดำ ดูเงื่อนไขแต่ละรอบด้านล่าง รอบส่งต่อไม่ได้ทวนทุกชุดทดสอบเดิม

**ยังต้องตรวจ** Safari และ touch บนเครื่องจริง รวมถึงการปัด การคัดลอกอีเมลและ focus เมื่อกลับจาก reader, ทุกคู่ภาษา × Bend × backend × BG และซูม, ตรวจภาษาและแนวขอบที่ขนาดจริงโดยเจ้าของงาน, การอ่านทิ้งไว้ 5 นาที หน่วยความจำ ความร้อนและแบตเตอรี่, build บน base path อื่นและสภาพ production ยังไม่รับรองการ deploy

### สำเนาในเครื่องสำหรับรับช่วง

โฟลเดอร์นี้อยู่ **นอก Git** แยกจากทั้งสอง worktree เก็บเป็นสำเนา ณ วันส่งงาน เนื้อหาจะไม่ตามการแก้ครั้งถัดไป

`/Users/macbook/.codex/visualizations/2026/12/20/01a291ff-08c0-78b1-b766-7af85a75d0d1/AGY-Handoff-2026-12-22`

- `HANDOFF.md` สำเนาเอกสาร ส่วนไฟล์ที่ใช้อัปเดตจริงอยู่ใน worktree ข้อ 0.1
- `A5-local-d335e37-33-files.zip` เก็บเนื้อหาเต็มของ 8 M + 25 ?? ตาม path ข้อ 0.4 ไม่มีไฟล์อื่นจากฐาน Git ไม่มี .git, v2 ที่ค้าง, dependencies หรือไฟล์ ignored เป็นสำเนาเฉพาะงานค้าง ต้องใช้ร่วมกับฐาน `d335e37` หากต้องกู้ ให้เทียบในโฟลเดอร์แยกก่อนเสมอ ห้ามแตกทับ worktree ที่กำลังทำงาน
- `SHA256SUMS.txt` เก็บ hash ของ 33 ไฟล์ ใช้ตรวจจาก root ของ worktree ก่อนเริ่มแก้ด้วย `shasum -a 256 -c "/Users/macbook/.codex/visualizations/2026/12/20/01a291ff-08c0-78b1-b766-7af85a75d0d1/AGY-Handoff-2026-12-22/SHA256SUMS.txt"` หลังเริ่มแก้จะพบความต่างตามปกติ ใช้เทียบกับสำเนา ZIP เมื่อต้องแยกงานที่ทำเพิ่ม
- `11F-EN.jpg` และ `11F-TH.jpg` ภาพรวม 12 มุมมองต่อภาษา ส่วน `QA-11F.zip` เก็บภาพขนาดจริง `en-00.jpg` ถึง `en-11.jpg` และ `th-00.jpg` ถึง `th-11.jpg` กับผล build, tests, assets, การเปิดหน้าและ reader ในเครื่อง

### ไฟล์อ้างอิงสำหรับรีวิวภาพ

ตำแหน่งแม่บน Mac เครื่องนี้คือ `/Users/macbook/.codex/visualizations/2026/12/20/01a291ff-08c0-78b1-b766-7af85a75d0d1/`

| ต้องการดู | เปิดใต้ตำแหน่งแม่ |
|---|---|
| เป้าหมาย A5 ขอบบาง | `Archive-04-A5-02/Compare.html`, `Archive-04-A5-02/Archive-04-A5-02.pdf`, `Archive-04-A5-02/Overview.jpg` และ `Screens/` ภายในโฟลเดอร์เดียวกัน |
| ฮาร์ดแวร์และการเปรียบเทียบแนวทาง | `Archive-04-Red-3D-Open-Spine/04-Hardware.png` เป็นหลักสำหรับสัดส่วนห่วง เก็บ `Archive-04-Desktop-02/` กับ `Archive-04-Desktop-03-Complete/` สำหรับดูประวัติการเลือก |
| ฟิสิกส์และวัสดุ | `CP09-2A-11D/CPU-vs-GPU.jpg` และ `CP09-2A-11E/` มี `A5-Visual.mp4`, `A5-Before-After.jpg`, `A5-Details.jpg` |
| พื้นหลัง | `CP09-2A-11F/` มี `A5-BG-Overview.jpg`, `A5-BG-Covers.jpg`, `A5-BG-K2O.jpg`, `A5-BG-Menu.png` |
| Mobile ที่ยังเป็นแบบ | `Archive-04-Mobile-Paper/Archive-04-Mobile-Paper.pdf` และ PNG รายหน้าในโฟลเดอร์นี้ |

---

## บันทึกเทคนิคย้อนหลังและแผนระยะยาว

เรียง checkpoint ล่าสุดก่อน สถานะการทดสอบและขั้นถัดไปในแต่ละรายการเป็นของวันที่บันทึก ให้ใช้ข้อ 0.1–0.8 เป็นสถานะปัจจุบัน

**CP09.2A.12 · 2026-12-29 · Desktop A5 Polish, Real Foley, Light-Only, Clean Print & Liquid Glass UI** ฐาน `01cb4c6` บน `dev-3.0-codex` (โดย AGY)

- **เสียง Foley จริง (`public/audio/page-flip.mp3`, `public/audio/book-close.mp3`, `src/lib/passport-sfx.ts`, `src/lib/passport3d/book-motion.ts`):** โหลดและ decode เสียงจริงผ่าน Web Audio API (คง synth fallback เดิม), เสียงพลิกกระดาษลดความดัง 25% (`gain: 0.86`) และเร่งเร็วขึ้น 25% (`rate: 1.25`), หน้าปกแข็งเงียบตอนเปิดและเล่นเฉพาะเสียง `close` ตอนปิดเล่ม พร้อมอัปเดตเทสต์ใน `scripts/test-book-motion.mjs`
- **Light Mode เท่านั้น (`src/layouts/Base.astro`, `src/pages/index.astro`, `src/components/CaseStudyReaders.astro`, `src/components/passport/PassportDesk.astro`):** ล็อก `dataset.theme = 'light'` และถอดปุ่ม `<ThemeToggle />` ออกจากทุกหน้าที่ใช้งาน (ไม่แตะไฟล์ v2)
- **Clean Print & Retina (`archive-studio.ts`, `archive-print.ts`, `archive-scene.ts`, `archive-inserts.ts`):** เปลี่ยน `PCFShadowMap` → `PCFSoftShadowMap` (`bias: -0.00025`, `normalBias: 0.012`) แก้ลายทแยง IGN Shadow Acne บนหน้ากระดาษ/แท็บ/สลิปบาร์โค้ดทั้งหมด, ย้ายเนื้อกระดาษละเอียด `1024×1448` ไปไว้ใต้หมึก, ลด `bumpScale` เหลือ `0.0022` (ถอด bump จากแท็บแดงและสลิปบาร์โค้ด), อัปคม `SCALE = 2` (`1776×2520`), แท็บแดง `512×768`, สลิปและป้ายชื่อ `2×` พร้อม `anisotropy = 8`
- **รูปเล่มและงานพิมพ์ A5 (`book-paper.ts`, `book-format.ts`, `archive-print.ts`, `archive-inserts.ts`, `archive-hardware.ts`):** ลดความหนากระดาษจาก `0.40 mm` เหลือ `0.25 mm` (`0.005` หน่วย, ซิงก์ทั้ง CPU และ GPU/TSL), ลบฟุตเตอร์/เลขหน้าล่างและ Fake Gutter Shadow + เส้นขอบหลอก 3 ด้าน, เปลี่ยน BG ฝั่งรูปทั้ง 7 โปรเจคเป็นสี Solid จากค่าเฉลี่ยสีจริงของรูป 3 ใบ (`#4c5965`, `#445754`, `#665859`, `#596e77`, `#3c494b`, `#ced7cb`, `#b6b2ab`), ปรับขอบปกเป็น `2.75 mm` (`overhang: 0.055`) พร้อมกรอบ Gunmetal สมมาตรบนปกในขวา (`page 21`) และจัดศูนย์เลขแท็บแดงทั้งสองฝั่ง
- **HUD & Liquid Glass (`index.astro`, `BookFormat.astro`, `ArchiveBackground.astro`, `CoverPicker.astro`):** ปลดล็อกเงาใบไม้/หน้าต่างใน Gunmetal เป็น 100% เต็มสเกล, ถอดปุ่ม `Work` ออกจากมุมขวาบน, แบ่ง Bottom Nav เป็น 3 ก้อนลอยแยก `[‹ 42×42]` `[ชื่อหน้าคงที่ 248×42]` `[› 42×42]` และอัปเกรด UI ลอยทั้งหมดเป็น Frosted Liquid Glass ที่อ่านง่ายทั้งบนพื้นดำ (`#000000`), พื้นขาว (`#ffffff`) และพื้นโต๊ะลายต่างๆ
- **การตรวจ:** ผ่าน `tsc --noEmit`, `node --test scripts/test-*.mjs` (41/41), `npm run build` และตรวจ live WebGPU (CPU + GPU/TSL) ไร้ console error

**CP09.2A.11F+ · 2026-12-22 · Checkpoint `01cb4c6` บน `origin/dev-3.0-codex`** (โดย AGY)

- เก็บงานฐาน 33 ไฟล์จาก `CP09.2A.01–11F` ขึ้น `origin/dev-3.0-codex` พร้อมอัปเกรดฟอนต์ (`Space Grotesk`, `Plus Jakarta Sans`, `IBM Plex Sans Thai`), ลบ fake shadow รอบรูกระดาษ, เพิ่ม hover-lift ทั้ง CPU/GPU (ครึ่งความสูง) และตั้งค่าเริ่มต้น `/` เป็น A5 Gunmetal บนพื้นดำ `#000000`

**CP09.2A.11F · 2026-12-21 · เลือกพื้นหลัง Desktop A5** ฐาน `d335e37` ใน worktree `dev-3.0-codex` ยังไม่ commit หรือ deploy

- เปิด `/?format=a5&bg=cutting#passport-k2o` หรือกด BG บนแถบด้านบน ตัวเลือก A–F พร้อมขาวและดำล้วนใช้ได้ทั้ง CPU และ GPU คงหน้าและซูม พื้นล้วนปิดแสงขอบจอและเงาใบไม้ เก็บเงาจริงของหนังสือ เลือก Auto เพื่อคืนพื้นตามธีมและล้างค่าที่จำไว้
- เมนูอยู่ใน `ArchiveBackground.astro` และ `index.astro` รายการอยู่ใน `src/data/archive-backgrounds.ts` การเลือกใน `archive-scene.ts` และพื้นผิวกับไฟใน `archive-studio.ts` ใช้แผนที่ผิวใน `public/media/passport/desks/` สร้างซ้ำได้ด้วย `node scripts/make-archive-desks.mjs` โหลดภาพขนาดเต็มเฉพาะแบบที่เลือก
- ผ่าน build, TypeScript เฉพาะโมดูล 3D, Node 38 ข้อรวม `scripts/test-archive-backgrounds.mjs` และ Chrome WebGPU / WebGL2 ตรวจสีพิกเซลจริงบนพื้นขาวและดำ ทดสอบสลับเล่ม ภาษา ธีม จอแคบ คีย์บอร์ด การจำค่า การพลิกและการหยุดขอเฟรม ภาพปกและ K2O ทั้ง 8 แบบอยู่ในโฟลเดอร์ภาพ Codex `CP09-2A-11F`
- ยังไม่ได้ทดสอบ Safari หรือวัดประสิทธิภาพ ขั้น .12 เป็นงานพิมพ์และตัวอักษร 22 หน้า EN/TH ส่วน Mobile ยังใช้ Story เดิม

**CP09.2A.11E · 2026-12-21 · แสง วัสดุ และน้ำหนักกระดาษ Desktop A5** ฐาน `d335e37` ใน worktree `dev-3.0-codex` ยังไม่ commit หรือ deploy

- ยังมีทั้งสองโหมด เปิด `/?format=a5#passport-k2o` สำหรับ CPU หรือ `/?format=a5&bend=gpu#passport-k2o` สำหรับ TSL กด B สลับขณะจับหน้าได้ เล่มแรกและค่าเริ่มต้น CPU ยังเหมือนเดิม
- `book-paper.ts` กับ `book-motion.ts` ปรับการโก่งใกล้ห่วง การทิ้งน้ำหนัก ปลายแผ่นคืนตัว และตำแหน่งของแต่ละชั้น A5 ใช้ความหนาเดียวกันประมาณ 0.40 มม. ทั้งสองหน้า ขอบตัด และแผ่นใน `archive-bend.ts` เป็นการจำลองด้วยเส้นโค้งและแรงสปริง การหดตามความสูงบน GPU ยังเป็นค่าประมาณ
- `archive-studio.ts` แยกเงารองปกสองฝั่งและปรับแสงตามธีม `archive-hardware.ts` กับ `archive-scene.ts` เพิ่มความลึกของหัวสกรู ขอบป้ายอะคริลิกและแท็บแดง `archive-print.ts` แยกผิวด้านของกระดาษกับความเงาของภาพ เทป และซองบัตร โดยใช้ผลงานและเลย์เอาต์เดิม
- ผ่าน build, TypeScript เฉพาะโมดูลที่เกี่ยวข้อง และ Node 36 ข้อ รวมการทดสอบใหม่ใน `scripts/test-book-motion.mjs` และ `scripts/test-archive-bend.mjs` ตรวจครบ 22 หน้าใน Chrome และเทียบ CPU → GPU → CPU ขณะจับ 4 ท่าทั้ง WebGPU และ WebGL2 ทดสอบสลับภาษา ธีม แท็บ ลิงก์เคส และกลับมาหยุดขอเฟรมเมื่ออ่านนิ่ง
- ภาพจากเว็บและคลิปอยู่ในโฟลเดอร์ภาพ Codex `CP09-2A-11E` ชื่อ `A5-Before-After.jpg`, `A5-Details.jpg` และ `A5-Visual.mp4` ให้ดูภาพและจังหวะก่อนคุยเรื่องประสิทธิภาพ ยังไม่ได้วัดหรือทดสอบ Safari ขั้น .12 ตามแผนเป็นงานพิมพ์และตัวอักษร EN/TH ทั้ง 22 หน้า เก็บ Mobile แยกภายหลัง

**CP09.2A.11D · 2026-12-21 · เทียบ CPU กับ GPU (TSL) สำหรับการพลิกกระดาษ A5 บน Desktop** ฐาน `d335e37` ใน worktree `dev-3.0-codex` ยังไม่ commit หรือ deploy

- เปิด `/?format=a5#passport-k2o` (CPU เดิม) หรือ `/?format=a5&bend=gpu#passport-k2o` (ทดลอง GPU) เลือก Bend บนแถบด้านบน หรือกด B ระหว่างลากค้าง สลับได้โดยคงหน้า มุม และซูม บันทึกโหมดใน URL ออกจาก A5 แล้วกลับมาใช้ CPU
- `src/pages/index.astro` และ `archive-scene.ts` จัดการปุ่มและวงจรของฉาก `archive-bend.ts` ใช้ TSL positionNode กับ normalLocal บนแผ่นราบสองด้าน ใช้ค่าความโค้งและท่าพลิกร่วมกับ `book-paper.ts` การหดตามความสูงเป็นค่าประมาณใน shader ส่วน CPU ยังคำนวณผิวหน้าสำหรับห่วง ขอบและแท็บ และคืนข้อมูลคลิกครบเมื่อวางแผ่น
- ผ่าน build, TypeScript ส่วนที่แก้, Node 34 ข้อรวม `scripts/test-archive-bend.mjs` และ Chrome WebGPU / WebGL2 เทียบสี่ท่าบนหน้า K2O ทั้งจับบน กลาง ล่าง และย้อนกลับ ทดสอบปุ่ม B การเปลี่ยนภาษา ธีม URL สลับเล่ม การหยุดขอเฟรมเมื่ออ่านนิ่ง และการซ่อนปุ่มบนมือถือ ภาพจากเว็บอยู่ในโฟลเดอร์ภาพ Codex `CP09-2A-11D/CPU-vs-GPU.jpg`
- คง CPU เป็นค่าเริ่มต้น ยังไม่สรุปเรื่องความเร็ว พลังงานและหน่วยความจำ ควรวัดบนอุปกรณ์จริงและตรวจ Safari ก่อนพิจารณาเปลี่ยนค่าเริ่มต้น ขั้นถัดไปตามแผน .12 เก็บงานพิมพ์และ typography 22 หน้า EN/TH จากนั้นค่อยทำ Mobile แยก

**CP09.2A.11C · 2026-12-21 · ทดลองจับมุมและสะบัดกระดาษ A5 บน Desktop** ฐาน `d335e37` ใน worktree `dev-3.0-codex` ยังไม่ commit หรือ deploy

- เปิด `/?format=a5#passport-k2o` ลากจากบน กลาง และล่างในระยะเดียวกัน เทียบการสะบัดสั้นกับหยุดค้างก่อนปล่อย ลองสะบัดย้อนขณะยกแผ่นไว้ประมาณหนึ่งในสามของหน้า
- `book-motion.ts` ใช้จุดจับในพิกัดเล่มกับทิศและความเร็วแนวนอนในช่วงท้าย 90 มิลลิวินาที กำหนดว่าจะพลิกหรือคืนหน้า ระยะเวลาหลังปล่อย และแรงส่ง `book-paper.ts` ปรับแนวโค้งตามจุดเริ่มจับและชดเชยความสูงกระดาษช่วงบิด คงแนวรูและแท็บ ปกแข็งและ Passport ใช้จังหวะเดิม ดูวิธีลองใน `PASSPORT-EDITING.md`
- ผ่าน build, TypeScript ส่วนที่แก้, Node 32 ข้อ รวม `scripts/test-book-motion.mjs` ตรวจตำแหน่งจับสองทิศทาง การหยุดค้าง สะบัดย้อน และการยืดเมื่อสะบัดแรง ลอง Chrome WebGPU และ WebGL2 หน้า K2O และตรวจว่าไม่มีเฟรมเพิ่มเมื่ออ่านนิ่ง ทดสอบสลับเล่มแบบ Reduce Motion คลิปกับภาพเทียบอยู่ในโฟลเดอร์ภาพ Codex `CP09-2A-11C` นอก repo
- ใช้จุดจับแรกตลอดการลาก ความเร็วแนวตั้งไม่มีผลต่อแรงสะบัด ยังไม่ได้ทดสอบ Safari หรือจำลองการชนทุกชิ้น ขั้นถัดไปที่เสนอ .11D ทดลองเปรียบเทียบ TSL กับ CPU หากต้องการ แล้ว .12 เก็บงานพิมพ์ 22 หน้า งานวัดระยะยาวและ Mobile แยกทำภายหลัง

**CP09.2A.11B · 2026-12-21 · ทดลองพลิกกระดาษ A5 บน Desktop** ฐาน `d335e37` ใน worktree `dev-3.0-codex` ยังไม่ commit หรือ deploy

- เปิด `/?format=a5#passport-k2o` ลากสั้นช้า ๆ แล้วปล่อย ลากค้างที่กลางเล่ม พลิกย้อนและกดลูกศรเทียบกัน `archive-scene.ts` เลือกกระดาษ archive เฉพาะ A5 ปกยังแข็งและ Passport ใช้เส้นโค้งเดิม
- `book-paper.ts` คุมแนวโค้งจากขอบรูไปถึงปลายแผ่นและแรงคืนตัวแบบสปริงตามเวลาที่ผ่านไป `book-motion.ts` กำหนดเวลาหลังปล่อยตามระยะที่เหลือ และให้ปกเปิดนำ 135 มิลลิวินาทีเวลาข้ามหลายหน้า
- ผ่าน build, TypeScript ส่วนที่แก้, Node 28 ข้อ รวม `scripts/test-book-motion.mjs` ตรวจความกว้างแผ่น ความต่อเนื่องเมื่อปล่อยและย้อนกลับ การหยุดเรนเดอร์ และระยะห่างปกขณะข้ามเล่ม ลอง Chrome WebGPU / WebGL2 และสลับเล่มแบบ Reduce Motion แล้ว คลิปจากเว็บอยู่ในโฟลเดอร์ภาพ Codex `CP09-2A-11B/A5-Curl.mp4` นอก repo
- .11A ติดตั้งคู่มือ 3D ในเครื่อง Codex แล้ว ขั้นถัดไปที่เสนอ .11C ให้ความสูงจุดจับและความเร็วสะบัดมีผลต่อแผ่น ตอนนี้แนวบิดยังคงที่ ความเร็วช่วยตัดสินว่าจะพลิกหรือคืนหน้าเท่านั้น .11D ค่อยพิจารณาทดลอง TSL เทียบกับผิว CPU เดิม ยังเหลือ Safari, การวัดระยะยาวและ Mobile

**CP09.2A.11 · 2026-12-21 · วัสดุและแสง A5 พร้อมทดลองบน Desktop** ฐาน `d335e37` ใน worktree `dev-3.0-codex` งานยังอยู่ในเครื่อง ไม่มี commit ใหม่หรือ deploy

- เปิด `/?format=a5` คลิกป้ายสีน้ำเงินให้แกว่ง หรือลากพื้นโต๊ะแล้วปล่อย พวงกุญแจยึดห่วงแรก แกว่งตามการหมุนและเก็บใต้เล่มขณะอ่าน ใช้ `archive-charm.ts` กับ `archive-hardware.ts` เมื่อเปิด Reduce Motion งดแรงสะบัด
- `archive-studio.ts` จัดไฟ เงาจากรูปทรงจริงบนโต๊ะและกระดาษ รวมทั้งผิวโลหะและเส้นใย `archive-print.ts` และ `archive-scene.ts` เชื่อมงานพิมพ์กับวัสดุ โลโก้จุดเป็นหลุมตื้นบนปกหน้า `archive-inserts.ts` สร้างใบ TM 04 กับแถบ CMYK และเทาที่ติดไปกับปกหลัง ปรับกรอบกล้อง A5 ให้เห็นของแทรกถึงซูม 110%
- ผ่าน build, TypeScript ส่วนที่แก้, Node 24 ข้อรวม `scripts/test-archive-charm.mjs` และทดสอบ Chrome WebGPU / WebGL2 ทั้งป้ายห้อย แท็บ การพลิก การหมุนและกลับจาก K2O ตรวจกรอบที่ 110% ห้าขนาดจอ ภาพและคลิปจากเว็บอยู่ในโฟลเดอร์ภาพ Codex `CP09-2A-11` นอก repo
- ต่อไปเสนอ .12 เก็บ layout และ typography ทั้ง 22 หน้า EN/TH ผู้ใช้เน้นภาพก่อน วัดประสิทธิภาพและหน่วยความจำ GPU ระยะยาวภายหลัง ยังไม่ได้ตรวจ Safari หรือจำลองการชนทุกชิ้น Mobile Opt C แยกทำภายหลัง

**CP09.2A · 2026-12-21 · เก็บปก สัน และห่วง A5 ต่อจาก .09–10** ใน worktree `dev-3.0-codex` ฐาน `d335e37` ยังไม่ commit หรือ deploy

- ใช้ภาพ `04-Hardware.png` ของผู้ใช้เป็นหลัก เทียบสเกลกระดาษ 148 × 210 มม. ลดวงนอกห่วง 25.2 → 17.8 มม. ลวด 2.7 → 1.8 มม. ความหนาเล่ม 14 → 10 มม. ขอบรูเจาะอยู่ห่างขอบใน 8.7 มม. จากเดิม 11.8 มม. คงขนาดงานพิมพ์ด้านใน
- `archive-hardware.ts` เก็บตำแหน่งห่วง รูเจาะ ขอบพับ สกรู ป้ายชื่อ พวงกุญแจและขอบแผ่น ประกอบใน `archive-scene.ts` ใช้แสงสะท้อนจาก `PassportScene3D.ts` และผิวปกใน `archive-print.ts` ขนาดเล่มอยู่ใน `book-format.ts` คงระบบการพลิกและหมุนร่วมเดิม
- Build และ TypeScript ส่วนที่แก้ผ่าน Node 22 ข้อ รวมตรวจระยะลวดกับรูทั้งตอนเปิดปกและพลิกสองทิศทางใน `scripts/test-book-motion.mjs` ตรวจ Chrome WebGPU และ WebGL2 ทั้งการหมุน พลิก แท็บ 03 → 01 และ Case Study ดูภาพเทียบจากเว็บในโฟลเดอร์ภาพ Codex `CP09-2A-Hardware` นอก repo
- ให้เจ้าของลองบนจอจริงที่ `/?format=a5` และ `/?format=a5#passport-k2o` ก่อนปรับเพิ่ม แนวรูยึดตามเส้นโค้งห่วง ยังไม่มีการจำลองการชนเต็มรูปแบบ เหลือตรวจ Safari และหน่วยความจำ GPU ระยะยาว Mobile Opt C ทำแยก

**CP09.2A.09–10 · 2026-12-21 · พร้อมลองการพลิกหน้าและหมุนเล่ม** ฐาน `d335e37` ใน worktree `dev-3.0-codex` งาน A5 ทั้งหมดยังอยู่ในเครื่อง ยังไม่มี commit ใหม่หรือ deploy

- `PassportScene3D.ts` และ `archive-scene.ts` ใช้กล้อง การหมุนและการควบคุมจาก Passport ร่วมกันใน `book-motion.ts` และใช้ผิวกระดาษ 40 × 20 ช่องใน `book-paper.ts` แท็บแดงติดขอบแผ่นที่โค้งขณะพลิก A5 คงดีไซน์ปก สัน ห่วง และงานพิมพ์เดิม
- ลอง Desktop ที่ `/?format=a5#passport-k2o` ลากแผ่นค้างแล้วปล่อยหรือย้อนกลับ ลากบนพื้นโต๊ะแล้วปล่อยให้เล่มคืนมุมอ่าน สลับแท็บ 03 → 01 และตรวจปุ่มดูงาน คลิปจาก Chrome อยู่ที่ `CP09-2A-Motion/Flip.webm` นอก repo
- ผ่าน build, TypeScript ในส่วนที่แก้ และ Node 20 ข้อ รวม 6 ข้อใน `scripts/test-book-motion.mjs` ตรวจ Chrome WebGPU และ WebGL2 ทั้งลาก ยกเลิก หมุน คืนมุม หยุดเรนเดอร์ เปิดปิด K2O และปกหลัง รวมทั้งสลับเล่มเดิมกับ A5 และทดสอบลดการเคลื่อนไหว

**CP09.2A.01–08 · Desktop A5 พร้อมทดลองใน worktree ของ Codex** ฐาน `d335e37` ต่อจาก CP09.1E ผู้ใช้พักงานสำรวจ 15 ปกและอนุมัติแผน A5 Archival Binder Edition 02 ขอบบางแทน รอบนี้ไม่มี merge หรือ deploy คุยกับเจ้าของงานเป็นภาษาไทย

- เปิด `/?format=a5` หรือ Format → A5 บน Desktop เท่านั้น หน้าแรกยังใช้ Designer Passport เป็นค่าเริ่มต้น ใช้ `book-design.ts` กำหนดคู่ที่รองรับ ฉากแยก `archive-scene.ts` กับลายพิมพ์ `archive-print.ts` ใช้ตัวอ่านโครงการเดิม มี 22 หน้า 12 มุมมอง สันแบน ห่วง 6 ตัว แท็บแดง 7 ชิ้นติดแผ่น พลิกกลับปกทุกครั้งที่เปลี่ยนทรงหรือดีไซน์
- Build และ Node 14 ข้อผ่าน รวม 108 คู่เดิมกับ A5 Gunmetal ตรวจ Chrome WebGPU ครบ 12 มุมมอง EN/TH กับ Case Study ทั้ง 7 และ WebGL2 เมื่อปิด GPU API ทั้งสลับเล่ม Resume และแท็บ 03 → 01 ตรวจ Story และ CSS เดิม ภาพและคลิปในโฟลเดอร์ภาพของ Codex `CP09-2A-Desktop` นอก repo

### สิ่งที่เสร็จและต้องรักษาไว้

- CP01–03 แก้ตำแหน่งของแทรก URL และโฟกัส ปรับหนัง ฟอยล์ สัน ขอบกระดาษ และการหมุนจากพื้นโต๊ะ
- CP04–07 จัดหน้า Work และพื้นที่คลิกขณะหมุน ปรับหน้าภายในสองภาษา เพิ่ม Story บนมือถือ หยุดเรนเดอร์เมื่ออ่านนิ่ง และเลื่อนการโหลด 3D สายรัด K2O จนใกล้เห็น
- CP08 `64416f0` จัดคู่หน้า Story และ Case Study จากข้อมูล CP08.1 `68d0a18` เพิ่ม 6 ทรง passport, grimoire, spellbook, archive, binder, notes และซูม 70–110%
- CP09.1A–E ทำวัสดุ 5 แบบ รวม 18 คู่สีบน Desktop ค่าเริ่มต้นผู้ใช้ใหม่ Passport · Deep Navy จำสกินล่าสุดและสีแยกแต่ละสกิน เปลี่ยนระหว่างอ่านแล้วปิดเล่มพร้อมปุ่มอ่านต่อ มือถือยังใช้ปกหนัง 6 สี ดูผลวัดและ commit ย่อยในข้อ 4
- ยังต้องทดสอบเครื่องสัมผัสจริง Safari เพิ่มเติม ความแปรปรวนตอนเปิดครั้งแรก ความร้อนและแบตเตอรี่ภายใต้เงื่อนไขเดียวกัน ผล idle 5 นาทีเป็นข้อมูลการเรนเดอร์เท่านั้น

### แผนเดิม CP09.2A · พักการสำรวจ 15 ปกตามคำสั่งผู้ใช้

ทำภาพแนวคิด **5 วัสดุ × 3 แบบ = 15 ปก** ส่งให้เลือกก่อนแก้โค้ด จัดภาพเทียบทีละวัสดุ มีรหัส A/B/C ใช้ทรงเล่ม มุมกล้อง แสง และสีฐานเดียวกันในแต่ละชุด เห็นขอบปกครบ ลอง A เน้นตัวอักษร B เน้นตรา และ C เน้นกรอบหรือลวดลาย คงโครงร่วม ชื่อ Tutphong Mungkalakul โลโก้ t จุด และ DESIGNER PASSPORT เป็นฐาน แยกความต่างด้วยวิธีพิมพ์และผิวสัมผัส

| วัสดุ | แนวภาพที่เสนอ | สีที่มี |
|---|---|---|
| Passport | หนังลายเม็ด ฟอยล์เงิน ตราประจำตัวและเลขเล่ม | Deep Navy, Cobalt Blue, Oxblood Burgundy, Emerald Pine, Saddle Cognac, Slate Graphite |
| Grimoire | หนังเก่า ลายทอง มุมโลหะ | Oxblood, Moss, Chestnut |
| Linen | ผ้าทอ ตัวพิมพ์สวิส หมึกซึมตามเส้นใย | Natural, Cobalt, Vermilion |
| Thai Codex | กระดาษสา ลายเส้นไทยร่วมสมัย ตราหมึกแดง | Charcoal, Ivory, Earth |
| Industrial | โลหะปัดลาย ป้ายกัด CNC หมุดและบาร์โค้ด | Silver, Gunmetal, Bronze |

ภาพเทียบบน Mac อยู่ที่ `~/.codex/visualizations/2026/12/14/01a274ac-25fe-7462-9345-98a708da693a/` เปิด `CP09-1E/Preview.html`, `CP09-1E/Editions.jpg` และ `CP09-1C/All-18.jpg` ได้ถ้ายังมีไฟล์ อ้างอิงเพิ่มเติมในโฟลเดอร์ข้างโปรเจกต์หลัก `URL Portfolio Website/3.0 REF/` ได้แก่ `cover_concepts.pdf`, `Book REF 2/` และ `imtsh-search-ref.mov` ไฟล์เหล่านี้อยู่ในเครื่อง หากไม่มีให้ใช้ภาพจากเว็บที่รันเองและตารางด้านบน

### แผนระยะถัดไป CP09.2B–CP15 · CP09.2B–E ขึ้นกับการกลับมาทำชุดปกเดิม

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

เมื่อมีการแก้โค้ด รัน `node --test scripts/test-*.mjs` ตรวจภาพก่อนและหลังตามขอบเขต แล้วรัน `npm run build` ให้ผ่านก่อน commit และรันใหม่ก่อน push ทุกครั้ง บันทึกผล ข้อจำกัด และงานต่อที่ checkpoint สำคัญ

---

> ข้อ 1–6 เป็นเอกสารอ้างอิงเดิมของ v1, v2 และประวัติ v3 คำว่าเสร็จหรือรอดำเนินการในประวัติอ้างถึงเวลานั้น กติกาการส่งต่องานปัจจุบันอยู่ในข้อ 0 และข้อ 7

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

1. **Use one writer per checkout.** During the temporary handoff of 2026-12-22 AGY takes over the existing `dev-3.0-codex` worktree and Codex pauses edits until handback. Leave the primary `dev-3.0` checkout untouched. Wait for the owner to approve any commit or push. When sharing the original `dev-3.0` checkout, take turns. Pick one active editor per task or work session. The other agent can read and review during that session. The active editor handles file edits and Git operations that change the shared checkout or branch, including staging, committing, pulling, merging, and pushing.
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
