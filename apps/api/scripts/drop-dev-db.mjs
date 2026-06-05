/**
 * One-shot dev DB wipe. Deletes all documents from every collection.
 * Usage: node apps/api/scripts/drop-dev-db.mjs
 * Run from repo root. Safe to delete this file after use.
 */
import { PrismaClient } from "../generated/prisma/index.js";

const prisma = new PrismaClient();

await prisma.transaction.deleteMany({});
await prisma.monthlyPlan.deleteMany({});
await prisma.categoryTemplate.deleteMany({});
await prisma.account.deleteMany({});

console.log("Dev DB wiped. Run `pnpm db:push` if needed, then restart the API.");
await prisma.$disconnect();
