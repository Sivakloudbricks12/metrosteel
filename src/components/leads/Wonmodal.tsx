"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { Lead } from "@/mock/leads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface WonModalProps {
  isOpen: boolean;
  lead: Lead | null;
  quotedValue: number;
  wonNegotiatedPrice: string;
  wonRemarks: string;
  onPriceChange: (value: string) => void;
  onRemarksChange: (value: string) => void;
  onConfirm: () => void;
  onClose: () => void;
}

export const WonModal = ({
  isOpen,
  lead,
  quotedValue,
  wonNegotiatedPrice,
  wonRemarks,
  onPriceChange,
  onRemarksChange,
  onConfirm,
  onClose,
}: WonModalProps) => {
  if (!isOpen || !lead) return null;

  const formatDisplayValue = (val: string) => {
    if (!val) return "";
    if (val.endsWith(".")) {
      const num = Number(val.slice(0, -1));
      return Number.isNaN(num) ? val : num.toLocaleString("en-IN") + ".";
    }
    const parts = val.split(".");
    const integerPart = Number(parts[0]);
    const formattedInt = Number.isNaN(integerPart)
      ? parts[0]
      : integerPart.toLocaleString("en-IN");
    return parts.length > 1
      ? `${formattedInt}.${parts[1].slice(0, 2)}`
      : formattedInt;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/[^0-9.]/g, "");
    const parts = rawVal.split(".");
    let cleanVal =
      parts.length > 2 ? parts[0] + "." + parts.slice(1).join("") : rawVal;
    if (cleanVal.includes(".")) {
      const [intPart, decPart] = cleanVal.split(".");
      cleanVal = `${intPart}.${decPart.slice(0, 2)}`;
    }
    onPriceChange(cleanVal);
  };

  const finalValue = Number(wonNegotiatedPrice || quotedValue);
  const isDiscounted = finalValue < quotedValue;
  const isConfirmDisabled = isDiscounted && !wonRemarks.trim();

  return (
    <div className="fixed inset-0 bg-primary-900/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-[24px] shadow-2xl w-full max-w-lg overflow-y-auto max-h-[90vh] custom-scrollbar border border-slate-200"
      >
        <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-success-50 to-primary-50">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-success-100 text-success-600 rounded-full flex items-center justify-center shrink-0">
              <CheckCircle2 size={18} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">
                Negotiation done here!
              </h3>
              <p className="text-slate-500 mt-0.5 text-xs font-semibold">
                Convert this lead to WON status
              </p>
            </div>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Previous Quotation Cost
              </label>
              <div className="relative h-12 rounded-xl border border-slate-200 bg-slate-50 flex items-center text-slate-900 font-extrabold text-lg">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 select-none">
                  ₹
                </span>
                <span className="pl-8">
                  {Number(quotedValue).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Final Deal Price
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-900 font-extrabold text-lg select-none z-10 pointer-events-none">
                  ₹
                </span>
                <Input
                  type="text"
                  value={formatDisplayValue(wonNegotiatedPrice)}
                  onChange={handleChange}
                  className="pl-8 h-12 rounded-xl border border-slate-200 bg-white text-slate-900 font-extrabold text-lg"
                />
              </div>
            </div>
          </div>

          {isDiscounted && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Negotiation Remarks *
              </label>
              <textarea
                placeholder="Please enter remarks explaining the discount..."
                className="w-full min-h-[60px] h-[72px] p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none resize-none"
                value={wonRemarks}
                onChange={(e) => onRemarksChange(e.target.value)}
                required
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Button
              variant="ghost"
              className="h-12 rounded-xl font-bold text-slate-500 hover:bg-slate-100"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              className="h-12 rounded-xl font-black bg-success-600 hover:bg-success-700 text-white shadow-xl shadow-success-600/20"
              onClick={onConfirm}
              disabled={isConfirmDisabled}
            >
              Confirm & Won
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
