# Hybrid Ledger System — Production Blueprint

> **Scope:** Sinking Funds & Investments  
> **Roles:** Principal Frontend Architect · Lead UI/UX Designer · Personal Finance SME  
> **Status:** Design reviewed — ready for implementation

---

> **Design Review Note (2026-06-05)**  
> UX mockups reviewed against this blueprint. All concepts are compatible. The mockups refine several patterns — tabbed panels, GOAL INFO sidebar, dot color system, "WAS ₹X" in-badge audit trail, explicit "Set ₹0" button, investment goal tab hiding, and a safer 5-phase migration with dual-write and shadow comparison. All refinements are incorporated below. No contradictions with the original blueprint.

---

## Table of Contents

1. [Mental Model & Context](#1-mental-model--context)
2. [Strategic Options Considered](#2-strategic-options-considered)
3. [Chosen Approach: Hybrid (Option C)](#3-chosen-approach-hybrid-option-c)
4. [Data Architecture & State Management](#4-data-architecture--state-management)
5. [UX & UI Component Blueprint](#5-ux--ui-component-blueprint)
6. [Data Migration Strategy](#6-data-migration-strategy)
7. [Financial Edge Cases](#7-financial-edge-cases)
8. [Implementation Architecture](#8-implementation-architecture)
9. [Step-by-Step Task Plan](#9-step-by-step-task-plan)
10. [Monitoring & Observability](#10-monitoring--observability)

---

## 1. Mental Model & Context

### The Core Distinction

Money allocated to a Sinking Fund or Investment is a **transfer**, not an expense. It debits from the monthly salary but credits into the fund pot. Spending *from* the fund is a separate event that depletes the pot.

```
SALARY
  │
  ├──► SINKING FUND account (e.g. Festivals/misc)   ← TRANSFER, not expense
  │         monthly: +₹3,000 contributed
  │         event:   −₹2,000 birthday gift spent
  │         balance: ₹1,000 remaining in pot
  │
  └──► INVESTMENT account (e.g. SIP / PPF)          ← TRANSFER, not expense
            monthly: +₹5,000 contributed
            balance: ₹60,000 total invested
```

### The Two-Sided Ledger

| Side | Name | Who creates it | When |
|---|---|---|---|
| **IN** | Contribution | System auto-seeds; user edits exceptions | Monthly on rollover |
| **OUT** | Withdrawal | User logs expense in Plan & Spending | When event occurs |
| **=** | Live Balance | Computed — never stored | Always derived |

### What the Existing App Covers

| Concept | Where | Works? |
|---|---|---|
| Monthly commitment | `plannedAmount` → MONTHLY PLAN card | ✓ |
| Planned spend per event | GoalDetail line items → PLANNED column | ✓ |
| Actual spend per event | GoalDetail line items → ACTUAL column | ✓ |
| Variance per event | Computed in GoalSpendingPanel | ✓ |
| Aggregate planned vs spent | PLANNED SPEND / SPENT SO FAR cards | ✓ |
| Fund balance (the pot) | `currentAmount` → SAVED card | ✗ manual, orphaned |
| Contribution history | nowhere | ✗ missing |
| Auto-deduction when spend settled | nowhere | ✗ missing |

### The Core Gap

The app conflates two ledgers that are not connected:

- **Ledger A — Contribution side:** approximated by `plannedAmount × months`, never explicitly tracked. `currentAmount` exists as a field but is manually maintained and wired to nothing.
- **Ledger B — Spending side:** GoalDetail line items track this well, but settling a line item does not deduct from the fund balance.

**Result: there is no live pot balance anywhere.**

---

## 2. Strategic Options Considered

### Option A — Autopilot Balance

Assume user always contributes exactly `plannedAmount` every month on time.

```
Balance = (months_active × plannedAmount) − sum(settled line item actuals)
```

**Pros:** Zero extra data entry. Auto-updates as line items are settled.  
**Cons:** Wrong if user skips a month, contributes a different amount, or started mid-month. Especially misleading for investments where market value ≠ contributions.

---

### Option B — Explicit Contribution Log

User manually logs every contribution: date + amount.

```
Balance = sum(contributions) − sum(settled line item actuals)
```

**Pros:** Accurate. Handles variable amounts, missed months, lump-sum additions.  
**Cons:** Manual entry each month. High friction. Users will forget.

---

### Option C — Hybrid *(chosen)*

Auto-seed the contribution ledger each month based on `plannedAmount` (standing order). User only touches records that differ from the plan.

**Pros:** Low friction for consistent contributors; accurate for edge cases.  
**Cons:** More complex to implement. Requires month-aware contribution records.

---

## 3. Chosen Approach: Hybrid (Option C)

### How It Works

1. Every month at rollover, the system **auto-seeds one GoalContribution record** per active goal using `plannedAmount` as the default amount.
2. The user sees these pre-filled records. If the contribution is standard, they do nothing.
3. If they skipped a month → edit that month's record to ₹0 / mark as SKIPPED.
4. If they topped up extra → add a manual record for that month.
5. **Live Balance** is always computed: `Opening Balance + Σ Contributions − Σ Settled Withdrawals`

### Sinking Fund vs Investment

| | Sinking Fund | Investment |
|---|---|---|
| Contributions | Monthly transfers | Monthly SIP / lump-sum |
| Withdrawals | Yes — spending events | Rare / exceptional |
| "Balance" meaning | Available in pot right now | Total invested to date |
| Market value | Not applicable | Out of scope (requires brokerage) |
| Spending panel | Core feature | Edge case only |

---

## 4. Data Architecture & State Management

### TypeScript Interfaces

#### GoalContribution — The ledger row

```typescript
interface GoalContribution {
  id: string
  itemId: string                         // FK to goal (BudgetItem)
  month: string                          // "YYYY-MM" — canonical, never a timestamp
  amount: number                         // stored in INTEGER PAISE (₹ × 100)
  seededAmount: number                   // snapshot of plannedAmount at seed time — immutable audit field
  type: "SEEDED" | "MANUAL" | "OPENING_BALANCE"
  status: "ACTIVE" | "SKIPPED"
  isEdited: boolean                      // true if user changed a SEEDED record
  editedAt: string | null                // timestamp of when a SEEDED record was first edited; distinct from updatedAt
  note: string | null
  createdAt: string
  updatedAt: string
}
```

#### LiveBalance — Derived, never stored

```typescript
interface LiveBalance {
  openingBalance: number                 // paise
  totalContributed: number               // sum of all ACTIVE contributions (paise)
  totalWithdrawn: number                 // sum of settled line item actuals (paise)
  balance: number                        // openingBalance + totalContributed − totalWithdrawn
  isOverdrawn: boolean
  contributionMonthCount: number
  lastContributionMonth: string | null
  needsAttention: boolean                // true if last contribution > 45 days ago
}
```

#### GoalDetail — Two new fields

```typescript
interface GoalDetail {
  // ... all existing fields unchanged ...
  openingBalance: number                 // paise — set once during migration/onboarding
  openingBalanceSetAt: string | null     // ISO date — contributions before this are already captured
  // liveBalance is injected by the API on GET, not stored
  liveBalance?: LiveBalance
}
```

---

### Currency Math Strategy — Non-negotiable Rule

**Store every monetary value as INTEGER PAISE (₹ × 100). Never store floats for money.**

| Rule | Example |
|---|---|
| API receives ₹3,000.50 | Convert to 300050 paise before storage |
| All arithmetic in paise | 300050 + 500000 = 800050 |
| Convert to ₹ only at display boundary | 800050 / 100 = ₹8,000.50 |
| Never round mid-calculation | Sum paise first, convert once at the end |
| Display truncation | `Math.floor`, never `Math.round` |

This eliminates the `0.1 + 0.2 ≠ 0.3` class of bugs entirely. Maps directly to Dinero.js if adopted later.

---

### Month Rollover Auto-Seeding Logic

#### The Seeding Contract

1. **Canonical month identifier:** The `monthYear` string from `MonthlyPlan` (e.g., `"2026-06"`). Never derived from a UTC timestamp. This sidesteps all timezone problems — if the plan says `"2026-06"`, you seed for `"2026-06"` regardless of when the trigger fires in UTC.

2. **Trigger:** Fires inside the existing rollover logic in `EngineModule` — the same event that creates a new `MonthlyPlan` document.

3. **Idempotency — enforced at database level:** A unique composite index on `(itemId, month)` for SEEDED records makes double-seeding physically impossible.

4. **Conflict resolution on upsert:**

   ```
   If record (itemId, month) already exists:
     → If type = SEEDED AND isEdited = false  →  skip (do nothing)
     → If type = SEEDED AND isEdited = true   →  skip (NEVER overwrite user-edited record)
     → If type = MANUAL or OPENING_BALANCE    →  skip

   If record does not exist:
     → Create: type = SEEDED, amount = plannedAmount (paise), seededAmount = plannedAmount, isEdited = false
   ```

5. **Catchup seeder on boot:** Runs on API startup. Finds any active goal where a contribution record for any past month is missing → seeds retroactively. Safe because of the idempotency rule.

6. **Frequency guard:** Only seed goals where `frequency = "MONTHLY"`. Quarterly or annual goals require manual contribution logging — do not auto-seed.

7. **Status guard:** Only seed `ACTIVE` goals. Skip `DRAFT`, `COMPLETED`, `ABANDONED`.

---

### Timezone Strategy

**Rule: The month string `"YYYY-MM"` is the timezone-agnostic contract.**

- All seeding logic reads `plan.monthYear` as a string — never derives a month from `new Date()` in UTC
- API validates month strings with regex: `/^\d{4}-(0[1-9]|1[0-2])$/`
- If a client sends a date, the server converts to a month string using IST offset (`+05:30`) before storage — never UTC
- The rollover trigger already holds the `monthYear` string, so no conversion is needed at the seeding step

---

## 5. UX & UI Component Blueprint

### Revised GoalDetail Layout

```
GoalMetricsStrip (updated — 4 financial cards)
  [Live Balance]  [Total Contributed]  [Total Spent]  [Projected]

GoalDetailGrid
  ├── LEFT (financial ledger — tabbed dual-panel)
  │     └── TabbedLedgerPanel
  │           ├── Tab: "Contributions"   ← ContributionLedgerPanel (default)
  │           └── Tab: "Expenses"        ← GoalSpendingPanel (hidden for INVESTMENT goals)
  │
  └── RIGHT (goal info + operational)
        ├── GoalInfoCard                 ← NEW — Monthly target, Target amount, Target date, Months active, On track
        ├── GoalActionPlanner
        ├── GoalContactsPanel
        └── GoalExperiencePanel
```

**Why a tabbed panel instead of stacked panels:** Contributions and Expenses are two sides of the same ledger — toggling between them is more natural than scrolling past one to reach the other. Same screen real estate; less vertical scroll.

**Why GOAL INFO moves to the right sidebar:** The metrics strip now carries only real-time financial flow (balance, contributions, spending, projection). Structural goal metadata (monthly target, target date, on-track status) belongs in a separate card that reads like a "fact sheet" — not mixed into the live-numbers row.

---

### GoalMetricsStrip — 4 Financial Cards

The metrics strip carries only real-time financial flow. Target / plan metadata moves to the GOAL INFO sidebar.

| Card | Label | Value | Sub-text |
|---|---|---|---|
| 1 | **LIVE BALANCE** | `liveBalance.balance` in ₹ | `"contributions − expenses"` |
| 2 | **TOTAL CONTRIBUTED** | `liveBalance.totalContributed` in ₹ | `"N records"` |
| 3 | **TOTAL SPENT** | `liveBalance.totalWithdrawn` in ₹ | `"N settled expenses"` |
| 4 | **PROJECTED** | `liveBalance.balance + Σ pending lineItem.plannedAmount` in ₹ | `"incl. pending"` |

**LIVE BALANCE states:**
- Normal: value in default weight
- Overdrawn: value in `--c-error` red + sub-text `"Overdrawn"`
- No opening balance set: value `"—"` + `"Set opening balance"` link
- `needsAttention`: non-blocking notice `"Confirm contributions are up to date"`

**SAVED card:** removed from the metrics strip entirely — replaced by LIVE BALANCE. GOAL INFO sidebar carries Target amount and Target date as structured metadata instead.

### GoalInfoCard (NEW — Right Sidebar)

A static "fact sheet" card — no inline editing here. Fields:

| Label | Value | Notes |
|---|---|---|
| Monthly target | `goal.plannedAmount` formatted | |
| Target amount | `goal.targetAmount` formatted or `"—"` | |
| Target date | formatted month + year | |
| Months active | computed from goal creation date | |
| On track | `"✓ Yes"` or `"✗ No"` with color | based on `computeHealthStatus` |

---

### ContributionLedgerPanel — UX Specification

#### Panel Header

- Title: "Contributions"
- Right: summary chip `"₹21,000 · 7 months"` + `+ Top-up` button
- `+ Top-up` hidden while any row is in edit mode

#### Row Anatomy (read state)

Each row has: **dot** (state color) · **date** · **badge** · **amount** · **edit icon (pencil)**

```
[●]  Jun 1, 2026    AUTO-SEEDED              +₹8,000    ✏
[●]  May 1, 2026    EDITED · WAS ₹8,000      +₹5,000    ✏
[●]  Apr 18, 2025   MANUAL                   +₹15,000   ✏ 🗑
[○]  Mar 1, 2026    SKIPPED · WAS ₹8,000     ₹0         ✏
```

#### Badge & Dot Visual Language

| State | Dot color | Badge label | Amount style | Row actions |
|---|---|---|---|---|
| Auto-seeded, unedited | Muted (grey) | `AUTO-SEEDED` | Green, bold | Edit only |
| Auto-seeded, edited by user | Amber | `EDITED · WAS ₹X` | Green, bold | Edit only |
| Auto-seeded, zeroed (skipped) | Ghost (dim) | `SKIPPED · WAS ₹X` | Muted, normal weight | Edit only |
| Manual top-up | Accent (green) | `MANUAL` | Green, bold | Edit + Delete |
| Opening balance | Purple | `OPENING BALANCE` | Neutral | No actions (immutable) |

**"WAS ₹X" in the badge:** The original seeded amount is embedded directly in the badge label — not hidden behind a hover tooltip. This makes the audit trail immediately readable without interaction.

**Delete rule:** Delete is never rendered on auto-seeded records (SEEDED / OPENING). Users must edit to ₹0 to skip. The `seededAmount` field then preserves what would have been contributed for the month-over-month comparison view.

#### Row Inline Edit UX

1. Click pencil icon → row expands into edit form inline (no modal)
2. Amount field pre-filled with current amount
3. Ghost hint below field: `"Seeded amount ₹8,000 preserved in audit log"` (for SEEDED records)
4. **Explicit "Set ₹0" button** beside Cancel/Save — do not make users type zero; one tap marks as skipped
5. Clicking "Set ₹0" shows inline confirmation: `"This skips the contribution. The original ₹X is kept in the audit log."` → Confirm
6. Cancel restores original value; Save commits
7. On Save: `isEdited` flips to `true`, `editedAt` is set; badge changes to `EDITED · WAS ₹X` immediately (optimistic); dot turns amber
8. Note field is optional alongside amount
9. **Never show a spinner on the AUTO-SEEDED badge** — seeding is a background process; users learn about new seeded records on next page visit, not via a loading indicator

#### Adding a Top-Up

1. Click `+ Top-up` in panel header
2. Inline add form at top of list:
   - Month picker (defaults to current month; past months selectable; **future months blocked**)
   - Amount input
   - Note (optional)
3. Type forced to MANUAL — no badge choice exposed to user
4. Multiple top-ups per month are valid; grouped under the same month header with thin indent

#### Month Grouping (multiple records in one month)

```
Jun 2026
  AUTO     ₹3,000   standard seeded
  TOP-UP   ₹2,000   bonus allocation
  ──────────────────
  Total:   ₹5,000
```

---

### Empty States & Tab Visibility

#### Contributions tab empty states

| Condition | Message | CTA |
|---|---|---|
| Brand new goal, seeding hasn't run | "Contributions will appear at the start of next month. You can add a manual top-up now." | + Add top-up |
| Goal created mid-month | Shows current month's seeded record — not truly empty | — |
| No opening balance set | Banner: "Set an opening balance to activate live balance tracking →" | Inline flow |
| Opening balance set, no subsequent contributions | "No contributions logged since opening balance. Expected ₹X based on your plan." | — |
| Non-monthly frequency | "Auto-contributions unavailable for this frequency. Log manually using + Top-up." | + Add top-up |

#### Expenses tab empty states

| Condition | Message | CTA |
|---|---|---|
| No expenses logged yet | "No expenses logged. Track a withdrawal to see your balance shift." | + Log expense |

#### Investment goals — Expenses tab hidden

For goals of type `INVESTMENT`: **hide the Expenses tab entirely.** Replace with a `"Contributions only"` label in the tab bar. Investments don't model regular outflows — withdrawals are rare and exceptional. Showing an empty Expenses tab creates confusion about whether the tab is broken or simply unused.

If an investment withdrawal does need logging, it should be handled through a different flow (future scope — not part of this implementation).

---

### Opening Balance UX Flow

Legacy users have a `currentAmount` that represents *"everything that happened before the ledger epoch."* It must be preserved as an **immutable opening balance** — not as a contribution record, which would inflate the TOTAL CONTRIBUTED metric.

**Entry points:** Two surfaces — the LIVE BALANCE card in GoalMetricsStrip (shows "—" with link), and a banner at the top of ContributionLedgerPanel.

**4-step flow:**

```
[1] In-app banner        [2] Pre-filled balance    [3] User confirms        [4] Locked
    appears on                user sees current         or adjusts               shown as
    Goal Detail               balance pre-filled        opening balance          "Pre-ledger
                                                                                  balance" in
                                                                                  history
```

**Step 2 — Banner copy:**

```
  Set your opening balance
  ─────────────────────────────────────────────────────────
  We're upgrading to a full ledger. Confirm the balance on
  record (₹82,400) as your starting point — contributions
  and expenses from today will be tracked separately.

  [ Confirm ₹82,400 ]    [ Adjust ]
```

- Pre-filled with `currentAmount` — user should not need to type anything in the happy path
- "Adjust" expands an amount input + `"as of"` date picker for users whose `currentAmount` is wrong

**Step 4 — Immutability rules:**

- **Write once:** Once `openingBalanceSetAt` is set, the field is read-only in the application layer. Admin-only override via support tool only.
- **Pinned row:** Opening balance is displayed as a permanently pinned row at the **very bottom** of the contribution history list — separate from monthly records, never mixed in. Shows a lock icon: *"Pre-ledger balance · ₹82,400"*
- **Included in LiveBalance:** `Balance = openingBalance + SUM(contributions) − SUM(expenses)` — the opening balance is the anchor.
- **Negative allowed:** If user has historically over-spent (expenses > `currentAmount`), opening balance can be negative. Do **not** clamp to zero. UI must display gracefully.

**The "as of" date is critical:** Contributions seeded for months *before* this date are excluded from the balance computation. Formula:
```
Balance = openingBalance
        + Σ contributions where month > openingBalanceSetAt
        − Σ settled withdrawals where settledAt > openingBalanceSetAt
```

**Dismissal:** User can skip — balance starts from ₹0 going forward. No re-prompting after dismiss.

---

### Optimistic UI Rules

| User action | Optimistic update | Revert on failure |
|---|---|---|
| Edit a contribution amount | Balance card updates immediately | Revert amount, show error toast |
| Mark as SKIPPED | Badge → SKIPPED, balance decreases | Revert badge and balance |
| Add top-up | New row appears, balance increases | Remove row, show error toast |
| Settle a line item (actual amount) | Balance decreases, row shows new actual | Revert both, show error toast |
| Delete a line item | Row disappears, balance increases | Row reappears, show error toast |

---

## 6. Data Migration Strategy

**Pattern: Expand-Contract — zero downtime.**  
Never drop or rename `currentAmount` in the same deploy that migrates to derived balance. Keep both, write to both, switch reads incrementally, then remove the legacy field in a later deploy after full validation.

---

### Phase 1 — Schema Expansion *(non-breaking)*

**Deploy independently. Zero user-facing change. Feature flag off.**

- Add `GoalContribution` model to Prisma schema — new MongoDB collection, no existing documents touched
- Add to `GoalDetail`: `openingBalance: Int @default(0)` and `openingBalanceSetAt: DateTime?`
- Add new API endpoints for GoalContribution (GET / POST / PATCH) — no existing endpoints modified
- `currentAmount` on `BudgetItem` remains untouched

Rollback: drop the new tables. No existing data affected.

---

### Phase 2 — Dual-Write Period *(≥ 1 full billing cycle)*

**Reads still use `currentAmount`. Writes go to both.**

- New expenses: write to `GoalLineItem` (existing) AND update `currentAmount` (`currentAmount -= expense.actualAmount`)
- New contributions: write to `GoalContribution` AND update `currentAmount` (`currentAmount += contribution.amount`)
- Legacy data (goals with no `GoalContribution` records yet) remains entirely on `currentAmount` — untouched

Run for **at least one full month** before proceeding. Monitor divergence in background.

Rollback: disable the new writes. Reads continue from `currentAmount` unchanged.

---

### Phase 3 — Opening Balance Backfill *(admin-triggered, not automatic)*

**Irreversible. Run in a single transaction per user. User notification required.**

For each `GoalDetail` where `currentAmount > 0` and `openingBalanceSetAt IS NULL`:
- Create one `OPENING_BALANCE` contribution record: month = current month, amount = `currentAmount` in paise
- Set `GoalDetail.openingBalance = currentAmount` and `openingBalanceSetAt = now()`

For goals where `currentAmount = 0` or null:
- No record created — handled organically by the Opening Balance UX flow

Log every action to a migration audit collection: `{ goalId, action, oldCurrentAmount, newOpeningBalance, migratedAt }`.

Goals where `openingBalanceSetAt IS NULL` after the script runs are in "legacy mode" — the app shows a nudge banner to complete setup manually.

Do **not** delete `currentAmount` yet — needed for rollback and shadow comparison.

---

### Phase 4 — Switch Reads to Derived Balance *(2-week stabilisation)*

**Flip the feature flag. `LiveBalance.balance` now drives all display.**

Before flipping, run a shadow comparison query and hold for ≥ 2 weeks:

```sql
-- Goals where the two balance sources diverge by more than ₹1 (100 paise)
WHERE ABS(currentAmount - liveBalance) > 100
```

- Investigate all divergences before proceeding
- **Alert threshold: if divergence rate > 0.1% of active goals, do not proceed — investigate first**
- Once stable: flip flag, remove dual-write, reads come from `liveBalance` only

---

### Phase 5 — Remove Legacy Field *(clean)*

**After Phase 4 is stable. Final deploy.**

- Stop dual-writing to `currentAmount`
- Remove `currentAmount` reads from all display components (`GoalMetricsStrip`, `GoalProgressBar`, all derived consumers)
- Remove `currentAmount` from Prisma `BudgetItem` model → `pnpm db:push`
- Remove from `DashboardBudgetItem` type and all downstream TypeScript consumers
- Archive migration scripts
- Ship a release note to users explaining the new Contribution Ledger

---

## 7. Financial Edge Cases

### PlannedAmount Change Mid-Year — Immutability Rule

When user changes `plannedAmount` (e.g., ₹8,000 → ₹10,000 in August):

- **Past seeded records (Jan–Jul):** untouched — they hold the `seededAmount` snapshot from creation time. All past `AUTO-SEEDED` records must not change.
- **August's record:** if already seeded at ₹8,000 and `isEdited = false` → system does NOT auto-update it. User edits manually if their actual August contribution was ₹10,000.
- **September onward:** seeded at ₹10,000.

#### Enforcement (three-layer defence)

1. **Application-layer guard:** The Zod PATCH schema for `GoalContribution` explicitly excludes `seededAmount` and `seededAt` from allowed update fields. Attempting to patch these fields is a validation error — not silently ignored.
2. **Audit log:** Changes to `goal.plannedAmount` are recorded in a `GoalAuditEvent` collection: `{ goalId, field: "plannedAmount", oldValue, newValue, changedAt }`. This lets users and admins answer "why did my expected contribution change this month?"
3. **Belt-and-suspenders:** The seeder's upsert logic checks `isEdited` before touching an existing record — it will never overwrite a record that was user-edited, regardless of amount differences.

#### UI Transparency

- **Confirmation dialog when user changes `plannedAmount`:** Before saving, show inline confirmation: *"Your monthly target will change from ₹8,000 to ₹10,000. This month's auto-seeded contribution (₹8,000) is unaffected. Future months will seed ₹10,000."* Two actions: Confirm / Cancel.
- **Row annotation:** When a contribution row's `seededAmount` differs from the current `plannedAmount`, add a subtle muted annotation below the badge: *"Target updated after this was seeded."*
- **GoalInfoCard annotation:** Show *"Effective from [Month Year]"* next to the Monthly target field so users know precisely when the new amount kicks in.

---

### All Edge Cases

| Edge Case | Resolution |
|---|---|
| **Negative balance (Overdrawn)** | Not an error. Display in red with "Overdrawn by ₹X". Tooltip: "You've spent more than you've saved. Add a contribution to recover." Do not block settlement or seeding. |
| **Multiple top-ups in one month** | Each is a separate MANUAL record. Balance sums all records for that month. UI groups under month header with indented rows and a subtotal line. |
| **Goal created mid-month** | Seed immediately at goal-creation time using the same upsert path. Do **not** wait for next rollover cron — the cron may have already run for this month, leaving no record until next month. No pro-rating — user can edit down manually if needed. |
| **Backdated expense (`date` vs `settledAt`)** | `settledAt` drives the ledger — balance is affected at settlement time, not event date. `date` is for display and categorisation only. UI must make this distinction visible: *"Occurred Mar 15 · Settled Jun 4."* |
| **Concurrent contribution edits** | Two browser tabs editing the same auto-seeded record simultaneously. Fix: include the client's last-known `updatedAt` in the PATCH body. Server returns **409 Conflict** if `updatedAt` has changed server-side. UI shows: *"Someone else updated this — reload to see the latest."* Optimistic update is only applied after server confirms. |
| **Expense cancellation (refund)** | When a `settled` expense is cancelled, do **not** delete the record. Set `status = 'cancelled'`, record `cancelledAt`. Add a new **MANUAL GoalContribution** with `note = "Refund: [expense description]"`. This preserves the full audit trail and correctly credits the amount back to balance. |
| **Investment withdrawal** | Expenses tab hidden for INVESTMENT goals. If a withdrawal must be logged, it is a future-scope flow. Balance card label reads "Total invested to date" rather than "In pot." |
| **App downtime during rollover** | Catchup seeder on boot detects gaps and seeds retroactively. Safe due to idempotency constraint. |
| **Quarterly / Annual frequency goals** | Auto-seeding skipped. ContributionLedgerPanel starts empty; user logs via `+ Top-up` only. |
| **Phantom balance problem** | If last contribution > 45 days old and goal is ACTIVE: `liveBalance.needsAttention = true`. Non-blocking notice on balance card: *"Confirm your contributions are up to date."* |
| **Sinking fund reaches `targetAmount`** | System continuing to seed past a funded goal wastes attention. Fix: set `fundedAt` timestamp on GoalDetail when `LiveBalance.balance >= goal.targetAmount`. Seeder cron checks `fundedAt IS NULL` before seeding. Show notification to user; let them manually extend or close. |
| **Very large number of goals per user** | Seeder transaction becomes a long-running lock. Fix: batch by user in groups of 50 goals per transaction. Log per-batch timing. Set a `statement_timeout` to prevent runaway transactions. |
| **Goal completed mid-month** | Seeding stops from completion date. Balance shown as historical read-only "final balance." `fundedAt` is set at completion. |
| **Goal transfer / merge** | Balance of source goal must be transferred to destination as an **opening balance adjustment** — not as a contribution record. A contribution would inflate the TOTAL CONTRIBUTED metric. Flag early: once ledgers are live, goal merging becomes a multi-step accounting operation. |
| **Goal abandoned with remaining balance** | Seeding stops. Balance preserved as historical read-only data. Future feature: *"Transfer ₹8,000 remaining to another goal?"* — uses opening balance adjustment pattern, not contribution. |
| **Opening balance set, no history seeded** | Balance = openingBalance − settled withdrawals since openingBalanceSetAt. Correct — opening balance IS the starting state. |
| **Negative opening balance** | If user has historically over-spent (expenses > currentAmount), opening balance can be negative. Do **not** clamp to zero. UI must display gracefully with error-red value. |
| **Currency rounding** | All amounts stored as INTEGER PAISE. No rounding mid-calculation. Only rounding point: `parseToPaise()` — user-typed ₹ value → `Math.round(value * 100)`. Display: `Math.floor(paise / 100)`. Never `Math.round` at display. |
| **Investment market value** | Intentionally out of scope. Current model tracks cost basis only (total invested). When ready, model as a separate `InvestmentValuation` snapshot table with a `recordedAt` timestamp — never as a mutable field on the goal. |

---

## 8. Implementation Architecture

> **Principal Architect Note:** Every file, string, and number below must follow these rules from day one. Retrofitting them later is expensive. Inline magic strings and ad-hoc component copies are the primary source of drift in financial UIs.

---

### 8.1 Guiding Principles

| Principle | Applied As |
|---|---|
| **Single Responsibility** | Each file does exactly one thing — seeder, pure compute, route, component, constants |
| **Open/Closed** | Config objects (`BADGE_CONFIG`, `COPY`, `EMPTY_STATES`) drive rendering — new states add a config entry, not a new `if` branch |
| **Dependency Inversion** | Services depend on `PrismaService` interface; hooks depend on `apiFetch` abstraction — both testable in isolation |
| **DRY** | No re-implementation of `formatInr`, `monthsRemaining`, `progressColor`, `goalEmoji` — import from existing shared locations |
| **No Hardcoding** | All magic strings live in `constants/copy.ts`; all magic numbers in `constants/thresholds.ts` |
| **Platform First** | Check `packages/platform` before creating any new component. Wrap, don't duplicate. |

---

### 8.2 Folder & File Structure

#### API — goal-contributions module

```
apps/api/src/modules/
  ├── goal-contributions/
  │   ├── goal-contribution.module.ts         ← NestJS module declaration
  │   ├── goal-contribution.service.ts        ← CRUD + concurrency + refund
  │   ├── goal-contribution.routes.ts         ← HTTP route handlers only; no logic
  │   ├── goal-contribution.seeder.ts         ← seeding logic only; injected by both EngineModule and GoalContributionModule
  │   └── goal-contribution.constants.ts      ← SEEDER_BATCH_SIZE, ATTENTION_THRESHOLD_DAYS, STATEMENT_TIMEOUT_MS
  │
  └── goal-audit/
      ├── goal-audit.module.ts
      ├── goal-audit.service.ts               ← append-only write; no reads needed in service layer
      └── goal-audit.constants.ts             ← AUDITABLE_FIELDS enum
```

**Why `goal-contribution.seeder.ts` is separate:** Seeder logic is invoked from two places — rollover (EngineModule) and goal-creation (GoalsService). A separate injectable class avoids circular imports and keeps each service's responsibility clear.

#### Core package — new schema files

```
packages/core/src/api/
  ├── goal-contributions.ts               ← Zod schemas: create, patch, liveBalance, openingBalance
  ├── goal-audit.ts                       ← Zod schema for GoalAuditEvent
  └── index.ts                            ← explicit re-exports; no barrel wildcard
```

Schemas in `core` are the single source of truth for both API validation and shell type inference — never duplicate type definitions between packages.

#### Shell — contribution-ledger components

```
apps/shell/src/components/goal-detail/
  │
  ├── contribution-ledger/                ← one folder per feature panel
  │   ├── ContributionLedgerPanel.tsx     ← orchestrates list + empty states + add form
  │   ├── ContributionRow.tsx             ← single row; layout only; all handlers as props
  │   ├── ContributionBadge.tsx           ← reads BADGE_CONFIG; never contains inline badge text
  │   ├── MonthGroup.tsx                  ← groups same-month rows; renders subtotal
  │   ├── TopUpForm.tsx                   ← inline add form for manual contributions
  │   ├── OpeningBalanceFlow.tsx          ← banner + confirm/adjust flow; self-contained
  │   └── index.ts                        ← barrel: export only public surface (Panel, not internals)
  │
  ├── TabbedLedgerPanel.tsx               ← tab bar + tab switching; no financial logic
  ├── GoalInfoCard.tsx                    ← fact-sheet card; read-only display
  │
  ├── hooks/
  │   ├── useGoalContributions.ts         ← SWR fetch + optimistic mutations for contributions
  │   └── useGoalDetail.ts               ← existing; extended to include liveBalance
  │
  ├── constants/
  │   ├── badges.ts                       ← BADGE_CONFIG record keyed by ContributionState
  │   ├── copy.ts                         ← ALL visible strings: empty states, banners, dialogs, toasts, tooltips
  │   └── thresholds.ts                   ← numeric constants only (see 8.4)
  │
  └── types.ts                            ← shared local types; imports from core; no Prisma
```

**One-rule folder policy:** A component that does not need its own subfolder should still import constants from `constants/` and types from `types.ts` — never from sibling component files.

---

### 8.3 No Hardcoding — Constants Strategy

#### `constants/badges.ts`

```
BADGE_CONFIG: Record<ContributionState, {
  label: string           // e.g. "AUTO-SEEDED", "EDITED · WAS ₹{seededAmount}"
  dotColor: string        // CSS custom property name e.g. "--c-text-3"
  amountStyle: string     // CSS class name e.g. "pf-contrib__amount--positive"
  canEdit: boolean
  canDelete: boolean
  auditHint: string | null  // ghost text shown in edit form
}>
```

`ContributionBadge` reads only from `BADGE_CONFIG[state]` — it contains zero `if (type === "SEEDED")` branches. Adding a new badge state is one config entry.

#### `constants/copy.ts`

All visible strings live here. No `"No expenses logged."` anywhere in JSX. Structure:

```
COPY = {
  emptyStates: {
    noContributions: "...",
    newGoalSeeding: "...",
    noOpeningBalance: "...",
    nonMonthlyFrequency: "...",
    noExpenses: "..."
  },
  openingBalance: {
    bannerHeading: "Set your opening balance",
    bannerBody: "We're upgrading to a full ledger...",
    confirmCta: "Confirm ₹{amount}",
    adjustCta: "Adjust"
  },
  plannedAmountDialog: {
    heading: "Change monthly target?",
    body: "Your monthly target will change from ₹{old} to ₹{new}...",
    confirmCta: "Confirm",
    cancelCta: "Cancel"
  },
  contributions: {
    auditHint: "Seeded amount ₹{amount} preserved in audit log",
    setZeroConfirm: "This skips the contribution. The original ₹{amount} is kept in the audit log.",
    targetDriftAnnotation: "Target updated after this was seeded.",
    openingBalancePinnedLabel: "Pre-ledger balance"
  },
  toasts: {
    saved: "Saved",
    conflictError: "Someone else updated this — reload to see the latest.",
    networkError: "Could not save. Check your connection."
  },
  balance: {
    overdrawnSub: "Overdrawn",
    noOpeningBalanceSub: "Set opening balance →",
    attentionNotice: "Confirm your contributions are up to date",
    investmentSub: "total invested to date"
  }
}
```

#### `constants/thresholds.ts` (Shell)

```
ATTENTION_THRESHOLD_DAYS = 45
DIVERGENCE_THRESHOLD_PAISE = 100       // ₹1 — goals diverging by more than this are flagged
DIVERGENCE_ALERT_PCT = 0.001           // 0.1% of active goals
SEEDER_BATCH_SIZE = 50                 // kept in sync with API constant by code review, not import
```

#### `goal-contribution.constants.ts` (API)

```
SEEDER_BATCH_SIZE = 50
SEEDER_STATEMENT_TIMEOUT_MS = 30_000
ATTENTION_THRESHOLD_DAYS = 45
FUNDED_GUARD_FIELD = "fundedAt"
AUDITABLE_FIELDS = ["plannedAmount"] as const
```

**Sync rule:** `ATTENTION_THRESHOLD_DAYS` and `DIVERGENCE_THRESHOLD_PAISE` exist independently in both API and shell constants (not imported cross-package). A comment in each file notes the mirror. This is intentional — `core` must remain framework-free and the shell cannot import from `api`.

---

### 8.4 Platform Package — Reuse Inventory

Before creating any new UI primitive, verify it does not already exist in `packages/platform`. The platform package contains ~25 components. Mapping for this feature:

| UI Need | Platform Component | Usage Notes |
|---|---|---|
| Status pill / label | `Badge` | Map `BADGE_CONFIG[state].label` → Badge `variant` prop |
| Loading skeleton | `SkeletonCard` | Contribution list initial fetch; 3 skeleton rows |
| Icon button (edit, delete, add) | `Button` icon variant | Pencil, trash, "+" top-up — do not use raw `<button>` |
| Money / text input | `InputField` | With `₹` prefix, numeric type, and `parseToPaise` on blur |
| Month/date picker | `DatePicker` or platform equivalent | Top-up month picker; block future months via `maxDate` prop |
| Slim progress bar | `ProgressBar` | Month-group subtotal bar; same component as dashboard goal bar |
| Confirmation dialog | Platform `Dialog` or `Modal` | plannedAmount change confirmation; opening balance adjust |
| Toast notification | Platform `Toast` | Save success, 409 conflict, network error; use COPY keys |
| Tabs | Platform `Tabs` if available | TabbedLedgerPanel; fall back to custom only if platform tab API is incompatible |
| Separator / divider | Platform `Divider` | Month group headers and panel section breaks |

**Rule:** If a platform component needs more than 20 lines of wrapper to fit, evaluate whether the platform component's interface should be extended (preferred) rather than bypassed. Document the decision in a comment.

**Do NOT create:**
- A new `<MoneyInput>` when `InputField` with prefix works
- A new loading shimmer when `SkeletonCard` exists
- A new icon button component when `Button` has an icon variant

---

### 8.5 DRY — Shared Logic Map

These utilities already exist in the shell. Import; do not re-implement.

| Logic | File | Function |
|---|---|---|
| Indian rupee formatting | `apps/shell/src/lib/metrics.ts` | `formatInr(paise)` |
| Paise conversion | `apps/shell/src/lib/metrics.ts` | `parseToPaise(rupeesString)` |
| Months remaining to target date | `apps/shell/src/lib/date-utils.ts` | `monthsRemaining(targetDate)` |
| Goal emoji | `apps/shell/src/lib/goal-config.ts` | `goalEmoji(goalName)` |
| Health status (on track?) | `apps/shell/src/lib/goal-utils.ts` | `computeHealthStatus(goal)` |
| Progress bar color | `apps/shell/src/lib/goal-utils.ts` | `progressColor(pct)` |

**`computeLiveBalance`** is a new pure function. Its home is `packages/core/src/` (no I/O, no framework dependency) so both API and shell can import from the same source without duplicating math.

---

### 8.6 Module Boundary Checklist

Verify each file against dependency-cruiser rules before committing:

| File location | May import from | Must NOT import from |
|---|---|---|
| `packages/core` | `packages/kernel` only | React, Next.js, NestJS, Prisma, `apps/` |
| `packages/platform` | `core`, `kernel` | `apps/` |
| `apps/api` modules | `core` (dist), NestJS, Prisma | `platform`, `shell` |
| `apps/shell` components | `platform`, `core` (source), `kernel` | `api` source, Prisma |
| `apps/shell` hooks | `lib/api-client`, `core` types | direct Prisma types |

Run `pnpm boundaries` after every new import path. A boundary violation is a blocking review comment.

---

## 9. Step-by-Step Task Plan

---

### Phase 1 — Foundation (DB + API, no UI changes)

#### Task 1.1 — Prisma Schema

- Add `GoalContribution` model:
  - `id`, `itemId`, `month ("YYYY-MM")`, `amount (Int paise)`, `seededAmount (Int paise)`, `type` enum (`SEEDED | MANUAL | OPENING_BALANCE`), `status` enum (`ACTIVE | SKIPPED | CANCELLED`)
  - `isEdited (Boolean @default(false))`, `editedAt (DateTime?)`, `note (String?)`
  - `updatedAt (DateTime @updatedAt)` — used as optimistic concurrency token on PATCH
  - `createdAt (DateTime @default(now()))`
- Add partial unique index: one SEEDED record per `(itemId, month)` — MANUAL allows duplicates per month
- Add `GoalAuditEvent` model: `{ id, goalId, field, oldValue, newValue, changedAt }` — append-only, never deleted
- Add to `GoalDetail`: `openingBalance: Int @default(0)`, `openingBalanceSetAt: DateTime?`, `fundedAt: DateTime?`
- Run `pnpm db:push`

#### Task 1.2 — Core Package Zod Schemas

- `goalContributionCreateSchema` — POST validation (type forced to MANUAL for user-created top-ups)
- `goalContributionPatchSchema` — PATCH validation; **explicitly excludes `seededAmount`, `seededAt`, `type`** from allowed fields; includes `updatedAt` for concurrency check
- `liveBalanceSchema` — API response type (derived, never stored)
- `openingBalanceInputSchema` — `{ amount: number, asOfDate: string }`
- `goalAuditEventSchema` — for writing audit events on `plannedAmount` changes
- Export all from core barrel (`packages/core/src/index.ts`)

#### Task 1.3 — NestJS Module: GoalContribution

**Service methods:**
- `getAll(itemId)` — fetch all records for a goal; include pinned OPENING_BALANCE row
- `seed(itemId, month, plannedAmountPaise)` — internal; upsert with immutability: skip if record exists and `isEdited = true` or type ≠ SEEDED; check `fundedAt IS NULL` before seeding
- `create(itemId, input)` — user-initiated top-up (type = MANUAL); also handles OPENING_BALANCE via opening balance endpoint
- `update(id, input, clientUpdatedAt)` — edit SEEDED or MANUAL record; check `updatedAt` matches `clientUpdatedAt`, throw **409 Conflict** if not; set `isEdited = true` and `editedAt = now()` for SEEDED type; patch schema excludes `seededAmount`
- `cancelExpense(lineItemId)` — sets line item `status = 'cancelled'`, records `cancelledAt`, creates MANUAL GoalContribution refund record with note
- `computeLiveBalance(itemId, goalDetail)` — pure function, no DB write; uses `settledAt` (not `date`) as the trigger for withdrawal inclusion; returns `LiveBalance`

**Routes:**
- `GET  /api/goal-contributions/:itemId`
- `POST /api/goal-contributions/:itemId` — top-up or opening balance
- `PATCH /api/goal-contributions/:id` — with concurrency check; returns 409 if stale
- No DELETE endpoint — records are never deleted; use SKIPPED status or amount = 0

Register `GoalContributionModule` in `AppModule`

#### Task 1.4 — LiveBalance Computation (Corrected Formula)

Pure server-side function with correct `settledAt`-based withdrawal inclusion:

```
inputs: GoalDetail (openingBalance, openingBalanceSetAt) + GoalContribution[] + GoalLineItem[]

balance = openingBalance
        + SUM(contributions where status = ACTIVE and month > openingBalanceSetAt)
        + SUM(contributions where type = OPENING_BALANCE)        [already in openingBalance, do not double-count]
        − SUM(lineItems where status = 'settled' and settledAt > openingBalanceSetAt)

NOTE: lineItem.date (event date) is IGNORED for balance. Only settledAt matters.
```

- Integer arithmetic throughout — all values in paise
- Injected into `GET /api/goal-details/:itemId` response as computed field `liveBalance`
- Sets `liveBalance.needsAttention = true` if last contribution `updatedAt` > 45 days ago and goal is ACTIVE
- Sets `liveBalance.isFunded = true` if `balance >= goal.targetAmount` — triggers `fundedAt` write and seeder guard

#### Task 1.5 — Auto-Seeder Integration

- Add seeding call inside existing `EngineModule` rollover function
- **Seed immediately at goal-creation** (in the goals POST/create service) — do not wait for next cron; same upsert path, idempotent
- Rollover seeding: for each `ACTIVE` goal with `frequency = "MONTHLY"` and `fundedAt IS NULL`: call `seed(itemId, newMonthYear, plannedAmountPaise)`
- **Batch by groups of 50 goals per user** per transaction — prevents long-running locks; log per-batch timing; set `statement_timeout`
- Catchup seeder: runs on `GoalContributionModule` init; finds months where records are missing for past months; seeds retroactively; idempotent
- Write `GoalAuditEvent` whenever `plannedAmount` changes — record `{ goalId, field: "plannedAmount", oldValue, newValue, changedAt }`

---

### Phase 2 — Migration

#### Task 2.1 — Migration Script

- Admin-triggered (not auto-migration, not a Prisma migration file)
- Reads all `GoalDetail` documents
- For `currentAmount > 0`: creates `OPENING_BALANCE` record + sets `openingBalance` + `openingBalanceSetAt`
- Writes to `MigrationAuditLog` collection: `{ goalId, action, oldCurrentAmount, newOpeningBalance, migratedAt }`
- Idempotent — re-runnable safely

#### Task 2.2 — Opening Balance API Endpoint

- `POST /api/goal-details/:itemId/opening-balance`
- Body: `{ amount: number, asOfDate: string }` (validated with `openingBalanceInputSchema`)
- Creates `OPENING_BALANCE` contribution record
- Updates `GoalDetail.openingBalance` and `openingBalanceSetAt`
- Validates: only one `OPENING_BALANCE` record per goal — reject if already set

---

### Phase 3 — UI: ContributionLedgerPanel

#### Task 3.1 — useGoalContributions Hook

- SWR hook: fetches `GET /api/goal-contributions/:itemId`
- Returns: `contributions`, `liveBalance` (from goal-detail response), `add()`, `update()` functions
- All mutations: optimistic update of SWR cache before API call resolves; revert on error

#### Task 3.2 — TabbedLedgerPanel + ContributionLedgerPanel

- **TabbedLedgerPanel**: tab bar with "Contributions" (default) and "Expenses" tabs; for `INVESTMENT` goals, "Expenses" tab is replaced by a `"Contributions only"` label and the tab is not rendered
- **ContributionLedgerPanel** (Contributions tab content):
  - Header: title + summary chip `"₹X · N months"` + `+ Add top-up` button
  - Dot + date + badge rows with the full badge system (AUTO-SEEDED, EDITED · WAS ₹X, SKIPPED · WAS ₹X, MANUAL, OPENING BALANCE)
  - Inline edit mode: amount input, `"Seeded amount ₹X preserved in audit log"` hint, explicit `"Set ₹0"` button, Cancel, Save
  - Month-grouped rows when multiple records exist in the same month (SEEDED + MANUAL top-up grouped under one month header)
  - Inline add form for top-ups at top of list: month picker (future months blocked), amount, note
  - Empty states per condition (see UX section)
  - Skeleton loading state for initial fetch
- **GoalSpendingPanel** (Expenses tab content): existing component, no changes needed

#### Task 3.3 — GoalMetricsStrip: 4 Financial Cards

- Replace the 5-card strip with 4 financial-flow cards: LIVE BALANCE, TOTAL CONTRIBUTED, TOTAL SPENT, PROJECTED
- Remove SAVED, MONTHLY PLAN, TARGET DATE — these move to GoalInfoCard
- LIVE BALANCE states: normal / overdrawn (red) / no opening balance ("—" + link) / `needsAttention` notice

#### Task 3.4 — GoalInfoCard (New Right Sidebar Card)

- Static "fact sheet" card — no inline editing
- Fields: Monthly target · Target amount · Target date · Months active · On track (with color indicator)
- Placed at the top of the right column (above GoalActionPlanner)

#### Task 3.5 — Opening Balance Inline Flow

- Inline banner on Goal Detail page for goals where `openingBalanceSetAt IS NULL`
- Pre-filled with `currentAmount` — primary action is "Confirm ₹X" (one tap, no typing)
- "Adjust" action expands to show amount input + `"as of"` date picker
- On confirm: `POST /api/goal-details/:itemId/opening-balance` → optimistic balance card update
- OPENING_BALANCE record pinned as a locked row at the **very bottom** of contribution list (below all monthly records); shows lock icon; no edit/delete actions
- Negative opening balance: display gracefully in error-red; do not clamp

#### Task 3.6 — plannedAmount Change Confirmation Dialog

- When user saves a new `plannedAmount` in GoalInfoCard or anywhere: intercept with inline confirmation:
  *"Your monthly target will change from ₹X to ₹Y. This month's auto-seeded contribution (₹X) is unaffected. Future months will seed ₹Y."*
- On confirm: save new `plannedAmount` + write `GoalAuditEvent`
- GoalInfoCard shows *"Effective from [next month]"* annotation after change
- ContributionLedger rows where `seededAmount ≠ goal.plannedAmount`: show muted annotation *"Target updated after this was seeded."*

#### Task 3.7 — Expense Cancellation Flow

- GoalSpendingPanel: "Cancel expense" action on settled line items → sets `status = 'cancelled'`, shows `cancelledAt`
- API call: `PATCH /api/goal-details/:itemId` with cancellation + automatically creates MANUAL GoalContribution refund record
- Balance updates optimistically (increases by refund amount)
- Cancelled row remains visible (struck through) for audit trail — not deleted

#### Task 3.8 — GoalDetailClient Wiring

- Replace left column with `TabbedLedgerPanel` (wraps ContributionLedgerPanel + GoalSpendingPanel)
- Add `GoalInfoCard` to top of right column
- Wire `liveBalance` from `useGoalDetail` (now included in GET response)
- When GoalSpendingPanel settles a line item: call `mutate()` on contributions SWR key to trigger balance recomputation
- When GoalSpendingPanel cancels a line item: same mutate + optimistic balance delta

---

### Phase 4 — Optimistic Balance & Edge Case Handling

#### Task 4.1 — Shared Optimistic Balance State

- Lift `liveBalance` into `GoalDetailClient` context
- `GoalSpendingPanel` and `GoalMetricsStrip` share the same optimistic value
- When a line item is settled: immediately subtract that amount from displayed balance before API confirms

#### Task 4.2 — Overdrawn Warning

- Detect `liveBalance.isOverdrawn` in `GoalMetricsStrip`
- Apply `--c-error` color to balance value
- Contextual notice in `ContributionLedgerPanel`: `"This fund is overdrawn. Your next contributions will bring it positive."`

#### Task 4.3 — Investment Goal Variant

- For goals of type `INVESTMENT`: hide the Expenses tab in `TabbedLedgerPanel` entirely — replace with `"Contributions only"` label
- LIVE BALANCE card sub-text changes from `"contributions − expenses"` to `"total invested to date"`
- Do not show TOTAL SPENT or PROJECTED cards for investment goals (contributions tell the full story)

#### Task 4.4 — Phantom Balance Detection

- API sets `liveBalance.needsAttention = true` if last contribution record > 45 days old and goal is `ACTIVE`
- `GoalMetricsStrip` shows non-blocking notice on balance card: `"Confirm your contributions are up to date"`

---

### Phase 5 — currentAmount Deprecation

#### Task 5.1 — Remove currentAmount Reads

- After 60 days post-Phase 3, monitoring showing >90% of active goals with opening balance set
- Remove `currentAmount` from `GoalMetricsStrip`, `GoalProgressBar`, all computed displays
- Keep in Prisma schema one more release, then schema-remove

#### Task 5.2 — Schema Cleanup

- Remove `currentAmount` from `BudgetItem` Prisma model
- Run `pnpm db:push`
- Remove from `DashboardBudgetItem` type and all downstream consumers

---

## 10. Monitoring & Observability

| Metric | Purpose | Alert threshold |
|---|---|---|
| % of active goals with opening balance set | Migration health | Alert if < 80% after 30 days |
| Seeder success / failure per rollover | Operational health | Alert on any failure |
| % of SKIPPED records vs ACTIVE | Plan accuracy signal | Track trend; no hard threshold |
| Negative balance occurrences | Spending pattern insight | Informational only |
| `needsAttention` goals count | Stale balance detection | Surface in admin dashboard |

**Financial Audit Log — Append-only:**  
All financial mutations (contribution create/update, line item settle) write to an immutable audit log: `{ entityId, entityType, action, before, after, userId, timestamp }`. Never deleted. Used for dispute resolution and debugging.

---

*Document version: 1.0 — Created during Goal Detail module development*
