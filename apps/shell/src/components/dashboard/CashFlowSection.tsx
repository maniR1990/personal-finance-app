"use client";

import {
  LedgerDatePicker,
  Table,
  TableActionMenu,
  TableBody,
  TableCell,
  TableElement,
  TableHeader,
  TableRow,
  TableScroll,
  TableToolbar,
} from "@personalfinance/platform";
import { formatInr } from "../../lib/metrics";
import { useTransactionMutations } from "../../hooks/useTransactionMutations";
import { useCashFlowRows } from "../../hooks/useCashFlowRows";
import type { CashFlowRow } from "../../lib/dashboard-types";

export function CashFlowSection() {
  const { data, loading, filtered, isCategoryFiltered } = useCashFlowRows();
  const { updateTx, deleteTx } = useTransactionMutations();

  if (loading) {
    return <p className="pf-caption">Loading transactions…</p>;
  }

  if (!data) {
    return <p className="pf-caption">No plan data for this month.</p>;
  }

  if (filtered.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
        <p className="pf-lead">No transactions yet</p>
        <p className="pf-caption">Log your first expense with + New transaction</p>
      </div>
    );
  }

  return (
    <Table keyboardNavigation striped compact>
      <TableToolbar
        title="Recent cash flow"
        description="Double-click a cell to edit · Enter to save · Esc to cancel"
      />
      <TableScroll>
        <TableElement>
          <TableHeader>
            <TableRow>
              <TableCell header>Date</TableCell>
              <TableCell header>Description</TableCell>
              <TableCell header>Account</TableCell>
              <TableCell header align="right">
                Amount
              </TableCell>
              <TableCell header aria-label="Actions" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((row) => (
              <CashFlowRowView
                key={row.id}
                row={row}
                highlighted={isCategoryFiltered}
                onUpdate={updateTx}
                onDelete={() => deleteTx(row.id)}
              />
            ))}
          </TableBody>
        </TableElement>
      </TableScroll>
    </Table>
  );
}

function CashFlowRowView({
  row,
  highlighted,
  onUpdate,
  onDelete,
}: {
  row: CashFlowRow;
  highlighted?: boolean;
  onUpdate: ReturnType<typeof useTransactionMutations>["updateTx"];
  onDelete: () => void;
}) {
  return (
    <TableRow
      style={
        highlighted
          ? { background: "color-mix(in srgb, var(--pf-color-accent) 8%, transparent)" }
          : undefined
      }
    >
      <TableCell dataLabel="Date">
        <LedgerDatePicker
          value={row.entryDate}
          onChange={(d) => {
            if (d) void onUpdate(row.id, { entryDate: d });
          }}
          onCommit={() => undefined}
          hideCalendarButton
        />
      </TableCell>
      <TableCell
        dataLabel="Description"
        editable
        editTrigger="doubleClick"
        editValue={row.description}
        onEditCommit={(description) => {
          void onUpdate(row.id, { description });
        }}
      >
        {row.description}
      </TableCell>
      <TableCell dataLabel="Account">{row.accountName}</TableCell>
      <TableCell
        dataLabel="Amount"
        align="right"
        numeric
        editable
        editTrigger="doubleClick"
        editValue={String(row.amount)}
        onEditCommit={(raw) => {
          const amount = Number.parseFloat(raw.replace(/,/g, ""));
          if (!Number.isNaN(amount)) void onUpdate(row.id, { amount });
        }}
      >
        <span style={{ color: row.type === "INCOME" ? "var(--pf-color-success)" : undefined }}>
          {row.type === "EXPENSE" ? "−" : "+"}
          {formatInr(row.amount)}
        </span>
      </TableCell>
      <TableCell align="right">
        <TableActionMenu
          items={[
            { value: "delete", label: "Delete", destructive: true },
          ]}
          onSelect={(value) => {
            if (value === "delete") onDelete();
          }}
        />
      </TableCell>
    </TableRow>
  );
}
