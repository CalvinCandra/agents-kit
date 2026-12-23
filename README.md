# Agent Kit

A lightweight **1-agent workflow kit** for **Google Antigravity** (`.agents/`) and **Claude Code** (`.claude/`). Includes per-folder installation, PRD interviewing, automated project structure mapping (`gen-structure.mjs`), `folder-architecture` enforcement, and a ticketed GitHub workflow tracked in `PROGRESS.md`.

## Installation (`npx`)

Open a terminal inside your target project folder (empty or existing) and run:

```bash
npx github:CalvinCandra/agents-kit
```

When run interactively without flags, the installer lets you choose which target folder to install:

1. **Claude Code** (`.claude/`)
2. **Gemini / Antigravity** (`.agents/`)
3. **Both** (`.claude/` & `.agents/`)

### CLI Options

```bash
npx github:CalvinCandra/agents-kit --claude   # Install only .claude/
npx github:CalvinCandra/agents-kit --gemini   # Install only .agents/
npx github:CalvinCandra/agents-kit --all      # Install both .claude/ and .agents/
npx github:CalvinCandra/agents-kit --help     # Show help
```

### Safe Updates

- System folders (`rules/`, `skills/`, `scripts/`, and `.claude/CLAUDE.md`) are updated on re-run.
- Working documents inside `docs/` (`PRD.md`, `STRUCTURE.md`, `PROJECT_MAP.md`, `PROGRESS.md`, `plans/`) are **never overwritten** if they already exist.

---

## How to Use

No custom workflow slash commands are needed. Talk naturally or combine with your tool's built-in commands:

- **Google Antigravity (`.agents/`):** `/plan`, `/grill-me`, `/compact`, `/browser`
- **Claude Code (`.claude/`):** `/plan`, `/clear`, `/compact`, `/code-review`, `/security-review`, `/simplify`, `/debug`

> **Response Style & Safety:**
>
> - Default replies use **Simple English (CEFR A2/B1)** to stay concise. Reply `translate`, `artiin`, `indoin`, or `id` anytime to translate the last reply into Indonesian.
> - **Strict Git/GitHub Guard:** The agent never runs `git commit`, `git push`, `gh pr create`, `gh pr merge`, or `gh issue close` without your explicit approval.

---

## Core Workflow `[1]`–`[10]`

1. **`[1]` PRD (`docs/PRD.md`)**
   Classifies project state as `EMPTY` (adds `F00` skeleton setup), `BOILERPLATE`, or `EXISTING`, then interviews you until requirements, roles, edge cases, and `TC-Fxx-*` criteria are clear.
2. **`[2]` Map (`docs/STRUCTURE.md` & `docs/PROJECT_MAP.md`)**
   Runs `node <kit>/scripts/gen-structure.mjs` (`<kit>` = `.agents` or `.claude`) to generate a clean directory tree and stack summary, then creates or updates a compact `PROJECT_MAP.md`.
3. **`[3]` Plan (`docs/plans/<slug>.md`) — *Waits for Approval***
   Drafts touched files (per `folder-architecture`), contract/data changes, and concrete `TC-*` pass criteria.
4. **`[4]` Tickets (`gh issue create` & `docs/PROGRESS.md`) — *Waits for Approval***
   Splits the approved plan into single-session GitHub Issues (or local `T-01` IDs if GitHub isn't set up yet), logs them as `PENDING` in `PROGRESS.md`, and stops.
5. **`[5]`–`[9]` Per-Ticket Loop (1 Ticket `#N` per Session)**
   - **`[5]` Prepare:** Reads context and runs `gh issue develop N --base dev --checkout`, setting `PROGRESS.md` to `IN_PROGRESS`.
   - **`[6]` Code:** Follows `skills/folder-architecture/SKILL.md` and any extra installed skills/plugins (re-runs `gen-structure.mjs` after `F00`).
   - **`[7]` Unit Test:** Verifies `TC-*`. If a plan assumption is wrong, stops coding and returns to `[3]` to rescope.
   - **`[8]` Review Diff:** Checks `git diff` for logic bugs, duplication, file size, `folder-architecture`, and security.
   - **`[8b]` Light UI Smoke Check (Optional):** Opens 1–2 touched UI routes when a browser tool and local server are available (never full QA).
   - **`[9]` Commit, Push & PR:** Asks approval before committing, pushing, and opening a PR (`Closes #N`), then marks `IN_REVIEW`.
6. **`[10]` Merge & QA Later**
   Asks approval before merging to the target branch (default `dev`), closes the issue if still open, and marks `DONE`. Full Playwright E2E tests (`playwright/`, gitignored) can be generated later on `dev`/staging when requested.

---

## Installed Structure

Both `.agents/` and `.claude/` mirror the same 1-agent workflow:

```text
.agents/                         # Google Antigravity
├── rules/
│   └── agent.md                 # 1-agent workflow rules [1]-[10] & safety guards
├── scripts/
│   └── gen-structure.mjs        # Generates .agents/docs/STRUCTURE.md
├── skills/
│   └── folder-architecture/
│       └── SKILL.md             # MVC/OOP backend & modular frontend rules (REST API vs Monolith)
└── docs/
    ├── README.md                # Docs overview
    ├── PROGRESS.md              # Agent ticket tracker synced with GitHub Issues
    └── plans/                   # Approved implementation plans (<slug>.md)

.claude/                         # Claude Code
├── CLAUDE.md                    # Entry summary referencing rules/workflow.md
├── rules/
│   └── workflow.md              # 1-agent workflow rules [1]-[10] & safety guards
├── scripts/
│   └── gen-structure.mjs        # Generates .claude/docs/STRUCTURE.md
├── skills/
│   └── folder-architecture/
│       └── SKILL.md             # MVC/OOP backend & modular frontend rules (REST API vs Monolith)
└── docs/
    ├── README.md                # Docs overview
    ├── PROGRESS.md              # Agent ticket tracker synced with GitHub Issues
    └── plans/                   # Approved implementation plans (<slug>.md)
```

---

## Author

Copyright (c) 2026 **Calvin Candra** ([@CalvinCandra](https://github.com/CalvinCandra)).
