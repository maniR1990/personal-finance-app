"use client";

import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@personalfinance/platform";
import "./styles/dialog.css";
import { useCascadeState } from "./hooks";
import {
  AmountInput,
  DateStrip,
  AccountSelect,
  CategoryCascade,
  MerchantFields,
  RecurringBillRow,
} from "./components";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultType?: "EXPENSE" | "INCOME";
};

export function TransactionLogDialog({ open, onOpenChange, defaultType = "EXPENSE" }: Props) {
  const s = useCascadeState(open, defaultType, () => onOpenChange(false));

  const isSubmitDisabled =
    s.submitting ||
    !s.accountId ||
    !s.amount ||
    Number.isNaN(Number(s.amount)) ||
    Number(s.amount) <= 0 ||
    (s.type === "EXPENSE" && !s.tier1);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="pf-tld__dialog">
        <DialogHeader className="pf-tld__header">
          <DialogTitle className="pf-tld__title">Log Transaction</DialogTitle>
          <div className="pf-tld__type-toggle">
            <button
              type="button"
              className={`pf-tld__type-btn${s.type === "EXPENSE" ? " pf-tld__type-btn--active pf-tld__type-btn--expense" : ""}`}
              onClick={() => s.handleTypeChange("EXPENSE")}
            >
              Expense
            </button>
            <button
              type="button"
              className={`pf-tld__type-btn${s.type === "INCOME" ? " pf-tld__type-btn--active pf-tld__type-btn--income" : ""}`}
              onClick={() => s.handleTypeChange("INCOME")}
            >
              Income
            </button>
          </div>
        </DialogHeader>

        <DialogBody className="pf-tld__body">
          <AmountInput
            amount={s.amount}
            setAmount={s.setAmount}
            amountRef={s.amountRef}
            onEnter={() => void s.submit(false)}
          />

          <div className="pf-tld__date-account-row">
            <div className="pf-tld__date-col">
              <DateStrip
                selectedDate={s.selectedDate}
                setSelectedDate={s.setSelectedDate}
              />
            </div>
            <AccountSelect
              accounts={s.accounts}
              accountId={s.accountId}
              onAccountChange={s.setAccountId}
            />
          </div>
          {s.planMismatch && (
            <p className="pf-tld__plan-mismatch-warn">
              This date is in{" "}
              {s.selectedDate.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
              {" "}but your active plan is {s.planMonthYear}. The transaction will be recorded in {s.planMonthYear}&apos;s budget.
            </p>
          )}

          <CategoryCascade
            txType={s.type}
            tier1={s.tier1}
            tier2={s.tier2}
            tier3={s.tier3}
            creatingItem={s.creatingItem}
            creatingGroup={s.creatingGroup}
            onTier1Change={s.handleTier1Change}
            onTier2Change={s.handleTier2Change}
            onTier3Change={s.setTier3}
            onCreateItem={(name) => void s.handleCreateItem(name)}
            onCreateGroup={(name) => void s.handleCreateGroup(name)}
          />

          <MerchantFields
            merchant={s.merchant}
            setMerchant={s.setMerchant}
            description={s.description}
            setDescription={s.setDescription}
          />

          <RecurringBillRow
            type={s.type}
            tier2={s.tier2}
            saveAsRecurring={s.saveAsRecurring}
            setSaveAsRecurring={s.setSaveAsRecurring}
            recurringDay={s.recurringDay}
            setRecurringDay={s.setRecurringDay}
          />
        </DialogBody>

        <DialogFooter>
          <Button type="button" variant="text" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="outlined"
            className="pf-tld__btn-add-another"
            disabled={isSubmitDisabled}
            onClick={() => void s.submit(true)}
          >
            Save &amp; add another
          </Button>
          <Button
            type="button"
            className="pf-tld__btn-save"
            disabled={isSubmitDisabled}
            onClick={() => void s.submit(false)}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
