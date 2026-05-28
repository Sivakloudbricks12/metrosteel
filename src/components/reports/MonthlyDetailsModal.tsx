import React from "react";
import { X, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

interface MonthlyDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  salesPerformanceData: Array<{ month: string; sales: number; target: number }>;
}

export default function MonthlyDetailsModal({
  isOpen,
  onClose,
  salesPerformanceData,
}: MonthlyDetailsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-md z-50 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-7 w-full max-w-2xl border border-slate-200/50 dark:border-slate-800/80 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X size={18} />
        </button>
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2 mb-1">
          <BarChart3 className="text-primary-500" /> Monthly Performance Variance
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-6">
          Month-by-month collection performance against targets.
        </p>
        <div className="overflow-x-auto max-h-[350px] border border-slate-200/40 dark:border-slate-800/40 rounded-2xl overflow-y-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold sticky top-0 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Month</th>
                <th className="px-4 py-3 text-right">Actual Sales</th>
                <th className="px-4 py-3 text-right">Target Set</th>
                <th className="px-4 py-3 text-center">Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {salesPerformanceData.map((d, i) => {
                const varPct = Math.round(
                  ((d.sales - d.target) / d.target) * 100,
                );
                return (
                  <tr
                    key={i}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300"
                  >
                    <td className="px-4 py-3 font-bold">{d.month}</td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 dark:text-slate-100">
                      ₹{d.sales.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-500">
                      ₹{d.target.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border",
                          varPct >= 0
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400"
                            : "bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/20 dark:text-rose-400",
                        )}
                      >
                        {varPct >= 0 ? `+${varPct}%` : `${varPct}%`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
