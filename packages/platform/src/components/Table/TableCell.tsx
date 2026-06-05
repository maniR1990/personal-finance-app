"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Icon } from "../Icon";
import type { TableCellProps } from "./Table.types";
import {
  useRegisterTableNavCell,
  useTableKeyboard,
} from "./TableKeyboardContext";
import { useTableRowNavIndex } from "./TableRowNavContext";
import { joinClasses } from "./utils";

function textFromChildren(children: TableCellProps["children"]): string {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  return "";
}

export function TableCell({
  children,
  className,
  header = false,
  align = "left",
  numeric,
  dataLabel,
  scope,
  editable = false,
  editing: editingProp,
  defaultEditing = false,
  onEditingChange,
  editValue,
  defaultEditValue = "",
  onEditCommit,
  onEditCancel,
  editPlaceholder,
  editTrigger = "doubleClick",
  editTriggerLabel = "Edit cell",
  commitOnBlur = true,
  navCol = 0,
  navigable = true,
  tabIndex: tabIndexProp,
  onDoubleClick,
  onKeyDown,
  ...rest
}: TableCellProps) {
  const Tag = header ? "th" : "td";
  const inputId = useId().replace(/:/g, "");
  const cellRef = useRef<HTMLTableCellElement>(null);
  const [navEl, setNavEl] = useState<HTMLTableCellElement | null>(null);
  const keyboard = useTableKeyboard();
  const navRow = useTableRowNavIndex();

  const [uncontrolledEditing, setUncontrolledEditing] =
    useState(defaultEditing);
  const editing =
    editingProp ?? (header ? false : uncontrolledEditing);
  const setEditing = useCallback(
    (next: boolean) => {
      if (header) return;
      if (editingProp === undefined) {
        setUncontrolledEditing(next);
      }
      onEditingChange?.(next);
    },
    [header, editingProp, onEditingChange],
  );

  const [draft, setDraft] = useState(
    editValue ?? defaultEditValue ?? textFromChildren(children),
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const skipCommitBlur = useRef(false);
  const isEditingRef = useRef(false);
  isEditingRef.current = editing;

  useEffect(() => {
    if (editValue !== undefined) {
      setDraft(editValue);
    }
  }, [editValue]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select?.();
    }
  }, [editing]);

  const startEdit = useCallback(() => {
    if (!editable || header) return;
    const initial =
      editValue ??
      textFromChildren(children) ??
      defaultEditValue ??
      "";
    setDraft(initial);
    setEditing(true);
  }, [
    editable,
    header,
    editValue,
    children,
    defaultEditValue,
    setEditing,
  ]);

  const cancel = useCallback(() => {
    if (!editable || header) return;
    skipCommitBlur.current = true;
    onEditCancel?.();
    setEditing(false);
    cellRef.current?.focus();
  }, [editable, header, onEditCancel, setEditing]);

  const commit = useCallback(() => {
    if (!editable || header) return;
    skipCommitBlur.current = true;
    onEditCommit?.(draft);
    setEditing(false);
    cellRef.current?.focus();
  }, [editable, header, draft, onEditCommit, setEditing]);

  useEffect(() => {
    if (editingProp === false) {
      setUncontrolledEditing(false);
    }
  }, [editingProp]);

  const gridActive =
    keyboard?.enabled === true &&
    !header &&
    navigable &&
    navRow != null &&
    navCol != null;

  useRegisterTableNavCell(navEl, {
    row: navRow ?? 0,
    col: navCol,
    editable,
    navigable: gridActive,
    startEdit,
    isEditing: () => isEditingRef.current,
  });

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
    } else if (event.key === "Escape") {
      event.preventDefault();
      cancel();
    }
  };

  const onCellKeyDown = (event: KeyboardEvent<HTMLTableCellElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || header) return;

    if (editing) return;

    if (
      editable &&
      (event.key === "Enter" || event.key === "F2") &&
      !event.shiftKey
    ) {
      event.preventDefault();
      startEdit();
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
    }
  };

  const cellClass = joinClasses(
    "pf-table__cell",
    header && "pf-table__cell--header",
    align !== "left" && `pf-table__cell--align-${align}`,
    numeric && "pf-amount",
    editable && !header && "pf-table__cell--editable",
    editing && "pf-table__cell--editing",
    gridActive && "pf-table__cell--navigable",
    className,
  );

  const showEditButton = editable && !header && editTrigger === "button";

  const tabIndex =
    tabIndexProp ?? (gridActive ? (editing ? -1 : 0) : undefined);

  return (
    <Tag
      {...rest}
      ref={(node) => {
        cellRef.current = node;
        setNavEl(node);
      }}
      data-label={!header && dataLabel != null ? dataLabel : undefined}
      data-pf-table-nav={gridActive && !editing ? "" : undefined}
      tabIndex={tabIndex}
      className={cellClass}
      {...(header ? { scope: scope ?? "col" } : {})}
      onKeyDown={onCellKeyDown}
      onFocus={() => {
        if (gridActive && navRow != null) {
          keyboard?.focusCell({ row: navRow, col: navCol });
        }
      }}
      onDoubleClick={(event) => {
        onDoubleClick?.(event);
        if (
          !event.defaultPrevented &&
          editable &&
          !header &&
          editTrigger === "doubleClick"
        ) {
          startEdit();
        }
      }}
    >
      {editable && !header && editing ? (
        <input
          ref={inputRef}
          id={inputId}
          className="pf-table__cell-input"
          value={draft}
          placeholder={editPlaceholder}
          aria-label={dataLabel != null ? String(dataLabel) : editTriggerLabel}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onInputKeyDown}
          onBlur={() => {
            if (skipCommitBlur.current) {
              skipCommitBlur.current = false;
              return;
            }
            if (commitOnBlur) {
              commit();
            }
          }}
        />
      ) : editable && !header ? (
        <span className="pf-table__cell-inline">
          <span className="pf-table__cell-display">{children}</span>
          {showEditButton ? (
            <button
              type="button"
              className="pf-table__cell-edit-btn"
              aria-label={editTriggerLabel}
              onClick={(e) => {
                e.stopPropagation();
                startEdit();
              }}
            >
              <Icon name="pencilSimple" size="sm" aria-hidden />
            </button>
          ) : null}
        </span>
      ) : (
        children
      )}
    </Tag>
  );
}
