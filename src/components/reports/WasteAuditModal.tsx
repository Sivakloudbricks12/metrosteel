import React from "react";
import { X, Trash2, AlertTriangle, Receipt } from "lucide-react";
import { cn } from "@/lib/utils";
import { StockMovement, InventoryItem } from "@/mock/inventory";

interface WasteAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  stockMovements: StockMovement[];
  materials: InventoryItem[];
}

export default function WasteAuditModal({
  isOpen,
  onClose,
  stockMovements,
  materials,
}: WasteAuditModalProps) {
  if (!isOpen) return null;

  const scrapMovements = stockMovements.filter((s) => s.type === "scrap");
  const totalWaste = scrapMovements.reduce((s, m) => s + m.quantity, 0);
  const totalIssued = stockMovements.filter((s) => s.type === "issue").reduce((s, m) => s + m.quantity, 0);
  
  const lossRate = totalIssued > 0 ? ((totalWaste / totalIssued) * 100).toFixed(1) : "0.0";

  const totalLossCost = scrapMovements.reduce((sum, s) => {
    const mat = materials.find((m) => m.name.toLowerCase() === s.material.toLowerCase());
    const price = mat ? mat.price : 100;
    return sum + s.quantity * price;
  }, 0);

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
          <Trash2 className="text-danger-500" /> Waste & Loss Management Audit
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
          Audit trail of fabrication off-cuts, warehouse loss, and material recovery efficiency ratios.
        </p>

        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            {
              label: "Aggregated Scrap",
              value: `${totalWaste.toLocaleString()} units`,
              color: "text-slate-900 dark:text-slate-50",
            },
            {
              label: "Material Loss Rate",
              value: `${lossRate}%`,
              color: "text-danger-500 font-extrabold",
            },
            {
              label: "Estimated Scrap Cost",
              value: `₹${totalLossCost.toLocaleString("en-IN")}`,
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
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Material</th>
                <th className="px-4 py-3">Linked Job</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3 text-right">Cost Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {scrapMovements.length > 0 ? (
                scrapMovements.map((s, i) => {
                  const mat = materials.find((m) => m.name.toLowerCase() === s.material.toLowerCase());
                  const price = mat ? mat.price : 100;
                  return (
                    <tr
                      key={i}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300"
                    >
                      <td className="px-4 py-3 font-mono font-bold text-slate-400">
                        {s.id}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-slate-100">
                        {s.material}
                      </td>
                      <td className="px-4 py-3 text-left">
                        {s.workOrder ? (
                          <span className="inline-flex items-center gap-1 font-bold text-secondary-600 bg-secondary-50 dark:bg-secondary-950/20 px-2 py-0.5 rounded border border-secondary-100/50 shadow-sm text-[10px]">
                            <Receipt size={10} /> {s.workOrder}
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-2 py-0.5 rounded border border-slate-200/50">
                            Warehouse
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500 font-semibold">
                        {s.reason || "Cutting Loss"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-danger-500">
                        -{s.quantity} {mat?.unit || ""}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-950 dark:text-slate-50 font-bold">
                        ₹{(s.quantity * price).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400 italic">
                    No waste or scrap logged in inventory movements yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
