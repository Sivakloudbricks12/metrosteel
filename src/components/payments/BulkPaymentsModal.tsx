"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, FileArchive, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Payment } from "@/mock/payments";
import { filterPaymentsByDate, exportPaymentsZip } from "@/lib/payments/exportPaymentsZip";

type Props = {
  open: boolean;
  onClose: () => void;
  payments: Payment[];
};

function defaultRange(payments: Payment[]) {
  const today = new Date().toISOString().split("T")[0];
  if (payments.length === 0) {
    const monthStart = new Date();
    monthStart.setDate(1);
    return { start: monthStart.toISOString().split("T")[0], end: today };
  }
  const dates = payments.map((p) => p.date).sort();
  return { start: dates[0], end: dates[dates.length - 1] };
}

export function BulkPaymentsModal({ open, onClose, payments }: Props) {
  const defaults = useMemo(() => defaultRange(payments), [payments]);
  const [startDate, setStartDate] = useState(defaults.start);
  const [endDate, setEndDate] = useState(defaults.end);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setStartDate(defaults.start);
      setEndDate(defaults.end);
      setError("");
    }
  }, [open, defaults.start, defaults.end]);

  const inRange = useMemo(
    () => filterPaymentsByDate(payments, startDate, endDate),
    [payments, startDate, endDate],
  );

  const invalidRange = Boolean(startDate && endDate && startDate > endDate);

  const handleExport = async () => {
    setError("");
    if (invalidRange) {
      setError("Start date must be on or before end date.");
      return;
    }
    if (inRange.length === 0) {
      setError("No payments found in this date range.");
      return;
    }

    setExporting(true);
    setProgress({ done: 0, total: inRange.length });
    try {
      await exportPaymentsZip(inRange, {
        zipName: `metro-payment-receipts_${startDate}_to_${endDate}.zip`,
        onProgress: (done, total) => setProgress({ done, total }),
      });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Export failed.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="bg-white dark:bg-slate-900 rounded-[28px] border shadow-2xl w-full max-w-md overflow-hidden"
          >
            <div className="flex items-center justify-between p-6 border-b">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-950/40 dark:text-primary-400 flex items-center justify-center">
                  <FileArchive size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">Bulk Payment Receipts</h3>
                  <p className="text-xs text-slate-500">Download all receipt PDFs as ZIP</p>
                </div>
              </div>
              <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 text-slate-400">
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                    <Calendar size={12} /> Start
                  </label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="h-11 rounded-xl" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                    <Calendar size={12} /> End
                  </label>
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="h-11 rounded-xl" />
                </div>
              </div>
              <p className="text-sm text-slate-600">
                <span className="font-bold text-slate-900">{inRange.length}</span> receipt
                {inRange.length === 1 ? "" : "s"} in range.
              </p>
              {exporting ? (
                <p className="text-xs font-bold text-primary-600 dark:text-primary-400">
                  Generating… {progress.done} / {progress.total}
                </p>
              ) : null}
              {error ? <p className="text-sm text-rose-600 font-medium">{error}</p> : null}
            </div>

            <div className="p-6 pt-0 flex gap-3">
              <Button variant="outline" className="flex-1 h-12 rounded-xl font-bold" onClick={onClose}>
                Cancel
              </Button>
              <Button
                className="flex-1 h-12 rounded-xl font-bold bg-primary-600 hover:bg-primary-700 text-white border-0 shadow-lg shadow-primary-500/10"
                disabled={exporting || inRange.length === 0}
                onClick={handleExport}
              >
                {exporting ? "Exporting…" : "Download ZIP"}
              </Button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
