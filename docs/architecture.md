# Architecture

## Monorepo layout

**Decision:** keep **`packages/kernel`** as the shared runtime catalog and re-export hub (see [Dependency version policy](#dependency-version-policy-pnpm-catalog)).

- **`apps/shell`** — Next.js App Router: UI routes and composition. **HTTP API lives in Nest** (`apps/api`), not in Next Route Handlers. Tags: `type:app`, `scope:shell`.
- **`apps/api`** — NestJS HTTP service (`GET /api/health`, …), **Prisma** + **MongoDB**. Tags: `type:app`, `scope:api`.
- **`packages/kernel`** — Shared runtime dependency catalog (`react`, `react-dom`, `zod`, `sass`, `consola`, …). Re-exports selected APIs. Tags: `type:lib`, `scope:kernel`.
- **`packages/core`** — Pure TypeScript domain + validation (`zod`). Built to **`dist/`** (CommonJS) for **api**; **shell** / **platform** consume **source** via `import`. Tags: `type:lib`, `scope:core`.
- **`packages/platform`** — React design system + SCSS (tokens, global base). Depends on **kernel** + **core**. No database or server-only secrets. Tags: `type:lib`, `scope:platform`.

## Dependency rules (acyclic)

```mermaid
flowchart TB
  kernel[kernel]
  core[core]
  platform[platform]
  shell[shell]
  api[api]
  core --> api
  kernel --> core
  kernel --> platform
  core --> platform
  kernel --> shell
  core --> shell
  platform --> shell
  shell -. HTTP .-> api
```

- **platform** must not import from **shell**.
- **core** must not import **react** / **react-dom**.
- **`next`** stays in **shell** (not in kernel) so the Next toolchain stays co-located with the app.
- **`api`** imports **`core`** (built **`dist`** only, not **kernel** / **platform**). The UI talks to **`api`** over **HTTP** (rewrites when **`API_INTERNAL_URL`** or dev default is set).

## TypeScript path aliases

Configured in root `tsconfig.base.json` for `@personalfinance/*`.

## Next.js + workspace packages

`apps/shell/next.config.mjs` sets `transpilePackages` for all `@personalfinance/*` libraries.

## Data store (MongoDB + Prisma)

- **`apps/api/prisma/schema.prisma`** — Prisma **`mongodb`** provider; connection string **`DATABASE_URL`** (see **`apps/api/.env.example`**).
- **Local MongoDB:** **`pnpm docker:db`** uses **`docker-compose.db.yml`**. Full stack: **`pnpm docker:build`** then **`pnpm docker:up`** (**`docker-compose.yml`**: mongo + api + shell).
- **Client generation:** **`pnpm install`** runs **`prisma generate`** via **`apps/api`** `postinstall`; **`api:build`** also runs **`prisma generate`** before **`nest build`**.
- **Schema sync in dev:** from **`apps/api`**, **`pnpm db:push`** runs **`prisma db push`** (appropriate for MongoDB prototyping; revisit migration strategy before production hardening).

## ADRs

See [decisions/README.md](./decisions/README.md).

## Dependency version policy (pnpm catalog)

Shared runtime versions for **`react`**, **`react-dom`**, **`sass`**, **`zod`**, and **`consola`** are declared once in **`pnpm-workspace.yaml`** under the top-level **`catalog:`** block. Workspace packages reference them as **`"catalog:"`** (same as **`catalog:default`**).

## Lint and format (Biome + Oxfmt)

- **[Biome](https://biomejs.dev/)** — **lint only** in this repo (`formatter` and `organizeImports` are disabled) so rules stay fast and do not overlap with the formatter.
- **[Oxfmt](https://oxc.rs/docs/guide/usage/formatter/)** (Oxc) — **formatting**; Prettier-compatible defaults via **`.oxfmtrc.json`**. Run **`pnpm format`** locally before pushing.

**Nx module boundaries:** the previous **`@nx/enforce-module-boundaries`** (ESLint) rule is **not** replicated by Biome. Layering is enforced by **architecture + review**; optional follow-ups are **`dependency-cruiser`**, **`knip`**, or a **minimal ESLint** config that only runs **`@nx/enforce-module-boundaries`** if you need automated tag checks again.

## Shell package name

The Next app package is **`@personalfinance/shell`**; the Nx project id remains **`shell`** (`nx run shell:dev`).

## Lockfile

Commit **`pnpm-lock.yaml`** after running **`pnpm install`** on your machine (required for reproducible CI).

## Automated tests

Not introduced yet; add **`@nx/jest`** or **`@nx/vite`** + **Vitest** per library when domain logic grows.

## Design system

Colors (Warm Greige / Soft Slate) and typography (Geist / Geist Mono, 12px root) live in **`packages/platform/src/styles/`**. See [design-system.md](./design-system.md). Shell wires fonts via **`geist`** and CSS variables **`--pf-font-sans`** / **`--pf-font-mono`**.

## Developer experience

- **`pnpm setup`** — bootstrap **`apps/api/.env`**.
- **`pnpm dev:stack`** — run **api** + **shell** via **concurrently**.
- **`pnpm check`** — local CI parity (lint, format, typecheck, builds).
- **[docs/runbook.md](./runbook.md)** — quick start, gaps, troubleshooting.
