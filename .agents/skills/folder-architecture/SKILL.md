---
name: folder-architecture
description: Enforce clean MVC/OOP backend and modular frontend folder architecture, distinguishing REST API vs Monolith across any tech stack. Use when scaffolding projects, creating features, or reviewing BE/FE folder structure.
---

# Folder Architecture (REST API vs Monolith)

Adapt folder names to the project's framework conventions (Laravel, Express, NestJS, FastAPI, Go, React, Vue, Next.js, Blade, etc.), but **always preserve the separation of responsibilities** below.

## 1. Identify Architecture Mode & Project State

Check `.agents/docs/PRD.md`, `.agents/docs/PROJECT_MAP.md`, or `.agents/docs/STRUCTURE.md` first:
- **REST API:** Backend serves JSON endpoints; Frontend consumes them via `services/` (or `api/`). Endpoint contracts live in `.agents/docs/PRD.md` or `.agents/docs/plans/`.
- **Monolith:** Backend renders server-side views (`views/`) directly (or Inertia/SSR); no separate REST API contract required.
- **Default Boilerplate:** Keep the framework's idiomatic root folders (`app/`, `src/`, etc.), and add any missing separation layers (`services/`, `repositories/`, `logic/`, `helpers/`) inside that convention rather than fighting the framework.

---

## 2. Backend Architecture (MVC / OOP)

Applies to **both REST API and Monolith**. Use encapsulated classes/modules, Dependency Injection, and Single Responsibility (one main responsibility per file; split files > ~200 lines).

### Core Layers
1. **`routes/`** (or framework router/module): Thin endpoint/URL registration only, bound to controllers.
2. **`controllers/`**: Read HTTP requests, trigger validation, call `services/`, and return response/view. **Never** put DB queries or business logic here.
3. **`services/`**: Business logic, domain calculations, and transaction orchestration.
4. **`repositories/`** (or `models/` / `db/`): Data access and parameterized DB queries only.
5. **`helpers/`**: Shared, reusable utilities used across modules (date/currency formatters, pagination, string/file helpers).
6. **Supporting (as needed):** `middleware/`, `config/`, `types/`.

### Mode Difference (BE)
- **REST API:** Follow endpoint contracts in `.agents/docs/PRD.md` / `.agents/docs/plans/`. Use the stack's idiomatic request/response contract layer (`Requests/` & `Resources/` in Laravel, `dto/` in NestJS/TS, `schemas/` in FastAPI).
- **Monolith:** Presentation layer renders **`views/`** (Blade, EJS, Jinja, Twig, Inertia pages) from controllers.

---

## 3. Frontend Architecture (Modular)

Keep `views/` thin: pages only compose components and call `logic/`. Never scatter raw HTTP calls or heavy logic inside UI components.

### Core Folders
1. **Root Theme / Tokens** (e.g., `theme/`, `styles/tokens.*`, or root CSS variables): Central source for colors, typography, spacing, and design tokens.
2. **`assets/`**: Logos, images, icons, fonts, and static files.
3. **`components/`** (split by role):
   - **`components/layout/`**: App shell & structural layouts (`Navbar`, `Sidebar`, `Footer`, `Header`, `AuthLayout`).
   - **`components/ui/`**: Reusable UI primitives (`Button`, `Input`, `Modal`, `Card`, `Table`, `Badge`, `Toast`). Never put API calls here.
   - **`components/<feature>/`**: Feature-specific components as needed.
4. **`views/`** (or `pages/` / `app/` routes): Thin screen files assembling `components/` and calling `logic/`.
5. **`logic/`** (or `hooks/` / `composables/`): Page state, event handlers, form logic, and derived data.
6. **`services/`** *(REST API only)*: All HTTP communication (`axios`, `fetch`, `ApiClient`). **Forbidden** to write raw `fetch()`/`axios` directly inside `views/` or `components/`.
7. **Supporting (as needed):** `routes/` (or `router/`), `store/` (global state), `helpers/` (or `utils/`).

---

## 4. Architecture Checklist

- [ ] Mode (`REST API` or `Monolith`) and framework conventions are matched.
- [ ] BE separates `routes`, `controllers`, `services`, `repositories`/`models`, and `helpers`.
- [ ] FE separates theme tokens, `assets/`, `components/` (`layout/`, `ui/`), `views/`, `logic/`, and `services/` (for REST API).
- [ ] No business logic or SQL in controllers; no raw HTTP calls in `views/` or `components/`.
