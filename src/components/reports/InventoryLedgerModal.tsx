import React from "react";
import { X, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { InventoryItem } from "@/mock/inventory";

interface InventoryLedgerModalProps {
  isOpen: boolean;
  onClose: () => void;
  materials: InventoryItem[];
}

export default function InventoryLedgerModal({
  isOpen,
  onClose,
  materials,
}: InventoryLedgerModalProps) {
  if (!isOpen) return null;

  const totalValuation = materials.reduce((s, m) => s + m.quantity * m.price, 0);
  const criticalReorders = materials.filter((m) => m.quantity <= m.minStock).length;
  const totalCategories = new Set(materials.map((m) => m.category)).size;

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
          <Package className="text-primary-500" /> Raw Materials Inventory Ledger
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
          Live analysis of structural assets, cost values, and reorder alerts.
        </p>
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            {
              label: "Valuation",
              value: `₹${totalValuation.toLocaleString("en-IN")}`,
              color: "text-slate-900 dark:text-slate-50",
            },
            {
              label: "Critical Reorders",
              value: `${criticalReorders} Items`,
              color: "text-rose-500",
            },
            {
              label: "Total Categories",
              value: `${totalCategories} Types`,
              color: "text-slate-900 dark:text-slate-50",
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
                <th className="px-4 py-3">Material</th>
                <th className="px-4 py-3 text-right">Available Stock</th>
                <th className="px-4 py-3 text-right">Reorder Threshold</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {materials.map((m, i) => {
                const isLow = m.quantity <= m.minStock;
                return (
                  <tr
                    key={i}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300"
                  >
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-slate-100">
                      {m.name}
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      {m.quantity} {m.unit}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-400">
                      {m.minStock} {m.unit}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-widest border",
                          isLow
                            ? "bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/20 dark:text-rose-400"
                            : "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400",
                        )}
                      >
                        {isLow ? "LOW STOCK" : "IN STOCK"}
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
