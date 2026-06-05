# Personal finance monorepo

## Prerequisites

- Node.js 20+ (CI uses 22)
- [Docker](https://www.docker.com/) (optional but recommended for local **MongoDB** via **`pnpm docker:db`**).
- [pnpm](https://pnpm.io/) 9 (`corepack enable` recommended)

## First-time setup

```bash
cd "path/to/personalFInance"
pnpm install
pnpm setup
pnpm docker:db
pnpm db:push
pnpm dev:stack
```

Commit **`pnpm-lock.yaml`** after the first successful install so CI and teammates get identical dependency trees.

See **[docs/runbook.md](docs/runbook.md)** for troubleshooting and known gaps.

## Commands

- **`pnpm setup`** — create **`apps/api/.env`** from **`.env.example`** if missing.
- **`pnpm dev:stack`** — **API + shell** together (recommended; starts after **`pnpm setup`**).
- **`pnpm dev`** — Next dev server only (`nx run shell:dev`).
- **`pnpm dev:api`** — Nest watch mode only (**http://localhost:3333**).
- **`pnpm db:push`** — apply Prisma schema to MongoDB (after **`pnpm docker:db`**).
- **`pnpm check`** — lint, format, typecheck, and build **api** + **shell** (CI parity).
- **`pnpm docker:db`** — **MongoDB only** (`docker-compose.db.yml`). Use with local **`pnpm dev`** / **`pnpm dev:api`** and **`apps/api/.env`**.
- **`pnpm docker:build`** — build **`api`** and **`shell`** images.
- **`pnpm docker:up`** — run **mongo + api + shell** (`http://localhost:3000`, API on **:3333**). With Mongo up, run **`pnpm db:push`** once so Prisma creates collections.
- **`pnpm docker:down`** — stop the full stack.
- **`pnpm build`** — Production build of shell (`nx run shell:build`).
- **`pnpm build:api`** — Nest compile (`nx run api:build`, output under **`apps/api/dist`**).
- **`pnpm lint`** — [Biome](https://biomejs.dev/) static analysis (`biome check .`); formatter is **off** in Biome so it does not fight **Oxfmt**.
- **`pnpm lint:fix`** — Biome with safe auto-fixes (`biome check --write .`).
- **`pnpm format`** — [Oxfmt](https://oxc.rs/docs/guide/usage/formatter/) write formatting (`oxfmt --write .`).
- **`pnpm format:check`** — Oxfmt check-only (`oxfmt --check .`).
- **`pnpm typecheck`** — `tsc --noEmit` for **kernel**, **core**, **platform**, **api**, and **shell**.
- **`pnpm storybook`** — design system catalog (**http://localhost:6006**).
- **`pnpm build-storybook`** — static Storybook to `apps/storybook/dist/storybook`.

## Docs

- [docs/design-system.md](docs/design-system.md)
- [docs/runbook.md](docs/runbook.md)
- [docs/architecture.md](docs/architecture.md)
- [docs/infra-stages.md](docs/infra-stages.md)
