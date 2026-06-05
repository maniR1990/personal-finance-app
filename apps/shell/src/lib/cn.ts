/** Tiny class joiner — no extra deps. */
export function cn(...cls: ReadonlyArray<string | false | undefined>) {
  return cls.filter(Boolean).join(" ");
}
