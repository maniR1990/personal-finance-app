# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All commands run from the repo root unless noted.

**Development**
- `pnpm dev:stack` — start API + shell together (recommended; runs `pnpm setup` first)
- `pnpm dev` — Next.js shell only
- `pnpm dev:api` — NestJS API only (http://localhost:3333)
- `pnpm storybook` — design-system catalog (http://localhost:6006)

**Database**
- `pnpm docker:db` — spin up MongoDB via Docker (`docker-compose.db.yml`)
- `pnpm db:push` — sync Prisma schema to MongoDB (run once after `docker:db`)

**Quality checks**
- `pnpm lint` — Biome static analysis only (formatter is disabled in Biome)
- `pnpm lint:fix` — Biome with safe auto-fixes
- `pnpm format` — Oxfmt formatting (write)
- `pnpm format:check` — Oxfmt check-only
- `pnpm typecheck` — `tsc --noEmit` across all packages
- `pnpm boundaries` — dependency-cruiser architecture boundary check
- `pnpm check` — full CI parity: lint + format:check + boundaries + test + typecheck + builds

**Build**
- `pnpm build` — Next.js production build
- `pnpm build:api` — NestJS compile to `apps/api/dist/`

**Tests**
- `pnpm test` — core package tests (`nx run core:test`)
- `pnpm test:api` — API unit tests (`vitest run`, tests in `apps/api/test/*.test.ts`)
- `pnpm test:api:smoke` — smoke test against a running API
- Run a single API test file: `pnpm --filter @personalfinance/api exec vitest run test/<file>.test.ts`
- E2E tests: `pnpm --filter @personalfinance/api test:e2e`

**First-time setup**
```
pnpm install
pnpm setup        # creates apps/api/.env from .env.example
pnpm docker:db
pnpm db:push
pnpm dev:stack
```

## Architecture

This is an **Nx monorepo** managed with pnpm workspaces.

### Package dependency graph (acyclic — enforced by dependency-cruiser)

```
kernel → core → platform → shell
                         ↗
kernel ──────────────────
core ────────────────────

api ← core (built dist/ only)
shell ←─(HTTP)─→ api
```

**Hard rules:**
- `apps/` packages never import each other (shell → api is HTTP only, via Next.js rewrites to `http://127.0.0.1:3333` in dev)
- `api` must not import from `kernel` or `platform`
- `core` is framework-free — no React, no Next.js
- `platform` must not import from `apps/`
- `kernel` must not import from `core`, `platform`, or `apps/`

### Packages

- **`packages/kernel`** — shared runtime catalog; re-exports `zod`, `consola`; all workspace packages reference shared dep versions here via `"catalog:"` in pnpm-workspace.yaml
- **`packages/core`** — pure TypeScript domain models and Zod validation schemas; built to CommonJS `dist/` for the API; shell/platform consume source directly
- **`packages/platform`** — React design system (~25 components), SCSS tokens, charts; depends on kernel + core
- **`apps/api`** — NestJS 11 HTTP service on port 3333; all routes prefixed `/api`; Prisma 6 + MongoDB; modules: accounts, plans, transactions, engine (rollover logic), health
- **`apps/shell`** — Next.js 15 App Router; UI only — no server-side API logic in Route Handlers; `(app)/` group holds the protected-route layout; `providers/` wires React Context for month, plan, settings, commands
- **`apps/storybook`** — Storybook 8 catalog for `packages/platform`

### TypeScript path aliases

`@personalfinance/kernel`, `@personalfinance/core`, `@personalfinance/platform` are configured in root `tsconfig.base.json`. The Next.js app also sets `transpilePackages` for all three in `next.config.mjs`.

### Data layer

Prisma schema lives at `apps/api/prisma/schema.prisma` (MongoDB provider). `prisma generate` runs automatically on `pnpm install` (postinstall hook) and during `api:build`. Use `pnpm db:push` to sync schema changes to MongoDB in dev (not a migration-based workflow).

### Linting and formatting

**Biome** (`biome.json`) handles lint only — its formatter and organizeImports are disabled to avoid conflict with Oxfmt. **Oxfmt** (Oxc) handles formatting with Prettier-compatible defaults (config in `.oxfmtrc.json`). Run `pnpm format` before pushing.

### API module structure

Each NestJS feature module follows the pattern: `<name>.module.ts`, `<name>.service.ts`, `<name>.routes.ts` (or controller), plus a corresponding Zod schema in `packages/core/src/`. The `EngineModule` owns cross-cutting business logic (e.g., month rollover).

### Shell data fetching

The shell uses SWR hooks in `apps/shell/src/hooks/`. The `api-client.ts` in `lib/` is the single HTTP client. Cross-cutting state (current month, plan data, settings) flows through providers in `src/providers/`.
