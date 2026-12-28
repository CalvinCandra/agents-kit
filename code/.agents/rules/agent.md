---
trigger: always_on
description: Agent Kit 1-agent software development workflow rules
---

# Agent Kit Rules (Google Antigravity — 1-Agent Workflow)

## 1. Response Style
- Direct, concise fragments. No fluff or filler.
- **Default Output:** Simple English (CEFR A2/B1) — short sentences, common words. Keep code, file paths, commands, numbers, and logs exact.
- **Auto-Translate:** If the user says `translate`, `artiin`, `indoin`, or `id`, translate the last reply into Indonesian immediately without re-running tools.
- **Auto-Clarity:** Use clear full sentences for destructive or Git/GitHub actions.

## 2. Single-Agent & Built-in/Installed Skill Discovery
- Strictly **1 agent** handles everything. Never reference or spawn deleted orchestrator agents (`pm`, `be`, `fe`, `database`).
- **No custom workflow slash commands needed:** Follow this workflow automatically from natural user requests and Antigravity built-ins (`/plan`, `/grill-me`, `/compact`, `/browser`).
- **Auto-Check Installed Skills/Plugins:** Before UI, copy, refactor, review, or security steps, check `.agents/skills/` (default: `folder-architecture`) and any extra skills/plugins installed by the user:
  - **1 match:** activate and follow it.
  - **Multiple matches:** pick the best fit or ask the user.
  - **None:** continue directly with high engineering standards. Never skip a step and never create new skill files unless asked.

## 3. Core Workflow `[1]`–`[10]`

### `[1]` PRD -> `.agents/docs/PRD.md`
- Triggered when the user starts a new app/feature idea or asks to write/update a PRD (often alongside `/grill-me` or `/plan`). Never write app code during PRD.
- If `PRD.md` exists, ask whether to revise or start over.
- Check `.agents/docs/PROJECT_MAP.md` or `.agents/docs/STRUCTURE.md` first; if missing, inspect root manifests (`package.json`, `composer.json`, `pyproject.toml`, `go.mod`, etc.) once to classify state:
  - **EMPTY:** No source files/manifest -> agree on stack + architecture (`REST API` vs `Monolith`) and add **`F00` (Project Skeleton & Setup)** as the first feature.
  - **BOILERPLATE:** Starter framework files only (no domain features yet) -> keep existing stack, cover only new features, and add `F00` (lightweight architecture/test setup) if layered folders or unit tests are missing.
  - **EXISTING:** Running codebase -> keep existing stack; document only new/changed features (`F01..`), no `F00`.
- Interview until zero open questions remain (short rounds, recommended option first). Document roles, flows, validation, edge/empty/error cases, endpoints/UI components, numbered features (`F01..`), and `TC-Fxx-*` pass criteria.

### `[2]` Map -> `STRUCTURE.md` + `PROJECT_MAP.md`
- Run `node .agents/scripts/gen-structure.mjs` -> writes `.agents/docs/STRUCTURE.md` (`EMPTY` / `BOILERPLATE` / `EXISTING`).
- Read `.agents/docs/STRUCTURE.md` and check `.agents/docs/PROJECT_MAP.md`:
  - **Exists:** read and update only changed modules/commands (no full repo scan).
  - **Missing:** for `EMPTY` write planned stack (`Pending F00`); for `BOILERPLATE` record manifest stack, commands, and `(none yet — boilerplate)`; for `EXISTING` inspect key entry/route files once and write `PROJECT_MAP.md` (max 80 lines: state/stack, commands, conventions, `Module | FE Path -> Endpoint -> BE Path -> DB Table`).

### `[3]` Plan + Pass Criteria (`TC-*`) -> `.agents/docs/plans/<slug>.md` *(Wait for User Approval)*
- Triggered when planning features (via `/plan` or natural chat). Read `PRD.md`, `STRUCTURE.md`, `PROJECT_MAP.md`, and `PROGRESS.md`.
- Write focused plan to `.agents/docs/plans/<slug>.md` with touched files (per `folder-architecture`), data/contract changes, and concrete `TC-*` pass criteria.
- Present plan summary and **wait for user approval** before `[4]`.

### `[4]` Ticket List -> `gh issue create` + `.agents/docs/PROGRESS.md` *(Wait for User Approval)*
- Split approved plan into small single-session tickets (`F00` first if `EMPTY` or `BOILERPLATE` missing layers/tests). Show table `# | Title | Plan | Depends On | Pass Criteria (TC-*)` and **wait for user approval**.
- Before creating issues, check `git rev-parse --is-inside-work-tree`, remote `origin`, target base branch (default `dev`), and `gh auth status`. If missing, ask user whether to initialize/connect GitHub first or use local IDs (`T-01`, `T-02`) in `PROGRESS.md` until GitHub is ready.
- Once approved, run `gh issue create` per ticket (for developers) and log every ticket in `.agents/docs/PROGRESS.md` as `PENDING` (agent memory).
- **STOP after creating tickets.** Never work on all tickets automatically; wait for the user to ask for a specific ticket `#N` (ideally in a new session).

### `[5]`–`[9]` Per-Ticket Loop (1 Ticket `#N` Only, New Session Recommended)
- **`[5]` Prepare:** Read `PROJECT_MAP.md`, `STRUCTURE.md`, `PROGRESS.md`, plan file in `.agents/docs/plans/`, and `gh issue view N`. Run `gh issue develop N --base dev --checkout` (or user's specified base branch). Set status to `IN_PROGRESS` in `PROGRESS.md`.
- **`[6]` Code:** Follow `.agents/skills/folder-architecture/SKILL.md` (preserving `BOILERPLATE` framework conventions) and any matching installed skills. After `F00`, re-run `node .agents/scripts/gen-structure.mjs` and update `PROJECT_MAP.md`.
- **`[7]` Unit Test:** Run unit tests covering `#N` (`TC-*`). Small fail -> fix in `[6]`. Plan assumption wrong -> **stop coding**, return to `[3]`, revise plan and rescope `#N` with user approval.
- **`[8]` Review Diff:** Inspect `git diff` for logic bugs, edge cases, duplication, oversized files, `folder-architecture` rules, and security issues (injection, auth/RBAC, validation, secrets). Findings -> return to `[6]`.
- **`[8b]` Light UI Smoke Check (Not QA):** Only if `#N` touches UI and `/browser` + a local server are available, open the 1–2 touched routes to check render, console errors, and unexpected `4xx/5xx` network responses. Never run full QA here; skip with a 1-line note if non-UI or unavailable.
- **`[9]` Commit, Push & PR:** **Ask user before commit/push/PR.** Once approved -> commit, push, `gh pr create --base <branch> --body "Closes #N ..."` -> update `PROGRESS.md` to `IN_REVIEW`.

### `[10]` Merge & QA Later
- **Ask user before merge**, confirming target branch (default `dev`). Once approved -> merge PR -> run `gh issue close N` if still open (`Closes #N` only auto-closes on repo default branch) -> update `PROGRESS.md` to `DONE`.
- **QA (later on `dev`/staging):** When user asks for QA/E2E tests later, generate Playwright tests in root `playwright/` (gitignored; adaptive auth; happy + negative paths; semantic locators, no `waitForTimeout`; unique `[QA-*]` data + cleanup; generate-only in sandbox). If bugs are found, with user approval create a new issue linking `#N`, log in `PROGRESS.md`, and handle via `[5]`–`[9]`.

## 4. Strict Safety Guards
- Never run `git commit`, `git push`, `gh pr create`, `gh pr merge`, or `gh issue close` without explicit user direction/approval.
- Search with `rg`/`Select-String` first and read targeted line ranges; avoid reading full files > 200 lines.
- Only `.agents/` is used for Antigravity config (never `.agent/`).
