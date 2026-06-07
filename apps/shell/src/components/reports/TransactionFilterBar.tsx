"use client";

import { Button, Icon } from "@personalfinance/platform";
import type { useTransactionFilter } from "../../hooks/useTransactionFilter";

type FilterState = ReturnType<typeof useTransactionFilter>;

type Props = FilterState;

type TypeFilter = "ALL" | "EXPENSE" | "INCOME";

const TYPE_LABELS: Record<TypeFilter, string> = {
  ALL: "All",
  INCOME: "Income",
  EXPENSE: "Expenses",
};

export function TransactionFilterBar({
  searchText,
  setSearchText,
  typeFilter,
  setTypeFilter,
  categoryFilter,
  setCategoryFilter,
  accountFilter,
  setAccountFilter,
  categories,
  accounts,
  totalVisible,
  hasFilters,
  clearFilters,
  exportCsv,
}: Props) {
  return (
    <div className="pf-txn-filter-bar">
      {/* Search */}
      <div className="pf-txn-search">
        <Icon name="magnifyingGlass" size="xs" />
        <input
          className="pf-txn-search__input"
          type="text"
          placeholder="Search descriptions, categories…"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          aria-label="Search transactions"
        />
      </div>

      {/* Type pills */}
      <div className="pf-txn-pills">
        {(["ALL", "INCOME", "EXPENSE"] as TypeFilter[]).map((t) => (
          <button
            key={t}
            type="button"
            className={`pf-txn-pill${typeFilter === t ? " pf-txn-pill--active" : ""}`}
            onClick={() => setTypeFilter(t)}
          >
            {TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      <div className="pf-txn-sep" />

      {/* Category filter */}
      <select
        className="pf-txn-select"
        value={categoryFilter}
        onChange={(e) => setCategoryFilter(e.target.value)}
        aria-label="Filter by category"
      >
        <option value="">All Categories</option>
        {categories.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>

      {/* Account filter */}
      <select
        className="pf-txn-select"
        value={accountFilter}
        onChange={(e) => setAccountFilter(e.target.value)}
        aria-label="Filter by account"
      >
        <option value="">All Accounts</option>
        {accounts.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>

      {/* Clear filters */}
      {hasFilters && (
        <button
          type="button"
          className="pf-txn-pill pf-txn-pill--clear"
          onClick={clearFilters}
        >
          Clear
        </button>
      )}

      {/* Right section */}
      <div className="pf-txn-filter-right">
        <span className="pf-txn-count">
          {totalVisible} transaction{totalVisible !== 1 ? "s" : ""}
        </span>
        <Button
          type="button"
          variant="outlined"
          color="secondary"
          startIcon={<Icon name="floppyDisk" size="sm" />}
          onClick={exportCsv}
          disabled={totalVisible === 0}
        >
          Export CSV
        </Button>
      </div>
    </div>
  );
}
