# Hybrid Ledger System — User Flow

> **Purpose:** Text-visual flow diagrams covering every user journey in the Contribution Ledger feature.  
> **Read alongside:** `hybrid-ledger-system.md` (architecture + edge cases)  
> **Status:** Pre-implementation review

---

## Table of Contents

1. [Entry — Navigating to Goal Detail](#1-entry--navigating-to-goal-detail)
2. [First-Time Setup — Opening Balance](#2-first-time-setup--opening-balance)
3. [Reading the Contribution Ledger](#3-reading-the-contribution-ledger)
4. [Edit a Seeded Contribution](#4-edit-a-seeded-contribution)
5. [Skip a Month (Set ₹0)](#5-skip-a-month-set-₹0)
6. [Add a Manual Top-Up](#6-add-a-manual-top-up)
7. [Switch to Expenses Tab & Settle an Expense](#7-switch-to-expenses-tab--settle-an-expense)
8. [Cancel / Refund an Expense](#8-cancel--refund-an-expense)
9. [Change Monthly Target (plannedAmount)](#9-change-monthly-target-plannedamount)
10. [Investment Goal Flow (Different Path)](#10-investment-goal-flow-different-path)
11. [Sinking Fund — Goal Funded State](#11-sinking-fund--goal-funded-state)
12. [Error & Edge State Flows](#12-error--edge-state-flows)

---

## 1. Entry — Navigating to Goal Detail

```
GOALS LIST PAGE
│
│  [🏠 Home Renovation Fund]   ₹82,400 · Jun 2027   [→]
│  [🎉 Festivals & Misc    ]   ₹3,000/mo · No target [→]
│  [📈 SIP Investment      ]   ₹5,000/mo · No target [→]
│
└──► User clicks goal row
        │
        ▼
GOAL DETAIL PAGE loads
        │
        ├── GoalMetricsStrip renders (4 cards):
        │     LIVE BALANCE   TOTAL CONTRIBUTED   TOTAL SPENT   PROJECTED
        │
        ├── TabbedLedgerPanel renders (left column):
        │     [ Contributions | Expenses ]   ← default: Contributions tab active
        │
        ├── GoalInfoCard renders (right column):
        │     Monthly target · Target amount · Target date · Months active · On track
        │
        └── Remaining right panels:
              GoalActionPlanner · GoalContactsPanel · GoalExperiencePanel
```

---

## 2. First-Time Setup — Opening Balance

Applies to: existing goals migrated from legacy `currentAmount`, or newly created goals where the user already has money in the pot.

```
GOAL DETAIL — first visit (openingBalanceSetAt IS NULL)
│
├── LIVE BALANCE card shows:  "—"
│                              "Set opening balance →"
│
└── Banner appears at top of ContributionLedgerPanel:
      ┌─────────────────────────────────────────────────┐
      │  Set your opening balance                       │
      │                                                 │
      │  We're upgrading to a full ledger. Confirm the  │
      │  balance on record (₹82,400) as your starting   │
      │  point — contributions and expenses from today  │
      │  will be tracked separately.                    │
      │                                                 │
      │  [ Confirm ₹82,400 ]      [ Adjust ]           │
      └─────────────────────────────────────────────────┘
              │                        │
              │ Happy path             │ Needs adjustment
              ▼                        ▼
      One tap confirm          Expands inline:
              │                  ┌───────────────────┐
              │                  │ Amount (₹)         │
              │                  │ [ 82,400        ]  │
              │                  │ As of              │
              │                  │ [ 2026-06-01 ▼ ]  │
              │                  │ [ Cancel ] [Set]   │
              │                  └───────────────────┘
              │                        │
              └────────────┬───────────┘
                           ▼
              API: POST /opening-balance  (optimistic)
                           │
                           ▼
              LIVE BALANCE card activates:  ₹82,400
                                            contributions − expenses
                           │
                           ▼
              Pinned row appears at VERY BOTTOM of contribution list:
              🔒  Pre-ledger balance · ₹82,400    [no edit / no delete]

NOTE: If user dismisses without setting — no re-prompt.
      Balance starts from ₹0 going forward.
```

---

## 3. Reading the Contribution Ledger

The default view when opening the Contributions tab.

```
CONTRIBUTIONS TAB — steady state (monthly goal, 4 months active)

  Header:  Contributions          ₹31,000 · 4 months      [+ Add top-up]
  ─────────────────────────────────────────────────────────────────────

  ●  Jun 1, 2026     AUTO-SEEDED                         +₹8,000   [✏]
     (muted dot)

  ●  May 1, 2026     EDITED · WAS ₹8,000                +₹5,000   [✏]
     (amber dot)     Target updated after this was seeded.

  ●  Apr 18, 2026    MANUAL                              +₹15,000  [✏][🗑]
     (accent dot)    Bonus month allocation

  ○  Mar 1, 2026     SKIPPED · WAS ₹8,000               ₹0        [✏]
     (ghost dot)

  ─────────────────────────────────────────────────────────────────────
  🔒  Pre-ledger balance · ₹82,400             [pinned, always at bottom]


METRICS STRIP (updates in sync):
  LIVE BALANCE      TOTAL CONTRIBUTED    TOTAL SPENT    PROJECTED
  ₹1,03,800         ₹1,04,000            ₹21,600        ₹1,10,000
  contributions−    13 records           4 settled      incl. pending
  expenses
```

---

## 4. Edit a Seeded Contribution

```
User sees AUTO-SEEDED row for Jun 2026  (+₹8,000)
│
└──► Clicks [✏] pencil icon
              │
              ▼
      Row expands inline (no modal, no page navigation):

      ┌─────────────────────────────────────────────────────┐
      │  EDIT JUN 2026 CONTRIBUTION                         │
      │                                                     │
      │  AMOUNT (₹)              NOTE (OPTIONAL)            │
      │  [ 8000              ]   [ e.g. Skipped—travel ]   │
      │                                                     │
      │  🔒 Seeded amount ₹8,000 preserved in audit log    │
      │                                                     │
      │  [ Set ₹0 ]   [ Cancel ]   [ Save ]                │
      └─────────────────────────────────────────────────────┘
              │                         │
    ── User changes to ₹10,000          │ User clicks Cancel
              │                         │
              ▼                         ▼
      Clicks [Save]              Row returns to read state
              │                  No changes saved
              ▼
      Optimistic update:
        Row badge:   AUTO-SEEDED  →  EDITED · WAS ₹8,000
        Dot color:   muted grey   →  amber
        Amount:      +₹8,000      →  +₹10,000
              │
              ▼
      API: PATCH /goal-contributions/:id
           body: { amount: 1000000, note, updatedAt: <client_token> }
              │
              ├── 200 OK → update confirmed, keep optimistic state
              │
              └── 409 Conflict → revert row to previous state
                                  show inline notice:
                                  "Someone else updated this — reload to see the latest."
```

---

## 5. Skip a Month (Set ₹0)

```
User wants to skip March — no contribution that month.
│
└──► Clicks [✏] on Mar 2026 AUTO-SEEDED row (+₹8,000)
              │
              ▼
      Edit form expands (same as above)
              │
              └──► Clicks [ Set ₹0 ] button
                            │
                            ▼
                  Inline confirmation appears (no modal):
                  ┌──────────────────────────────────────────┐
                  │  This skips the contribution.            │
                  │  The original ₹8,000 is kept in the     │
                  │  audit log.                              │
                  │                                          │
                  │  [ Cancel ]     [ Confirm skip ]        │
                  └──────────────────────────────────────────┘
                            │               │
                    Cancel  │               │ Confirm
                    (close) │               ▼
                            │     Optimistic update:
                            │       Row badge:   AUTO-SEEDED  →  SKIPPED · WAS ₹8,000
                            │       Dot color:   muted grey   →  ghost (dim)
                            │       Amount:      +₹8,000      →  ₹0 (muted, normal weight)
                            │       LIVE BALANCE decreases by ₹8,000 immediately
                            │
                            └──► API: PATCH with { amount: 0, status: "SKIPPED" }
```

---

## 6. Add a Manual Top-Up

For months where the user contributed extra (bonus, windfall, etc.).

```
User wants to log a ₹15,000 bonus deposit to the fund.
│
└──► Clicks [ + Add top-up ] in panel header
              │
              ▼
      Inline form appears at TOP of list (above monthly rows):

      ┌────────────────────────────────────────────────────────┐
      │  ADD TOP-UP                                            │
      │                                                        │
      │  MONTH              AMOUNT (₹)     NOTE (OPTIONAL)    │
      │  [ Jun 2026 ▼ ]    [ 15000   ]    [ Bonus month ]    │
      │                                                        │
      │  ← Future months are blocked in month picker          │
      │                                                        │
      │  [ Cancel ]                        [ Add top-up ]     │
      └────────────────────────────────────────────────────────┘
              │
              ▼  User fills in and clicks [Add top-up]
              │
              ▼
      Optimistic update:
        New row appears with MANUAL badge, accent dot
        If same month as existing SEEDED row → grouped under month header:

        Jun 2026
          ●  AUTO-SEEDED     +₹8,000
          ●  MANUAL          +₹15,000   Bonus month
          ─────────────────────────────
          Total:  +₹23,000

        LIVE BALANCE increases immediately
              │
              ▼
      API: POST /goal-contributions/:itemId
           body: { month: "2026-06", amount: 1500000, note, type: "MANUAL" }
```

---

## 7. Switch to Expenses Tab & Settle an Expense

```
User clicks [ Expenses ] tab
              │
              ▼
EXPENSES TAB (GoalSpendingPanel) — same data as before, now inside tab:

  LINE ITEM             PLANNED      ACTUAL       VARIANCE
  ─────────────────────────────────────────────────────────
  Tiles & flooring      ₹50,000      ₹47,200      −₹2,800  ✓ settled
  Kitchen cabinets      ₹80,000      pending       —
  Electrical work       ₹25,000      —             —
  ─────────────────────────────────────────────────────────
  3 items               ₹1,55,000    ₹47,200

User enters actual amount for "Kitchen cabinets":
              │
              ▼
  Types ₹76,500 into actual field → clicks [Settle]
              │
              ▼
  Optimistic update:
    Actual:  pending  →  ₹76,500
    Variance shows:       −₹3,500   (green — under budget)
    Status badge: pending  →  settled
    LIVE BALANCE (in metrics strip) decreases by ₹76,500 immediately
              │
              ▼
  API: PATCH /goal-details/:itemId (lineItems array with updated actual + settledAt = now())
       NOTE: settledAt (not date) is what the balance computation uses

  UI displays: "Occurred [date] · Settled [settledAt]" in settled row
```

---

## 8. Cancel / Refund an Expense

For scenarios where a vendor refunds or an expense is voided.

```
A previously settled expense (₹47,200 tiles) needs to be cancelled — full refund received.
│
└──► User clicks [Cancel expense] action on settled row
              │
              ▼
      Inline confirmation:
      "Cancel this expense? A ₹47,200 refund contribution will be recorded."
      [ Keep ]    [ Cancel expense ]
              │
              ▼
      On confirm — two things happen simultaneously:
      │
      ├── 1. Line item status: settled → cancelled
      │       Row shows strikethrough, muted style
      │       cancelledAt recorded
      │
      └── 2. New MANUAL GoalContribution created automatically:
              ●  Jun 2026    MANUAL    +₹47,200
              Note: "Refund: Tiles & flooring"
              Appears in Contributions tab

      LIVE BALANCE increases by ₹47,200 immediately (optimistic)

      API: PATCH /goal-details/:itemId (cancel) →
           POST  /goal-contributions/:itemId (refund record)

NOTE: The expense row is NEVER deleted. Audit trail is preserved.
```

---

## 9. Change Monthly Target (plannedAmount)

```
User decides to increase their monthly contribution from ₹8,000 to ₹10,000.
│
└──► User edits Monthly target in GoalInfoCard  (or from goal settings)
              │
              ▼
      Before saving — Confirmation dialog appears:

      ┌──────────────────────────────────────────────────────────┐
      │  Your monthly target will change from                   │
      │  ₹8,000 to ₹10,000.                                    │
      │                                                          │
      │  This month's auto-seeded contribution (₹8,000)        │
      │  is unaffected.                                          │
      │                                                          │
      │  Future months will seed ₹10,000.                      │
      │                                                          │
      │  [ Cancel ]              [ Confirm change ]             │
      └──────────────────────────────────────────────────────────┘
              │                         │
              │ Cancel                  │ Confirm
              ▼                         ▼
      No change                 plannedAmount updated
                                GoalAuditEvent written
                                GoalInfoCard shows:
                                  Monthly target:  ₹10,000
                                  Effective from:  Jul 2026

      Past contribution rows where seededAmount (₹8,000) ≠ plannedAmount (₹10,000):
        Show muted annotation below badge:
        "Target updated after this was seeded."

      Next rollover (Jul 2026):  new seed = ₹10,000
      Past records (Jan–Jun):    untouched — seededAmount stays ₹8,000
```

---

## 10. Investment Goal Flow (Different Path)

Investment goals (type = `INVESTMENT`) have a fundamentally different read on the ledger.

```
INVESTMENT GOAL DETAIL — SIP Fund
│
├── GoalMetricsStrip (3 cards only, TOTAL SPENT hidden):
│     LIVE BALANCE      TOTAL CONTRIBUTED    PROJECTED
│     ₹60,000           ₹60,000              ₹65,000
│     "total invested   12 records           incl. pending
│      to date"
│
└── TabbedLedgerPanel (LEFT COLUMN):
      ┌──────────────────────────────────┐
      │  Contributions only              │   ← "Expenses" tab NOT rendered
      └──────────────────────────────────┘
              │
              ▼
      Same contribution rows as sinking fund:
        AUTO-SEEDED, EDITED, SKIPPED, MANUAL — identical pattern

      Difference in copy only:
        LIVE BALANCE sub-text:   "total invested to date"  (not "contributions − expenses")
        Empty state if no rows:  "Your first contribution of ₹5,000 will be auto-logged
                                  at next month rollover."

NOTE: Investment withdrawals are exceptional and out of scope for this feature.
      No "Settle expense" action for investments.
```

---

## 11. Sinking Fund — Goal Funded State

When the live balance reaches the target amount.

```
Sinking fund: Home Renovation ₹2,50,000 target
LiveBalance.balance reaches ₹2,50,000
│
├── API sets GoalDetail.fundedAt = now()
│
├── Seeder: future cron runs check fundedAt IS NULL → goal is now skipped from seeding
│
├── LIVE BALANCE card shows:
│     ₹2,50,000
│     "Goal funded! 🎉"
│
├── Notification (push / in-app):
│     "Home Renovation Fund is fully funded.
│      Seeding paused. Manage your goal to extend or close it."
│
└── User options (from GoalInfoCard):
      [ Extend goal — set new target ]
      [ Close goal — mark complete   ]
      [ Keep open — continue seeding ]

If user chooses "Keep open":
  fundedAt is cleared → seeding resumes next month
```

---

## 12. Error & Edge State Flows

### Overdrawn Balance

```
LiveBalance.balance goes negative (expense settled > contributions)
│
├── LIVE BALANCE card:
│     −₹5,600    ← displayed in --c-error red
│     "contributions − expenses"
│
├── Tooltip on balance card:
│     "You've spent more than you've saved.
│      Add a contribution to recover."
│
└── ContributionLedgerPanel:
      Non-blocking notice at top:
      "This fund is overdrawn. Your next contributions will bring it positive."

NOTE: Seeding continues normally. No operations are blocked.
```

### Phantom Balance (Contributions Not Up To Date)

```
Last contribution record is > 45 days old, goal is still ACTIVE
│
├── API sets liveBalance.needsAttention = true
│
└── LIVE BALANCE card shows:
      ₹45,000
      ⚠ "Confirm your contributions are up to date"

Not blocking — user can dismiss and continue.
```

### Concurrent Edit (Two Browser Tabs)

```
Tab A and Tab B both open the same contribution row for editing.
│
├── Tab A saves first → server updates updatedAt
│
└── Tab B tries to save:
      PATCH body includes old updatedAt → server returns 409 Conflict
              │
              ▼
      Tab B UI:
        Reverts optimistic change
        Inline notice on the row:
        "Someone else updated this — reload to see the latest."
        [Reload] button → refreshes SWR cache
```

### New Goal Created Mid-Month

```
User creates a new sinking fund goal on Jun 15, 2026.
(Rollover cron already ran Jun 1 — would normally miss this month)
│
└── Goal creation service (API):
      After saving the goal → immediately calls seed(itemId, "2026-06", plannedAmount)
              │
              ▼
      ContributionLedgerPanel (first open):
        ●  Jun 2026    AUTO-SEEDED    +₹3,000   [✏]
        🔒  Pre-ledger balance · ₹0

      No "Contributions will appear next month" empty state shown.
```

---

## Summary: Flow Decision Map

```
GOAL DETAIL
│
├── Has opening balance?
│     NO  → Show setup banner first → pre-fill → confirm
│     YES → Full ledger view
│
├── Goal type?
│     SINKING FUND  → Contributions tab + Expenses tab
│     INVESTMENT    → Contributions tab only ("Contributions only" label)
│
├── Contribution row action?
│     Edit amount   → Inline form → Save (409 guard)
│     Skip month   → Set ₹0 → Inline confirmation → SKIPPED badge
│     Add top-up   → Inline form at top → MANUAL row
│
├── Expense action (Expenses tab)?
│     Settle        → Enter actual → settledAt recorded → balance decreases
│     Cancel        → status = cancelled + refund contribution created
│
├── Balance state?
│     Positive      → Normal display
│     Negative      → Red value + tooltip + non-blocking panel notice
│     Funded        → "Goal funded" state + seeding paused
│     Stale         → needsAttention notice on balance card
│
└── plannedAmount change?
      → Confirmation dialog → Confirm → GoalAuditEvent written
        Past records: unchanged + "Target updated after this was seeded" annotation
        Future seeding: new amount
```

---

*Document version: 1.0 — Created 2026-06-05 alongside hybrid-ledger-system.md review*
