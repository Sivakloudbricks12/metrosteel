import { motion, AnimatePresence } from "framer-motion";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type Quotation } from "@/mock/quotations";

interface DeleteQuotationDialogProps {
  open: boolean;
  quotation: Quotation | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteQuotationDialog({
  open,
  quotation,
  onConfirm,
  onCancel,
}: DeleteQuotationDialogProps) {
  return (
    <AnimatePresence>
      {open && quotation && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md rounded-[32px] bg-white p-8 shadow-[0_20px_60px_rgb(0,0,0,0.15)] overflow-hidden text-center"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-gradient-to-b from-danger-50 to-white -z-10" />
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                delay: 0.1,
                type: "spring",
                stiffness: 300,
                damping: 20,
              }}
              className="h-24 w-24 bg-danger-100 text-danger-600 rounded-full flex items-center justify-center mx-auto mb-6 relative"
            >
              <div className="absolute inset-0 rounded-full border-4 border-white shadow-sm" />
              <Trash2 size={40} strokeWidth={1.5} />
            </motion.div>
            <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">
              Delete Quotation?
            </h3>
            <p className="text-slate-500 text-base mb-8 leading-relaxed px-2">
              Are you sure you want to delete quotation{" "}
              <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                {quotation.id}
              </span>{" "}
              for{" "}
              <span className="font-bold text-slate-900">
                {quotation.companyName}
              </span>
              ?
              <br />
              This will permanently remove it.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <Button
                variant="outline"
                className="w-full sm:flex-1 h-14 rounded-2xl font-bold text-slate-600 border-slate-200 hover:bg-slate-50 transition-all duration-300"
                onClick={onCancel}
              >
                Cancel
              </Button>
              <Button
                onClick={onConfirm}
                className="w-full sm:flex-1 h-14 rounded-2xl font-bold bg-danger-600 hover:bg-danger-700 text-white shadow-[0_8px_25px_rgb(225,29,72,0.25)] hover:shadow-[0_12px_30px_rgb(225,29,72,0.35)] hover:-translate-y-0.5 transition-all duration-300 border-0"
              >
                Yes, Delete
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
