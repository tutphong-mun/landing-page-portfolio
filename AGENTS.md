# AGENTS.md — Shared Collaboration Rules (`dev-3.0`)

This repository (`dev-3.0`) is worked on collaboratively by **Codex** and **Antigravity (AGY)** sharing the same local checkout.

## 1. Turn-Based Single-Writer Workflow
- **One active writer at a time:** Codex and AGY take turns editing on `dev-3.0`. Never edit files concurrently in the same checkout.
- **Turn ownership:** The agent holding the current turn is responsible for editing files and handling `git add`, `git commit`, `git pull`, and `git push` for that turn. The other agent may read files and review only.
- **Pre-flight check:** Before starting a turn, always run:
  ```bash
  git status --short --branch
  git diff --cached
  ```
- **Handoff summary:** Before passing the turn back, report:
  1. Modified files
  2. Remaining / pending work
  3. Build / test results
  4. Latest commit hash (if committed/pushed)
- **Checkpoints:** Reference `HANDOFF.md` for architecture, current state, and handoff rules. Update `HANDOFF.md` once when reaching a major checkpoint.

## 2. Hard Guardrails (`dev-3.0`)
- **Do NOT touch `v2.0` local files:** Never modify or stage these three files:
  - `src/components/FullscreenStage.astro`
  - `src/components/ParallaxSlider.css`
  - `src/components/ParallaxSlider.tsx`
- **Never use `git add .` or `git add -A`:** Always stage explicit file paths so the three `v2.0` files remain unstaged.
- **Three.js WebGPU imports:** In `src/lib/passport3d/*`, import Three.js **only** from `'three/webgpu'` (never mix `'three'`).
- **CSS 3D preservation:** Never apply CSS `filter` to `.pp-book` (it flattens `transform-style: preserve-3d` in `/passport`).
- **Build gate:** Run `npm run build` and verify it passes before every `git commit` and `git push`.
