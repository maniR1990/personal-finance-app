"use client";

import { Input } from "@personalfinance/platform";

type Props = {
  merchant: string;
  setMerchant: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
};

export function MerchantFields({ merchant, setMerchant, description, setDescription }: Props) {
  return (
    <div className="pf-tld__fields-row">
      <Input
        label="Merchant / Payee"
        placeholder="e.g. Swiggy, Amazon…"
        value={merchant}
        onChange={(e) => setMerchant(e.target.value)}
      />
      <div className="pf-tld__desc-wrap">
        <Input
          label="Description"
          placeholder="Optional note…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {!description && merchant && (
          <span className="pf-tld__desc-hint">Will use merchant name if blank</span>
        )}
      </div>
    </div>
  );
}
