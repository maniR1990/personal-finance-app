import type { AccountType } from "../../../generated/prisma";
import { roundMoney } from "./money";

/** Balance delta when money leaves an account */
export function outflowDelta(type: AccountType, amount: number): number {
  const a = Math.abs(amount);
  return type === "CREDIT_CARD" ? roundMoney(a) : roundMoney(-a);
}

/** Balance delta when money enters an account */
export function inflowDelta(type: AccountType, amount: number): number {
  const a = Math.abs(amount);
  return type === "CREDIT_CARD" ? roundMoney(-a) : roundMoney(a);
}

/** Reverse a prior balance adjustment */
export function reverseDelta(delta: number): number {
  return roundMoney(-delta);
}
