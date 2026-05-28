"use client";

import { motion } from "framer-motion";
import { Briefcase, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface QuotationValidationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoToQuotations: () => void;
}

export const QuotationValidationModal = ({
  isOpen,
  onClose,
  onGoToQuotations,
}: QuotationValidationModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-[24px] shadow-2xl w-full max-w-lg overflow-y-auto max-h-[90vh] custom-scrollbar border border-slate-200"
      >
        <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-warning-50 to-amber-50">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-warning-100 text-warning-600 rounded-full flex items-center justify-center shrink-0">
              <Briefcase size={18} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">
                Quotation Required
              </h3>
              <p className="text-slate-500 mt-0.5 text-xs font-semibold">
                Action Blocked by Sales Pipeline Rules
              </p>
            </div>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="rounded-xl border border-warning-100 bg-warning-50/40 p-4 text-xs font-semibold text-warning-800 leading-relaxed">
            ⚠️ A lead cannot be moved to Quoted until a quotation is created,
            items added, and marked as SENT or APPROVED.
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Button
              variant="ghost"
              className="h-12 rounded-xl font-bold text-slate-500 hover:bg-slate-100"
              onClick={onClose}
            >
              Close
            </Button>
            <Button
              className="h-12 rounded-xl font-black bg-primary-600 hover:bg-primary-700 text-white shadow-xl shadow-primary-600/20 flex items-center justify-center gap-2"
              onClick={onGoToQuotations}
            >
              Go to Quotation Page <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
