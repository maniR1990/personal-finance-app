"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { useDashboardUi } from "../../providers/DashboardUiProvider";

const VITALS_DRAG_ID = "vitals-unassigned";

const DndMountedContext = createContext(false);

type VitalsHandleProps = HTMLAttributes<HTMLDivElement> & {
  ref?: (node: HTMLDivElement | null) => void;
};

const VitalsHandleContext = createContext<VitalsHandleProps | null>(null);

function GoalFundingDndInner({ children }: { children: ReactNode }) {
  const { openTransferForGoal } = useDashboardUi();
  const [dragging, setDragging] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const onDragEnd = (event: DragEndEvent) => {
    setDragging(false);
    const { active, over } = event;
    if (!over || active.id !== VITALS_DRAG_ID) return;
    const overId = String(over.id);
    if (!overId.startsWith("goal-")) return;
    const goalId = overId.slice("goal-".length);
    const goalName = String(over.data.current?.goalName ?? "Goal");
    openTransferForGoal(goalId, goalName);
  };

  return (
    <DndContext
      id="goal-funding-dnd"
      sensors={sensors}
      onDragStart={() => setDragging(true)}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDragging(false)}
    >
      <VitalsDraggable>{children}</VitalsDraggable>
      <DragOverlay>
        {dragging ? (
          <div
            style={{
              padding: "0.5rem 0.75rem",
              borderRadius: 8,
              background: "var(--pf-color-bg-surface)",
              border: "1px solid var(--pf-color-border)",
              boxShadow: "0 8px 24px rgb(0 0 0 / 12%)",
            }}
          >
            Unassigned cash
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function VitalsDraggable({ children }: { children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: VITALS_DRAG_ID,
  });

  const handleProps = useMemo<VitalsHandleProps>(
    () => ({
      ref: setNodeRef,
      style: {
        cursor: "grab",
        ...(transform
          ? { transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.6 : 1 }
          : {}),
      } as CSSProperties,
      role: "button",
      tabIndex: 0,
      "aria-label": "Drag unassigned cash onto a goal to fund it",
      ...attributes,
      ...listeners,
    }),
    [attributes, isDragging, listeners, setNodeRef, transform],
  );

  return (
    <VitalsHandleContext.Provider value={handleProps}>{children}</VitalsHandleContext.Provider>
  );
}

/** Defer @dnd-kit until after hydration — avoids aria-describedby ID mismatch on SSR. */
export function GoalFundingDndProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <DndMountedContext.Provider value={false}>{children}</DndMountedContext.Provider>
    );
  }

  return (
    <DndMountedContext.Provider value={true}>
      <GoalFundingDndInner>{children}</GoalFundingDndInner>
    </DndMountedContext.Provider>
  );
}

export function VitalsDragHandle({ children }: { children: ReactNode }) {
  const mounted = useContext(DndMountedContext);
  const handle = useContext(VitalsHandleContext);

  if (!mounted) {
    return <div style={{ cursor: "default" }}>{children}</div>;
  }

  if (!handle) return <>{children}</>;

  const { ref, ...rest } = handle;
  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  );
}

export function GoalDropTarget({
  goalId,
  goalName,
  children,
}: {
  goalId: string;
  goalName: string;
  children: ReactNode;
}) {
  const mounted = useContext(DndMountedContext);

  if (!mounted) {
    return <>{children}</>;
  }

  return <GoalDropTargetActive goalId={goalId} goalName={goalName}>
    {children}
  </GoalDropTargetActive>;
}

function GoalDropTargetActive({
  goalId,
  goalName,
  children,
}: {
  goalId: string;
  goalName: string;
  children: ReactNode;
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: `goal-${goalId}`,
    data: { goalName },
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        outline: isOver ? "2px dashed var(--pf-color-accent)" : undefined,
        outlineOffset: 4,
        borderRadius: 8,
      }}
    >
      {children}
    </div>
  );
}
