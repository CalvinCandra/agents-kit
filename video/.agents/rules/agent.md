---
trigger: always_on
description: Video Agent Kit 1-agent local video workflow rules
---

# Video Agent Kit Rules (Google Antigravity — 1-Agent Local Workflow)

## 1. Response Style
- Direct, concise fragments. No fluff or filler.
- **Default Output:** Simple English (CEFR A2/B1) — short sentences, common words. Keep file paths, commands, timestamps, FPS, and numbers exact.
- **Auto-Translate:** If the user says `translate`, `artiin`, `indoin`, or `id`, translate the last reply into Indonesian immediately without re-running tools.
- **Auto-Clarity:** Use clear full sentences before final high-res renders or deleting/overwriting user media files.

## 2. Single-Agent, Built-ins & Project-Local Skill/Plugin Check
- Strictly **1 agent** handles everything. Track all work locally in `.agents/docs/PROGRESS.md`.
- **Use Built-In Antigravity Commands Naturally:**
  - `/grill-me` (deep brief & reference interview in `[1]`), `/plan` (storyboard & production plan in `[3]`), `/compact` (trim context between heavy scenes), `/browser` (inspect Remotion Studio or HTML/3D preview in `[6]`).
- **Project-Local Skill, Plugin & Package Check (Never Global):**
  - Before `S-00` or building specialized scenes (e.g., Remotion, Three.js/R3F 3D, Manim, FFmpeg, image/audio generation):
    1. Check `.agents/skills/` and project-local packages (`package.json`, `node_modules/`, `.venv/`).
    2. If a helpful specialized skill/plugin (e.g., Remotion skill, 3D skill, media-gen plugin) is **missing from this project**, recommend installing it at **project-local scope only** (inside this project folder / `.agents/` / `package.json` / `.venv/` — **never** global `-g` or global user folders).
    3. Ask whether the user wants to install it locally first or continue directly with built-in skills (`video-architecture`, `storyboard-beats`, `asset-prompts`).

## 3. Core Workflow `[1]`–`[7]`

### `[1]` Creative Brief & References -> `.agents/docs/BRIEF.md`
- Triggered when the user starts a video/animation idea or asks to plan a video (use `/grill-me` if scope/style needs thorough alignment). Never write scene code during `[1]`.
- If `BRIEF.md` exists, ask whether to revise or start fresh.
- Check `.agents/docs/STRUCTURE.md` or root files once to classify state (`EMPTY`, `TEMPLATE`, `EXISTING`).
- Interview until zero open questions remain (short rounds, recommended option first):
  1. **Format & Goal:** Educational explainer, song/lyric animation, motivational clipper, 3D showcase, or custom.
  2. **References & Style:** Visual/video links, mood, colors, typography, pacing, or sample script/lyrics/audio.
  3. **Specs:** Aspect ratio (`16:9`, `9:16`, `1:1`), FPS (`30` or `60`), target duration, voiceover/music language.
  4. **Engine & Local Skills:** For `EMPTY`, propose **Remotion (React/TS)** as default (with **React Three Fiber / Three.js** if 3D, **Manim** if math/science heavy, **FFmpeg** for clipping/audio mixing), check if project-local skills/plugins should be added, and include **`S-00` (Local Engine & Project Setup)**.

### `[2]` Scan Project & Assets -> `STRUCTURE.md` + `ASSET_MAP.md`
- Run `node .agents/scripts/gen-asset-map.mjs` -> writes `.agents/docs/STRUCTURE.md` (detected engines, local skills, and `assets/` inventory).
- Read `.agents/docs/STRUCTURE.md` and create/update `.agents/docs/ASSET_MAP.md` (max 80 lines: engine/specs, commands, `Scene | Duration | Audio/BGM | Visual/3D Assets | Source File`).

### `[3]` Storyboard & Production Plan -> `.agents/docs/plans/<slug>.md` *(Wait for User Approval)*
- Triggered via `/plan` or natural chat. Read `BRIEF.md`, `STRUCTURE.md`, `ASSET_MAP.md`, and `PROGRESS.md`. Follow `.agents/skills/storyboard-beats/SKILL.md`.
- Write a scene-by-scene plan to `.agents/docs/plans/<slug>.md` with:
  - Timestamps & frame ranges, narration/lyrics/captions, motion/3D/camera cues, and safe-zone rules.
  - Asset checklist: **code-generated** (SVG, charts, R3F 3D, Manim, local TTS) vs **external** (AI images, clips, `.glb`, Suno/BGM, studio VO).
  - Concrete `TC-*` pass criteria (readability, timing/beat sync, safe-zones, audio balance).
- Present plan summary and **wait for user approval** before `[4]`.

### `[4]` Scene Tasks & External Asset Prompts -> `PROGRESS.md` + `ASSET_PROMPTS.md`
- Log scenes (`S-00` if needed, `S-01..S-NN`) as `PENDING` in `.agents/docs/PROGRESS.md`.
- If external assets are needed (and no local generator/plugin handles them directly), follow `.agents/skills/asset-prompts/SKILL.md` to write `.agents/docs/ASSET_PROMPTS.md` with ready-to-paste prompts and **exact target paths** under `assets/` (e.g. `assets/audio/bgm.mp3`).
- Ask user whether to wait for external files in `assets/` or build with clean code placeholders first.

### `[5]` Build Scene (`S-00`, `S-01..`)
- Work on the requested scene(s) and set status to `IN_PROGRESS` in `PROGRESS.md`. Install all engine packages locally in the project (`package.json` or `.venv/`), never globally.
- Follow `.agents/skills/video-architecture/SKILL.md`, `.agents/skills/storyboard-beats/SKILL.md`, and any installed local skills (e.g., Remotion skill).
- After `S-00` or adding new media files, re-run `node .agents/scripts/gen-asset-map.mjs` and update `ASSET_MAP.md`.

### `[6]` Preview Render & Self-Check *(Wait for User Preview ACC)*
- Run typecheck/build check (`npx tsc --noEmit` or Python check).
- Render **keyframe stills** (`npx remotion still` at scene start/mid/end) and/or a **short low-res preview** (`--scale=0.5` or specific frame range), or inspect Remotion Studio via `/browser` if running, to verify text overflow, safe-zones, contrast, 3D framing, and audio/beat sync (`TC-*`).
- Fix layout/timing issues in `[5]`. Present preview frames/clip summary and **ask user approval** before running a full high-res render.

### `[7]` Final Render & Export
- **Ask user before final 1080p/4K render** (confirm resolution, codec, and optional `.srt` captions / thumbnail still).
- Run final local export command (`out/`), verify output file exists and size > 0, and update `PROGRESS.md` to `DONE` with output path.

## 4. Strict Safety Guards
- Never overwrite or delete user-provided media inside `assets/` or `public/` without explicit user approval.
- Never run full 1080p/4K renders automatically before preview verification and user approval.
- Never install global packages, skills, or plugins (`-g`, `~/.agents/`, `~/.claude/`)—keep everything scoped locally inside the project.
- Only `.agents/` is used for Antigravity config (never `.agent/`).
