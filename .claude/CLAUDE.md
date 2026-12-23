# Agent Kit (Claude Code — 1-Agent Workflow)

See `.claude/rules/workflow.md` for full rules. Use Claude Code built-ins (`/plan`, `/clear`, `/compact`, `/code-review`, `/security-review`, `/simplify`, `/debug`) or natural requests—no custom workflow slash commands are needed.

## Workflow `[1]`–`[10]` Summary
1. **`[1]` PRD** -> `.claude/docs/PRD.md` (handles `EMPTY` with `F00`, `BOILERPLATE`, `EXISTING`).
2. **`[2]` Map** -> `node .claude/scripts/gen-structure.mjs` -> `.claude/docs/STRUCTURE.md`, read/update `.claude/docs/PROJECT_MAP.md`.
3. **`[3]` Plan** -> `.claude/docs/plans/<slug>.md` with `TC-*` *(wait for user approval)*.
4. **`[4]` Tickets** -> show ticket list *(wait for user approval)* -> `gh issue create` (developer) + `.claude/docs/PROGRESS.md` (`PENDING`, agent memory). **Stop; never execute all tickets at once.**
5. **`[5]`–`[9]` Per-Ticket (fresh `/clear` session for `#N`)**:
   - Read `PROJECT_MAP.md`, `STRUCTURE.md`, `PROGRESS.md`, `gh issue view N`, plan -> `gh issue develop N --base dev --checkout`
   - Code (`.claude/skills/folder-architecture/SKILL.md` + `/simplify` + installed skills)
   - Unit test (small fail -> fix; wrong plan -> back to `[3]` + rescope `#N`)
   - Review diff (`/code-review` + `/security-review`)
   - Optional `[8b]` light UI smoke check (1–2 touched routes if browser MCP + local server exist; never full QA)
   - Ask user before `git commit`, `git push`, `gh pr create --base <branch>` (`Closes #N`)
6. **`[10]` Merge & QA later**:
   - Ask user before merge -> merge PR -> run `gh issue close N` if still open -> update `PROGRESS.md` (`DONE`).
   - Run Playwright QA later on `dev`/staging when requested; bugs open a new issue linking `#N`.
