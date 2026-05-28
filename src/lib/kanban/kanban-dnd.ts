import {
  type DragEndEvent,
  type DropAnimation,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  defaultDropAnimationSideEffects,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";

/** Mobile-friendly sensors: short hold on touch, small move on pointer. */
export function useKanbanSensors() {
  return useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 120, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
}

export const kanbanCollision = closestCorners;

export const kanbanDropAnimation: DropAnimation = {
  duration: 160,
  easing: "cubic-bezier(0.25, 0.8, 0.25, 1)",
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: { opacity: "0.35" },
      dragOverlay: { opacity: "0.92" },
    },
  }),
};

/** Horizontal board scroll while dragging near edges. */
export const kanbanAutoScroll = {
  threshold: { x: 0.12, y: 0.2 },
  acceleration: 12,
  interval: 5,
};

/** Resolve target column when dropping on a column or on another card. */
export function resolveDropColumnId<T extends string>(
  overId: string | number,
  columnIds: readonly T[],
  items: { id: string; columnId: T }[],
): T | null {
  const id = String(overId);
  if (columnIds.includes(id as T)) return id as T;
  const card = items.find((i) => i.id === id);
  return card?.columnId ?? null;
}

export function createDragEndHandler<T extends string>(opts: {
  columnIds: readonly T[];
  items: { id: string; columnId: T }[];
  onMove: (itemId: string, targetColumn: T) => void;
}) {
  return (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const target = resolveDropColumnId(String(over.id), opts.columnIds, opts.items);
    if (!target) return;

    const activeItem = opts.items.find((i) => i.id === String(active.id));
    if (!activeItem || activeItem.columnId === target) return;

    opts.onMove(String(active.id), target);
  };
}
