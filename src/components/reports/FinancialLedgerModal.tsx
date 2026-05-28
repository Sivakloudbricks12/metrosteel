import React from "react";
import { X, Coins } from "lucide-react";
import { cn } from "@/lib/utils";
import { Invoice } from "@/mock/invoices";
import { Payment } from "@/mock/payments";

interface FinancialLedgerModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoices: Invoice[];
  payments: Payment[];
}

export default function FinancialLedgerModal({
  isOpen,
  onClose,
  invoices,
  payments,
}: FinancialLedgerModalProps) {
  if (!isOpen) return null;

  const grossInvoiced = invoices.reduce((s, inv) => s + inv.amount, 0);
  const clearedSums = payments
    .filter((p) => p.status === "COMPLETED")
    .reduce((s, p) => s + p.amount, 0);
  const outstanding = payments
    .filter((p) => p.status === "PENDING")
    .reduce((s, p) => s + p.amount, 0);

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
          <Coins className="text-primary-500" /> Financial Collections & Outstanding Aged Receivables
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
          Client ledger status, settled sums, and pending collections.
        </p>
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            {
              label: "Gross Invoiced",
              value: `₹${grossInvoiced.toLocaleString("en-IN")}`,
              color: "text-slate-900 dark:text-slate-50",
            },
            {
              label: "Cleared Sums",
              value: `₹${clearedSums.toLocaleString("en-IN")}`,
              color: "text-emerald-600 dark:text-emerald-400",
            },
            {
              label: "Outstanding",
              value: `₹${outstanding.toLocaleString("en-IN")}`,
              color: "text-amber-500",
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
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Payment ID</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-center">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {payments.map((p, i) => (
                <tr
                  key={i}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300"
                >
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-slate-100">
                    {p.client}
                  </td>
                  <td className="px-4 py-3 font-mono">{p.id}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold">
                    ₹{p.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-slate-500">
                    {p.date}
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
