"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Fragment,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";
import { Icon } from "../Icon";
import type { TableRowProps } from "./Table.types";
import { TableRowExpandContext } from "./TableRowExpandContext";
import { useTableSortableActive } from "./TableSortableContext";
import { joinClasses } from "./utils";

export function TableRow({
  children,
  className,
  selected,
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  nested,
  nestedColSpan,
  sortableId,
  showDragHandle = true,
  style,
  ...rest
}: TableRowProps) {
  const rowDomId = useId().replace(/:/g, "");
  const sortableActive = useTableSortableActive();
  const useSortableRow = sortableActive && sortableId != null;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: sortableId ?? `row-${rowDomId}`,
    disabled: !useSortableRow,
  });

  const sortableStyle =
    useSortableRow && transform
      ? {
          transform: CSS.Transform.toString(transform),
          transition,
        }
      : undefined;

  const expandable =
    nested != null && nestedColSpan != null && nestedColSpan > 0;
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const panelId = useId().replace(/:/g, "");
  const expanded = expandable
    ? (expandedProp ?? internalExpanded)
    : false;

  const toggle = useCallback(() => {
    const next = !expanded;
    if (expandedProp === undefined) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(next);
  }, [expanded, expandedProp, onExpandedChange]);

  const expandCtx = useMemo(
    () => ({ panelId, expanded, toggle }),
    [panelId, expanded, toggle],
  );

  const trClass = joinClasses(
    "pf-table__row",
    selected && "pf-table__row--selected",
    expandable && "pf-table__row--expandable",
    isDragging && "pf-table__row--dragging",
    className,
  );

  const dragHandle =
    useSortableRow && showDragHandle ? (
      <td className="pf-table__cell pf-table__cell--drag">
        <button
          type="button"
          className="pf-table__drag-handle"
          aria-label="Drag to reorder row"
          {...attributes}
          {...listeners}
        >
          <Icon name="dotsThreeVertical" size="sm" aria-hidden />
        </button>
      </td>
    ) : null;

  const rowProps = {
    ...rest,
    ref: useSortableRow ? setNodeRef : undefined,
    className: trClass,
    style: { ...sortableStyle, ...style },
    "aria-selected": selected || undefined,
  } as const;

  const rowChildren = (
    <>
      {dragHandle}
      {children}
    </>
  );

  if (expandable) {
    return (
      <TableRowExpandContext.Provider value={expandCtx}>
        <Fragment>
          <tr
            {...rowProps}
            aria-expanded={expanded}
            aria-controls={panelId}
          >
            {rowChildren}
          </tr>
          {expanded ? (
            <tr className="pf-table__row pf-table__row--nested-panel">
              <td
                id={panelId}
                colSpan={nestedColSpan}
                className="pf-table__cell pf-table__cell--nested"
              >
                <div className="pf-table__nested">{nested}</div>
              </td>
            </tr>
          ) : null}
        </Fragment>
      </TableRowExpandContext.Provider>
    );
  }

  return <tr {...rowProps}>{rowChildren}</tr>;
}
