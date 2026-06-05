"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { ReactNode } from "react";
import { TableBody } from "./TableBody";
import { TableSortableActiveProvider } from "./TableSortableContext";

export type TableSortableBodyProps = {
  /** Stable row ids in display order */
  itemIds: readonly string[];
  onReorder: (orderedIds: readonly string[]) => void;
  children: ReactNode;
  className?: string;
};

/** Drop-in `<tbody>` wrapper — drag rows by the grip in {@link TableRow} when `sortableId` is set. */
export function TableSortableBody({
  itemIds,
  onReorder,
  children,
  className,
}: TableSortableBodyProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over == null || active.id === over.id) return;
    const oldIndex = itemIds.indexOf(String(active.id));
    const newIndex = itemIds.indexOf(String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    onReorder(arrayMove([...itemIds], oldIndex, newIndex));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={[...itemIds]} strategy={verticalListSortingStrategy}>
        <TableSortableActiveProvider>
          <TableBody className={className}>{children}</TableBody>
        </TableSortableActiveProvider>
      </SortableContext>
    </DndContext>
  );
}
