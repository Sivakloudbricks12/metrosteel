import React from "react";
import { X, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";
import { FabricationJob } from "@/mock/production";

interface ProductionOutputModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobs: FabricationJob[];
}

export default function ProductionOutputModal({
  isOpen,
  onClose,
  jobs,
}: ProductionOutputModalProps) {
  if (!isOpen) return null;

  const activeJobs = jobs.filter((j) => j.stage !== "Completed").length;
  const completedJobs = jobs.filter((j) => j.stage === "Completed").length;
  const avgProgress = Math.round(jobs.reduce((s, j) => s + j.progress, 0) / (jobs.length || 1));

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-md z-50 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-7 w-full max-w-3xl border border-slate-200/50 dark:border-slate-800/80 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X size={18} />
        </button>
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2 mb-1">
          <Cpu className="text-secondary-500" /> Live Shop Floor Output & Efficiency
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
          Operational pipeline of active fabrication jobs, scheduling, and bottlenecks.
        </p>
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            {
              label: "Active Jobs",
              value: `${activeJobs} Orders`,
              color: "text-slate-900 dark:text-slate-50",
            },
            {
              label: "Completed",
              value: `${completedJobs} Orders`,
              color: "text-emerald-600 dark:text-emerald-400",
            },
            {
              label: "Avg. Progress",
              value: `${avgProgress}%`,
              color: "text-secondary-500 dark:text-secondary-400",
            },
          ].map((s, i) => (
            <div
              key={i}
              className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200/30"
            >
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">
                {s.label}
              </p>
              <p className={cn("text-lg font-bold", s.color)}>{s.value}</p>
            </div>
          ))}
        </div>
        <div className="overflow-x-auto max-h-[260px] border border-slate-200/40 dark:border-slate-800/40 rounded-2xl overflow-y-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold sticky top-0 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Work Order</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3 text-right">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {jobs.map((j, i) => (
                <tr
                  key={i}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300"
                >
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-slate-100">
                    {j.id}
                  </td>
                  <td className="px-4 py-3 font-semibold">{j.client}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-widest border",
                        j.stage === "Completed"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400"
                          : j.stage === "In Progress"
                            ? "bg-secondary-50 text-secondary-700 border-secondary-100 dark:bg-secondary-950/20 dark:text-secondary-400"
                            : "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400",
                      )}
                    >
                      {j.stage}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-secondary-500 h-full"
                          style={{ width: `${j.progress}%` }}
                        />
                      </div>
                      <span className="font-mono font-bold w-8">
                        {j.progress}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
