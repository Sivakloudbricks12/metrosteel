"use client";

import { useMemo } from "react";
import { Plus, Briefcase } from "lucide-react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { cn } from "@/lib/utils";
import { Lead, LeadStatus } from "@/mock/leads";
import { useCRMStore } from "@/store/crmStore";
import { SortableLeadCard } from "./SortableLeadCard";
import { isToday } from "./helpers";

interface DroppableStageProps {
  stage: { id: LeadStatus; title: string; color: string };
  stageLeads: Lead[];
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
  onFollowUp: (lead: Lead) => void;
}

export const DroppableStage = ({
  stage,
  stageLeads,
  onEdit,
  onDelete,
  onFollowUp,
}: DroppableStageProps) => {
  const { setNodeRef } = useDroppable({
    id: stage.id,
    data: { type: "Stage" },
  });
  const { quotations } = useCRMStore();

  const getLeadDisplayValue = (l: Lead) => {
    if (
      l.status === "NEW" ||
      l.status === "CONTACTED" ||
      l.status === "WON" ||
      l.status === "LOST"
    ) {
      return l.value;
    }
    const quote = quotations.find(
      (q) =>
        q.leadId === l.id ||
        (l.type === "ORGANISATION" &&
          q.companyName.toLowerCase() ===
            (l.companyName || "").toLowerCase()) ||
        (l.type === "INDIVIDUAL" &&
          q.companyName.toLowerCase() ===
            (l.individualName || "").toLowerCase()),
    );
    return quote?.grandTotal ?? l.value;
  };

  const totalStageValue = useMemo(() => {
    return stageLeads.reduce((s, l) => s + getLeadDisplayValue(l), 0);
  }, [stageLeads, quotations]);

  const todayFollowUpCount = useMemo(() => {
    return stageLeads.filter((l) =>
      (l.followUps ?? []).some((f) => isToday(f.dateTime)),
    ).length;
  }, [stageLeads]);

  const STAGE_THEMES: Record<
    LeadStatus,
    { bg: string; border: string; glow: string; text: string; headerDot: string }
  > = {
    NEW: {
      bg: "bg-slate-50/40 dark:bg-slate-900/30",
      border: "border-slate-200/60 dark:border-slate-800/60",
      glow: "shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]",
      text: "text-slate-800 dark:text-slate-200",
      headerDot: "bg-primary-500 dark:bg-primary-400",
    },
    CONTACTED: {
      bg: "bg-amber-50/10 dark:bg-amber-950/5",
      border: "border-amber-100/50 dark:border-amber-900/30",
      glow: "shadow-[inset_0_1px_2px_rgba(245,158,11,0.02)]",
      text: "text-amber-800 dark:text-amber-200",
      headerDot: "bg-warning-500 dark:bg-warning-400",
    },
    QUOTATION_SENT: {
      bg: "bg-primary-50/10 dark:bg-primary-950/5",
      border: "border-primary-100/50 dark:border-primary-900/30",
      glow: "shadow-[inset_0_1px_2px_rgba(var(--color-primary-500),0.02)]",
      text: "text-primary-800 dark:text-primary-200",
      headerDot: "bg-secondary-500 dark:bg-secondary-400",
    },
    NEGOTIATION: {
      bg: "bg-purple-50/10 dark:bg-purple-950/5",
      border: "border-purple-100/50 dark:border-purple-900/30",
      glow: "shadow-[inset_0_1px_2px_rgba(168,85,247,0.02)]",
      text: "text-purple-800 dark:text-purple-200",
      headerDot: "bg-purple-500 dark:bg-purple-400",
    },
    WON: {
      bg: "bg-success-50/10 dark:bg-success-950/5",
      border: "border-success-100/50 dark:border-success-900/30",
      glow: "shadow-[inset_0_1px_2px_rgba(var(--color-success-500),0.02)]",
      text: "text-success-800 dark:text-success-200",
      headerDot: "bg-success-500 dark:bg-success-400",
    },
    LOST: {
      bg: "bg-danger-50/10 dark:bg-danger-950/5",
      border: "border-danger-100/50 dark:border-danger-900/30",
      glow: "shadow-[inset_0_1px_2px_rgba(var(--color-danger-500),0.02)]",
      text: "text-danger-800 dark:text-danger-200",
      headerDot: "bg-danger-500 dark:bg-danger-400",
    },
  };

  const theme = STAGE_THEMES[stage.id];

  return (
    <div ref={setNodeRef} className="flex flex-col gap-4 min-w-[320px] w-full">
      <div className="flex items-center justify-between px-3">
        <div className="flex items-center gap-3">
          <div className={cn("h-2.5 w-2.5 rounded-full shadow-sm animate-pulse", theme.headerDot)} />
          <div>
            <h3 className={cn("font-black text-sm uppercase tracking-wider", theme.text)}>
              {stage.title}
            </h3>
            {stage.id !== "NEW" && stage.id !== "CONTACTED" && (
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-0.5">
                ₹{(totalStageValue / 1000).toFixed(0)}k total
              </p>
            )}
          </div>
          <span className="bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-black px-2.5 py-0.5 rounded-xl border border-slate-200/60 dark:border-slate-800/80 shadow-sm ml-1">
            {stageLeads.length}
          </span>
          {todayFollowUpCount > 0 && (
            <span className="flex items-center gap-1.5 bg-primary-50 text-primary-700 dark:bg-primary-950/30 dark:text-primary-400 text-[9px] font-black px-2.5 py-0.5 rounded-xl border border-primary-200 dark:border-primary-800 shadow-sm">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary-600" />
              </span>
              {todayFollowUpCount} today
            </span>
          )}
        </div>
      </div>

      <SortableContext
        id={stage.id}
        items={stageLeads.map((l) => l.id)}
        strategy={verticalListSortingStrategy}
      >
        <div
          className={cn(
            "flex flex-col gap-3 p-3 rounded-[28px] min-h-[320px] border transition-all duration-300 backdrop-blur-sm pr-1.5 overflow-y-auto max-h-[65vh] scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800",
            cn(theme.bg, theme.border, theme.glow)
          )}
        >
          {stageLeads.map((lead) => (
            <SortableLeadCard
              key={lead.id}
              lead={lead}
              onEdit={onEdit}
              onDelete={onDelete}
              onFollowUp={onFollowUp}
            />
          ))}

          {stageLeads.length === 0 && (
            <div className="flex flex-col items-center justify-center h-40 text-slate-300 dark:text-slate-600 border-2 border-dashed border-slate-200/40 dark:border-slate-800/40 rounded-[24px] bg-slate-50/20 dark:bg-slate-900/10">
              <Briefcase size={22} className="mb-2 opacity-30" />
              <p className="text-[10px] font-extrabold uppercase tracking-widest opacity-40">
                Empty Stage
              </p>
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
};
