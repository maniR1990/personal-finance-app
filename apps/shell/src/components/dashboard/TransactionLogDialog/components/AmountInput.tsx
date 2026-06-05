"use client";

import type { RefObject } from "react";
import { MATH_PILLS } from "../lib/constants";

type Props = {
  amount: string;
  setAmount: (v: string) => void;
  amountRef: RefObject<HTMLInputElement>;
  onEnter: () => void;
};

export function AmountInput({ amount, setAmount, amountRef, onEnter }: Props) {
  return (
    <div className="pf-tld__amount-section">
      <div className="pf-tld__amount-box">
        <span className="pf-tld__currency">₹</span>
        <input
          ref={amountRef}
          className="pf-tld__amount-input"
          type="number"
          min={0}
          placeholder="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") onEnter(); }}
        />
      </div>
      <div className="pf-tld__math-pills">
        {MATH_PILLS.map((v) => (
          <button
            key={v}
            type="button"
            className="pf-tld__math-pill"
            onClick={() => {
              const cur = parseFloat(amount) || 0;
              setAmount(String(cur + v));
            }}
          >
            +₹{v >= 1000 ? `${v / 1000}k` : v}
          </button>
        ))}
      </div>
    </div>
  );
}
