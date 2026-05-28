"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, FileArchive, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Invoice } from "@/mock/invoices";
import { filterInvoicesByDate, exportInvoicesZip } from "@/lib/invoices/exportZip";

type Props = {
  open: boolean;
  onClose: () => void;
  invoices: Invoice[];
};

function defaultRange(invoices: Invoice[]) {
  const today = new Date().toISOString().split("T")[0];
  if (invoices.length === 0) {
    const monthStart = new Date();
    monthStart.setDate(1);
    return {
      start: monthStart.toISOString().split("T")[0],
      end: today,
    };
  }
  const dates = invoices.map((i) => i.date).sort();
  return { start: dates[0], end: dates[dates.length - 1] };
}

export function BulkInvoicesModal({ open, onClose, invoices }: Props) {
  const defaults = useMemo(() => defaultRange(invoices), [invoices]);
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
    () => filterInvoicesByDate(invoices, startDate, endDate),
    [invoices, startDate, endDate],
  );

  const invalidRange = Boolean(startDate && endDate && startDate > endDate);

  const handleExport = async () => {
    setError("");
    if (invalidRange) {
      setError("Start date must be on or before end date.");
      return;
    }
    if (inRange.length === 0) {
      setError("No invoices found in this date range.");
      return;
    }

    setExporting(true);
    setProgress({ done: 0, total: inRange.length });
    try {
      await exportInvoicesZip(inRange, {
        zipName: `metro-invoices_${startDate}_to_${endDate}.zip`,
        onProgress: (done, total) => setProgress({ done, total }),
      });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-100 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden"
          >
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center">
                  <FileArchive size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">Bulk Invoices</h3>
                  <p className="text-xs text-slate-500 font-medium">Download all PDFs as ZIP</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-400"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                    <Calendar size={12} /> Start
                  </label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="h-11 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                    <Calendar size={12} /> End
                  </label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="h-11 rounded-xl"
                  />
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-400">
                <span className="font-bold text-slate-900 dark:text-white">{inRange.length}</span> invoice
                {inRange.length === 1 ? "" : "s"} will be exported as individual PDFs inside a ZIP file.
              </p>

              {exporting ? (
                <p className="text-xs font-bold text-primary-600">
                  Generating… {progress.done} / {progress.total}
                </p>
              ) : null}

              {error ? <p className="text-sm text-danger-600 font-medium">{error}</p> : null}
            </div>

            <div className="p-6 pt-0 flex gap-3">
              <Button variant="outline" className="flex-1 h-12 rounded-xl font-bold" onClick={onClose}>
                Cancel
              </Button>
              <Button
                className="flex-1 h-12 rounded-xl font-bold bg-primary-600 hover:bg-primary-700 text-white border-0"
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
