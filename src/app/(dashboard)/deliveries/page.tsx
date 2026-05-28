"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  Truck,
  MapPin,
  User,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Navigation,
  FileText,
  GripVertical,
  X,
  Package,
  Search,
  Edit2,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useCRMStore } from "@/store/crmStore";
import { Delivery, DeliveryStatus } from "@/mock/deliveries";
import { DELIVERY_PROJECT_OPTIONS } from "@/mock/delivery-projects";
import {
  DndContext,
  type DragEndEvent,
  type DragStartEvent,
  DragOverlay,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  useKanbanSensors,
  kanbanAutoScroll,
  kanbanCollision,
  kanbanDropAnimation,
  resolveDropColumnId,
} from "@/lib/kanban/kanban-dnd";

const STAGES: DeliveryStatus[] = ["READY_FOR_DISPATCH", "IN_TRANSIT", "DELIVERED", "DELAYED"];

const STAGE_LABELS: Record<DeliveryStatus, string> = {
  READY_FOR_DISPATCH: "Ready for Dispatch",
  IN_TRANSIT: "In Transit",
  DELIVERED: "Delivered",
  DELAYED: "Delayed",
};

const BORDER_COLORS: Record<DeliveryStatus, string> = {
  READY_FOR_DISPATCH: "border-slate-500",
  IN_TRANSIT: "border-primary-500",
  DELIVERED: "border-success-500",
  DELAYED: "border-danger-500",
};

const SortableDeliveryCard = ({
  delivery,
  onEdit,
  onDelete,
}: {
  delivery: Delivery;
  onEdit: (d: Delivery) => void;
  onDelete: (id: string) => void;
}) => {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({
      id: delivery.id,
      data: { type: "Delivery", delivery, columnId: delivery.status },
    });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging
      ? undefined
      : transition ?? "transform 180ms cubic-bezier(0.25, 0.8, 0.25, 1)",
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 50 : undefined,
    willChange: isDragging ? "transform" : undefined,
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="min-h-[140px] rounded-[20px] border-2 border-dashed border-primary-300/50 bg-primary-50/20 dark:bg-primary-950/10"
        aria-hidden
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      onClick={() => onEdit(delivery)}
      className="bg-white dark:bg-slate-900 rounded-[20px] border border-slate-200/80 dark:border-slate-800/80 shadow-sm overflow-hidden flex flex-col group/card hover:shadow-md hover:border-primary-500/40 dark:hover:border-primary-500/30 transition-all duration-200 relative touch-pan-y cursor-pointer"
    >
      <div
        className={cn(
          "absolute left-0 top-0 bottom-0 w-1 transition-colors",
          delivery.status === "READY_FOR_DISPATCH"
            ? "bg-slate-300 dark:bg-slate-700"
            : delivery.status === "IN_TRANSIT"
            ? "bg-primary-500"
            : delivery.status === "DELIVERED"
            ? "bg-success-500"
            : "bg-danger-500"
        )}
      />
      <div className="p-4 flex-1 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              ref={setActivatorNodeRef}
              {...listeners}
              onClick={(e) => e.stopPropagation()}
              className="shrink-0 rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 touch-none cursor-grab active:cursor-grabbing"
              aria-label="Drag delivery"
            >
              <GripVertical size={13} />
            </button>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest truncate">
              {delivery.id}
            </span>
          </div>

          {/* Action buttons (Visible on card hover) */}
          <div className="flex items-center gap-1 opacity-0 group-hover/card:opacity-100 transition-opacity duration-200">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(delivery);
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950/30 transition-colors"
              title="Edit Challan"
            >
              <Edit2 size={12} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(delivery.id);
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-950/30 transition-colors"
              title="Delete Challan"
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>

        <div>
          {delivery.project ? (
            <p className="text-[10px] font-black text-primary-600 dark:text-primary-400 uppercase tracking-wider mb-0.5 line-clamp-1">
              {delivery.project}
            </p>
          ) : null}
          <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-sm line-clamp-1">
            {delivery.client}
          </h3>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
            <MapPin size={11} className="text-primary-500 shrink-0" />
            <span className="line-clamp-2">{delivery.location}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <User size={10} /> Driver
            </p>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">
              {delivery.driver}
            </p>
          </div>
          <div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <Truck size={10} /> Vehicle
            </p>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">
              {delivery.vehicle}
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 py-2 bg-slate-50/80 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">
          <Clock size={10} />
          {delivery.time}
        </div>
      </div>
    </div>
  );
};

const DroppableStageColumn = ({
  stage,
  stageDeliveries,
  onEdit,
  onDelete,
}: {
  stage: DeliveryStatus;
  stageDeliveries: Delivery[];
  onEdit: (d: Delivery) => void;
  onDelete: (id: string) => void;
}) => {
  const { setNodeRef, isOver } = useDroppable({ id: stage, data: { type: "Stage" } });

  // Custom colors/themes for each column stage to make it incredibly polished and visible
  const COLUMN_THEMES: Record<DeliveryStatus, { bg: string; border: string; glow: string; text: string; headerBg: string }> = {
    READY_FOR_DISPATCH: {
      bg: "bg-slate-50/50 dark:bg-slate-900/30",
      border: "border-slate-200/60 dark:border-slate-800/60",
      glow: "shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]",
      text: "text-slate-800 dark:text-slate-200",
      headerBg: "bg-slate-100 dark:bg-slate-800/40 text-slate-700",
    },
    IN_TRANSIT: {
      bg: "bg-primary-50/10 dark:bg-primary-950/5",
      border: "border-primary-100/50 dark:border-primary-900/30",
      glow: "shadow-[inset_0_1px_2px_rgba(var(--color-primary-500),0.02)]",
      text: "text-primary-800 dark:text-primary-200",
      headerBg: "bg-primary-50 dark:bg-primary-950/20 text-primary-700",
    },
    DELIVERED: {
      bg: "bg-success-50/10 dark:bg-success-950/5",
      border: "border-success-100/50 dark:border-success-900/30",
      glow: "shadow-[inset_0_1px_2px_rgba(var(--color-success-500),0.02)]",
      text: "text-success-800 dark:text-success-200",
      headerBg: "bg-success-50 dark:bg-success-950/20 text-success-700",
    },
    DELAYED: {
      bg: "bg-danger-50/10 dark:bg-danger-950/5",
      border: "border-danger-100/50 dark:border-danger-900/30",
      glow: "shadow-[inset_0_1px_2px_rgba(var(--color-danger-500),0.02)]",
      text: "text-danger-800 dark:text-danger-200",
      headerBg: "bg-danger-50 dark:bg-danger-950/20 text-danger-700",
    },
  };

  const theme = COLUMN_THEMES[stage];

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "w-[min(100%,20rem)] sm:w-80 flex flex-col gap-4 shrink-0 snap-start p-5 rounded-[28px] border transition-all duration-300 touch-pan-y backdrop-blur-sm",
        isOver
          ? "bg-primary-50/60 border-primary-300 dark:bg-primary-950/15 dark:border-primary-700 shadow-md scale-[1.01]"
          : cn(theme.bg, theme.border, theme.glow)
      )}
    >
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "w-2.5 h-2.5 rounded-full shadow-sm animate-pulse",
              BORDER_COLORS[stage].replace("border-", "bg-")
            )}
          />
          <h3 className={cn("font-black text-sm tracking-tight", theme.text)}>
            {STAGE_LABELS[stage]}
          </h3>
        </div>
        <span className="bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-black px-2.5 py-0.5 rounded-xl border border-slate-200/60 dark:border-slate-800/80 shadow-sm">
          {stageDeliveries.length}
        </span>
      </div>

      <div className="flex flex-col gap-3 min-h-[150px] overflow-y-auto max-h-[60vh] pr-1.5 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
        <SortableContext id={stage} items={stageDeliveries.map((d) => d.id)} strategy={verticalListSortingStrategy}>
          {stageDeliveries.map((delivery) => (
            <SortableDeliveryCard
              key={delivery.id}
              delivery={delivery}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};

export default function DeliveriesPage() {
  const { deliveries, addDelivery, updateDelivery, deleteDelivery } = useCRMStore();
  const [query, setQuery] = useState("");
  const [activeDragDelivery, setActiveDragDelivery] = useState<Delivery | null>(null);
  const [confirmMove, setConfirmMove] = useState<{ delivery: Delivery; targetStatus: DeliveryStatus } | null>(null);
  
  // Unified Modal state (refactored to drawer)
  const [activeModalMode, setActiveModalMode] = useState<"CREATE" | "EDIT" | null>(null);
  const [editingDelivery, setEditingDelivery] = useState<Delivery | null>(null);
  
  // Delete Confirmation state
  const [deletingDeliveryId, setDeletingDeliveryId] = useState<string | null>(null);

  // Form Fields
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [formClient, setFormClient] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [formDriver, setFormDriver] = useState("");
  const [formVehicle, setFormVehicle] = useState("");
  const [formStatus, setFormStatus] = useState<DeliveryStatus>("READY_FOR_DISPATCH");

  const sensors = useKanbanSensors();

  const filtered = useMemo(() => {
    if (!query.trim()) return deliveries;
    const t = query.toLowerCase();
    return deliveries.filter(
      (d) =>
        d.id.toLowerCase().includes(t) ||
        d.client.toLowerCase().includes(t) ||
        d.project?.toLowerCase().includes(t) ||
        d.location.toLowerCase().includes(t) ||
        d.driver.toLowerCase().includes(t),
    );
  }, [deliveries, query]);

  // Handle Edit/Pre-populate form
  useEffect(() => {
    if (editingDelivery) {
      const opt = DELIVERY_PROJECT_OPTIONS.find((p) => p.project === editingDelivery.project);
      setSelectedProjectId(opt ? opt.id : "");
      setFormClient(editingDelivery.client);
      setFormLocation(editingDelivery.location);
      setFormDriver(editingDelivery.driver);
      setFormVehicle(editingDelivery.vehicle);
      setFormStatus(editingDelivery.status);
    } else {
      resetForm();
    }
  }, [editingDelivery]);

  const handleProjectSelect = (projectId: string) => {
    setSelectedProjectId(projectId);
    const opt = DELIVERY_PROJECT_OPTIONS.find((p) => p.id === projectId);
    if (!opt) return;
    setFormClient(opt.client);
    setFormLocation(opt.location);
    setFormDriver(opt.driver);
    setFormVehicle(opt.vehicle);
  };

  const resetForm = () => {
    setSelectedProjectId("");
    setFormClient("");
    setFormLocation("");
    setFormDriver("");
    setFormVehicle("");
    setFormStatus("READY_FOR_DISPATCH");
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formClient.trim() || !formLocation.trim()) return;

    if (activeModalMode === "EDIT" && editingDelivery) {
      const updated: Delivery = {
        ...editingDelivery,
        client: formClient.trim(),
        location: formLocation.trim(),
        driver: formDriver.trim() || "Unassigned",
        vehicle: formVehicle.trim() || "TBD",
        status: formStatus,
      };
      updateDelivery(updated);
      setActiveModalMode(null);
      setEditingDelivery(null);
      resetForm();
    } else if (activeModalMode === "CREATE") {
      const opt = DELIVERY_PROJECT_OPTIONS.find((p) => p.id === selectedProjectId);
      const maxNum = Math.max(100, ...deliveries.map((d) => parseInt(d.id.replace("DC-", ""), 10) || 0));

      const newDelivery: Delivery = {
        id: `DC-${maxNum + 1}`,
        jobId: opt?.workOrderId,
        project: opt?.project,
        client: formClient.trim(),
        location: formLocation.trim(),
        driver: formDriver.trim() || "Unassigned",
        vehicle: formVehicle.trim() || "TBD",
        status: "READY_FOR_DISPATCH",
        time: "Just now",
      };

      addDelivery(newDelivery);
      setActiveModalMode(null);
      resetForm();
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const d = deliveries.find((x) => x.id === String(event.active.id));
    if (d) setActiveDragDelivery(d);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragDelivery(null);
    if (!over) return;

    const target = resolveDropColumnId(
      String(over.id),
      STAGES,
      deliveries.map((d) => ({ id: d.id, columnId: d.status })),
    );
    if (!target) return;

    const item = deliveries.find((d) => d.id === String(active.id));
    if (item && item.status !== target) {
      setConfirmMove({ delivery: item, targetStatus: target });
    }
  };

  const confirmStatusMove = () => {
    if (!confirmMove) return;
    updateDelivery({ ...confirmMove.delivery, status: confirmMove.targetStatus });
    setConfirmMove(null);
  };

  const todayDispatchCount = deliveries.filter(
    (d) => d.status === "READY_FOR_DISPATCH" || d.status === "IN_TRANSIT",
  ).length;
  const inTransitCount = deliveries.filter((d) => d.status === "IN_TRANSIT").length;
  const deliveredCount = deliveries.filter((d) => d.status === "DELIVERED").length;
  const delayedCount = deliveries.filter((d) => d.status === "DELAYED").length;

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full relative min-h-screen pb-12">
      <div className="absolute inset-0 bg-slate-50/50 -z-10 dark:bg-slate-950" />
      <div className="absolute top-0 inset-x-0 h-[400px] bg-gradient-to-b from-primary-50/50 via-slate-50/20 to-transparent -z-10 dark:from-primary-950/20" />

      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl p-6 rounded-3xl border border-white dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-primary-50 border border-primary-100/50 mb-2">
            <Truck size={14} className="text-primary-600" />
            <span className="text-[11px] font-bold text-primary-700 uppercase tracking-wider">Logistics</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Dispatch & Logistics
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-base">
            Drag challans between columns to update dispatch status — same as production board.
          </p>
        </div>
        <Button
          onClick={() => setActiveModalMode("CREATE")}
          className="h-12 rounded-xl gap-2 font-bold bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white border-0 shadow-lg shadow-primary-500/20 transition-all duration-300 hover:-translate-y-0.5"
        >
          <Plus size={18} />
          Create Delivery Challan
        </Button>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Dispatch", value: todayDispatchCount, icon: Truck },
          { label: "In Transit", value: inTransitCount, icon: Navigation },
          { label: "Delivered", value: deliveredCount, icon: CheckCircle2 },
          { label: "Delayed", value: delayedCount, icon: AlertCircle },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</span>
              <stat.icon size={16} className="text-primary-500" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-[32px] border border-white dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search challan, client, project..."
              className="pl-11 h-11 rounded-xl"
            />
          </div>
        </div>

        <div className="p-4 sm:p-6 overflow-x-auto overscroll-x-contain">
          <DndContext
            sensors={sensors}
            collisionDetection={kanbanCollision}
            autoScroll={kanbanAutoScroll}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={() => setActiveDragDelivery(null)}
          >
            <div className="flex gap-4 sm:gap-6 min-w-max pb-4 snap-x snap-mandatory sm:snap-none">
              {STAGES.map((stage) => (
                <DroppableStageColumn
                  key={stage}
                  stage={stage}
                  stageDeliveries={filtered.filter((d) => d.status === stage)}
                  onEdit={(d) => {
                    setEditingDelivery(d);
                    setActiveModalMode("EDIT");
                  }}
                  onDelete={(id) => setDeletingDeliveryId(id)}
                />
              ))}
            </div>

            <DragOverlay dropAnimation={kanbanDropAnimation}>
              {activeDragDelivery ? (
                <div className="w-[min(100vw-2rem,20rem)] shadow-2xl pointer-events-none scale-[1.03] will-change-transform">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden">
                    <div className="p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <GripVertical size={14} className="text-slate-400 shrink-0" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase">{activeDragDelivery.id}</span>
                      </div>
                      {activeDragDelivery.project ? (
                        <p className="text-[10px] font-bold text-primary-600">{activeDragDelivery.project}</p>
                      ) : null}
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">{activeDragDelivery.client}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2">{activeDragDelivery.location}</p>
                      <div className="flex gap-3 text-[10px] text-slate-500 pt-1 border-t border-slate-100">
                        <span>{activeDragDelivery.driver}</span>
                        <span>·</span>
                        <span>{activeDragDelivery.vehicle}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      </div>

      {/* Status move confirmation */}
      <AnimatePresence>
        {confirmMove && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="bg-white dark:bg-slate-900 rounded-[28px] border shadow-2xl p-8 max-w-md w-full space-y-6"
            >
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center">
                  <Truck size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">Move delivery?</h3>
                  <p className="text-xs text-slate-500 font-mono">{confirmMove.delivery.id}</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Move <strong className="text-slate-900 dark:text-white">{confirmMove.delivery.client}</strong> from{" "}
                <span className="font-bold">{STAGE_LABELS[confirmMove.delivery.status]}</span> to{" "}
                <span className="font-bold text-primary-600">{STAGE_LABELS[confirmMove.targetStatus]}</span>?
              </p>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1 h-12 rounded-xl font-bold" onClick={() => setConfirmMove(null)}>
                  Cancel
                </Button>
                <Button className="flex-1 h-12 rounded-xl font-bold border-0 bg-primary-600 hover:bg-primary-700 text-white shadow-md shadow-primary-500/20 transition-all duration-200" onClick={confirmStatusMove}>
                  Confirm
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Unified Create / Edit challan drawer */}
      <AnimatePresence>
        {activeModalMode && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setActiveModalMode(null);
                setEditingDelivery(null);
                resetForm();
              }}
              className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[100]"
            />
            <motion.form
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              onSubmit={handleFormSubmit}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl z-[100] border-l border-slate-100 dark:border-slate-800 flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {activeModalMode === "EDIT" ? "Edit Delivery Challan" : "New Delivery Challan"}
                  </h3>
                  <p className="text-sm text-slate-500 mt-0.5">
                    {activeModalMode === "EDIT" ? `Updating ${editingDelivery?.id}` : "Select a project to auto-fill details"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModalMode(null);
                    setEditingDelivery(null);
                    resetForm();
                  }}
                  className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">Project *</span>
                  <select
                    required
                    disabled={activeModalMode === "EDIT"}
                    value={selectedProjectId}
                    onChange={(e) => handleProjectSelect(e.target.value)}
                    className="h-12 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary-500/20 disabled:bg-slate-100 dark:disabled:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="">-- Select project --</option>
                    {DELIVERY_PROJECT_OPTIONS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.project} ({p.client})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">Client *</span>
                  <Input
                    value={formClient}
                    onChange={(e) => setFormClient(e.target.value)}
                    required
                    readOnly={activeModalMode === "EDIT"}
                    className="h-11 rounded-xl dark:bg-slate-950 dark:text-slate-100 border-slate-200 dark:border-slate-800 focus-visible:ring-primary-500/20 read-only:bg-slate-100 dark:read-only:bg-slate-900"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">Delivery location *</span>
                  <Input
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    required
                    className="h-11 rounded-xl dark:bg-slate-950 dark:text-slate-100 border-slate-200 dark:border-slate-800 focus-visible:ring-primary-500/20"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">Driver</span>
                    <Input
                      value={formDriver}
                      onChange={(e) => setFormDriver(e.target.value)}
                      className="h-11 rounded-xl dark:bg-slate-950 dark:text-slate-100 border-slate-200 dark:border-slate-800 focus-visible:ring-primary-500/20"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">Vehicle</span>
                    <Input
                      value={formVehicle}
                      onChange={(e) => setFormVehicle(e.target.value)}
                      className="h-11 rounded-xl dark:bg-slate-950 dark:text-slate-100 border-slate-200 dark:border-slate-800 focus-visible:ring-primary-500/20"
                    />
                  </label>
                </div>

                {activeModalMode === "EDIT" && (
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">Dispatch Status</span>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as DeliveryStatus)}
                      className="h-12 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary-500/20 dark:text-slate-100"
                    >
                      {STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {STAGE_LABELS[stage]}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex gap-3 bg-slate-50/50 dark:bg-slate-900/50">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 h-12 rounded-xl font-bold border-slate-200 dark:border-slate-800"
                  onClick={() => {
                    setActiveModalMode(null);
                    setEditingDelivery(null);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 h-12 rounded-xl font-bold gap-2 border-0 bg-gradient-to-r from-primary-600 to-secondary-600 text-white shadow-md active:scale-95 transition-all"
                >
                  <Package size={16} />
                  {activeModalMode === "EDIT" ? "Save Changes" : "Add to Board"}
                </Button>
              </div>
            </motion.form>
          </>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Alert Dialog */}
      <AnimatePresence>
        {deletingDeliveryId && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-2xl p-8 max-w-md w-full space-y-6"
            >
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-100 dark:border-rose-900/30">
                  <AlertTriangle size={22} className="stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">Delete Delivery Challan?</h3>
                  <p className="text-xs text-slate-400 font-mono">{deletingDeliveryId}</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Are you sure you want to delete delivery challan <strong className="text-slate-900 dark:text-white">{deletingDeliveryId}</strong>? This action is permanent and cannot be undone.
              </p>
              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  className="flex-1 h-12 rounded-xl font-bold border-slate-200 dark:border-slate-800"
                  onClick={() => setDeletingDeliveryId(null)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 h-12 rounded-xl font-bold border-0 bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-500/20 active:scale-95 transition-all"
                  onClick={() => {
                    deleteDelivery(deletingDeliveryId);
                    setDeletingDeliveryId(null);
                  }}
                >
                  Yes, Delete
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
