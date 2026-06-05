"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export type TableCellCoords = { row: number; col: number };

type CellRegistration = {
  coords: TableCellCoords;
  el: HTMLElement;
  editable: boolean;
  startEdit: () => void;
  isEditing: () => boolean;
};

type TableKeyboardContextValue = {
  enabled: boolean;
  register: (entry: CellRegistration) => () => void;
  focusCell: (coords: TableCellCoords) => void;
  handleTableKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
};

const TableKeyboardContext = createContext<TableKeyboardContextValue | null>(
  null,
);

function compareCoords(a: TableCellCoords, b: TableCellCoords) {
  if (a.row !== b.row) return a.row - b.row;
  return a.col - b.col;
}

function coordsKey(c: TableCellCoords) {
  return `${c.row}:${c.col}`;
}

export function TableKeyboardProvider({
  children,
  enabled = true,
}: {
  children: ReactNode;
  enabled?: boolean;
}) {
  const cellsRef = useRef<Map<string, CellRegistration>>(new Map());
  const activeRef = useRef<TableCellCoords | null>(null);

  const sortedCells = useCallback(() => {
    return [...cellsRef.current.values()].sort((a, b) =>
      compareCoords(a.coords, b.coords),
    );
  }, []);

  const focusCell = useCallback(
    (coords: TableCellCoords) => {
      if (!enabled) return;
      const entry = cellsRef.current.get(coordsKey(coords));
      if (!entry) return;
      activeRef.current = coords;
      entry.el.focus();
      entry.el.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    },
    [enabled],
  );

  const register = useCallback(
    (entry: CellRegistration) => {
      if (!enabled) return () => {};
      cellsRef.current.set(coordsKey(entry.coords), entry);
      return () => {
        cellsRef.current.delete(coordsKey(entry.coords));
        const active = activeRef.current;
        if (
          active &&
          active.row === entry.coords.row &&
          active.col === entry.coords.col
        ) {
          activeRef.current = null;
        }
      };
    },
    [enabled],
  );

  const moveFocus = useCallback(
    (deltaRow: number, deltaCol: number) => {
      const list = sortedCells();
      if (list.length === 0) return;
      const current = activeRef.current ?? list[0]?.coords;
      if (!current) return;

      const rows = [...new Set(list.map((c) => c.coords.row))].sort(
        (a, b) => a - b,
      );
      const rowIdx = rows.indexOf(current.row);
      const colsInRow = list
        .filter((c) => c.coords.row === current.row)
        .map((c) => c.coords.col)
        .sort((a, b) => a - b);
      const colIdx = colsInRow.indexOf(current.col);

      let nextRow = current.row;
      let nextCol = current.col;

      if (deltaCol !== 0) {
        const ni = colIdx + deltaCol;
        if (ni >= 0 && ni < colsInRow.length) {
          nextCol = colsInRow[ni] ?? nextCol;
        } else if (deltaCol > 0 && rowIdx < rows.length - 1) {
          const nextRowKey = rows[rowIdx + 1] ?? nextRow;
          const firstCol = list
            .filter((c) => c.coords.row === nextRowKey)
            .map((c) => c.coords.col)
            .sort((a, b) => a - b)[0];
          if (firstCol != null) {
            nextRow = nextRowKey;
            nextCol = firstCol;
          }
        } else if (deltaCol < 0 && rowIdx > 0) {
          const prevRowKey = rows[rowIdx - 1] ?? nextRow;
          const lastCols = list
            .filter((c) => c.coords.row === prevRowKey)
            .map((c) => c.coords.col)
            .sort((a, b) => a - b);
          const lastCol = lastCols[lastCols.length - 1];
          if (lastCol != null) {
            nextRow = prevRowKey;
            nextCol = lastCol;
          }
        }
      }

      if (deltaRow !== 0) {
        const ni = rowIdx + deltaRow;
        if (ni >= 0 && ni < rows.length) {
          nextRow = rows[ni] ?? nextRow;
          const cols = list
            .filter((c) => c.coords.row === nextRow)
            .map((c) => c.coords.col)
            .sort((a, b) => a - b);
          const pick =
            colIdx >= 0 && colIdx < cols.length ? cols[colIdx] : cols[0];
          if (pick != null) nextCol = pick;
        }
      }

      focusCell({ row: nextRow, col: nextCol });
    },
    [focusCell, sortedCells],
  );

  const moveTab = useCallback(
    (reverse: boolean) => {
      const list = sortedCells();
      if (list.length === 0) return;
      const current = activeRef.current;
      const idx = current
        ? list.findIndex(
            (c) =>
              c.coords.row === current.row && c.coords.col === current.col,
          )
        : -1;
      const next = reverse
        ? list[(idx - 1 + list.length) % list.length]
        : list[(idx + 1) % list.length];
      if (next) focusCell(next.coords);
    },
    [focusCell, sortedCells],
  );

  const handleTableKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (!enabled) return;
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;

      if (
        [...cellsRef.current.values()].some((c) => c.isEditing())
      ) {
        return;
      }

      if (!target.closest("[data-pf-table-nav]")) return;

      if (event.key === "Tab") {
        event.preventDefault();
        moveTab(event.shiftKey);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        moveFocus(0, 1);
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveFocus(0, -1);
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        moveFocus(1, 0);
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        moveFocus(-1, 0);
        return;
      }
      if (event.key === "Home" && event.ctrlKey) {
        event.preventDefault();
        const first = sortedCells()[0];
        if (first) focusCell(first.coords);
        return;
      }
      if (event.key === "End" && event.ctrlKey) {
        event.preventDefault();
        const list = sortedCells();
        const last = list[list.length - 1];
        if (last) focusCell(last.coords);
      }
    },
    [enabled, focusCell, moveFocus, moveTab, sortedCells],
  );

  const value = useMemo(
    () => ({
      enabled,
      register,
      focusCell,
      handleTableKeyDown,
    }),
    [enabled, register, focusCell, handleTableKeyDown],
  );

  return (
    <TableKeyboardContext.Provider value={value}>
      {children}
    </TableKeyboardContext.Provider>
  );
}

export function useTableKeyboard() {
  return useContext(TableKeyboardContext);
}

export function useRegisterTableNavCell(
  el: HTMLElement | null,
  opts: {
    row: number;
    col: number;
    editable: boolean;
    navigable: boolean;
    startEdit: () => void;
    isEditing: () => boolean;
  },
) {
  const ctx = useTableKeyboard();

  useEffect(() => {
    if (!ctx?.enabled || !opts.navigable || !el) return;
    return ctx.register({
      coords: { row: opts.row, col: opts.col },
      el,
      editable: opts.editable,
      startEdit: opts.startEdit,
      isEditing: opts.isEditing,
    });
  }, [ctx, el, opts.row, opts.col, opts.editable, opts.navigable, opts.startEdit, opts.isEditing]);
}
