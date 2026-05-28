"use client";
import { THEME_COLORS } from "@/constants/theme";


import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Hammer, Clock, CheckCircle2, AlertCircle, TrendingUp,
  Plus, Settings, FileText, Truck, Package, Layers, ClipboardList,
  Search, ArrowRight, Activity, Zap, X, GripVertical, Trash2, Edit2,
  Receipt
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
  LineChart, Line, PieChart, Pie, Cell
} from "recharts";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FabricationJob, JobStage, JobPriority, PRODUCTION_MONTHLY_DATA, MATERIAL_USAGE_TRENDS } from "@/mock/production";
import {
  getRequiredMaterialsForProject,
  isMaterialIssuedOrLater,
} from "@/mock/production-materials";

import { useCRMStore } from "@/store/crmStore";

import {
  DndContext,
  type DragEndEvent,
  type DragStartEvent,
  useDroppable,
  DragOverlay,
} from "@dnd-kit/core";
import {
  useKanbanSensors,
  kanbanAutoScroll,
  kanbanCollision,
  kanbanDropAnimation,
  resolveDropColumnId,
} from "@/lib/kanban/kanban-dnd";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const STAGES: JobStage[] = [
  "Pending", "Material Issued", "In Progress", "Welding",
  "Painting", "Quality Check", "Completed", "Ready for Dispatch"
];

const DUMMY_CLIENTS = [
  { id: "C1", name: "Metro Fabrication Ltd.", defaultProject: "Industrial Conveyor Belt" },
  { id: "C2", name: "Nimbus Logistics", defaultProject: "Warehouse Racking System" },
  { id: "C3", name: "Apex Construction", defaultProject: "Structural Steel Frame" },
  { id: "C4", name: "Zenith Automotive", defaultProject: "Assembly Line Structure" }
];

const DUMMY_TEAMS = [
  "Alpha Welding Crew",
  "Beta Fabrication Team",
  "Gamma Quality Check",
  "Delta Assembly Unit"
];

const COLORS: Record<string, string> = {
  "Pending": "bg-slate-100 text-slate-700 border-slate-200",
  "Material Issued": "bg-secondary-50 text-secondary-700 border-secondary-200",
  "In Progress": "bg-primary-50 text-primary-700 border-primary-200",
  "Welding": "bg-orange-50 text-orange-700 border-orange-200",
  "Painting": "bg-pink-50 text-pink-700 border-pink-200",
  "Quality Check": "bg-purple-50 text-purple-700 border-purple-200",
  "Completed": "bg-success-50 text-success-700 border-success-200",
  "Ready for Dispatch": "bg-teal-50 text-teal-700 border-teal-200"
};

function JobMaterialsBlock({ job }: { job: FabricationJob }) {
  const assigned = job.assignedMaterials ?? [];
  const isPending = job.stage === "Pending";
  const showAssigned = isMaterialIssuedOrLater(job.stage);

  // Pending: BOM preview only
  if (isPending) {
    const required =
      job.requiredMaterials?.length
        ? job.requiredMaterials
        : getRequiredMaterialsForProject(job.project);
    if (!required.length) return null;

    return (
      <div className="mb-3">
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1">
          <Package size={10} />
          Required Materials
        </p>
        <div className="flex flex-wrap gap-1">
          {required.slice(0, 3).map((rm, idx) => (
            <span
              key={`${rm.name}-${idx}`}
              className="text-[9px] font-semibold text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 truncate max-w-[140px]"
            >
              {rm.name}{" "}
              <span className="text-slate-400">
                ({rm.quantity}
                {rm.unit})
              </span>
            </span>
          ))}
          {required.length > 3 ? (
            <span className="text-[9px] font-semibold text-slate-500 bg-slate-50 dark:bg-slate-800/50 px-1.5 py-0.5 rounded border border-dashed border-slate-200 dark:border-slate-700">
              +{required.length - 3} more
            </span>
          ) : null}
        </div>
      </div>
    );
  }

  // Material Issued and later: assigned only (never required)
  if (!showAssigned || assigned.length === 0) return null;

  return (
    <div className="mb-3">
      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1">
        <CheckCircle2 size={10} className="text-success-500" />
        Assigned Materials
      </p>
      <div className="flex flex-wrap gap-1">
        {assigned.slice(0, 3).map((rm, idx) => (
          <span
            key={`${rm.name}-${idx}`}
            className="text-[9px] font-semibold text-success-800 bg-success-50 border-success-200 dark:bg-success-950/30 dark:text-success-300 dark:border-success-800 px-1.5 py-0.5 rounded truncate max-w-[140px]"
          >
            ✓ {rm.name}{" "}
            <span className="text-success-600/80">
              ({rm.quantity}
              {rm.unit})
            </span>
          </span>
        ))}
        {assigned.length > 3 ? (
          <span className="text-[9px] font-semibold text-slate-500 bg-slate-50 dark:bg-slate-800/50 px-1.5 py-0.5 rounded border border-dashed border-slate-200 dark:border-slate-700">
            +{assigned.length - 3} more
          </span>
        ) : null}
      </div>
    </div>
  );
}

const BORDER_COLORS: Record<string, string> = {
  "Pending": "border-slate-500",
  "Material Issued": "border-secondary-500",
  "In Progress": "border-primary-500",
  "Welding": "border-orange-500",
  "Painting": "border-pink-500",
  "Quality Check": "border-purple-500",
  "Completed": "border-success-500",
  "Ready for Dispatch": "border-teal-500"
};

// -----------------------------------------------------------------------------
// Sortable card component for fabrication jobs
// -----------------------------------------------------------------------------
interface SortableJobCardProps {
  job: FabricationJob;
  onEdit: (job: FabricationJob) => void;
  onDelete: (id: string) => void;
}

const SortableJobCard = ({ job, onEdit, onDelete }: SortableJobCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: job.id, data: { type: "Job", job, columnId: job.stage } });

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
        className="min-h-[100px] rounded-2xl border-2 border-dashed border-secondary-300/50 bg-secondary-50/30 dark:bg-secondary-950/15"
        aria-hidden
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={cn(
        "bg-white dark:bg-slate-900 p-4 rounded-2xl border shadow-sm group hover:shadow-md transition-[box-shadow,border-color] relative touch-pan-y",
        job.delayDays > 0 ? "border-danger-200 shadow-danger-100/50" : "border-slate-200 dark:border-slate-700"
      )}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-1.5 min-w-0 mr-4">
          <button
            type="button"
            ref={setActivatorNodeRef}
            {...listeners}
            className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 touch-none cursor-grab active:cursor-grabbing"
            aria-label="Drag to move job"
          >
            <GripVertical size={14} />
          </button>
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest truncate">{job.id}</span>
          <span className="text-slate-200 dark:text-slate-700 font-extralight text-xs">|</span>
          <Link
            href={`/invoices?query=INV-2026-${job.id.split("-").pop()}`}
            className="inline-flex items-center gap-0.5 text-[9px] font-black text-primary-700 hover:text-primary-800 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/40 hover:bg-primary-100 px-1.5 py-0.5 rounded border border-primary-200/50 dark:border-primary-900/50 shadow-sm transition-all cursor-pointer"
          >
            <Receipt size={10} className="text-primary-500" />
            INV-{job.id.split("-").pop()}
          </Link>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all absolute top-3 right-3 bg-white dark:bg-slate-900 pl-2 rounded">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(job); }}
            className="p-1 text-slate-400 hover:text-secondary-600 hover:bg-slate-50 dark:hover:bg-slate-800 rounded transition-all"
            title="Edit Stage & Progress"
          >
            <Edit2 size={13} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(job.id); }}
            className="p-1 text-slate-400 hover:text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-900/50 rounded transition-all"
            title="Delete Job"
          >
            <Trash2 size={13} />
          </button>
        </div>
        {job.delayDays > 0 ? (
          <span className="bg-danger-50 text-danger-600 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 mr-8 shrink-0">
            <AlertCircle size={10} /> {job.delayDays}d Delay
          </span>
        ) : (
          <span className={cn(
            "text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider mr-8 shrink-0",
            job.priority === "Critical" ? "bg-rose-100 text-rose-700" :
              job.priority === "High" ? "bg-orange-100 text-orange-700" :
                "bg-slate-100 text-slate-600"
          )}>
            {job.priority}
          </span>
        )}
      </div>
      <h4 onClick={() => onEdit(job)} className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-1 group-hover:text-secondary-600 transition-colors line-clamp-1 cursor-pointer">{job.project}</h4>
      <p className="text-xs text-slate-500 mb-3">{job.client}</p>

      <JobMaterialsBlock job={job} />

      <div className="space-y-3">
        {/* Progress */}
        <div>
          <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase mb-1">
            <span>Progress</span>
            <span>{job.progress}%</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className={cn("h-full rounded-full", BORDER_COLORS[job.stage].replace("border-", "bg-"))} style={{ width: `${job.progress}%` }} />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="h-6 w-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500 shrink-0">
              {job.team.charAt(0)}
            </div>
            <span className="text-[10px] font-semibold text-slate-500 truncate">{job.team}</span>
          </div>
          <span className="text-[10px] text-slate-400 flex items-center gap-1 shrink-0">
            <Clock size={10} /> {new Date(job.deliveryDate).toLocaleDateString("en-IN", { day: 'numeric', month: 'short' })}
          </span>
        </div>
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// Droppable column container for job stages
// -----------------------------------------------------------------------------
const DroppableStageColumn = ({
  stage,
  stageJobs,
  onEdit,
  onDelete
}: {
  stage: JobStage;
  stageJobs: FabricationJob[];
  onEdit: (job: FabricationJob) => void;
  onDelete: (id: string) => void;
}) => {
  const { setNodeRef } = useDroppable({ id: stage, data: { type: "Stage" } });

  return (
    <div
      ref={setNodeRef}
      className="w-[min(100%,20rem)] sm:w-80 flex flex-col gap-4 shrink-0 snap-start bg-slate-50/40 dark:bg-slate-900/30 p-4 rounded-3xl border border-slate-100/80 dark:border-slate-800/80 touch-pan-y"
    >
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <div className={cn("w-3 h-3 rounded-full shadow-sm", BORDER_COLORS[stage].replace("border-", "bg-"))} />
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm tracking-tight">{stage}</h3>
        </div>
        <span className="bg-white dark:bg-slate-800 text-slate-500 text-xs font-bold px-2 py-0.5 rounded-lg border border-slate-200/60 shadow-sm">
          {stageJobs.length}
        </span>
      </div>

      <div className="flex flex-col gap-3 min-h-[120px]">
        <SortableContext
          id={stage}
          items={stageJobs.map(j => j.id)}
          strategy={verticalListSortingStrategy}
        >
          {stageJobs.map(job => (
            <SortableJobCard key={job.id} job={job} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};

export default function ProductionPage() {
  const { jobs, addJob, updateJob, deleteJob, materials, stockMovements, issueMaterial, logWaste } = useCRMStore();
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("query");
      if (q) {
        setQuery(q);
      }
    }
  }, []);

  // Update Drawer State
  const [activeJob, setActiveJob] = useState<FabricationJob | null>(null);
  const [formStage, setFormStage] = useState<JobStage>("Pending");
  const [formProgress, setFormProgress] = useState(0);

  // Material Issue State in Drawer
  const [selectedMaterialName, setSelectedMaterialName] = useState("");
  const [issueQuantity, setIssueQuantity] = useState<number>(0);

  // Waste Logging State in Drawer
  const [wasteMaterialName, setWasteMaterialName] = useState("");
  const [wasteQuantity, setWasteQuantity] = useState<number>(0);
  const [wasteReason, setWasteReason] = useState("Cutting Loss");
  const [wasteError, setWasteError] = useState("");

  // General Shop Floor Waste Logging States
  const [genMaterialName, setGenMaterialName] = useState("");
  const [genQuantity, setGenQuantity] = useState<number>(0);
  const [genReason, setGenReason] = useState("Cutting Loss");
  const [genWorkOrderId, setGenWorkOrderId] = useState("");
  const [genError, setGenError] = useState("");

  const genIssuedMaterials = useMemo(() => {
    if (!genWorkOrderId || genWorkOrderId === "general") return [];
    const uniqueNames = new Set<string>();
    stockMovements
      .filter(s => s.workOrder === genWorkOrderId && s.type === "issue")
      .forEach(s => uniqueNames.add(s.material));
    return Array.from(uniqueNames);
  }, [genWorkOrderId, stockMovements]);

  const selectedMaterial = useMemo(() => {
    return materials.find(m => m.name === selectedMaterialName);
  }, [selectedMaterialName, materials]);

  const handleIssueMaterial = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!activeJob || !selectedMaterialName || issueQuantity <= 0) return;

    issueMaterial(selectedMaterialName, issueQuantity, activeJob.id);

    // Reset fields
    setSelectedMaterialName("");
    setIssueQuantity(0);
  };

  const issuedMaterialsForJob = useMemo(() => {
    if (!activeJob) return [];
    // Get unique materials from stock movements issued to this job
    const uniqueNames = new Set<string>();
    stockMovements
      .filter(s => s.workOrder === activeJob.id && s.type === "issue")
      .forEach(s => uniqueNames.add(s.material));
    return Array.from(uniqueNames);
  }, [activeJob, stockMovements]);

  const handleLogWaste = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!activeJob || !wasteMaterialName || wasteQuantity <= 0) return;

    // Validate that waste doesn't exceed total issued material for this Work Order
    const totalIssued = stockMovements
      .filter(s => s.workOrder === activeJob.id && s.type === "issue" && s.material.toLowerCase() === wasteMaterialName.toLowerCase())
      .reduce((sum, s) => sum + s.quantity, 0);

    const totalScrapped = stockMovements
      .filter(s => s.workOrder === activeJob.id && s.type === "scrap" && s.material.toLowerCase() === wasteMaterialName.toLowerCase())
      .reduce((sum, s) => sum + s.quantity, 0);

    const availableToScrap = totalIssued - totalScrapped;

    if (wasteQuantity > availableToScrap) {
      setWasteError(`Limit exceeded (${availableToScrap} ${materials.find(m => m.name === wasteMaterialName)?.unit || ""} remaining)`);
      return;
    }

    setWasteError("");
    logWaste(wasteMaterialName, wasteQuantity, activeJob.id, wasteReason);

    // Reset fields
    setWasteMaterialName("");
    setWasteQuantity(0);
    setWasteReason("Cutting Loss");
  };

  const handleLogGeneralWaste = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!genMaterialName || genQuantity <= 0) return;

    const material = materials.find(m => m.name === genMaterialName);
    if (!material) return;

    const hasWorkOrder = genWorkOrderId && genWorkOrderId !== "general";

    if (hasWorkOrder) {
      // Validate that waste doesn't exceed total issued material for this Work Order
      const totalIssued = stockMovements
        .filter(s => s.workOrder === genWorkOrderId && s.type === "issue" && s.material.toLowerCase() === genMaterialName.toLowerCase())
        .reduce((sum, s) => sum + s.quantity, 0);

      const totalScrapped = stockMovements
        .filter(s => s.workOrder === genWorkOrderId && s.type === "scrap" && s.material.toLowerCase() === genMaterialName.toLowerCase())
        .reduce((sum, s) => sum + s.quantity, 0);

      const availableToScrap = totalIssued - totalScrapped;

      if (genQuantity > availableToScrap) {
        setGenError(`Limit exceeded for this Job (${availableToScrap} ${material.unit} remaining)`);
        return;
      }
    } else {
      // Validate warehouse stock limit
      if (genQuantity > material.quantity) {
        setGenError(`Insufficient warehouse stock (Only ${material.quantity} ${material.unit} in stock)`);
        return;
      }
    }

    setGenError("");
    logWaste(genMaterialName, genQuantity, hasWorkOrder ? genWorkOrderId : undefined, genReason);

    // Reset fields
    setGenMaterialName("");
    setGenQuantity(0);
    setGenReason("Cutting Loss");
    setGenWorkOrderId("");
  };

  // Waste Analytics Memos
  const totalScrap = useMemo(() => {
    return stockMovements
      .filter(s => s.type === "scrap")
      .reduce((acc, s) => acc + s.quantity, 0);
  }, [stockMovements]);

  const totalIssued = useMemo(() => {
    return stockMovements
      .filter(s => s.type === "issue")
      .reduce((acc, s) => acc + s.quantity, 0);
  }, [stockMovements]);

  const scrapRate = useMemo(() => {
    return totalIssued > 0 ? ((totalScrap / totalIssued) * 100).toFixed(1) : "0.0";
  }, [totalScrap, totalIssued]);

  const estimatedScrapCost = useMemo(() => {
    return stockMovements
      .filter(s => s.type === "scrap")
      .reduce((sum, s) => {
        const mat = materials.find(m => m.name.toLowerCase() === s.material.toLowerCase());
        const price = mat ? mat.price : 100;
        return sum + (s.quantity * price);
      }, 0);
  }, [stockMovements, materials]);

  const scrapByCategoryData = useMemo(() => {
    const categoryMap: Record<string, number> = {};
    stockMovements
      .filter(s => s.type === "scrap")
      .forEach(s => {
        const mat = materials.find(m => m.name.toLowerCase() === s.material.toLowerCase());
        const cat = mat ? mat.category : "Uncategorized";
        categoryMap[cat] = (categoryMap[cat] || 0) + s.quantity;
      });
    return Object.entries(categoryMap)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value > 0);
  }, [stockMovements, materials]);

  const scrapByReasonData = useMemo(() => {
    const reasonMap: Record<string, number> = {};
    stockMovements
      .filter(s => s.type === "scrap")
      .forEach(s => {
        const reason = s.reason || "Cutting Loss";
        reasonMap[reason] = (reasonMap[reason] || 0) + s.quantity;
      });
    return Object.entries(reasonMap)
      .map(([reason, qty]) => ({ reason, qty }))
      .filter(item => item.qty > 0);
  }, [stockMovements]);

  const recentScrapMovements = useMemo(() => {
    return stockMovements
      .filter(s => s.type === "scrap")
      .slice(0, 5); // Latest 5 scrap movements
  }, [stockMovements]);

  const handleToggleMaterial = (materialName: string, quantity: number, unit: string) => {
    if (!activeJob) return;

    // Check if already issued
    const alreadyIssued = stockMovements.some(
      s => s.workOrder === activeJob.id && s.material.toLowerCase() === materialName.toLowerCase()
    ) || (activeJob.assignedMaterials && activeJob.assignedMaterials.some(am => am.name.toLowerCase() === materialName.toLowerCase()));

    if (alreadyIssued) return;

    // Issue the material
    issueMaterial(materialName, quantity, activeJob.id);

    // Also update the job's assignedMaterials in the UI
    const updatedAssigned = [...(activeJob.assignedMaterials || [])];
    if (!updatedAssigned.some(am => am.name.toLowerCase() === materialName.toLowerCase())) {
      updatedAssigned.push({ name: materialName, quantity, unit });
    }

    const nextJob = {
      ...activeJob,
      assignedMaterials: updatedAssigned,
      materialConsumption: Math.min(100, Math.round((updatedAssigned.length / (activeJob.requiredMaterials?.length || getRequiredMaterialsForProject(activeJob.project).length || 1)) * 100))
    };

    // Update state & store
    setActiveJob(nextJob);
    updateJob(nextJob);
  };

  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [activeDragJob, setActiveDragJob] = useState<FabricationJob | null>(null);
  const [confirmMove, setConfirmMove] = useState<{ job: FabricationJob; targetStage: JobStage; targetProgress?: number } | null>(null);

  const sensors = useKanbanSensors();

  const handleDragStart = (event: DragStartEvent) => {
    const job = jobs.find((j) => j.id === String(event.active.id));
    if (job) setActiveDragJob(job);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragJob(null);
    if (!over) return;

    const targetStage = resolveDropColumnId(
      String(over.id),
      STAGES,
      jobs.map((j) => ({ id: j.id, columnId: j.stage })),
    );
    if (!targetStage) return;

    const job = jobs.find((j) => j.id === String(active.id));
    if (job && job.stage !== targetStage) {
      setConfirmMove({
        job,
        targetStage,
        targetProgress:
          targetStage === "Completed" || targetStage === "Ready for Dispatch"
            ? 100
            : targetStage === "Material Issued"
              ? Math.max(job.progress, 10)
              : job.progress,
      });
    }
  };

  const handleDeleteJob = (id: string) => {
    deleteJob(id);
  };

  // Create Order State
  const [showCreate, setShowCreate] = useState(false);
  const [newProject, setNewProject] = useState("");
  const [newClient, setNewClient] = useState("");
  const [newPriority, setNewPriority] = useState<JobPriority>("Medium");
  const [newTeam, setNewTeam] = useState("");
  const [newDate, setNewDate] = useState("");
  
  // Custom required materials builder states
  const [newRequiredMaterials, setNewRequiredMaterials] = useState<{ name: string; quantity: number; unit: string }[]>([]);
  const [createSelMaterial, setCreateSelMaterial] = useState("");
  const [createSelQuantity, setCreateSelQuantity] = useState<number>(0);

  const handleAddRequiredMaterial = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!createSelMaterial || createSelQuantity <= 0) return;
    const mat = materials.find(m => m.name === createSelMaterial);
    if (!mat) return;

    const existingIdx = newRequiredMaterials.findIndex(item => item.name.toLowerCase() === createSelMaterial.toLowerCase());
    if (existingIdx !== -1) {
      const updated = [...newRequiredMaterials];
      updated[existingIdx].quantity += createSelQuantity;
      setNewRequiredMaterials(updated);
    } else {
      setNewRequiredMaterials([
        ...newRequiredMaterials,
        { name: mat.name, quantity: createSelQuantity, unit: mat.unit }
      ]);
    }

    setCreateSelMaterial("");
    setCreateSelQuantity(0);
  };

  const handleRemoveRequiredMaterial = (name: string) => {
    setNewRequiredMaterials(newRequiredMaterials.filter(item => item.name !== name));
  };

  const handleCreate = () => {
    if (!newProject || !newClient) return;
    const newJob: FabricationJob = {
      id: `WO-${Math.floor(1000 + Math.random() * 9000)}`,
      project: newProject,
      client: newClient,
      stage: "Pending",
      progress: 0,
      priority: newPriority,
      team: newTeam || "Unassigned",
      startDate: new Date().toISOString().split("T")[0],
      deliveryDate: newDate || new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
      delayDays: 0,
      materialConsumption: 0,
      requiredMaterials: newRequiredMaterials,
    };
    addJob(newJob);
    setShowCreate(false);
    setNewProject("");
    setNewClient("");
    setNewTeam("");
    setNewRequiredMaterials([]);
    setCreateSelMaterial("");
    setCreateSelQuantity(0);
  };



  const openDrawer = (job: FabricationJob) => {
    setActiveJob(job);
    setFormStage(job.stage);
    setFormProgress(job.progress);
  };

  const closeDrawer = () => {
    setActiveJob(null);
  };

  const handleUpdate = () => {
    if (!activeJob) return;
    if (activeJob.stage !== formStage) {
      setConfirmMove({
        job: activeJob,
        targetStage: formStage,
        targetProgress: formProgress
      });
      closeDrawer();
    } else {
      updateJob({
        ...activeJob,
        stage: formStage,
        progress: formProgress
      });
      closeDrawer();
    }
  };

  const filteredJobs = useMemo(() => {
    if (!query) return jobs;
    return jobs.filter(j =>
      j.id.toLowerCase().includes(query.toLowerCase()) ||
      j.project.toLowerCase().includes(query.toLowerCase()) ||
      j.client.toLowerCase().includes(query.toLowerCase())
    );
  }, [jobs, query]);

  const activeJobsCount = jobs.filter(j => j.stage !== "Completed" && j.stage !== "Ready for Dispatch").length;
  const inProgressCount = jobs.filter(j => j.stage === "In Progress" || j.stage === "Welding" || j.stage === "Painting").length;
  const completedCount = jobs.filter(j => j.stage === "Completed" || j.stage === "Ready for Dispatch").length;
  const delayedCount = jobs.filter(j => j.delayDays > 0).length;
  const avgEfficiency = 88; // dummy
  const avgMaterialConsumption = Math.round(jobs.reduce((acc, j) => acc + j.materialConsumption, 0) / jobs.length);

  const stats = [
    { label: "Active Work Orders", value: activeJobsCount.toString(), icon: ClipboardList, bg: "bg-gradient-to-br from-blue-500 to-green-600", glow: "shadow-primary-500/20" },
    { label: "Jobs In Progress", value: inProgressCount.toString(), icon: Hammer, bg: "bg-gradient-to-br from-blue-400 to-green-500", glow: "shadow-secondary-500/20" },
    { label: "Completed Jobs", value: completedCount.toString(), icon: CheckCircle2, bg: "bg-gradient-to-br from-success-400 to-teal-500", glow: "shadow-success-500/20" },
    { label: "Delayed Jobs", value: delayedCount.toString(), icon: AlertCircle, bg: "bg-gradient-to-br from-danger-500 to-pink-600", glow: "shadow-danger-500/20" },
    { label: "Material Consumption", value: `${avgMaterialConsumption}%`, icon: Layers, bg: "bg-gradient-to-br from-warning-400 to-orange-500", glow: "shadow-warning-500/20" },
    { label: "Production Efficiency", value: `${avgEfficiency}%`, icon: Zap, bg: "bg-gradient-to-br from-emerald-400 to-success-500", glow: "shadow-emerald-500/20" }
  ];

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full relative min-h-screen pb-12">
      {/* Background styling */}
      <div className="absolute inset-0 bg-slate-50/50 -z-10 dark:bg-slate-950" />
      <div className="absolute top-0 inset-x-0 h-[400px] bg-gradient-to-b from-secondary-50/50 via-slate-50/20 to-transparent -z-10 dark:from-secondary-950/20 dark:via-slate-950/20" />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl p-6 rounded-3xl border border-white dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-secondary-50 dark:bg-secondary-500/10 border border-secondary-100/50 dark:border-secondary-500/20 mb-2">
            <Hammer size={14} className="text-secondary-600 dark:text-secondary-400" />
            <span className="text-[11px] font-bold text-secondary-700 dark:text-secondary-300 uppercase tracking-wider">Production Hub</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-slate-900 via-slate-800 to-slate-600 dark:from-white dark:via-slate-200 dark:to-slate-400 tracking-tight">
            Production Management
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-base">
            Track custom fabrication jobs, assign teams, and monitor shop floor progress.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setView("kanban")}
              className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all", view === "kanban" ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" : "text-slate-500")}
            >
              Kanban
            </button>
            <button
              onClick={() => setView("list")}
              className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all", view === "list" ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" : "text-slate-500")}
            >
              List
            </button>
          </div>
          <Button onClick={() => setShowCreate(true)} className="flex-1 sm:flex-none h-11 rounded-xl gap-2 font-bold whitespace-nowrap shrink-0 bg-gradient-to-r from-secondary-600 to-secondary-700 hover:from-secondary-700 hover:to-secondary-800 text-white shadow-lg shadow-secondary-500/20 transition-all duration-300 hover:-translate-y-0.5 border-0">
            <Plus size={18} />
            New Work Order
          </Button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="group relative bg-white dark:bg-slate-900 p-5 rounded-[24px] border border-slate-100 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-500 overflow-hidden hover:-translate-y-1"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 opacity-10 dark:opacity-20 rounded-full blur-3xl -mr-10 -mt-10 ${stat.bg}`} />
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl ${stat.bg} shadow-lg ${stat.glow} text-white group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}>
                <stat.icon size={20} strokeWidth={2.5} />
              </div>
            </div>
            <p className="text-[11px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Analytics Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800"
        >
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Monthly Production Output</h2>
            <p className="text-sm text-slate-500 font-medium">Completed vs Delayed vs Ongoing Jobs</p>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={PRODUCTION_MONTHLY_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={THEME_COLORS.borderLight} />
              <XAxis dataKey="month" stroke={THEME_COLORS.textLight} fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke={THEME_COLORS.textLight} fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: THEME_COLORS.bgLight }} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <Bar dataKey="completed" name="Completed" stackId="a" fill={THEME_COLORS.success} radius={[0, 0, 4, 4]} />
              <Bar dataKey="ongoing" name="Ongoing" stackId="a" fill={THEME_COLORS.secondary} />
              <Bar dataKey="delayed" name="Delayed" stackId="a" fill={THEME_COLORS.danger} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800"
        >
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Material Usage Trends</h2>
            <p className="text-sm text-slate-500 font-medium">Weekly consumption across primary categories</p>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={MATERIAL_USAGE_TRENDS} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={THEME_COLORS.borderLight} />
              <XAxis dataKey="week" stroke={THEME_COLORS.textLight} fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke={THEME_COLORS.textLight} fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <Line type="monotone" dataKey="steel" name="Steel (kg)" stroke={THEME_COLORS.primary} strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="weld" name="Welding (boxes)" stroke={THEME_COLORS.warning} strokeWidth={3} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="paint" name="Paint (L)" stroke="#ec4899" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-[32px] border border-white dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-full max-w-md min-w-[280px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search jobs by ID, project, or client..."
              className="w-full pl-11 pr-4 h-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary-500/20 shadow-sm"
            />
          </div>

          <Button
            onClick={() => {
              document.getElementById("waste-management-panel")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="h-11 rounded-xl gap-2 font-bold bg-gradient-to-r from-danger-500 to-rose-600 hover:from-danger-600 hover:to-rose-700 text-white shadow-md shadow-danger-500/10 border-0 shrink-0 cursor-pointer"
          >
            <Trash2 size={16} />
            Waste Management
          </Button>

        </div>

        {view === "kanban" ? (
          <div className="p-6 overflow-x-auto">
            <DndContext
              sensors={sensors}
              collisionDetection={kanbanCollision}
              autoScroll={kanbanAutoScroll}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragCancel={() => setActiveDragJob(null)}
            >
              <div className="flex gap-4 sm:gap-6 min-w-max pb-4 snap-x snap-mandatory sm:snap-none">
                {STAGES.map(stage => {
                  const stageJobs = filteredJobs.filter(j => j.stage === stage);
                  return (
                    <DroppableStageColumn
                      key={stage}
                      stage={stage}
                      stageJobs={stageJobs}
                      onEdit={openDrawer}
                      onDelete={handleDeleteJob}
                    />
                  );
                })}
              </div>

              <DragOverlay dropAnimation={kanbanDropAnimation}>
                {activeDragJob ? (
                  <div className="w-[min(100vw-2rem,20rem)] shadow-2xl pointer-events-none scale-[1.03] will-change-transform">
                    <div className={cn(
                      "bg-white dark:bg-slate-900 p-4 rounded-2xl border shadow-sm relative border-slate-200 dark:border-slate-700"
                    )}>
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-1.5 min-w-0 mr-4">
                          <GripVertical size={14} className="text-slate-400 shrink-0" />
                          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest truncate">{activeDragJob.id}</span>
                        </div>
                        {activeDragJob.delayDays > 0 ? (
                          <span className="bg-danger-50 text-danger-600 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 mr-8 shrink-0">
                            <AlertCircle size={10} /> {activeDragJob.delayDays}d Delay
                          </span>
                        ) : (
                          <span className={cn(
                            "text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider mr-8 shrink-0",
                            activeDragJob.priority === "Critical" ? "bg-rose-100 text-rose-700" :
                              activeDragJob.priority === "High" ? "bg-orange-100 text-orange-700" :
                                "bg-slate-100 text-slate-600"
                          )}>
                            {activeDragJob.priority}
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-1 line-clamp-1">{activeDragJob.project}</h4>
                      <p className="text-xs text-slate-500 mb-2">{activeDragJob.client}</p>
                      <JobMaterialsBlock job={activeDragJob} />

                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase mb-1">
                            <span>Progress</span>
                            <span>{activeDragJob.progress}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div className={cn("h-full rounded-full", BORDER_COLORS[activeDragJob.stage].replace("border-", "bg-"))} style={{ width: `${activeDragJob.progress}%` }} />
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <div className="h-6 w-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500 shrink-0">
                              {activeDragJob.team.charAt(0)}
                            </div>
                            <span className="text-[10px] font-semibold text-slate-500 truncate">{activeDragJob.team}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1 shrink-0">
                            <Clock size={10} /> {new Date(activeDragJob.deliveryDate).toLocaleDateString("en-IN", { day: 'numeric', month: 'short' })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          </div>
        ) : (
          <div className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800">
                <tr className="text-left text-xs font-black uppercase tracking-widest text-slate-400">
                  <th className="px-6 py-4">Job ID & Project</th>
                  <th className="px-6 py-4">Client</th>
                  <th className="px-6 py-4">Assigned Team</th>
                  <th className="px-6 py-4">Status & Progress</th>
                  <th className="px-6 py-4">Delivery Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {filteredJobs.map((job) => (
                    <motion.tr
                      key={job.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900 dark:text-slate-100">{job.project}</span>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">{job.id}</span>
                            <span className="text-slate-200 dark:text-slate-700 font-extralight text-xs">|</span>
                            <Link
                              href={`/invoices?query=INV-2026-${job.id.split("-").pop()}`}
                              className="inline-flex items-center gap-0.5 text-[9px] font-black text-primary-700 hover:text-primary-800 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/40 hover:bg-primary-100 px-1.5 py-0.5 rounded border border-primary-200/50 dark:border-primary-900/50 shadow-sm transition-all cursor-pointer"
                            >
                              <Receipt size={10} className="text-primary-500" />
                              INV-{job.id.split("-").pop()}
                            </Link>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-slate-600 dark:text-slate-300 font-medium">{job.client}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                          {job.team}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1.5 w-32">
                          <div className="flex justify-between items-center text-xs">
                            <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase", COLORS[job.stage])}>{job.stage}</span>
                            <span className="font-bold text-slate-400">{job.progress}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div className={cn("h-full rounded-full transition-all duration-500", BORDER_COLORS[job.stage].replace("border-", "bg-"))} style={{ width: `${job.progress}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-slate-700">{job.deliveryDate}</span>
                          {job.delayDays > 0 && <span className="text-[10px] font-bold text-danger-500 uppercase tracking-wider">{job.delayDays} Days Delayed</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="sm" onClick={() => openDrawer(job)} className="h-8 w-8 p-0 rounded-lg text-slate-400 hover:text-secondary-600 hover:bg-secondary-50">
                          <ArrowRight size={16} />
                        </Button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Waste & Material Loss Control Panel */}
      <motion.div
        id="waste-management-panel"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-[32px] border border-white dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden p-8 space-y-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-danger-50 dark:bg-danger-500/10 border border-danger-100/50 dark:border-danger-500/20">
              <Trash2 size={14} className="text-danger-600 dark:text-danger-400" />
              <span className="text-[11px] font-bold text-danger-700 dark:text-danger-300 uppercase tracking-wider">Material Recovery</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Waste & Material Loss Control
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">
              Real-time monitoring of scrap, cutting loss, and fabrication off-cuts across the shop floor.
            </p>
          </div>
        </div>

        {/* Waste Metrics Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between shadow-sm">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Total Scrap Material</span>
              <p className="text-3xl font-black text-slate-900 dark:text-white font-mono">{totalScrap.toLocaleString()} <span className="text-sm font-bold text-slate-400">units</span></p>
            </div>
            <div className="p-4 rounded-xl bg-danger-100/50 dark:bg-danger-900/20 text-danger-600">
              <Trash2 size={24} />
            </div>
          </div>

          <div className="bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between shadow-sm">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Material Loss Rate</span>
              <p className="text-3xl font-black text-danger-600 dark:text-danger-400 font-mono">{scrapRate}%</p>
            </div>
            <div className="p-4 rounded-xl bg-warning-100/50 dark:bg-warning-900/20 text-warning-600">
              <AlertCircle size={24} />
            </div>
          </div>

          <div className="bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between shadow-sm">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Estimated Scrap Loss</span>
              <p className="text-3xl font-black text-slate-900 dark:text-white font-mono">₹{estimatedScrapCost.toLocaleString("en-IN")}</p>
            </div>
            <div className="p-4 rounded-xl bg-primary-100/50 dark:bg-primary-900/20 text-primary-600">
              <TrendingUp size={24} />
            </div>
          </div>
        </div>

        {/* Analytics Charts */}
        <div className="grid lg:grid-cols-2 gap-8 pt-4">
          {/* Donut Chart for categories */}
          <div className="bg-slate-50/20 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-800/60 p-6 rounded-2xl shadow-sm">
            <div className="mb-6">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Scrap by Category</h3>
              <p className="text-xs text-slate-500 font-medium">Breakdown of wastage quantity across primary types</p>
            </div>
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="w-full md:w-3/5">
                {scrapByCategoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={scrapByCategoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {scrapByCategoryData.map((entry, index) => {
                          const COLORS = [THEME_COLORS.danger, THEME_COLORS.warning, THEME_COLORS.primary, '#d946ef', '#06b6d4', '#10b981'];
                          return (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          );
                        })}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value} units`, 'Scrap Quantity']} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[200px] flex items-center justify-center text-xs text-slate-400 italic">No scrap recorded yet.</div>
                )}
              </div>
              <div className="w-full md:w-2/5 flex flex-col gap-2.5">
                {scrapByCategoryData.map((item, index) => {
                  const COLORS = [THEME_COLORS.danger, THEME_COLORS.warning, THEME_COLORS.primary, '#d946ef', '#06b6d4', '#10b981'];
                  const percent = totalScrap > 0 ? ((item.value / totalScrap) * 100).toFixed(0) : 0;
                  return (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span className="font-bold text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{item.name}</span>
                      </div>
                      <span className="font-extrabold text-slate-500 font-mono">{item.value} u ({percent}%)</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bar Chart for Reasons */}
          <div className="bg-slate-50/20 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-800/60 p-6 rounded-2xl shadow-sm">
            <div className="mb-6">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Wastage Causes</h3>
              <p className="text-xs text-slate-500 font-medium">Scrap quantity logged by reported reasons</p>
            </div>
            {scrapByReasonData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={scrapByReasonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={THEME_COLORS.borderLight} />
                  <XAxis dataKey="reason" stroke={THEME_COLORS.textLight} fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke={THEME_COLORS.textLight} fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="qty" name="Scrap Quantity" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={25} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-xs text-slate-400 italic">No scrap reasons logged yet.</div>
            )}
          </div>
        </div>

        {/* Floor-wide Waste Action & Scrap Logs */}
        <div className="space-y-8">
          {/* Record Waste Form (Top) */}
          <div className="bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-1.5">
                <Trash2 size={16} className="text-danger-500" />
                Record Shop-Floor Waste
              </h3>
              <p className="text-xs text-slate-500 font-medium">Log cutting loss, handling damage, or warehouse scrap directly</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
              <div className="lg:col-span-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                  Select Project / Work Order <span className="text-danger-500">*</span>
                </label>
                <select
                  value={genWorkOrderId}
                  onChange={(e) => {
                    setGenWorkOrderId(e.target.value);
                    setGenMaterialName("");
                    setGenError("");
                  }}
                  className="w-full h-11 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-danger-500/20 shadow-sm cursor-pointer"
                >
                  <option value="">-- Select Project / Work Order --</option>
                  <option value="general">-- General Warehouse (No Project) --</option>
                  {jobs
                    .filter(j => j.stage !== "Completed" && j.stage !== "Ready for Dispatch")
                    .map((job) => (
                      <option key={job.id} value={job.id}>
                        {job.id} - {job.project}
                      </option>
                    ))}
                </select>
              </div>

              <div className="lg:col-span-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                  Select Material <span className="text-danger-500">*</span>
                </label>
                <select
                  value={genMaterialName}
                  onChange={(e) => {
                    setGenMaterialName(e.target.value);
                    setGenError("");
                  }}
                  disabled={!genWorkOrderId}
                  className="w-full h-11 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-danger-500/20 shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {!genWorkOrderId ? (
                    <option value="">-- Select Project First --</option>
                  ) : (
                    <>
                      <option value="">-- Select Material --</option>
                      {genWorkOrderId === "general"
                        ? materials.map((m) => (
                            <option key={m.id} value={m.name}>
                              {m.name} ({m.quantity} {m.unit} in stock)
                            </option>
                          ))
                        : genIssuedMaterials.length > 0
                        ? genIssuedMaterials.map((name) => {
                            const m = materials.find((mat) => mat.name === name);
                            const totalIssued = stockMovements
                              .filter(s => s.workOrder === genWorkOrderId && s.type === "issue" && s.material.toLowerCase() === name.toLowerCase())
                              .reduce((sum, s) => sum + s.quantity, 0);

                            const totalScrapped = stockMovements
                              .filter(s => s.workOrder === genWorkOrderId && s.type === "scrap" && s.material.toLowerCase() === name.toLowerCase())
                              .reduce((sum, s) => sum + s.quantity, 0);

                            const remaining = totalIssued - totalScrapped;
                            return (
                              <option key={name} value={name}>
                                {name} ({remaining} {m?.unit || ""} issued/remaining)
                              </option>
                            );
                          })
                        : (
                            <option value="" disabled>No materials issued to this project yet</option>
                          )
                      }
                    </>
                  )}
                </select>
              </div>

              {genMaterialName && (
                <>
                  <div className="animate-fadeIn">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                      Wasted Quantity
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0.1"
                        step="any"
                        value={genQuantity || ""}
                        onChange={(e) => {
                          setGenQuantity(Number(e.target.value));
                          setGenError("");
                        }}
                        placeholder="0.00"
                        className="w-full h-11 pl-3 pr-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-danger-500/20 shadow-sm"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 uppercase">
                        {materials.find(m => m.name === genMaterialName)?.unit || ""}
                      </span>
                    </div>
                  </div>

                  <div className="animate-fadeIn">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                      Wastage Reason
                    </label>
                    <textarea
                      value={genReason}
                      onChange={(e) => setGenReason(e.target.value)}
                      placeholder="e.g. Cutting Loss, Fabrication Defect, or custom notes..."
                      rows={1}
                      className="w-full h-11 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-danger-500/20 shadow-sm resize-none"
                    />
                  </div>
                </>
              )}
            </div>

            {genMaterialName && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800/40 animate-fadeIn">
                <div className="flex-1">
                  {genError ? (
                    <p className="text-[10px] font-bold text-danger-600 dark:text-danger-400 bg-danger-50 dark:bg-danger-950/20 px-3 py-2 rounded-lg border border-danger-100 dark:border-danger-900/50 flex items-center gap-1.5 w-fit">
                      <AlertCircle size={12} />
                      {genError}
                    </p>
                  ) : (
                    <p className="text-[10px] text-slate-400 italic">
                      Linking a Work Order validates against materials already issued to that specific job.
                    </p>
                  )}
                </div>

                <Button
                  type="button"
                  onClick={handleLogGeneralWaste}
                  disabled={!genMaterialName || genQuantity <= 0}
                  className="h-11 px-6 rounded-xl font-bold text-white shadow-lg transition-all duration-300 border-0 bg-gradient-to-r from-danger-500 to-rose-600 hover:from-danger-600 hover:to-rose-700 shadow-danger-500/25 shrink-0 w-full sm:w-auto cursor-pointer"
                >
                  <Trash2 size={15} />
                  Record Wasted Material
                </Button>
              </div>
            )}
          </div>

          {/* Audit Logs / Table (Bottom) */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Recent Scrap Logs</h3>
                <p className="text-xs text-slate-500 font-medium">Floor audit history for steel cutting, machining, and warehouse loss</p>
              </div>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="px-5 py-3.5">Log ID</th>
                    <th className="px-5 py-3.5">Material</th>
                    <th className="px-5 py-3.5">Reference Work Order</th>
                    <th className="px-5 py-3.5">Scrap Reason</th>
                    <th className="px-5 py-3.5">Timestamp</th>
                    <th className="px-5 py-3.5 text-right">Quantity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
                  {recentScrapMovements.length > 0 ? (
                    recentScrapMovements.map((log) => {
                      const job = jobs.find(j => j.id === log.workOrder);
                      return (
                        <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                          <td className="px-5 py-4 font-mono font-bold text-slate-400">{log.id}</td>
                          <td className="px-5 py-4 font-bold text-slate-900 dark:text-slate-100">{log.material}</td>
                          <td className="px-5 py-4 font-bold">
                            {log.workOrder ? (
                              <button
                                onClick={() => { if (job) openDrawer(job); }}
                                className="inline-flex items-center gap-1 text-secondary-600 hover:text-secondary-700 hover:underline bg-secondary-50 dark:bg-secondary-950/20 px-2 py-0.5 rounded border border-secondary-100 dark:border-secondary-900/50 shadow-sm cursor-pointer"
                              >
                                <Receipt size={10} />
                                {log.workOrder} {job ? `(${job.project})` : ''}
                              </button>
                            ) : (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                                General Warehouse
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <span className="font-semibold text-slate-500">{log.reason || "Cutting Loss"}</span>
                          </td>
                          <td className="px-5 py-4 font-medium text-slate-400">
                            {new Date(log.date).toLocaleString("en-IN", {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </td>
                          <td className="px-5 py-4 text-right font-extrabold text-danger-600">
                            <span className="bg-danger-50 dark:bg-danger-950/20 border border-danger-100 dark:border-danger-900/50 px-2 py-0.5 rounded shadow-sm">
                              -{log.quantity} {materials.find(m => m.name === log.material)?.unit || ""}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-slate-400 italic">No scrap movements logged yet on the shop floor.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Slide-over Drawer for Job Update */}
      <AnimatePresence>
        {activeJob && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeDrawer}
              className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl z-50 border-l border-slate-100 dark:border-slate-800 flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight">
                    Update Job Status
                  </h3>
                  <p className="text-sm font-medium text-slate-500 mt-1">{activeJob.project}</p>
                </div>
                <button onClick={closeDrawer} className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Work Order</span>
                    <span className="text-xs font-bold bg-white dark:bg-slate-900 px-2 py-1 rounded shadow-sm">{activeJob.id}</span>
                  </div>
                  <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {activeJob.client}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                      Job Stage
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {STAGES.map((stage) => (
                        <button
                          key={stage}
                          onClick={() => setFormStage(stage)}
                          className={cn(
                            "px-3 py-2 rounded-xl text-xs font-bold transition-all border text-left",
                            formStage === stage
                              ? "bg-secondary-50 border-secondary-200 text-secondary-700 shadow-sm"
                              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                          )}
                        >
                          {stage}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">
                        Progress ({formProgress}%)
                      </label>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={formProgress}
                      onChange={(e) => setFormProgress(Number(e.target.value))}
                      className="w-full accent-secondary-600 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>

                {/* Material Allocation Section */}
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50 space-y-4">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Layers size={16} className="text-secondary-500" />
                    Material Allocation & Issue
                  </h4>
                  <JobMaterialsBlock job={activeJob} />
                  {/* Required Materials Checklist */}
                  <div className="space-y-2">
                    {(() => {
                      const required = activeJob.requiredMaterials?.length
                        ? activeJob.requiredMaterials
                        : getRequiredMaterialsForProject(activeJob.project);
                      
                      if (!required.length) {
                        return <p className="text-xs text-slate-400 italic">No materials defined for this project.</p>;
                      }

                      const getIsIssued = (name: string) => {
                        return stockMovements.some(
                          s => s.workOrder === activeJob.id && s.material.toLowerCase() === name.toLowerCase()
                        ) || (activeJob.assignedMaterials && activeJob.assignedMaterials.some(am => am.name.toLowerCase() === name.toLowerCase()));
                      };

                      const unassigned = required.filter(rm => !getIsIssued(rm.name));

                      return (
                        <div className="space-y-3">
                          {unassigned.length > 0 && (
                            <Button
                              type="button"
                              onClick={() => {
                                unassigned.forEach(rm => {
                                  handleToggleMaterial(rm.name, rm.quantity, rm.unit);
                                });
                              }}
                              className="w-full text-xs font-bold py-2 h-9 bg-secondary-50 hover:bg-secondary-100 text-secondary-700 dark:bg-secondary-950/20 dark:hover:bg-secondary-900/30 border border-secondary-200/50 dark:border-secondary-900/50 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm shrink-0 border-0"
                            >
                              <CheckCircle2 size={14} className="text-secondary-600 dark:text-secondary-400 animate-pulse" />
                              Tick All Materials
                            </Button>
                          )}
                          <div className="space-y-2">
                            {required.map((rm, idx) => {
                              const isIssued = getIsIssued(rm.name);
                              return (
                                <div
                                  key={`${rm.name}-${idx}`}
                                  onClick={() => {
                                    if (!isIssued) {
                                      handleToggleMaterial(rm.name, rm.quantity, rm.unit);
                                    }
                                  }}
                                  className={cn(
                                    "flex items-center justify-between p-3.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer select-none",
                                    isIssued
                                      ? "bg-success-50/50 border-success-200 text-success-800 dark:bg-success-950/20 dark:border-success-900"
                                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-secondary-300 dark:hover:border-secondary-700 hover:shadow-sm hover:scale-[1.01]"
                                  )}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div
                                      className={cn(
                                        "h-5 w-5 rounded-md flex items-center justify-center border transition-all shrink-0",
                                        isIssued
                                          ? "bg-success-500 border-success-500 text-white shadow-sm"
                                          : "border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-transparent"
                                      )}
                                    >
                                      <CheckCircle2 size={12} strokeWidth={3} className={cn(isIssued ? "opacity-100" : "opacity-0")} />
                                    </div>
                                    <span className={cn("truncate font-bold", isIssued && "line-through opacity-70")}>
                                      {rm.name}
                                    </span>
                                  </div>
                                  <span className={cn(
                                    "px-2.5 py-0.5 rounded-md text-[10px] font-extrabold tracking-wider whitespace-nowrap uppercase shadow-sm border",
                                    isIssued
                                      ? "bg-success-100 border-success-200 text-success-700 dark:bg-success-900 dark:text-success-300 dark:border-success-800"
                                      : "bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400"
                                  )}>
                                    {rm.quantity} {rm.unit}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Issued Materials Log */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                    <h5 className="text-[10px] font-bold text-slate-500 uppercase mb-3">Issued to this Job</h5>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {stockMovements.filter(s => s.workOrder === activeJob.id).length > 0 ? (
                        stockMovements.filter(s => s.workOrder === activeJob.id).map(s => (
                          <div key={s.id} className="flex justify-between items-center text-xs p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
                            <span className="font-medium text-slate-700 dark:text-slate-300 truncate mr-2" title={s.material}>{s.material}</span>
                            <span className="font-bold text-danger-500 whitespace-nowrap">-{s.quantity}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400 italic">No materials issued yet.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Waste & Scrap Recovery Section */}
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50 space-y-4">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Trash2 size={16} className="text-danger-500" />
                    Waste & Scrap Recovery
                  </h4>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                        Select Issued Material <span className="text-danger-500">*</span>
                      </label>
                      <select
                        value={wasteMaterialName}
                        onChange={(e) => {
                          setWasteMaterialName(e.target.value);
                          setWasteError("");
                        }}
                        className="w-full h-10 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-danger-500/20 shadow-sm cursor-pointer"
                      >
                        <option value="">-- Choose Material --</option>
                        {issuedMaterialsForJob.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {wasteMaterialName && (
                      <div className="grid grid-cols-2 gap-3 animate-fadeIn">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                            Scrap Quantity
                          </label>
                          <div className="relative">
                            <input
                              type="number"
                              min="0.1"
                              step="any"
                              value={wasteQuantity || ""}
                              onChange={(e) => {
                                setWasteQuantity(Number(e.target.value));
                                setWasteError("");
                              }}
                              placeholder="0.00"
                              className="w-full h-10 pl-3 pr-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-danger-500/20 shadow-sm"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 uppercase">
                              {materials.find(m => m.name === wasteMaterialName)?.unit || ""}
                            </span>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                            Scrap Reason
                          </label>
                          <textarea
                            value={wasteReason}
                            onChange={(e) => setWasteReason(e.target.value)}
                            placeholder="e.g. Cutting Loss, Fabrication Defect, or custom notes..."
                            rows={1}
                            className="w-full h-10 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-danger-500/20 shadow-sm resize-none"
                          />
                        </div>
                      </div>
                    )}

                    {wasteError && (
                      <p className="text-[10px] font-bold text-danger-600 dark:text-danger-400 bg-danger-50 dark:bg-danger-950/20 px-3 py-1.5 rounded-lg border border-danger-100 dark:border-danger-900/50 flex items-center gap-1.5">
                        <AlertCircle size={12} />
                        {wasteError}
                      </p>
                    )}

                    <Button
                      type="button"
                      onClick={handleLogWaste}
                      disabled={!wasteMaterialName || wasteQuantity <= 0}
                      className="w-full text-xs font-bold py-2.5 h-10 bg-danger-50 hover:bg-danger-100 text-danger-700 dark:bg-danger-950/20 dark:hover:bg-danger-900/30 border border-danger-200/50 dark:border-danger-900/50 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm border-0 disabled:opacity-40"
                    >
                      <Trash2 size={13} className="text-danger-600" />
                      Record Waste / Scrap
                    </Button>
                  </div>

                  {/* Logged Scrap Movements under this Job */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-center mb-3">
                      <h5 className="text-[10px] font-bold text-slate-500 uppercase">Logged Waste Log</h5>
                      <span className="text-[9px] font-extrabold bg-danger-50 border border-danger-100 dark:bg-danger-950/30 dark:border-danger-900 text-danger-700 px-2.5 py-0.5 rounded-md shadow-sm">
                        Total Loss: {stockMovements.filter(s => s.workOrder === activeJob.id && s.type === "scrap").reduce((sum, s) => sum + s.quantity, 0)} units
                      </span>
                    </div>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {stockMovements.filter(s => s.workOrder === activeJob.id && s.type === "scrap").length > 0 ? (
                        stockMovements.filter(s => s.workOrder === activeJob.id && s.type === "scrap").map(s => (
                          <div key={s.id} className="flex justify-between items-center text-xs p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
                            <div className="flex flex-col gap-0.5 min-w-0">
                              <span className="font-bold text-slate-800 dark:text-slate-200 truncate mr-2" title={s.material}>
                                {s.material}
                              </span>
                              <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">
                                {s.reason || "Cutting Loss"}
                              </span>
                            </div>
                            <span className="font-extrabold text-danger-600 bg-danger-50 dark:bg-danger-950/20 px-2 py-0.5 rounded border border-danger-100 dark:border-danger-900/50 shrink-0">
                              -{s.quantity} {materials.find(m => m.name === s.material)?.unit || ""}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400 italic">No waste logged for this job yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 flex gap-3">
                <Button variant="outline" onClick={closeDrawer} className="flex-1 h-12 rounded-xl font-bold border-slate-200 text-slate-600 bg-white">Cancel</Button>
                <Button
                  onClick={handleUpdate}
                  className="flex-1 h-12 rounded-xl font-bold text-white shadow-lg transition-all duration-300 border-0 bg-gradient-to-r from-secondary-600 to-secondary-700 hover:from-secondary-700 hover:to-secondary-800 shadow-secondary-500/25"
                >
                  Save Changes
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Slide-over Drawer for Create Order */}
      <AnimatePresence>
        {showCreate && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreate(false)}
              className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl z-50 border-l border-slate-100 dark:border-slate-800 flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight">
                    Create Work Order
                  </h3>
                  <p className="text-sm font-medium text-slate-500 mt-1">Add a new fabrication job</p>
                </div>
                <button onClick={() => setShowCreate(false)} className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Client Name <span className="text-danger-500">*</span></label>
                    <div className="relative">
                      <select
                        value={newClient}
                        onChange={(e) => {
                          const clientName = e.target.value;
                          setNewClient(clientName);
                          const client = DUMMY_CLIENTS.find(c => c.name === clientName);
                          if (client) {
                            setNewProject(client.defaultProject);
                            setNewRequiredMaterials(getRequiredMaterialsForProject(client.defaultProject));
                          }
                        }}
                        className="w-full h-12 px-4 appearance-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20 shadow-sm cursor-pointer"
                      >
                        <option value="">-- Select a Client --</option>
                        {DUMMY_CLIENTS.map((client) => (
                          <option key={client.id} value={client.name}>
                            {client.name}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Project Name <span className="text-danger-500">*</span></label>
                    <input
                      type="text"
                      placeholder="e.g. Industrial Conveyor Belt"
                      value={newProject}
                      onChange={(e) => {
                        const projName = e.target.value;
                        setNewProject(projName);
                        const predefined = getRequiredMaterialsForProject(projName);
                        if (predefined && predefined.length > 0) {
                          setNewRequiredMaterials(predefined);
                        }
                      }}
                      className="w-full h-12 px-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20 shadow-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Priority Level</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(["Low", "Medium", "High", "Critical"] as JobPriority[]).map((p) => (
                        <button
                          key={p}
                          onClick={() => setNewPriority(p)}
                          className={cn(
                            "px-3 py-2 rounded-xl text-xs font-bold transition-all border text-left",
                            newPriority === p
                              ? "bg-secondary-50 border-secondary-200 text-secondary-700 shadow-sm"
                              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                          )}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Assigned Team</label>
                    <div className="relative">
                      <select
                        value={newTeam}
                        onChange={(e) => setNewTeam(e.target.value)}
                        className="w-full h-12 px-4 appearance-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20 shadow-sm cursor-pointer"
                      >
                        <option value="">-- Select a Team --</option>
                        {DUMMY_TEAMS.map((team, idx) => (
                          <option key={idx} value={team}>
                            {team}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Delivery Date</label>
                    <input
                      type="date"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="w-full h-12 px-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20 shadow-sm"
                    />
                  </div>

                  {/* Required Materials Section */}
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50 space-y-4">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-widest">
                      <Layers size={14} className="text-primary-500" />
                      Required Materials
                    </h4>

                    {newRequiredMaterials.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {newRequiredMaterials.map((item) => (
                          <span key={item.name} className="inline-flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold px-3 py-1.5 rounded-xl shadow-sm">
                            {item.name}: {item.quantity} {item.unit}
                            <button
                              type="button"
                              onClick={() => handleRemoveRequiredMaterial(item.name)}
                              className="text-slate-400 hover:text-danger-500 transition-colors ml-1 cursor-pointer"
                            >
                              <X size={12} />
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No required materials added yet.</p>
                    )}

                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 space-y-3">
                      <div className="grid grid-cols-2 gap-2 items-end">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Select Material</label>
                          <select
                            value={createSelMaterial}
                            onChange={(e) => setCreateSelMaterial(e.target.value)}
                            className="w-full h-10 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none shadow-sm cursor-pointer"
                          >
                            <option value="">-- Choose --</option>
                            {materials
                              .filter(m => !newRequiredMaterials.some(item => item.name === m.name))
                              .map((m) => (
                                <option key={m.id} value={m.name}>
                                  {m.name}
                                </option>
                              ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Quantity</label>
                          <div className="relative">
                            <input
                              type="number"
                              min="0.1"
                              step="any"
                              placeholder="0.00"
                              value={createSelQuantity || ""}
                              onChange={(e) => setCreateSelQuantity(Number(e.target.value))}
                              className="w-full h-10 pl-3 pr-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none shadow-sm"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-slate-400 uppercase">
                              {materials.find(m => m.name === createSelMaterial)?.unit || ""}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Button
                        type="button"
                        onClick={handleAddRequiredMaterial}
                        disabled={!createSelMaterial || createSelQuantity <= 0}
                        className="w-full h-10 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all border-0 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Plus size={14} /> Add Required Material
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 flex gap-3">
                <Button variant="outline" onClick={() => setShowCreate(false)} className="flex-1 h-12 rounded-xl font-bold border-slate-200 text-slate-600 bg-white">Cancel</Button>
                <Button
                  onClick={handleCreate}
                  disabled={!newProject || !newClient}
                  className="flex-1 h-12 rounded-xl font-bold text-white shadow-lg transition-all duration-300 border-0 bg-gradient-to-r from-success-500 to-teal-500 hover:from-success-600 hover:to-teal-600 shadow-success-500/25 disabled:opacity-50"
                >
                  Create Job
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Stage Move Confirmation Modal */}
      <AnimatePresence>
        {confirmMove && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-100 dark:border-slate-800 p-8 max-w-md w-full shadow-2xl space-y-6"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-secondary-50 dark:bg-secondary-900/50 rounded-2xl text-secondary-600">
                  <AlertCircle size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
                    Confirm Stage Transition
                  </h3>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-0.5">
                    {confirmMove.job.id}
                  </p>
                </div>
              </div>

              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Are you sure you want to transition <strong className="text-slate-900 dark:text-slate-100">{confirmMove.job.project}</strong> from <span className="underline decoration-slate-300 dark:decoration-slate-700 font-bold">{confirmMove.job.stage}</span> to <span className="underline decoration-secondary-500 font-black text-secondary-600">{confirmMove.targetStage}</span>?
              </p>

              {confirmMove.targetStage === "Material Issued" && (
                <div className="rounded-2xl border border-success-200 bg-success-50/80 dark:bg-success-950/20 dark:border-success-800 p-4 space-y-2">
                  <p className="text-xs font-bold text-success-800 dark:text-success-300 uppercase tracking-widest flex items-center gap-1.5">
                    <Package size={14} />
                    Materials will be auto-assigned
                  </p>
                  <ul className="text-xs text-success-900/90 dark:text-success-200/90 space-y-1 max-h-32 overflow-y-auto">
                    {(confirmMove.job.requiredMaterials?.length
                      ? confirmMove.job.requiredMaterials
                      : getRequiredMaterialsForProject(confirmMove.job.project)
                    ).map((m) => (
                      <li key={m.name} className="flex justify-between gap-2">
                        <span className="truncate">{m.name}</span>
                        <span className="font-bold shrink-0">
                          {m.quantity} {m.unit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  className="flex-1 h-12 rounded-xl font-bold border-slate-200 dark:border-slate-700 bg-white"
                  onClick={() => setConfirmMove(null)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 h-12 rounded-xl font-black bg-secondary-600 hover:bg-secondary-700 text-white shadow-lg shadow-secondary-600/20 border-0"
                  onClick={() => {
                    updateJob({
                      ...confirmMove.job,
                      stage: confirmMove.targetStage,
                      progress: confirmMove.targetProgress !== undefined ? confirmMove.targetProgress : confirmMove.job.progress
                    });
                    setConfirmMove(null);
                  }}
                >
                  Confirm Move
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
