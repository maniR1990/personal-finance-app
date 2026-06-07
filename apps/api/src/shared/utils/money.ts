/** Round currency to 2 decimal places */
export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Convert rupees (Float) to paise (Int). Use only at input/storage boundaries. */
export function toPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

/** Convert paise (Int) to rupees for display. Never round — truncate. */
export function fromPaise(paise: number): number {
  return Math.floor(paise) / 100;
}
