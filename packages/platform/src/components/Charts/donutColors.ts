/**
 * Distinct slice colors (non-text) for donut — works on greige/slate.
 * Index cycles if more slices than colors.
 */
export const PF_DONUT_SLICE_COLORS = [
  "#6B7B8C",
  "#8B7355",
  "#5C6B66",
  "#7A7A72",
  "#5A6F7A",
] as const;

export function donutColorForIndex(index: number): string {
  return PF_DONUT_SLICE_COLORS[index % PF_DONUT_SLICE_COLORS.length];
}
