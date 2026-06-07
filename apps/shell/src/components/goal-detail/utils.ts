/** Convert paise (integer) to whole rupees, truncating sub-rupee remainder. */
export function fromPaise(paise: number): number {
  return Math.floor(paise / 100);
}
