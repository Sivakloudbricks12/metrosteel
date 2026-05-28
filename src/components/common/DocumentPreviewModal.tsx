"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Printer, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  open: boolean;
  onClose: () => void;
  html: string | null;
  title?: string;
  onDownload?: () => void;
};

export function DocumentPreviewModal({
  open,
  onClose,
  html,
  title = "Document preview",
  onDownload,
}: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!open || !html || !iframeRef.current) return;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    iframeRef.current.src = url;

    return () => {
      URL.revokeObjectURL(url);
      if (iframeRef.current) iframeRef.current.src = "about:blank";
    };
  }, [open, html]);

  const handlePrint = () => {
    try {
      iframeRef.current?.contentWindow?.focus();
      iframeRef.current?.contentWindow?.print();
    } catch {
      window.print();
    }
  };

  return (
    <AnimatePresence>
      {open && html ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            className="relative flex flex-col w-full max-w-5xl h-[min(92vh,900px)] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white truncate">
                {title}
              </h3>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-1.5 rounded-xl font-bold hidden sm:inline-flex"
                  onClick={handlePrint}
                >
                  <Printer size={16} />
                  Print
                </Button>
                {onDownload ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1.5 rounded-xl font-bold"
                    onClick={onDownload}
                  >
                    <Download size={16} />
                    Download
                  </Button>
                ) : null}
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
                  aria-label="Close preview"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 bg-slate-100 dark:bg-slate-950 p-2 sm:p-4">
              <iframe
                ref={iframeRef}
                title={title}
                className="w-full h-full rounded-lg bg-white shadow-inner border border-slate-200"
                sandbox="allow-same-origin allow-modals allow-scripts"
              />
            </div>

            <div className="sm:hidden flex gap-2 p-3 border-t border-slate-100 shrink-0">
              <Button type="button" variant="outline" className="flex-1 rounded-xl font-bold" onClick={handlePrint}>
                <Printer size={16} className="mr-2" />
                Print
              </Button>
              <Button type="button" className="flex-1 rounded-xl font-bold" onClick={onClose}>
                Close
              </Button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
