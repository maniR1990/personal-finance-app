"use client";

import {
  Table,
  TableCell,
  TableElement,
  TableHeader,
  TableRow,
  TableScroll,
  TableSortableBody,
  TableToolbar,
  useOptimisticList,
} from "@personalfinance/platform";
import { use } from "react";

type BudgetLine = {
  id: string;
  category: string;
  planned: string;
  actual: string;
};

async function loadBudgetLines(): Promise<BudgetLine[]> {
  await new Promise<void>((r) => setTimeout(r, 700));
  return [
    { id: "1", category: "Groceries", planned: "8,000", actual: "6,200" },
    { id: "2", category: "Transport", planned: "4,000", actual: "5,850" },
    { id: "3", category: "Dining out", planned: "3,500", actual: "2,100" },
    { id: "4", category: "Subscriptions", planned: "3,100", actual: "3,540" },
  ];
}

export type BudgetDataTableProps = {
  simulateFault?: boolean;
};

function BudgetTableInner({ seed }: { seed: BudgetLine[] }) {
  const { items, reorderByIds, updateItem, isPending } =
    useOptimisticList<BudgetLine>(seed, {
      onPersist: async () => {
        await new Promise((r) => setTimeout(r, 320));
      },
      errorMessage: "We could not read or write your local database.",
    });

  return (
    <Table keyboardNavigation striped>
      <TableToolbar
        title="Monthly budget"
        description={
          isPending
            ? "Syncing changes…"
            : "Tab through cells · Enter/F2 to edit · Esc to cancel · drag rows · ⌘K for commands"
        }
      />
      <TableScroll>
        <TableElement>
          <TableHeader>
            <TableRow>
              <TableCell header aria-label="Reorder" />
              <TableCell header>Category</TableCell>
              <TableCell header align="right">
                Planned (₹)
              </TableCell>
              <TableCell header align="right">
                Actual (₹)
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableSortableBody
            itemIds={items.map((r) => r.id)}
            onReorder={reorderByIds}
          >
            {items.map((row) => (
              <TableRow key={row.id} sortableId={row.id}>
                <TableCell
                  dataLabel="Category"
                  editable
                  editTrigger="button"
                  navCol={0}
                  editValue={row.category}
                  onEditCommit={(category) =>
                    updateItem(row.id, { category })
                  }
                >
                  {row.category}
                </TableCell>
                <TableCell
                  dataLabel="Planned"
                  align="right"
                  numeric
                  editable
                  editTrigger="button"
                  navCol={1}
                  editValue={row.planned}
                  onEditCommit={(planned) => updateItem(row.id, { planned })}
                >
                  {row.planned}
                </TableCell>
                <TableCell
                  dataLabel="Actual"
                  align="right"
                  numeric
                  editable
                  editTrigger="button"
                  navCol={2}
                  editValue={row.actual}
                  onEditCommit={(actual) => updateItem(row.id, { actual })}
                >
                  {row.actual}
                </TableCell>
              </TableRow>
            ))}
          </TableSortableBody>
        </TableElement>
      </TableScroll>
    </Table>
  );
}

export function BudgetDataTable({ simulateFault = false }: BudgetDataTableProps) {
  const seed = use(
    loadBudgetLines().then((rows) => {
      if (simulateFault) {
        throw new Error("Demo: simulated database read failure.");
      }
      return rows;
    }),
  );

  return <BudgetTableInner seed={seed} />;
}
