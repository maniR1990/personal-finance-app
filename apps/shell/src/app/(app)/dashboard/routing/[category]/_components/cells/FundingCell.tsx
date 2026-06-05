import type { DashboardAccount } from "@/lib/dashboard-types";

type Props = {
  value: string | null;
  accounts: DashboardAccount[];
  onChange: (v: string | null) => void;
};

export function FundingCell({ value, accounts, onChange }: Props) {
  const selectedAccount = accounts.find((a) => a.id === value);
  const isCoupon = selectedAccount?.type === "COUPON_CARD";
  return (
    <td>
      <div className="pf-rt__funding-cell">
        <select
          className={`pf-rt__funding-select${isCoupon ? " pf-rt__funding-select--restricted" : ""}`}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value === "" ? null : e.target.value)}
        >
          <option value="">— Default —</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
        {isCoupon && (
          <span className="pf-rt__funding-warn" title="Coupon/meal cards are restricted to food and grocery merchants">⚠</span>
        )}
      </div>
    </td>
  );
}
