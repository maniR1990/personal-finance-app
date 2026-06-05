import { Button } from "../Button/Button";
import type { TablePaginationProps } from "./Table.types";
import { joinClasses } from "./utils";

function rangeLabel(page: number, pageSize: number, totalRows: number): string {
  if (totalRows === 0) {
    return "0 of 0";
  }
  const start = page * pageSize + 1;
  const end = Math.min((page + 1) * pageSize, totalRows);
  return `${start}–${end} of ${totalRows}`;
}

/**
 * Page navigation and optional page-size selector for data tables.
 */
export function TablePagination({
  className,
  page,
  pageCount,
  pageSize,
  totalRows,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50],
  disabled,
  ...rest
}: TablePaginationProps) {
  const canPrev = page > 0 && !disabled;
  const canNext = page < pageCount - 1 && !disabled;

  return (
    <div
      {...rest}
      className={joinClasses("pf-table__pagination", className)}
      role="navigation"
      aria-label="Table pagination"
    >
      <span className="pf-table__pagination-range">
        {rangeLabel(page, pageSize, totalRows)}
      </span>

      {onPageSizeChange != null ? (
        <label className="pf-table__pagination-size">
          <span className="pf-table__pagination-size-label">Rows</span>
          <select
            className="pf-table__pagination-select"
            value={pageSize}
            disabled={disabled}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Rows per page"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <div className="pf-table__pagination-controls">
        <Button
          type="button"
          variant="outlined"
          size="small"
          disabled={!canPrev}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          Previous
        </Button>
        <span className="pf-table__pagination-page" aria-live="polite">
          Page {pageCount === 0 ? 0 : page + 1} of {Math.max(pageCount, 1)}
        </span>
        <Button
          type="button"
          variant="outlined"
          size="small"
          disabled={!canNext}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          Next
        </Button>
      </div>
    </div>
  );
}
