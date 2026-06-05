# Runbook (local development)

## Quick start

```bash
pnpm install
pnpm setup
pnpm docker:db
pnpm db:push
pnpm dev:stack
```

Open **http://localhost:3000** — expect API health **OK** and Mongo **connected**.

## Commands map

| Goal | Command |
|------|---------|
| One-time env file | `pnpm setup` |
| Mongo only | `pnpm docker:db` |
| API + UI together | `pnpm dev:stack` |
| API only | `pnpm dev:api` |
| UI only | `pnpm dev` |
| Full Docker stack | `pnpm docker:build` → `pnpm docker:up` |
| Same as CI locally | `pnpm check` |

## Architecture gaps (known, intentional or pending)

| Gap | Impact | Mitigation |
|-----|--------|------------|
| **`api` imports `@personalfinance/core` (built `dist`)** | Run **`nx run core:build`** before API dev/build (wired in **`api:serve`** / **`api:build`**) | `pnpm dev:stack` builds core automatically via **`api:serve`** |
| **No single process for Mongo + apps** | Manual `docker:db` before `dev:stack` | Use `pnpm docker:db` or full `pnpm docker:up` |
| **Prisma `db push` not automatic** | Collections missing until push | `pnpm db:push` after schema changes |
| **Layer imports** | Wrong cross-layer deps | **`pnpm boundaries`** in **`pnpm check`** and CI |
| **Shell `typecheck` is separate from Next build** | `pnpm typecheck` ≠ full Next validation | `pnpm check` runs both |
| **Production shell without `API_INTERNAL_URL`** | `/api/*` rewrites disabled | Set env in deploy (Docker compose does) |

## Troubleshooting

- **`database: unreachable`** — `pnpm docker:db`, verify `apps/api/.env` `DATABASE_URL`, run `pnpm db:push`.
- **API health error in UI** — start `pnpm dev:api` or use `pnpm dev:stack`; API must listen on **:3333**.
- **`pnpm check` fails on api** — run `pnpm install` (Prisma client generate) and ensure `DATABASE_URL` is set for generate (CI uses a dummy URL).
- **`Cannot find module 'zod'` in `core:build`** — from repo root run **`pnpm install`** once (links workspace deps). Then **`pnpm --filter @personalfinance/core run build`**.
