"use client";

import { useMemo } from "react";
import RSelect from "react-select";
import { buildSelectStyles, NEUTRAL_ACCENT } from "../lib/selectStyles";
import { SingleValuePill, HideWhenFilledInput } from "../lib/selectComponents";
import type { SelectOption } from "../lib/types";
import { PORTAL_TARGET } from "../lib/constants";

type Props = {
  accounts: SelectOption[];
  accountId: string;
  onAccountChange: (id: string) => void;
};

export function AccountSelect({ accounts, accountId, onAccountChange }: Props) {
  const styles = useMemo(() => buildSelectStyles(NEUTRAL_ACCENT), []);
  return (
    <div className="pf-tld__account-col">
      <label className="pf-tld__cascade-label">Account</label>
      <RSelect
        instanceId="tld-account"
        options={accounts}
        value={accounts.find((a) => a.value === accountId) ?? null}
        onChange={(opt) => { if (opt) onAccountChange(opt.value); }}
        components={{ SingleValue: SingleValuePill, Input: HideWhenFilledInput }}
        styles={styles}
        classNamePrefix="pf-tld-sel"
        isSearchable={false}
        menuPortalTarget={PORTAL_TARGET}
        menuPosition="fixed"
        menuPlacement="auto"
      />
    </div>
  );
}
