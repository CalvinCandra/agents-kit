# Video Agent Kit (Claude Code — 1-Agent Local Workflow)

See `.claude/rules/workflow.md` for full rules. Use Claude Code built-ins (`/plan`, `/clear`, `/compact`, `/simplify`, `/debug`) naturally alongside this workflow—no custom workflow slash commands are needed.

## Workflow `[1]`–`[7]` Summary (100% Local Workspace)
1. **`[1]` Brief & References** -> `.claude/docs/BRIEF.md` (format, references, specs, local skill/plugin check, `S-00` Remotion/3D/Manim/FFmpeg setup if `EMPTY`).
2. **`[2]` Scan** -> `node .claude/scripts/gen-asset-map.mjs` -> `.claude/docs/STRUCTURE.md` + `.claude/docs/ASSET_MAP.md`.
3. **`[3]` Storyboard & Plan** (`/plan`) -> `.claude/docs/plans/<slug>.md` with scene timestamps, asset plan, & `TC-*` *(wait for user approval)*.
4. **`[4]` Scene Tasks & Prompts** -> `.claude/docs/PROGRESS.md` (`PENDING`) + `.claude/docs/ASSET_PROMPTS.md` for any external audio/image/3D/video assets.
5. **`[5]` Build Scene** -> follow `video-architecture`, `storyboard-beats`, `/simplify`, & any project-local skills (`S-00` local setup, then `S-01..`).
6. **`[6]` Preview & Self-Check** -> typecheck (`/debug` if needed) + keyframe stills / low-res preview (`--scale=0.5`) for timing, safe-zones & sync *(wait for user preview ACC)*.
7. **`[7]` Final Render** -> ask user before 1080p/4K local export (+ optional `.srt`/thumbnail) -> mark `DONE` in `PROGRESS.md`.
