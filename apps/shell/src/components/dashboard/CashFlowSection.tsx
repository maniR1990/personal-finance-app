"use client";

import { useTransactionMutations } from "../../hooks/useTransactionMutations";
import { useCashFlowRows } from "../../hooks/useCashFlowRows";
import { useTransactionFilter } from "../../hooks/useTransactionFilter";
import { TransactionFilterBar } from "../reports/TransactionFilterBar";
import { TransactionDateGroup } from "../reports/TransactionDateGroup";
import { formatInr } from "../../lib/metrics";

export function CashFlowSection() {
  const { loading, filtered, data } = useCashFlowRows();
  const { updateTx, deleteTx } = useTransactionMutations();
  const filter = useTransactionFilter(filtered);

  if (loading) {
    return <p className="pf-caption">Loading transactions…</p>;
  }

  if (!data) {
    return <p className="pf-caption">No plan data for this month.</p>;
  }

  const { totalIncome, totalExpense, netTotal } = filter;

  return (
    <div className="pf-txn-list">
      <TransactionFilterBar {...filter} />
      {filter.visible.length > 0 && (
        <div className="pf-txn-summary">
          <span className="pf-txn-summary__item">
            <span className="pf-txn-summary__label">Income</span>
            <span className="pf-txn-summary__value pf-txn-summary__value--income">
              +{formatInr(totalIncome)}
            </span>
          </span>
          <span className="pf-txn-summary__sep" />
          <span className="pf-txn-summary__item">
            <span className="pf-txn-summary__label">Expenses</span>
            <span className="pf-txn-summary__value pf-txn-summary__value--expense">
              −{formatInr(totalExpense)}
            </span>
          </span>
          <span className="pf-txn-summary__sep" />
          <span className="pf-txn-summary__item">
            <span className="pf-txn-summary__label">Net</span>
            <span
              className={`pf-txn-summary__value ${netTotal >= 0 ? "pf-txn-summary__value--income" : "pf-txn-summary__value--expense"}`}
            >
              {netTotal >= 0 ? "+" : "−"}{formatInr(Math.abs(netTotal))}
            </span>
          </span>
        </div>
      )}
      {filter.visible.length === 0 ? (
        <p className="pf-txn-empty">
          {filtered.length === 0
            ? "No transactions yet — log your first expense with + New transaction"
            : "No results for these filters"}
        </p>
      ) : (
        filter.groupedRows.map((group) => (
          <TransactionDateGroup
            key={group.dateLabel}
            group={group}
            onUpdate={updateTx}
            onDelete={(id) => void deleteTx(id)}
          />
        ))
      )}
    </div>
  );
}
