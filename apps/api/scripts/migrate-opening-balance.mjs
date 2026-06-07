/**
 * Opening Balance Migration Script — Phase 2 of Hybrid Ledger System
 *
 * Purpose:
 *   For every goal (SINKING_FUND / INVESTMENT) that has accumulated savings in
 *   BudgetItem.currentAmount, this script:
 *     1. Creates an OPENING_BALANCE GoalContribution record (audit trail)
 *     2. Sets GoalDetail.openingBalance + openingBalanceSetAt (ledger anchor)
 *     3. Writes a MigrationAuditLog entry
 *
 * Safety:
 *   - Idempotent — safe to re-run; skips goals already migrated
 *   - Read-only dry-run available via DRY_RUN=1 env var
 *   - Never deletes or modifies BudgetItem.currentAmount (dual-write phase)
 *
 * Usage (from repo root):
 *   pnpm --filter @personalfinance/api migrate:opening-balance
 *
 * Dry run:
 *   DRY_RUN=1 pnpm --filter @personalfinance/api migrate:opening-balance
 */

import { PrismaClient } from "../generated/prisma/index.js";

const DRY_RUN = process.env.DRY_RUN === "1";
const GOAL_CATEGORY_TYPES = ["SINKING_FUND", "INVESTMENT"];

const prisma = new PrismaClient();

// ─── Month helpers (inlined — no TypeScript import available in .mjs) ─────────

const MONTH_NAMES = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH_PAD   = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"];

/**
 * Parse plan ID like "May-2026" to a numeric sort key (year × 12 + monthIndex).
 * Returns 0 for unrecognised formats so they sort first.
 */
function planSortKey(planId) {
  const match = /^([A-Za-z]+)-(\d{4})$/.exec(planId.trim());
  if (!match) return 0;
  const mi = MONTH_NAMES.indexOf(match[1].toLowerCase().slice(0, 3));
  return mi < 0 ? 0 : parseInt(match[2], 10) * 12 + mi;
}

/**
 * Convert plan ID "May-2026" → "2026-05". Returns null on parse failure.
 */
function planIdToMonthString(planId) {
  const match = /^([A-Za-z]+)-(\d{4})$/.exec(planId.trim());
  if (!match) return null;
  const mi = MONTH_NAMES.indexOf(match[1].toLowerCase().slice(0, 3));
  return mi < 0 ? null : `${match[2]}-${MONTH_PAD[mi]}`;
}

// ─── Main ──────────────────────────────────────────────────────────────────────

async function run() {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("  Opening Balance Migration — Hybrid Ledger System Phase 2");
  if (DRY_RUN) console.log("  ⚠  DRY RUN — no writes will be made");
  console.log("═══════════════════════════════════════════════════════════\n");

  // 1. Load all plans sorted chronologically (ascending) so later entries win.
  const allPlans = await prisma.monthlyPlan.findMany();
  const plans = allPlans.sort((a, b) => planSortKey(a.id) - planSortKey(b.id));

  console.log(`Loaded ${plans.length} monthly plan(s)\n`);

  // 2. Build canonical map: itemId → { currentAmount (rupees), planId, name }
  //    Later plans overwrite earlier ones — we want the most-recent currentAmount.
  const goalItems = new Map();

  for (const plan of plans) {
    for (const cat of plan.categories) {
      if (!GOAL_CATEGORY_TYPES.includes(cat.type)) continue;
      for (const item of cat.items) {
        if (item.currentAmount != null && item.currentAmount > 0) {
          goalItems.set(item.id, {
            currentAmount: item.currentAmount,
            planId:        plan.id,
            name:          item.name,
            categoryType:  cat.type,
          });
        }
      }
    }
  }

  console.log(`Goal items with currentAmount > 0: ${goalItems.size}\n`);
  if (goalItems.size === 0) {
    console.log("Nothing to migrate. Exiting.");
    return;
  }

  // 3. Migrate each goal
  let migrated = 0;
  let skipped  = 0;
  const errors = [];
  const migratedAt = new Date();

  // Use current calendar month as the "as of" month for the opening balance.
  const now = new Date();
  const asOfMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  for (const [itemId, { currentAmount, planId, name, categoryType }] of goalItems) {
    const tag = `${categoryType} · ${name} (…${itemId.slice(-8)})`;

    try {
      // Idempotency: skip if GoalDetail already has openingBalanceSetAt set
      const detail = await prisma.goalDetail.findUnique({ where: { itemId } });
      if (detail?.openingBalanceSetAt != null) {
        console.log(`  SKIP   ${tag} — already migrated`);
        skipped++;
        continue;
      }

      // Idempotency: skip creating contribution if OPENING_BALANCE already exists
      const existingOb = await prisma.goalContribution.findFirst({
        where: { itemId, type: "OPENING_BALANCE" },
      });

      const amountPaise = Math.round(currentAmount * 100);

      if (!DRY_RUN) {
        // Create OPENING_BALANCE contribution (audit trail record)
        if (!existingOb) {
          await prisma.goalContribution.create({
            data: {
              itemId,
              month:        asOfMonth,
              amount:       amountPaise,
              seededAmount: 0, // immutable — opening balance is not a seeded amount
              type:         "OPENING_BALANCE",
              status:       "ACTIVE",
              isEdited:     false,
              editedAt:     null,
              note:         `Migrated from currentAmount (plan: ${planId})`,
            },
          });
        }

        // Anchor the ledger: set openingBalance on GoalDetail
        await prisma.goalDetail.upsert({
          where:  { itemId },
          create: {
            itemId,
            openingBalance:      amountPaise,
            openingBalanceSetAt: migratedAt,
            description: null,
            lineItems:   [],
            tasks:       [],
            contacts:    [],
            keyInfo:     [],
            experience:  [],
          },
          update: {
            openingBalance:      amountPaise,
            openingBalanceSetAt: migratedAt,
          },
        });

        // Write to immutable migration audit log
        await prisma.migrationAuditLog.create({
          data: {
            goalId:           itemId,
            action:           "OPENING_BALANCE_MIGRATED",
            oldCurrentAmount: currentAmount,
            newOpeningBalance: amountPaise,
            migratedAt,
          },
        });
      }

      const rupees = currentAmount.toLocaleString("en-IN", { maximumFractionDigits: 2 });
      console.log(`  DONE   ${tag} — ₹${rupees} → ${amountPaise} paise${DRY_RUN ? " [dry]" : ""}`);
      migrated++;
    } catch (err) {
      console.error(`  ERROR  ${tag} — ${err.message}`);
      errors.push({ itemId, name, error: err.message });
    }
  }

  // 4. Summary
  console.log("\n───────────────────────────────────────────────────────────");
  console.log(`  Migrated : ${migrated}`);
  console.log(`  Skipped  : ${skipped} (already done)`);
  if (errors.length) {
    console.log(`  Errors   : ${errors.length}`);
    for (const e of errors) {
      console.error(`    ✗ ${e.name} (${e.itemId}): ${e.error}`);
    }
    process.exitCode = 1;
  } else {
    console.log(`  Errors   : 0`);
  }
  console.log("───────────────────────────────────────────────────────────");
  if (DRY_RUN) console.log("\n  ⚠  Dry run — rerun without DRY_RUN=1 to apply changes.");
}

run()
  .catch((e) => {
    console.error("Fatal:", e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
