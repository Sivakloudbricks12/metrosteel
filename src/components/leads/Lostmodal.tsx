"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LostModalProps {
  isOpen: boolean;
  lostReasonText: string;
  onReasonChange: (value: string) => void;
  onConfirm: () => void;
  onClose: () => void;
}

export const LostModal = ({
  isOpen,
  lostReasonText,
  onReasonChange,
  onConfirm,
  onClose,
}: LostModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-primary-900/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-[24px] shadow-2xl w-full max-w-lg overflow-y-auto max-h-[90vh] custom-scrollbar border border-slate-200"
      >
        <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-danger-50 to-amber-50">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-danger-100 text-danger-600 rounded-full flex items-center justify-center shrink-0">
              <X size={18} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">
                Why was this lead lost?
              </h3>
              <p className="text-slate-500 mt-0.5 text-xs font-semibold">
                Provide feedback for sales insights
              </p>
            </div>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Quick Select Category (Optional)
              </label>
              <select
                className="w-full h-12 px-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none appearance-none"
                onChange={(e) => onReasonChange(e.target.value)}
              >
                <option value="">-- Choose a reason --</option>
                <option value="Competitor Price offered is lower">
                  Competitor Price offered is lower
                </option>
                <option value="Budget limitations / Constraints">
                  Budget limitations / Constraints
                </option>
                <option value="Technical or feature mismatches">
                  Technical or feature mismatches
                </option>
                <option value="Project postponed or cancelled indefinitely">
                  Project postponed or cancelled indefinitely
                </option>
                <option value="Customer stopped responding / Cold">
                  Customer stopped responding / Cold
                </option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Specify / Type Reason (Required)
              </label>
              <textarea
                placeholder="Type custom or modify selected reason here..."
                className="w-full min-h-[60px] h-[80px] p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none resize-none"
                value={lostReasonText}
                onChange={(e) => onReasonChange(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Button
              variant="ghost"
              className="h-12 rounded-xl font-bold text-slate-500 hover:bg-slate-100"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              className="h-12 rounded-xl font-black bg-danger-600 hover:bg-danger-700 text-white shadow-xl shadow-danger-600/20"
              onClick={onConfirm}
              disabled={!lostReasonText}
            >
              Confirm & Lost
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
