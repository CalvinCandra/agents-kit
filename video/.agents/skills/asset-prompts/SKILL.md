---
name: asset-prompts
description: Generate structured external AI asset prompt packs (images, B-roll video, 3D models, Suno music, voiceover) mapped to exact target filenames in assets/. Use in Step [4] when external media is needed.
---

# External Asset Prompt Packs (`docs/ASSET_PROMPTS.md`)

When a video needs media that cannot be generated purely in code (custom illustrations, photorealistic B-roll, `.glb` 3D models, Suno songs, or studio voiceover), produce a copy-paste prompt pack mapped to **exact target paths**.

## 1. Asset Split Rule

1. **Prefer Code-First When Clean:** Use SVG/Canvas, charts, kinetic typography, procedural Three.js/R3F shapes, or Manim math diagrams directly in code.
2. **Externalize Only What Needs AI/Recording:** Photos, painterly characters, complex `.glb` models, music tracks, and natural voiceovers.

## 2. Required Format for `docs/ASSET_PROMPTS.md`

Every external asset must specify:
- **Asset ID & Scene** (`A-01`, `S-01`)
- **Exact Target Path** (must match the code import, e.g. `assets/audio/bgm.mp3`)
- **Specs** (aspect ratio, duration, BPM, transparent background, format)
- **Ready-to-Paste Prompt** (style, lighting, camera, mood, no embedded text unless requested)

### Template

```markdown
## External Assets Checklist

| ID | Scene | Target File | Type / Specs | Status |
| :--- | :--- | :--- | :--- | :--- |
| `A-01` | `S-01..S-04` | `assets/audio/bgm.mp3` | Music, 120 BPM, 45s | `WAITING` |
| `A-02` | `S-01` | `assets/images/bg-space.png` | Image, 16:9, 1920x1080 | `WAITING` |

### `A-01` — Background Music (`assets/audio/bgm.mp3`)
- **Tool:** Suno / Udio / Royalty-Free
- **Prompt:** `Upbeat lo-fi synthwave instrumental, 120 BPM, clean warm bass, motivating mood, no vocals, smooth loopable outro`

### `A-02` — Scene 1 Backdrop (`assets/images/bg-space.png`)
- **Tool:** Image Generator (Midjourney / Flux / Gemini)
- **Prompt:** `Minimalist dark navy geometric cosmos backdrop, subtle volumetric glow, clean negative space in center for white typography, flat editorial vector style --ar 16:9`
```

## 3. Smooth Handoff

After writing `docs/ASSET_PROMPTS.md`, ask the user whether to:
1. Wait while they generate and drop the files into `assets/`, **or**
2. Build scenes immediately with clean visual/audio placeholders matching those exact paths so swapping final files later requires zero code edits.
