# Infrastructure stages

Staged infrastructure for the personal finance app. Completed steps reflect the repo as built; later stages are planned only.

## Stage 0: Monorepo layout — **done**

- `pnpm-workspace.yaml`: `apps/*`, `packages/*`.
- Nx projects: `kernel`, `core`, `platform`, `shell`, **`api`** with **tags** on `project.json`.
- `tsconfig.base.json` **paths** for `@personalfinance/*`.
- `apps/shell`: Next App Router `src/app/layout.tsx` + `page.tsx`, `transpilePackages`, global SCSS from **platform** (12px base in tokens).
- UI logger uses **consola** via `@personalfinance/kernel`.
- `nx.json`: `build` no longer depends on `^build` (libs use `typecheck` only until real build targets exist).

## Stage 1: UI shell + structured UI logging — **done**

- `Stage1LoggerProbe` + home page copy **Stage 1: UI + logger OK**.
- `WorkspaceBanner` from **platform** proves **kernel → core → platform → shell** wiring.

## Stage 2: Next.js API routes — **skipped**

**Decision:** the HTTP API is **not** implemented as Next.js Route Handlers. All REST (or RPC-style) API lives in **`apps/api`** (NestJS). The shell app calls the Nest service over the network (or via a dev proxy); it does not own the API surface.

## Stage 3: NestJS backend — **baseline done**

- `apps/api`: Nest app with **`GET /api/health`**, global prefix **`api`**, **`ConfigModule`**, CORS from **`API_CORS_ORIGINS`** (default `http://localhost:3000`).
- Nx targets: **`api:build`**, **`api:serve`**, **`api:typecheck`** (`project.json`).
- **`apps/shell/next.config.mjs`**: in **development** only, rewrites **`/api/*`** → **`API_INTERNAL_URL`** (default `http://127.0.0.1:3333`) so the browser can call the Nest surface on the same origin as the shell.
- **`ApiHealthProbe`** on the home page checks the proxy + Nest in dev.
- **`@personalfinance/core`** is built to **`packages/core/dist`** (CommonJS) and imported from **`api`** (validation + health). **`kernel`** remains UI-side only.

## Stage 4: Docker / local runtime — **done**

- **`docker-compose.db.yml`** — MongoDB only; **`pnpm docker:db`** (local dev with **`pnpm dev`** / **`pnpm dev:api`**).
- **`docker-compose.yml`** — full stack: **`mongo`**, **`api`** (Nest), **`shell`** (Next standalone).
- **`apps/api/Dockerfile`** — multi-stage pnpm build + **`pnpm deploy`** production image.
- **`apps/shell/Dockerfile`** — Nx **`shell:build`** with Next **`output: "standalone"`**; **`API_INTERNAL_URL=http://api:3333`** proxies **`/api/*`** to Nest in the compose network.
- Root **`.dockerignore`**; scripts **`pnpm docker:build`**, **`pnpm docker:up`**, **`pnpm docker:down`**.
- After **`pnpm docker:db`** or **`pnpm docker:up`** (Mongo up on **:27017**), sync schema from the host: **`pnpm --filter @personalfinance/api db:push`** with **`DATABASE_URL=mongodb://127.0.0.1:27017/personalfinance`** (see **`apps/api/.env`**).

## Stage 5: Database (MongoDB + Prisma) — **baseline done**

- **`apps/api/prisma/schema.prisma`**: **`datasource db` → `provider = "mongodb"`**, placeholder **`FinanceAccount`** model (collection **`finance_accounts`**).
- **`PrismaModule`** / **`PrismaService`** (global) in Nest; **`GET /api/health`** includes **`database`**: **`connected`** | **`unreachable`** (Mongo **`ping`** via **`$runCommandRaw`**).
- **`apps/api`** scripts: **`db:generate`**, **`db:push`**; **`postinstall`** runs **`prisma generate`**.

---

From repo root:

```bash
pnpm install
pnpm docker:db
# copy apps/api/.env.example -> apps/api/.env if you have not already
pnpm exec nx run shell:dev
# other terminal:
pnpm exec nx run api:serve
```

Open `http://localhost:3000`: confirm heading, teal **WorkspaceBanner** line, **API health: OK** with **MongoDB connected**, and console log from the logger probe. If **`database`** shows **unreachable**, ensure **`pnpm docker:db`** is running and **`DATABASE_URL`** matches **`apps/api/.env`**.
