import type {
  HTMLAttributes,
  ReactNode,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";

export type TableCellAlign = "left" | "center" | "right";

/** `scroll` = horizontal scroll (default). `stack` = card rows below breakpoint when cells use `dataLabel`. */
export type TableResponsive = "scroll" | "stack";

export const tableResponsiveModes = ["scroll", "stack"] as const;

export interface TableProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
  /** Zebra rows in the body */
  striped?: boolean;
  /** Sticky header row while scrolling inside {@link TableScroll} */
  stickyHeader?: boolean;
  /**
   * Offset from the top of the scrollport for sticky headers (e.g. `"48px"` under a fixed app bar).
   * Sets `--pf-table-sticky-top` on the table root.
   */
  stickyHeaderOffset?: string;
  /** Dense row padding */
  compact?: boolean;
  /**
   * `scroll` — `TableScroll` pans wide tables (toolbar/pagination still wrap).
   * `stack` — under 640px, body rows become cards if `TableCell` has `dataLabel`.
   */
  responsive?: TableResponsive;
  /**
   * Excel-style grid: Tab moves cell-to-cell, arrows move focus, Enter/F2 edits.
   * Pair with `navCol` on body {@link TableCell} cells.
   */
  keyboardNavigation?: boolean;
}

export interface TableToolbarProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
  title?: ReactNode;
  /** Shown in a compact [i] hover panel (does not reserve vertical space in the toolbar). */
  description?: ReactNode;
  /** Right-aligned actions (search, filters, primary button) */
  actions?: ReactNode;
}

export interface TableScrollProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
}

export interface TableElementProps extends TableHTMLAttributes<HTMLTableElement> {
  children?: ReactNode;
  className?: string;
}

export interface TableHeaderProps extends HTMLAttributes<HTMLTableSectionElement> {
  children?: ReactNode;
  className?: string;
}

export interface TableBodyProps extends HTMLAttributes<HTMLTableSectionElement> {
  children?: ReactNode;
  className?: string;
}

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  children?: ReactNode;
  className?: string;
  selected?: boolean;
  /**
   * Collapsible detail row: when `expanded`, renders a second `<tr>` with a single
   * `<td colSpan={nestedColSpan}>` containing `nested`. Use {@link TableExpanderButton}
   * in the first cell and wire `expanded` / `onExpandedChange` (or `defaultExpanded`).
   */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  nested?: ReactNode;
  nestedColSpan?: number;
  /** When inside {@link TableSortableBody}, stable id for drag-and-drop reorder */
  sortableId?: string;
  /** Show leading drag handle column (default `true` when `sortableId` is set) */
  showDragHandle?: boolean;
}

export interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  children?: ReactNode;
  className?: string;
  /** Render as `<th>` (header cell) */
  header?: boolean;
  align?: TableCellAlign;
  /** Tabular numbers for amounts / IDs */
  numeric?: boolean;
  /** Shown as a label when parent `Table` uses `responsive="stack"` on small screens */
  dataLabel?: string;
  /** Body cells only: enable inline string editing */
  editable?: boolean;
  /** Controlled edit mode */
  editing?: boolean;
  defaultEditing?: boolean;
  onEditingChange?: (editing: boolean) => void;
  /** Controlled input value while editing */
  editValue?: string;
  defaultEditValue?: string;
  onEditCommit?: (value: string) => void;
  onEditCancel?: () => void;
  editPlaceholder?: string;
  /** How to enter edit mode (`button` is better for touch / a11y) */
  editTrigger?: "doubleClick" | "button";
  /** `aria-label` for the edit trigger when `editTrigger` is `button` */
  editTriggerLabel?: string;
  /** Commit when the input blurs (default `true`) */
  commitOnBlur?: boolean;
  /** Column index for keyboard grid (0-based, left-to-right) */
  navCol?: number;
  /** Participate in keyboard grid when parent `Table` has `keyboardNavigation` (default `true` for body cells) */
  navigable?: boolean;
}

export type TableHeaderCellProps = TableCellProps & ThHTMLAttributes<HTMLTableCellElement>;

export interface TablePaginationProps extends HTMLAttributes<HTMLDivElement> {
  className?: string;
  /** Current page index (0-based) */
  page: number;
  /** Total number of pages */
  pageCount: number;
  /** Rows per page */
  pageSize: number;
  /** Total row count across all pages */
  totalRows: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
  disabled?: boolean;
}
