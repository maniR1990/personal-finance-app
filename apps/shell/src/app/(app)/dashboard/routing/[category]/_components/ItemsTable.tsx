"use client";

import { Fragment } from "react";
import { Button, Icon } from "@personalfinance/platform";
import { formatInr } from "@/lib/metrics";
import { toTitleCase } from "@/lib/format-utils";
import type { DashboardAccount, DashboardTransaction } from "@/lib/dashboard-types";
import type { DefaultItem } from "../_lib/types";
import type { CategoryConfig } from "../_lib/config";
import type { RoutingEditorState } from "../_hooks/useRoutingEditor";
import { BillingScheduleCell } from "./cells/BillingScheduleCell";
import { FundingCell } from "./cells/FundingCell";

function getActualForGroup(groupId: string, transactions: DashboardTransaction[]): number {
  return transactions
    .filter((t) => t.expenseGroupId === groupId)
    .reduce((sum, t) => sum + t.amount, 0);
}

type Props = {
  editor: RoutingEditorState;
  accounts: DashboardAccount[];
  transactions: DashboardTransaction[];
  baseRows: DefaultItem[] | null;
  config: CategoryConfig;
  isDefaultView: boolean;
};

export function ItemsTable({ editor, accounts, transactions, baseRows, config, isDefaultView }: Props) {
  const {
    displayRows, addedDisplayRows, allDisplayRows,
    expandedItems, newGroupName, newGroupAmount,
    newName, newAmount, saving, isDirty,
    getBillingForRow, getGroupsForRow, getFundingForRow,
    getBillingForAdded, getFundingForAdded,
    handleBillingChange, handleFundingChange,
    handleAddedBillingChange, handleAddedFundingChange,
    handleAmountChange,
    toggleExpand, handleGroupNameChange, handleGroupAmountChange,
    handleDeleteGroup, handleAddGroup, handleAddRow,
    handleAddedAmountChange, handleDeleteBase, handleDeleteAdded, handleSave,
    setNewName, setNewAmount, setNewGroupName, setNewGroupAmount,
  } = editor;

  return (
    <div className="pf-bento-card pf-rc-table-card">
      <div className="pf-rc-table__header">
        <p className="pf-bento-card__title">Expense Items</p>
      </div>
      <div className="pf-rc-table__body">
        {baseRows === null ? (
          <p className="pf-caption" style={{ padding: "2rem", textAlign: "center" }}>Loading…</p>
        ) : (
          <table className="pf-routing-table">
            <thead>
              <tr>
                <th style={{ width: "1.5rem" }}><span className="pf-sr-only">Expand</span></th>
                <th>Title</th>
                <th style={{ width: "8rem" }}>Freq</th>
                <th style={{ width: "5.5rem" }}>Day</th>
                <th style={{ width: "6rem" }}>Month</th>
                <th style={{ width: "10rem" }}>Paid By</th>
                <th>Planned (₹)</th>
                <th>Actual</th>
                <th>Variance</th>
                <th><span className="pf-sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {displayRows.map((row) => {
                const groups = getGroupsForRow(row.baseIndex, row.originalGroups);
                const isExpanded = expandedItems.has(row.baseIndex);
                const isParent = groups.length > 0;
                const billing = getBillingForRow(row.baseIndex);
                const funding = getFundingForRow(row.baseIndex);

                return (
                  <Fragment key={`base-${row.baseIndex}`}>
                    <tr>
                      <td>
                        {isParent && (
                          <button
                            type="button"
                            className="pf-routing-table__expand-btn"
                            aria-label={isExpanded ? "Collapse expense groups" : "Expand expense groups"}
                            onClick={() => toggleExpand(row.baseIndex)}
                            style={{ opacity: 0.6, background: "none", border: "none", cursor: "pointer", padding: "0.2rem" }}
                          >
                            <Icon name={isExpanded ? "caretDown" : "caretRight"} size="xs" />
                          </button>
                        )}
                      </td>
                      <td>
                        <span className="pf-routing-table__name">{toTitleCase(row.name)}</span>
                        {groups.length > 0 && (
                          <span style={{ marginLeft: "0.4rem", fontSize: "0.75em", opacity: 0.55 }}>
                            {groups.length} group{groups.length !== 1 ? "s" : ""}
                          </span>
                        )}
                      </td>
                      <BillingScheduleCell
                        billing={billing}
                        onChange={(next) => handleBillingChange(row.baseIndex, next)}
                      />
                      <FundingCell
                        value={funding}
                        accounts={accounts}
                        onChange={(v) => handleFundingChange(row.baseIndex, v)}
                      />
                      <td>
                        <input
                          type="number"
                          className="pf-routing-table__edit-input"
                          value={row.planned}
                          min={0}
                          step={100}
                          disabled={isParent}
                          style={isParent ? { opacity: 0.55, cursor: "not-allowed" } : undefined}
                          onChange={(e) => {
                            if (isParent) return;
                            handleAmountChange(row.baseIndex, Math.max(0, Number(e.target.value)));
                          }}
                        />
                      </td>
                      <td>{formatInr(row.actual)}</td>
                      <td className={row.variance > 0 ? "pf-metric--negative" : ""}>
                        {row.variance > 0 ? "+" : row.variance < 0 ? "-" : ""}
                        {formatInr(Math.abs(row.variance))}
                      </td>
                      <td className="pf-routing-table__action-cell">
                        {!isParent && (
                          <button
                            type="button"
                            className="pf-routing-table__add-btn"
                            aria-label={`Split ${row.name} into expense groups`}
                            title="Split into expense groups"
                            onClick={() => toggleExpand(row.baseIndex)}
                            style={{ opacity: 0.4 }}
                          >
                            <Icon name="plus" size="sm" />
                          </button>
                        )}
                        <button
                          type="button"
                          className="pf-routing-table__del-btn"
                          aria-label={`Delete ${row.name}`}
                          onClick={() => handleDeleteBase(row.baseIndex)}
                        >
                          <Icon name="trash" size="sm" />
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <>
                        {groups.map((group, gIdx) => {
                          const groupActual = group.id ? getActualForGroup(group.id, transactions) : 0;
                          const groupVariance = groupActual - group.plannedAmount;
                          return (
                            <tr
                              key={`group-${row.baseIndex}-${gIdx}`}
                              style={{ background: "var(--pf-color-surface-2, rgba(0,0,0,0.03))" }}
                            >
                              <td />
                              <td style={{ paddingLeft: "2rem" }}>
                                <input
                                  type="text"
                                  className="pf-routing-table__add-name"
                                  value={group.name}
                                  onChange={(e) => handleGroupNameChange(row.baseIndex, gIdx, e.target.value)}
                                  style={{ fontSize: "0.875em" }}
                                />
                              </td>
                              <td /><td /><td /><td />
                              <td>
                                <input
                                  type="number"
                                  className="pf-routing-table__edit-input"
                                  value={group.plannedAmount}
                                  min={0}
                                  step={100}
                                  onChange={(e) =>
                                    handleGroupAmountChange(row.baseIndex, gIdx, Math.max(0, Number(e.target.value)))
                                  }
                                  style={{ fontSize: "0.875em" }}
                                />
                              </td>
                              <td style={{ fontSize: "0.875em", opacity: 0.75 }}>
                                {group.id ? formatInr(groupActual) : "—"}
                              </td>
                              <td
                                style={{ fontSize: "0.875em", opacity: 0.75 }}
                                className={group.id && groupVariance > 0 ? "pf-metric--negative" : ""}
                              >
                                {group.id
                                  ? `${groupVariance > 0 ? "+" : groupVariance < 0 ? "-" : ""}${formatInr(Math.abs(groupVariance))}`
                                  : "—"}
                              </td>
                              <td className="pf-routing-table__action-cell">
                                <button
                                  type="button"
                                  className="pf-routing-table__del-btn"
                                  aria-label={`Delete group ${group.name}`}
                                  onClick={() => handleDeleteGroup(row.baseIndex, gIdx)}
                                >
                                  <Icon name="trash" size="sm" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}

                        <tr style={{ background: "var(--pf-color-surface-2, rgba(0,0,0,0.03))" }}>
                          <td />
                          <td style={{ paddingLeft: "2rem" }}>
                            <input
                              type="text"
                              className="pf-routing-table__add-name"
                              placeholder="Group name…"
                              value={newGroupName[row.baseIndex] ?? ""}
                              onChange={(e) =>
                                setNewGroupName((prev) => ({ ...prev, [row.baseIndex]: e.target.value }))
                              }
                              onKeyDown={(e) => { if (e.key === "Enter") handleAddGroup(row.baseIndex); }}
                              style={{ fontSize: "0.875em" }}
                            />
                          </td>
                          <td /><td /><td /><td />
                          <td>
                            <input
                              type="number"
                              className="pf-routing-table__edit-input"
                              placeholder="0"
                              value={newGroupAmount[row.baseIndex] || ""}
                              min={0}
                              step={100}
                              onChange={(e) =>
                                setNewGroupAmount((prev) => ({
                                  ...prev,
                                  [row.baseIndex]: Math.max(0, Number(e.target.value)),
                                }))
                              }
                              onKeyDown={(e) => { if (e.key === "Enter") handleAddGroup(row.baseIndex); }}
                              style={{ fontSize: "0.875em" }}
                            />
                          </td>
                          <td />
                          <td />
                          <td className="pf-routing-table__action-cell">
                            <button
                              type="button"
                              className="pf-routing-table__add-btn"
                              aria-label="Add expense group"
                              onClick={() => handleAddGroup(row.baseIndex)}
                              disabled={!(newGroupName[row.baseIndex] ?? "").trim()}
                            >
                              <Icon name="plus" size="sm" />
                            </button>
                          </td>
                        </tr>
                      </>
                    )}
                  </Fragment>
                );
              })}

              {addedDisplayRows.map((row) => (
                <tr key={`added-${row.addedIndex}`} className="pf-routing-table__row--added">
                  <td />
                  <td>
                    <span className="pf-routing-table__name">{toTitleCase(row.name)}</span>
                  </td>
                  <BillingScheduleCell
                    billing={getBillingForAdded(row.addedIndex)}
                    onChange={(next) => handleAddedBillingChange(row.addedIndex, next)}
                  />
                  <FundingCell
                    value={getFundingForAdded(row.addedIndex)}
                    accounts={accounts}
                    onChange={(v) => handleAddedFundingChange(row.addedIndex, v)}
                  />
                  <td>
                    <input
                      type="number"
                      className="pf-routing-table__edit-input"
                      value={row.planned}
                      min={0}
                      step={100}
                      onChange={(e) => {
                        const v = Math.max(0, Number(e.target.value));
                        handleAddedAmountChange(row.addedIndex, v);
                      }}
                    />
                  </td>
                  <td>—</td>
                  <td>—</td>
                  <td className="pf-routing-table__action-cell">
                    <button
                      type="button"
                      className="pf-routing-table__del-btn"
                      aria-label={`Delete ${row.name}`}
                      onClick={() => handleDeleteAdded(row.addedIndex)}
                    >
                      <Icon name="trash" size="sm" />
                    </button>
                  </td>
                </tr>
              ))}

              {allDisplayRows.length === 0 && (
                <tr>
                  <td colSpan={10} style={{ textAlign: "center", padding: "1.5rem 0", color: "var(--pf-color-text-muted)" }}>
                    No items yet — add one below.
                  </td>
                </tr>
              )}

              <tr className="pf-routing-table__add-row">
                <td />
                <td>
                  <input
                    type="text"
                    className="pf-routing-table__add-name"
                    placeholder="Item name…"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") handleAddRow(); }}
                  />
                </td>
                <td /><td /><td /><td />
                <td>
                  <input
                    type="number"
                    className="pf-routing-table__edit-input"
                    placeholder="0"
                    value={newAmount || ""}
                    min={0}
                    step={100}
                    onChange={(e) => setNewAmount(Math.max(0, Number(e.target.value)))}
                    onKeyDown={(e) => { if (e.key === "Enter") handleAddRow(); }}
                  />
                </td>
                <td />
                <td />
                <td className="pf-routing-table__action-cell">
                  <button
                    type="button"
                    className="pf-routing-table__add-btn"
                    aria-label="Add item"
                    onClick={handleAddRow}
                    disabled={!newName.trim()}
                  >
                    <Icon name="plus" size="sm" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        )}
      </div>

      {baseRows !== null && (
        <div className="pf-rc-table__footer">
          {isDefaultView && !isDirty && (
            <span className="pf-routing-detail__default-hint">
              <Icon name="info" size="xs" />
              These are default values. Save to add them to your {config.title} budget.
            </span>
          )}
          {isDirty && !isDefaultView && (
            <span className="pf-routing-detail__unsaved">Unsaved changes</span>
          )}
          <Button
            type="button"
            variant={isDirty || isDefaultView ? "contained" : "outlined"}
            color={isDirty || isDefaultView ? "primary" : "secondary"}
            disabled={saving || allDisplayRows.length === 0}
            startIcon={<Icon name="floppyDisk" size="sm" />}
            onClick={handleSave}
          >
            {saving ? "Saving…" : "Save to Plan"}
          </Button>
        </div>
      )}
    </div>
  );
}
