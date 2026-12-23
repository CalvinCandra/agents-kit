---
name: video-architecture
description: Enforce clean, deterministic folder architecture for video and animation projects (Remotion, Three.js/R3F 3D, Manim, and FFmpeg). Use when setting up S-00, building scenes, or reviewing video compositions.
---

# Video Architecture (Remotion / 3D / Manim / FFmpeg)

Keep scenes modular, timing centralized, and media assets cleanly organized.

## 1. Standard Project Folder Structure

Adapt to the selected engine while keeping responsibilities separated:

```text
├── assets/                  # Static media (or public/assets/ in Remotion)
│   ├── audio/               # BGM, SFX, songs
│   ├── vo/                  # Voiceover tracks
│   ├── video/               # B-roll, green-screen, reference clips
│   ├── images/              # Illustrations, backgrounds, thumbnails
│   ├── models/              # 3D models (.glb, .gltf)
│   └── fonts/               # Local typography (.ttf, .woff2)
├── src/ (or scenes/)
│   ├── theme/               # Design tokens: colors, fonts, FPS, WIDTH/HEIGHT, safe-zones
│   ├── logic/               # Pure timing math: secToFrames, beatToFrames, caption parser
│   ├── components/
│   │   ├── ui/              # Reusable cards, badges, lower-thirds, captions
│   │   ├── motion/          # Kinetic text, transitions, animated diagrams
│   │   └── 3d/              # React Three Fiber / Three.js meshes, lights, camera rigs
│   ├── scenes/              # One file per scene (S01Intro.tsx, S02Concept.tsx, <200 lines)
│   ├── compositions/        # Main timeline assembling scenes via <Series> / <Sequence>
│   └── services/            # Scripts for Whisper captions, local TTS, or FFmpeg mixing
└── out/                     # Rendered previews & final MP4/SRT exports
```

## 2. Deterministic Animation Rules (Remotion / Code Video)

- **No CSS transitions/animations:** Always drive motion from `useCurrentFrame()` with `interpolate()` (clamped when needed) or `spring()`.
- **Centralize timing:** Import `FPS`, `WIDTH`, `HEIGHT`, and scene durations from `theme/` or `logic/` instead of scattering magic frame numbers.
- **Asset imports:** Load local files via `staticFile('assets/...')` in Remotion so headless renders resolve cleanly.
- **3D (React Three Fiber):** Wrap `<ThreeCanvas>` cleanly, drive camera/mesh transforms from `useCurrentFrame()` (not `useFrame` delta clocks), and preload `.glb` assets.
- **Audio hygiene:** Normalize/duck BGM under voiceover (`volume` curve when VO plays) and avoid clipping (`< 0 dB`).

## 3. Manim & FFmpeg Conventions

- **Manim (Math/Science):** One `Scene` class per topic/section in `scenes/`, shared colors/styles in `theme.py`.
- **FFmpeg (Clipper/Post):** Keep filtergraphs in readable scripts (`services/`), use explicit `-pix_fmt yuv420p` and `-movflags +faststart` for broad player/social compatibility.

## 4. Pre-Render Checklist

- [ ] `FPS`, resolution, and scene durations match `docs/plans/<slug>.md`.
- [ ] All `assets/` paths exist or have intentional placeholders documented.
- [ ] No text clipping, overflow, or safe-zone violation (`9:16` / `16:9`).
- [ ] `npx tsc --noEmit` (or Python syntax check) passes before rendering previews.
