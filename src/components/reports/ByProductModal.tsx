import React from "react";
import { X, PieChart as PieChartIcon } from "lucide-react";
import { InventoryItem } from "@/mock/inventory";

interface ByProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  materials: InventoryItem[];
}

export default function ByProductModal({
  isOpen,
  onClose,
  materials,
}: ByProductModalProps) {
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
          <PieChartIcon className="text-secondary-500" /> Raw Asset Valuations
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
          Inventory material quantities, rates, and computed stock valuation.
        </p>
        <div className="overflow-x-auto max-h-[350px] border border-slate-200/40 dark:border-slate-800/40 rounded-2xl overflow-y-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold sticky top-0 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Material</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3 text-right">Unit Price</th>
                <th className="px-4 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {materials.map((m, i) => (
                <tr
                  key={i}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300"
                >
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-slate-100">
                    {m.name}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200/50 dark:border-slate-700/50">
                      {m.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {m.quantity} {m.unit}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    ₹{m.price}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-secondary-500 dark:text-secondary-400">
                    ₹{(m.quantity * m.price).toLocaleString("en-IN")}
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
