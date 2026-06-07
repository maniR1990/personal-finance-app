"use client";

import type { TransactionUpdateInput } from "@personalfinance/core";
import { formatInr } from "../../lib/metrics";
import type { DateGroup } from "../../hooks/useTransactionFilter";
import { TransactionItem } from "./TransactionItem";

type Props = {
  group: DateGroup;
  onUpdate: (id: string, patch: TransactionUpdateInput) => Promise<void>;
  onDelete: (id: string) => void;
};

export function TransactionDateGroup({ group, onUpdate, onDelete }: Props) {
  const net = group.netAmount;
  const absNet = formatInr(Math.abs(net));
  const netStr = net < 0 ? `−${absNet}` : `+${absNet}`;
  const summary = `${group.txnCount} txn${group.txnCount !== 1 ? "s" : ""}  ${netStr}`;

  return (
    <div className="pf-txn-date-group">
      <div className="pf-txn-date-header">
        <span className="pf-txn-date-label">{group.dateLabel}</span>
        <span className="pf-txn-date-summary">{summary}</span>
      </div>
      {group.rows.map((row) => (
        <TransactionItem
          key={row.id}
          row={row}
          onUpdate={onUpdate}
          onDelete={() => onDelete(row.id)}
        />
      ))}
    </div>
  );
}
