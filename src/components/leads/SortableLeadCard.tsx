"use client";

import { useMemo } from "react";
import {
  Edit2,
  Trash2,
  Calendar,
  Plus,
  Clock,
  ChevronRight,
} from "lucide-react";
import { motion } from "framer-motion";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";
import { Lead } from "@/mock/leads";
import { useCRMStore } from "@/store/crmStore";
import { isToday } from "./helpers";

interface SortableLeadCardProps {
  lead: Lead;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
  onFollowUp: (lead: Lead) => void;
}

export const SortableLeadCard = ({
  lead,
  onEdit,
  onDelete,
  onFollowUp,
}: SortableLeadCardProps) => {
  const { quotations } = useCRMStore();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: lead.id, data: { type: "Lead", lead } });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  const leadDisplayValue = useMemo(() => {
    if (
      lead.status === "NEW" ||
      lead.status === "CONTACTED" ||
      lead.status === "WON" ||
      lead.status === "LOST"
    ) {
      return lead.value;
    }
    const quote = quotations.find(
      (q) =>
        q.leadId === lead.id ||
        (lead.type === "ORGANISATION" &&
          q.companyName.toLowerCase() ===
            (lead.companyName || "").toLowerCase()) ||
        (lead.type === "INDIVIDUAL" &&
          q.companyName.toLowerCase() ===
            (lead.individualName || "").toLowerCase()),
    );
    return quote?.grandTotal ?? lead.value;
  }, [lead, quotations]);

  const allFollowUps = lead.followUps ?? [];

  const todaysFollowUps = useMemo(() => {
    return allFollowUps
      .filter((f) => isToday(f.dateTime))
      .sort(
        (a, b) =>
          new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime(),
      );
  }, [allFollowUps]);

  const latestFollowUp = useMemo(() => {
    if (allFollowUps.length === 0) return null;
    return [...allFollowUps].sort(
      (a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime(),
    )[0];
  }, [allFollowUps]);

  const showLatestBlock =
    (lead.status === "NEW" || lead.status === "CONTACTED") &&
    latestFollowUp !== null &&
    !isToday(latestFollowUp.dateTime);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="bg-white dark:bg-slate-900 py-3.5 pl-4 pr-3.5 rounded-[18px] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-primary-500/40 dark:hover:border-primary-500/30 transition-all cursor-grab active:cursor-grabbing group relative overflow-hidden"
    >
      {/* Dynamic left status accent bar */}
      <div
        className={cn(
          "absolute left-0 top-0 bottom-0 w-1 transition-colors",
          lead.status === "NEW"
            ? "bg-primary-500"
            : lead.status === "CONTACTED"
            ? "bg-warning-500"
            : lead.status === "QUOTATION_SENT"
            ? "bg-secondary-500"
            : lead.status === "NEGOTIATION"
            ? "bg-purple-500"
            : lead.status === "WON"
            ? "bg-success-500"
            : "bg-danger-500"
        )}
      />
      <div className="flex justify-between items-center mb-1">
        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
          {lead.id}
        </span>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(lead);
            }}
            className="p-1 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950/20 rounded transition-all"
          >
            <Edit2 size={12} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(lead);
            }}
            className="p-1 text-slate-400 hover:text-danger-600 dark:hover:text-danger-400 hover:bg-danger-50 dark:hover:bg-danger-950/20 rounded transition-all"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      <h4 className="font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors text-sm mb-0.5 line-clamp-1">
        {lead.type === "ORGANISATION" ? lead.companyName : lead.individualName}
      </h4>
      <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5 font-medium">
        {lead.contactPerson}
      </p>

      {lead.status === "LOST" && lead.lostReason && (
        <div className="mt-2 p-2 bg-rose-50 dark:bg-rose-950/20 rounded-xl border border-rose-100 dark:border-rose-900/30 text-[10px] font-bold text-rose-700 dark:text-rose-400 leading-relaxed shadow-sm">
          <span className="font-extrabold uppercase tracking-wider block text-[8px] text-rose-500 dark:text-rose-400/80 mb-0.5">
            Lost Reason
          </span>
          {lead.lostReason}
        </div>
      )}

      {lead.status === "WON" && lead.remarks && (
        <div className="mt-2 p-2 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl border border-emerald-100 dark:border-emerald-900/30 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 leading-relaxed shadow-sm">
          <span className="font-extrabold uppercase tracking-wider block text-[8px] text-emerald-500 dark:text-emerald-400/80 mb-0.5">
            Negotiation Remarks
          </span>
          {lead.remarks}
        </div>
      )}

      {todaysFollowUps.length > 0 &&
        (lead.status === "NEW" || lead.status === "CONTACTED") && (
          <div className="mt-2.5 rounded-xl border border-primary-200 dark:border-primary-800/40 bg-primary-50/60 dark:bg-primary-950/20 overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-2.5 py-1.5 bg-primary-100/60 dark:bg-primary-900/30 border-b border-primary-200 dark:border-primary-800/40">
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-600" />
                </span>
                <span className="text-[9px] font-black uppercase tracking-wider text-primary-700 dark:text-primary-300">
                  Today&apos;s Follow-Ups
                </span>
                <span className="ml-0.5 px-1.5 py-0.5 bg-primary-600 text-white rounded-full text-[8px] font-black">
                  {todaysFollowUps.length}
                </span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onFollowUp(lead);
                }}
                className="text-[8px] font-black uppercase tracking-wider text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 flex items-center gap-0.5 transition-colors"
              >
                All <ChevronRight size={9} />
              </button>
            </div>

            <div className="divide-y divide-primary-100 dark:divide-primary-900/40">
              {todaysFollowUps.map((fu, idx) => {
                const fDateTime = new Date(fu.dateTime);
                const displayTime = fDateTime.toLocaleTimeString(undefined, {
                  hour: "2-digit",
                  minute: "2-digit",
                });
                const isOverdue =
                  fDateTime < new Date() && fu.status === "Pending";

                return (
                  <div key={fu.id ?? idx} className="px-2.5 py-2 space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1">
                        <Clock
                          size={9}
                          className={cn(
                            isOverdue ? "text-rose-500" : "text-primary-500",
                          )}
                        />
                        <span
                          className={cn(
                            "text-[10px] font-bold",
                            isOverdue
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-primary-700 dark:text-primary-300",
                          )}
                        >
                          {displayTime}
                          {isOverdue && " · Overdue"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        {fu.priority && (
                          <span
                            className={cn(
                              "px-1 py-0.5 rounded text-[7px] font-black uppercase",
                              fu.priority === "High"
                                ? "bg-rose-100  text-rose-700  dark:bg-rose-950/40  dark:text-rose-400"
                                : fu.priority === "Medium"
                                  ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                                  : "bg-primary-100  text-primary-700  dark:bg-primary-950/40  dark:text-primary-400",
                            )}
                          >
                            {fu.priority}
                          </span>
                        )}
                        <span
                          className={cn(
                            "px-1 py-0.5 rounded text-[7px] font-black uppercase border",
                            fu.status === "Pending"
                              ? "bg-amber-50  text-amber-700  border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30"
                              : fu.status === "Completed"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30"
                                : fu.status === "Quotation Sent"
                                  ? "bg-primary-50   text-primary-700   border-primary-200 dark:bg-primary-950/20 dark:text-primary-400 dark:border-primary-900/30"
                                  : "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900/30",
                          )}
                        >
                          {fu.status}
                        </span>
                      </div>
                    </div>

                    {fu.reason && (
                      <p className="text-[10px] font-extrabold text-slate-800 dark:text-slate-200 line-clamp-1 flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary-500 shrink-0" />
                        {fu.reason}
                      </p>
                    )}

                    {fu.remarks && (
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed font-medium">
                        {fu.remarks}
                      </p>
                    )}

                    {fu.nextAction && (
                      <span className="inline-block text-[8px] font-extrabold uppercase tracking-wider text-primary-700 bg-primary-100 dark:bg-primary-900/50 dark:text-primary-300 px-1.5 py-0.5 rounded-md mt-1 shadow-sm">
                        {fu.nextAction}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

      {showLatestBlock &&
        latestFollowUp &&
        (() => {
          const fDateTime = new Date(latestFollowUp.dateTime);
          const displayDate = fDateTime.toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          });
          const displayTime = fDateTime.toLocaleTimeString(undefined, {
            hour: "2-digit",
            minute: "2-digit",
          });
          const isPast =
            fDateTime < new Date() && latestFollowUp.status === "Pending";

          return (
            <div
              className={cn(
                "mt-2.5 p-3 rounded-xl border text-[10px] space-y-2 transition-all shadow-sm",
                isPast
                  ? "bg-rose-50/50 border-rose-100 dark:bg-rose-950/10 dark:border-rose-900/30 text-rose-800 dark:text-rose-300"
                  : "bg-slate-50/60 border-slate-200/60 dark:bg-slate-800/40 dark:border-slate-700/40",
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-black text-[8px] uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Latest Follow-Up
                </span>
                <div className="flex items-center gap-1">
                  {latestFollowUp.priority && (
                    <span
                      className={cn(
                        "px-1.5 py-0.5 rounded text-[7px] font-black uppercase shrink-0",
                        latestFollowUp.priority === "High"
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400"
                          : latestFollowUp.priority === "Medium"
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                            : "bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-400",
                      )}
                    >
                      {latestFollowUp.priority}
                    </span>
                  )}
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded text-[7px] font-black uppercase shrink-0",
                      latestFollowUp.status === "Pending"
                        ? "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30"
                        : latestFollowUp.status === "Completed"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30"
                          : latestFollowUp.status === "Quotation Sent"
                            ? "bg-primary-50 text-primary-700 border border-primary-200 dark:bg-primary-950/20 dark:text-primary-400 dark:border-primary-900/30"
                            : "bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900/30",
                    )}
                  >
                    {latestFollowUp.status}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800/60 pb-1.5">
                <div className="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-300">
                  <Calendar size={10} className="text-slate-400" />
                  <span>
                    {displayDate} @ {displayTime}
                  </span>
                  {isPast && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse"
                      title="Overdue follow-up!"
                    />
                  )}
                </div>
                {latestFollowUp.nextAction && (
                  <span className="font-extrabold text-[8px] text-primary-700 bg-primary-50 px-2 py-0.5 rounded-md uppercase tracking-wider dark:bg-primary-950 dark:text-primary-400 shadow-sm">
                    {latestFollowUp.nextAction}
                  </span>
                )}
              </div>

              {isPast && (
                <div className="px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 text-[7px] font-black uppercase tracking-wider w-max flex items-center gap-1">
                  ⚠️ OVERDUE ACTION
                </div>
              )}

              {latestFollowUp.reason && (
                <p className="text-slate-900 dark:text-slate-100 font-extrabold line-clamp-1 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary-500 shrink-0" />
                  {latestFollowUp.reason}
                </p>
              )}

              {latestFollowUp.remarks && (
                <p className="text-slate-500 dark:text-slate-400 font-medium line-clamp-2 leading-relaxed bg-white/60 dark:bg-slate-800/60 p-1.5 rounded-lg border border-slate-100 dark:border-slate-800/40">
                  {latestFollowUp.remarks}
                </p>
              )}

              <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800/60 flex justify-between items-center text-[8px] font-bold text-slate-400">
                <span>By: {latestFollowUp.createdBy || "Sales Agent"}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onFollowUp(lead);
                  }}
                  className="text-primary-600 dark:text-primary-400 hover:text-primary-700 flex items-center gap-0.5 transition-colors uppercase tracking-wider font-extrabold"
                >
                  History ({allFollowUps.length}){" "}
                  <ChevronRight size={10} />
                </button>
              </div>
            </div>
          );
        })()}

      {lead.status === "CONTACTED" && todaysFollowUps.length === 0 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onFollowUp(lead);
          }}
          className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-2 bg-warning-50 hover:bg-warning-100 dark:bg-warning-950/20 dark:hover:bg-warning-950/30 text-warning-700 hover:text-warning-800 dark:text-warning-400 border border-warning-200 dark:border-warning-900/30 rounded-xl text-[11px] font-bold transition-all shadow-sm active:scale-95"
        >
          <Calendar size={12} />+ Follow Up
        </button>
      )}

      {lead.status === "CONTACTED" && todaysFollowUps.length > 0 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onFollowUp(lead);
          }}
          className="mt-2 w-full flex items-center justify-center gap-1.5 py-1.5 border border-primary-200 dark:border-primary-800 text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-200 bg-transparent hover:bg-primary-50 dark:hover:bg-primary-950/20 rounded-xl text-[10px] font-bold transition-all active:scale-95"
        >
          <Plus size={11} />
          Add Another Follow-Up
        </button>
      )}

      <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-slate-100 dark:border-slate-800/80 gap-3">
        <div className="min-w-0">
          {lead.status !== "NEW" &&
          lead.status !== "CONTACTED" &&
          leadDisplayValue > 0 ? (
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">
                ₹{leadDisplayValue.toLocaleString("en-IN")}
              </span>
              <span className="text-[9px] font-black text-secondary-600 dark:text-secondary-400 uppercase tracking-widest block bg-secondary-50 dark:bg-secondary-950/30 border border-secondary-100/50 dark:border-secondary-900/30 px-1.5 py-0.5 rounded w-max">
                Quoted Cost
              </span>
            </div>
          ) : (
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500 font-mono">
              No quoted cost yet
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 min-w-0 shrink-0">
          <span
            className="text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 px-2 py-0.5 rounded-lg truncate max-w-[80px]"
            title={lead.assignedTo}
          >
            👤 {lead.assignedTo}
          </span>
          <div className="h-6 w-6 rounded-full border border-white dark:border-slate-800 bg-primary-100 dark:bg-primary-950/40 flex items-center justify-center text-[10px] font-black text-primary-600 dark:text-primary-400 shadow-sm shrink-0">
            {lead.assignedTo
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
        </div>
      </div>
    </div>
  );
};
