"use client";

import { useMemo, useState } from "react";
import CreatableSelect from "react-select/creatable";
import { useCategoryTree } from "../../../../../hooks/useCategoryTree";
import type { CascadeOption, TxType } from "../../lib/types";
import { buildSelectStyles, EXPENSE_ACCENT, INCOME_ACCENT } from "../../lib/selectStyles";
import { SingleValuePill, HideWhenFilledInput } from "../../lib/selectComponents";
import { PORTAL_TARGET } from "../../lib/constants";
import { AddNewRow } from "./AddNewRow";

type Props = {
  txType: TxType;
  tier1: CascadeOption | null;
  tier2: CascadeOption | null;
  tier3: CascadeOption | null;
  creatingItem: boolean;
  creatingGroup: boolean;
  onTier1Change: (opt: CascadeOption | null) => void;
  onTier2Change: (opt: CascadeOption | null) => void;
  onTier3Change: (opt: CascadeOption | null) => void;
  onCreateItem: (name: string) => void;
  onCreateGroup: (name: string) => void;
};

export function CategoryCascade({
  txType,
  tier1,
  tier2,
  tier3,
  creatingItem,
  creatingGroup,
  onTier1Change,
  onTier2Change,
  onTier3Change,
  onCreateItem,
  onCreateGroup,
}: Props) {
  const categories = useCategoryTree(txType);
  const accent = txType === "INCOME" ? INCOME_ACCENT : EXPENSE_ACCENT;
  const styles = useMemo(() => buildSelectStyles(accent), [accent]);
  const [addingSubcat, setAddingSubcat] = useState(false);

  const tier1Options: CascadeOption[] = categories.map((c) => ({
    value: c.id,
    label: c.name,
  }));

  const selectedCat = tier1
    ? (categories.find((c) => c.id === tier1.value) ?? null)
    : null;

  const tier2Options: CascadeOption[] = selectedCat
    ? selectedCat.items.map((i) => ({ value: i.id, label: i.name }))
    : [];

  const selectedItem =
    tier2 && selectedCat
      ? (selectedCat.items.find((i) => i.id === tier2.value) ?? null)
      : null;

  const tier3Options: CascadeOption[] =
    selectedItem && selectedItem.groups.length > 0
      ? selectedItem.groups.map((g) => ({ value: g.id, label: g.name }))
      : [];

  if (txType === "INCOME") {
    return (
      <div className="pf-tld__cascade">
        <div className="pf-tld__cascade-row">
          <label className="pf-tld__cascade-label">Income Source</label>
          <CreatableSelect<CascadeOption>
            instanceId="tld-tier1-income"
            options={tier1Options}
            value={tier1}
            onChange={(opt) => onTier1Change(opt as CascadeOption | null)}
            isClearable
            placeholder="Select income source…"
            isValidNewOption={() => false}
            components={{ SingleValue: SingleValuePill, Input: HideWhenFilledInput }}
            styles={styles}
            classNamePrefix="pf-tld-sel"
            menuPortalTarget={PORTAL_TARGET}
            menuPosition="fixed"
            menuPlacement="auto"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="pf-tld__cascade">
      <div className="pf-tld__cascade-grid">
        {/* Tier 1 — Main Category */}
        <div className="pf-tld__cascade-col">
          <label className="pf-tld__cascade-label">Main Category</label>
          <CreatableSelect<CascadeOption>
            instanceId="tld-tier1-expense"
            options={tier1Options}
            value={tier1}
            onChange={(opt) => onTier1Change(opt as CascadeOption | null)}
            isClearable
            placeholder="Select category…"
            isValidNewOption={() => false}
            components={{ SingleValue: SingleValuePill, Input: HideWhenFilledInput }}
            styles={styles}
            classNamePrefix="pf-tld-sel"
            menuPortalTarget={PORTAL_TARGET}
            menuPosition="fixed"
            menuPlacement="auto"
          />
        </div>

        <span className="pf-tld__cascade-arrow">›</span>

        {/* Tier 2 — Sub-category */}
        <div className="pf-tld__cascade-col">
          <label className="pf-tld__cascade-label">Sub-category</label>
          <CreatableSelect<CascadeOption>
            instanceId="tld-tier2"
            options={tier2Options}
            value={tier2}
            onChange={(opt) => onTier2Change(opt as CascadeOption | null)}
            onCreateOption={onCreateItem}
            isLoading={creatingItem}
            isClearable
            isDisabled={!tier1}
            placeholder={tier1 ? "Select or create…" : "Pick category first"}
            formatCreateLabel={(input) => `+ Create "${input}"`}
            components={{ SingleValue: SingleValuePill, Input: HideWhenFilledInput }}
            styles={styles}
            classNamePrefix="pf-tld-sel"
            menuPortalTarget={PORTAL_TARGET}
            menuPosition="fixed"
            menuPlacement="auto"
          />
          {tier1 && !addingSubcat && (
            <button
              type="button"
              className="pf-tld__add-new-btn"
              onClick={() => setAddingSubcat(true)}
            >
              + Add new…
            </button>
          )}
          {tier1 && addingSubcat && (
            <AddNewRow
              placeholder="Sub-category name…"
              isLoading={creatingItem}
              onConfirm={(name) => {
                onCreateItem(name);
                setAddingSubcat(false);
              }}
              onCancel={() => setAddingSubcat(false)}
            />
          )}
        </div>

        {tier2 && (
          <>
            <span className="pf-tld__cascade-arrow">›</span>

            {/* Tier 3 — Specific Item */}
            <div className="pf-tld__cascade-col">
              <label className="pf-tld__cascade-label">
                Specific Item
                <span className="pf-tld__cascade-optional">optional</span>
              </label>
              <CreatableSelect<CascadeOption>
                instanceId="tld-tier3"
                options={tier3Options}
                value={tier3}
                onChange={(opt) => onTier3Change(opt as CascadeOption | null)}
                onCreateOption={onCreateGroup}
                isLoading={creatingGroup}
                isClearable
                placeholder="Select or create…"
                formatCreateLabel={(input) => `+ Create "${input}"`}
                components={{ SingleValue: SingleValuePill, Input: HideWhenFilledInput }}
                styles={styles}
                classNamePrefix="pf-tld-sel"
                menuPortalTarget={PORTAL_TARGET}
                menuPosition="fixed"
                menuPlacement="auto"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
