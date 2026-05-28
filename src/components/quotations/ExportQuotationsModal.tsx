"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Download, FileArchive, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Quotation } from "@/mock/quotations";
import { filterQuotationsByDate, exportQuotationsZip } from "@/lib/quotations/exportZip";

type Props = {
  open: boolean;
  onClose: () => void;
  quotations: Quotation[];
};

function defaultRange(quotations: Quotation[]) {
  const today = new Date().toISOString().split("T")[0];
  if (quotations.length === 0) {
    const monthStart = new Date();
    monthStart.setDate(1);
    return {
      start: monthStart.toISOString().split("T")[0],
      end: today,
    };
  }
  const dates = quotations.map((q) => q.date).sort();
  return { start: dates[0], end: dates[dates.length - 1] };
}

export function ExportQuotationsModal({ open, onClose, quotations }: Props) {
  const defaults = useMemo(() => defaultRange(quotations), [quotations]);
  const [startDate, setStartDate] = useState(defaults.start);
  const [endDate, setEndDate] = useState(defaults.end);

  useEffect(() => {
    if (open) {
      setStartDate(defaults.start);
      setEndDate(defaults.end);
      setError("");
    }
  }, [open, defaults.start, defaults.end]);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [error, setError] = useState("");

  const inRange = useMemo(
    () => filterQuotationsByDate(quotations, startDate, endDate),
    [quotations, startDate, endDate],
  );

  const invalidRange = Boolean(startDate && endDate && startDate > endDate);

  const handleExport = async () => {
    setError("");
    if (invalidRange) {
      setError("Start date must be on or before end date.");
      return;
    }
    if (inRange.length === 0) {
      setError("No quotations found in this date range.");
      return;
    }

    setExporting(true);
    setProgress({ done: 0, total: inRange.length });
    try {
      await exportQuotationsZip(inRange, {
        zipName: `metro-quotations_${startDate}_to_${endDate}.zip`,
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
      {open && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            className="relative w-full max-w-lg rounded-[28px] bg-white p-8 shadow-[0_24px_80px_rgb(0,0,0,0.18)]"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>

            <div className="mb-6 flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                <FileArchive size={26} />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Export Quotations</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Download all quotations in the date range as a ZIP of PDF files.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Calendar size={14} className="text-slate-400" />
                  Start date
                </span>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-11 rounded-xl"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Calendar size={14} className="text-slate-400" />
                  End date
                </span>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-11 rounded-xl"
                />
              </label>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm">
              <span className="font-bold text-slate-900">{inRange.length}</span>
              <span className="text-slate-600">
                {" "}
                quotation{inRange.length === 1 ? "" : "s"} will be included
              </span>
              {invalidRange && (
                <p className="mt-1 text-xs font-medium text-danger-600">Invalid date range.</p>
              )}
            </div>

            {error && (
              <p className="mt-3 text-sm font-medium text-danger-600">{error}</p>
            )}

            {exporting && progress.total > 0 && (
              <p className="mt-3 text-xs font-medium text-primary-600">
                Generating PDFs… {progress.done} / {progress.total}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse sm:flex-row gap-3">
              <Button
                type="button"
                variant="outline"
                className="h-12 flex-1 rounded-xl font-bold"
                onClick={onClose}
                disabled={exporting}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="h-12 flex-1 rounded-xl font-bold gap-2 bg-gradient-to-r from-primary-600 to-secondary-600 text-white border-0"
                onClick={handleExport}
                disabled={exporting || invalidRange || inRange.length === 0}
              >
                <Download size={16} />
                {exporting ? "Exporting…" : "Download ZIP"}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
