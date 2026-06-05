/**
 * First-run / onboarding: ensure apps/api/.env exists.
 * Usage: node tools/setup.mjs
 */
import { copyFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const envPath = join(root, "apps", "api", ".env");
const examplePath = join(root, "apps", "api", ".env.example");

if (!existsSync(examplePath)) {
  console.error("Missing apps/api/.env.example");
  process.exit(1);
}

if (existsSync(envPath)) {
  console.log("OK  apps/api/.env already exists");
} else {
  copyFileSync(examplePath, envPath);
  console.log("Created apps/api/.env from .env.example");
}

console.log("");
console.log("Next:");
console.log("  pnpm docker:db          # Mongo on :27017");
console.log("  pnpm db:push            # sync Prisma schema (once)");
console.log("  pnpm dev:stack          # API :3333 + shell :3000");
