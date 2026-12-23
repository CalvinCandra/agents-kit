# Agents Kit

Modular **1-agent workflow kits** for **Google Antigravity** (`.agents/`) and **Claude Code** (`.claude/`). Choose the workflow your project needs:

- **`code/` — Software Development Kit:** PRD interviewing, automated `STRUCTURE.md` + `PROJECT_MAP.md`, `folder-architecture` (MVC/OOP & modular FE), approved plans (`TC-*`), GitHub Issues + `PROGRESS.md`, and per-ticket PR loop.
- **`video/` — Video & Animation Kit:** Creative brief + reference gathering, `gen-asset-map.mjs` media & local-skill inventory, storyboards (`16:9` Educational, `9:16` Motivational Clipper, Beat-Synced Song/Lyric), **Remotion / 3D (R3F) / Manim / FFmpeg**, external AI asset prompt packs (`ASSET_PROMPTS.md`), and preview verification before final render (100% local workspace).

## Installation (`npx`)

Open a terminal inside your target project folder (empty or existing) and run:

```bash
npx github:CalvinCandra/agents-kit
```

Interactive mode prompts you in 2 steps:

1. **Kit:** `1) Code` or `2) Video` *(pick 1 per project so rules stay focused and never overwrite each other)*
2. **Platform:** `1) Claude Code (.claude/)`, `2) Gemini / Antigravity (.agents/)`, or `3) Both`

### CLI Options

```bash
# Code Kit
npx github:CalvinCandra/agents-kit --code --gemini
npx github:CalvinCandra/agents-kit --code --claude
npx github:CalvinCandra/agents-kit --code --all

# Video Kit
npx github:CalvinCandra/agents-kit --video --gemini
npx github:CalvinCandra/agents-kit --video --claude
npx github:CalvinCandra/agents-kit --video --all

npx github:CalvinCandra/agents-kit --help
```

### Safe Updates

- System folders (`rules/`, `skills/`, `scripts/`, and `.claude/CLAUDE.md`) are updated on re-run.
- Working documents inside `docs/` (`PRD.md`, `BRIEF.md`, `STRUCTURE.md`, `PROJECT_MAP.md`, `ASSET_MAP.md`, `ASSET_PROMPTS.md`, `PROGRESS.md`, `plans/`) are **never overwritten** if they already exist.

---

## How to Use

No custom workflow slash commands are needed. Talk naturally or combine with built-in commands:

- **Google Antigravity (`.agents/`):** `/plan`, `/grill-me`, `/compact`, `/browser`
- **Claude Code (`.claude/`):** `/plan`, `/clear`, `/compact`, `/code-review`, `/security-review`, `/simplify`, `/debug`

> **Response Style:** Default replies use **Simple English (CEFR A2/B1)**. Reply `translate`, `artiin`, `indoin`, or `id` anytime to translate the last reply into Indonesian.

---

## Workflows at a Glance

### `code/` Workflow `[1]`–`[10]`
1. **`[1]` PRD (`docs/PRD.md`)** — Detects `EMPTY` (adds `F00`), `BOILERPLATE`, or `EXISTING` and interviews until requirements & `TC-Fxx-*` criteria are clear.
2. **`[2]` Map (`STRUCTURE.md` & `PROJECT_MAP.md`)** — Runs `node <kit>/scripts/gen-structure.mjs` and updates the compact module map.
3. **`[3]` Plan (`docs/plans/<slug>.md`)** — Lists touched files (`folder-architecture`) and `TC-*` *(waits for approval)*.
4. **`[4]` Tickets (`gh issue create` & `PROGRESS.md`)** — Splits approved plan into single-session tickets *(waits for approval, stops after creation)*.
5. **`[5]`–`[9]` Per-Ticket Loop** — Branch (`gh issue develop`), code, unit test, diff review, optional `[8b]` UI smoke check, and commit/push/PR *(asks user first)*.
6. **`[10]` Merge & QA Later** — Merge & close issue *(asks user first)*; Playwright E2E tests (`playwright/`) generated later on request.

### `video/` Workflow `[1]`–`[7]` *(100% Local Workspace)*
1. **`[1]` Brief & References (`docs/BRIEF.md`)** — Interviews format (educational, song/lyric, motivational clipper, 3D), visual references, aspect ratio (`16:9` / `9:16`), FPS, engine (`S-00` Remotion default + optional R3F 3D / Manim / FFmpeg), and checks/suggests project-local skills or plugins (never global).
2. **`[2]` Scan (`STRUCTURE.md` & `ASSET_MAP.md`)** — Runs `node <kit>/scripts/gen-asset-map.mjs` to detect engines, installed local skills, and inventory `assets/` (audio, video, images, 3D, fonts).
3. **`[3]` Storyboard & Plan (`docs/plans/<slug>.md`)** — Uses `/plan` for scene-by-scene timestamps, beat/VO cues, safe-zones, code vs external assets, and `TC-*` checks *(waits for approval)*.
4. **`[4]` Scene Tasks & Prompts (`PROGRESS.md` & `ASSET_PROMPTS.md`)** — Tracks scenes (`S-00`, `S-01..`) and outputs copy-paste prompts mapped to exact `assets/` filenames for any external AI media.
5. **`[5]` Build Scene** — Implements scenes following `video-architecture` and `storyboard-beats`.
6. **`[6]` Preview & Self-Check** — Typechecks and renders keyframe stills / low-res preview (`--scale=0.5`) to verify timing, safe-zones, and audio sync *(waits for user preview approval)*.
7. **`[7]` Final Render** — Exports final `1080p`/`4K` MP4 (+ optional `.srt` / thumbnail) after user confirmation.

---

## Repository Structure

```text
agents-kit/
├── bin/
│   └── install.mjs                  # Interactive & flag-based installer (Kit x Platform)
├── code/
│   ├── .agents/                     # Google Antigravity Code Kit (agent.md, gen-structure.mjs, folder-architecture)
│   └── .claude/                     # Claude Code Kit (CLAUDE.md, workflow.md, gen-structure.mjs, folder-architecture)
├── video/
│   ├── .agents/                     # Google Antigravity Video Kit (agent.md, gen-asset-map.mjs, 3 video skills)
│   └── .claude/                     # Claude Code Video Kit (CLAUDE.md, workflow.md, gen-asset-map.mjs, 3 video skills)
└── package.json
```

---

## Author

Copyright (c) 2026 **Calvin Candra** ([@CalvinCandra](https://github.com/CalvinCandra)).
