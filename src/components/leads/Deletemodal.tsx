"use client";

import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { Lead } from "@/mock/leads";
import { Button } from "@/components/ui/button";

interface DeleteModalProps {
  isOpen: boolean;
  lead: Lead | null;
  onConfirm: () => void;
  onClose: () => void;
}

export const DeleteModal = ({
  isOpen,
  lead,
  onConfirm,
  onClose,
}: DeleteModalProps) => {
  if (!isOpen || !lead) return null;

  const leadName =
    lead.type === "ORGANISATION" ? lead.companyName : lead.individualName;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-[24px] shadow-2xl w-full max-w-md overflow-hidden border border-danger-100"
      >
        <div className="p-8 text-center">
          <div className="h-16 w-16 bg-danger-50 text-danger-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trash2 size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">
            Delete Lead?
          </h3>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Are you sure you want to delete{" "}
            <span className="font-bold text-slate-900">{leadName}</span>? This
            action cannot be undone.
          </p>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              className="flex-1 h-12 rounded-xl font-bold text-slate-500"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              className="flex-1 h-12 rounded-xl font-bold bg-danger-600 hover:bg-danger-700 text-white shadow-lg shadow-danger-600/20"
            >
              Yes, Delete
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
