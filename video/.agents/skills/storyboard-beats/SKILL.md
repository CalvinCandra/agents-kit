---
name: storyboard-beats
description: Structure storyboards, beat/lyric timing, hooks, captions, and safe-zones for educational animations, song/lyric videos, and 9:16 motivational clippers. Use during [3] Plan and [5] Build Scene.
---

# Storyboard, Beats & Format Blueprints

Adapt structure to user references in `.agents/docs/BRIEF.md`.

## 1. Format Blueprints

### A. Educational Explainer (`16:9`, 30/60 FPS)
- **Structure:** Hook (`0–5s`) -> Big Picture -> Step-by-Step Visual Breakdown -> Real Example -> Recap.
- **Pacing:** ~130–150 words/minute for voiceover; hold diagrams at least `1.5–2s` after animation settles so viewers can read.
- **Visual Clarity:** Max 1 main idea per scene; strong contrast; labels >= `28px` at `1080p`.

### B. Motivational Clipper / Shorts (`9:16`, `1080x1920`)
- **0–3s Hook:** Bold visual motion + high-contrast hook headline immediately at frame 0.
- **Safe-Zones (Crucial for TikTok / Reels / Shorts):**
  - Top margin: `>= 220px` (status bar / tabs)
  - Bottom margin: `>= 420px` (caption/title/audio bar)
  - Right margin: `>= 160px` (like/comment/share buttons)
  - Left margin: `>= 80px`
- **Captions & Audio:** Word-by-word or 2–4 word kinetic captions inside the center safe zone; duck BGM (`0.15–0.25` volume) when voiceover speaks.

### C. Song / Lyric Animation (`16:9` or `9:16`)
- **Beat Grid:** Calculate exact beat timing in `logic/timing`:
  `framesPerBeat = (60 / bpm) * fps`
- **Structure:** Sync scene cuts, background pulses, and lyric highlights to bars/beats (`4` or `8` beats per phrase).
- **Readability:** Highlight active lyric word/line (`scale` + color shift) ahead by `~2–3 frames` so singing/reading feels responsive.

## 2. Storyboard Table Template (for `docs/plans/<slug>.md`)

| Scene | Time | Frames (`30fps`) | Audio / VO / Lyric | Visual & Motion / 3D Cue | Assets Needed |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `S-01` | `00:00–00:04` | `0–120` | Hook line + beat drop | Kinetic title + 3D icon zoom | `vo-01.mp3`, `bgm.mp3` |

## 3. Verification Criteria (`TC-*`)

Include concrete checks in every plan:
- `TC-SYNC`: Narration/lyrics align with visual cues & BPM grid.
- `TC-SAFE`: All titles and captions sit inside target safe-zone margins.
- `TC-READ`: Text stays legible (contrast + duration >= reading time, zero overlap).
- `TC-AUDIO`: Voiceover stays clear above BGM with smooth fade-in/out.
