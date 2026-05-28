"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Plus,
  Edit2,
  Building2,
  User,
  Mail,
  Phone,
  CreditCard,
  Building,
  Briefcase,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Lead } from "@/mock/leads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormErrors } from "./types";
import { FieldError } from "./FieldError";

interface LeadFormModalProps {
  isOpen: boolean;
  editingLead: Lead | null;
  newLead: Partial<Lead>;
  formErrors: FormErrors;
  formTouched: boolean;
  users: { id: string; name: string }[];
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onLeadChange: (lead: Partial<Lead>) => void;
  onFieldBlur: (field: keyof FormErrors) => void;
}

export const LeadFormModal = ({
  isOpen,
  editingLead,
  newLead,
  formErrors,
  formTouched,
  users,
  onClose,
  onSubmit,
  onLeadChange,
  onFieldBlur,
}: LeadFormModalProps) => {
  const errorCount = Object.keys(formErrors).length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-primary-900/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 40 }}
        className="bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl w-full max-w-2xl overflow-hidden border border-white/20"
      >
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-primary-50 to-secondary-50">
          <div>
            <h3 className="text-2xl font-black text-primary-900 tracking-tight flex items-center gap-3">
              {editingLead ? (
                <Edit2 className="text-primary-600" />
              ) : (
                <Plus className="text-primary-600" />
              )}
              {editingLead ? "Update Lead" : "Create New Lead"}
            </h3>
            <p className="text-slate-500 mt-1">
              Capture production-ready business details
            </p>
          </div>
          <button
            onClick={onClose}
            className="h-12 w-12 rounded-2xl flex items-center justify-center bg-white border border-slate-200 text-slate-400 hover:text-slate-600 transition-all shadow-sm hover:shadow-md"
          >
            <X size={24} />
          </button>
        </div>

        <form
          onSubmit={onSubmit}
          className="p-8 max-h-[70vh] overflow-y-auto custom-scrollbar space-y-8"
          noValidate
        >
          {/* Validation summary banner */}
          <AnimatePresence>
            {formTouched && errorCount > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-start gap-3 px-4 py-3.5 bg-danger-50 border border-danger-200 rounded-2xl"
              >
                <AlertCircle
                  size={16}
                  className="text-danger-600 mt-0.5 shrink-0"
                />
                <div>
                  <p className="text-xs font-black text-danger-700">
                    {errorCount} field{errorCount > 1 ? "s need" : " needs"}{" "}
                    your attention
                  </p>
                  <p className="text-[10px] text-danger-500 mt-0.5">
                    Please correct the highlighted fields below before
                    submitting.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Type Selection */}
          <div className="space-y-3">
            <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
              Account Type
            </label>
            <div className="grid grid-cols-2 gap-4">
              {(["ORGANISATION", "INDIVIDUAL"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onLeadChange({ ...newLead, type: t })}
                  className={cn(
                    "flex items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all font-bold",
                    newLead.type === t
                      ? "bg-primary-600 border-primary-600 text-white shadow-lg shadow-primary-600/20"
                      : "bg-slate-50 border-slate-200 text-slate-500 hover:border-primary-200",
                  )}
                >
                  {t === "ORGANISATION" ? (
                    <Building2 size={20} />
                  ) : (
                    <User size={20} />
                  )}
                  {t === "ORGANISATION" ? "Organisation" : "Individual"}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Company / Individual Name */}
            <div
              className="space-y-2"
              data-field-error={
                formErrors.companyName || formErrors.individualName
                  ? "true"
                  : undefined
              }
            >
              <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                {newLead.type === "ORGANISATION" ? "Company Name" : "Full Name"}
                <span className="text-danger-500 ml-1">*</span>
              </label>
              <div className="relative">
                {newLead.type === "ORGANISATION" ? (
                  <Building2
                    size={18}
                    className={cn(
                      "absolute left-4 top-1/2 -translate-y-1/2",
                      formErrors.companyName
                        ? "text-danger-400"
                        : "text-primary-500",
                    )}
                  />
                ) : (
                  <User
                    size={18}
                    className={cn(
                      "absolute left-4 top-1/2 -translate-y-1/2",
                      formErrors.individualName
                        ? "text-danger-400"
                        : "text-primary-500",
                    )}
                  />
                )}
                <Input
                  placeholder={
                    newLead.type === "ORGANISATION"
                      ? "e.g. Metro Builders Ltd"
                      : "e.g. John Doe"
                  }
                  className={cn(
                    "pl-12 h-14 bg-slate-50/50 rounded-2xl focus:ring-4 transition-all font-medium",
                    formErrors.companyName || formErrors.individualName
                      ? "border-danger-300 focus:ring-danger-500/10 bg-danger-50/30"
                      : "border-slate-200 focus:ring-primary-500/10",
                  )}
                  value={
                    newLead.type === "ORGANISATION"
                      ? newLead.companyName || ""
                      : newLead.individualName || ""
                  }
                  onChange={(e) =>
                    onLeadChange({
                      ...newLead,
                      [newLead.type === "ORGANISATION"
                        ? "companyName"
                        : "individualName"]: e.target.value,
                      contactPerson:
                        newLead.type === "INDIVIDUAL"
                          ? e.target.value
                          : newLead.contactPerson,
                    })
                  }
                  onBlur={() =>
                    onFieldBlur(
                      newLead.type === "ORGANISATION"
                        ? "companyName"
                        : "individualName",
                    )
                  }
                />
              </div>
              <AnimatePresence>
                <FieldError
                  message={
                    newLead.type === "ORGANISATION"
                      ? formErrors.companyName
                      : formErrors.individualName
                  }
                />
              </AnimatePresence>
            </div>

            {/* Contact Person */}
            <div
              className="space-y-2"
              data-field-error={formErrors.contactPerson ? "true" : undefined}
            >
              <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                Contact Person <span className="text-danger-500 ml-1">*</span>
              </label>
              <div className="relative">
                <User
                  size={18}
                  className={cn(
                    "absolute left-4 top-1/2 -translate-y-1/2",
                    formErrors.contactPerson
                      ? "text-danger-400"
                      : "text-slate-400",
                  )}
                />
                <Input
                  placeholder="Key decision maker"
                  className={cn(
                    "pl-12 h-14 bg-slate-50/50 rounded-2xl transition-all font-medium",
                    formErrors.contactPerson
                      ? "border-danger-300 focus:ring-danger-500/10 bg-danger-50/30"
                      : "border-slate-200",
                  )}
                  value={newLead.contactPerson || ""}
                  onChange={(e) =>
                    onLeadChange({ ...newLead, contactPerson: e.target.value })
                  }
                  onBlur={() => onFieldBlur("contactPerson")}
                />
              </div>
              <FieldError message={formErrors.contactPerson} />
            </div>

            {/* Email */}
            <div
              className="space-y-2"
              data-field-error={formErrors.email ? "true" : undefined}
            >
              <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                Email Address <span className="text-danger-500 ml-1">*</span>
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className={cn(
                    "absolute left-4 top-1/2 -translate-y-1/2",
                    formErrors.email ? "text-danger-400" : "text-slate-400",
                  )}
                />
                <Input
                  type="email"
                  placeholder="email@domain.com"
                  className={cn(
                    "pl-12 h-14 bg-slate-50/50 rounded-2xl transition-all font-medium",
                    formErrors.email
                      ? "border-danger-300 focus:ring-danger-500/10 bg-danger-50/30"
                      : "border-slate-200",
                  )}
                  value={newLead.email || ""}
                  onChange={(e) =>
                    onLeadChange({ ...newLead, email: e.target.value })
                  }
                  onBlur={() => onFieldBlur("email")}
                />
              </div>
              <FieldError message={formErrors.email} />
            </div>

            {/* Phone */}
            <div
              className="space-y-2"
              data-field-error={formErrors.phone ? "true" : undefined}
            >
              <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                Phone Number <span className="text-danger-500 ml-1">*</span>
              </label>
              <div className="relative">
                <Phone
                  size={18}
                  className={cn(
                    "absolute left-4 top-1/2 -translate-y-1/2",
                    formErrors.phone ? "text-danger-400" : "text-slate-400",
                  )}
                />
                <Input
                  placeholder="e.g. 9876543210"
                  className={cn(
                    "pl-12 h-14 bg-slate-50/50 rounded-2xl transition-all font-medium",
                    formErrors.phone
                      ? "border-danger-300 focus:ring-danger-500/10 bg-danger-50/30"
                      : "border-slate-200",
                  )}
                  value={newLead.phone || ""}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9+\s-]/g, "");
                    onLeadChange({ ...newLead, phone: val });
                  }}
                  onBlur={() => onFieldBlur("phone")}
                  maxLength={10}
                />
              </div>
              <FieldError message={formErrors.phone} />
            </div>
          </div>

          {/* Tax Details */}
          <div className="p-6 bg-slate-50 rounded-[24px] space-y-6 border border-slate-200/60">
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
              <CreditCard size={18} className="text-primary-600" />
              Tax & Business Identification
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* PAN */}
              <div
                className="space-y-2"
                data-field-error={formErrors.panNumber ? "true" : undefined}
              >
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                  PAN Number
                </label>
                <Input
                  placeholder="ABCDE1234F"
                  className={cn(
                    "h-12 rounded-xl uppercase font-mono transition-all",
                    formErrors.panNumber
                      ? "border-danger-300 bg-danger-50/30 focus:ring-danger-500/10"
                      : "bg-white border-slate-200",
                  )}
                  value={newLead.panNumber || ""}
                  onChange={(e) =>
                    onLeadChange({
                      ...newLead,
                      panNumber: e.target.value.toUpperCase(),
                    })
                  }
                  onBlur={() => onFieldBlur("panNumber")}
                  maxLength={10}
                />
                <FieldError message={formErrors.panNumber} />
              </div>

              {/* GST — organisations only */}
              {newLead.type === "ORGANISATION" && (
                <div
                  className="space-y-2"
                  data-field-error={formErrors.gstNumber ? "true" : undefined}
                >
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                    GST Number
                  </label>
                  <Input
                    placeholder="27ABCDE1234F1Z5"
                    className={cn(
                      "h-12 rounded-xl uppercase font-mono transition-all",
                      formErrors.gstNumber
                        ? "border-danger-300 bg-danger-50/30 focus:ring-danger-500/10"
                        : "bg-white border-slate-200",
                    )}
                    value={newLead.gstNumber || ""}
                    onChange={(e) =>
                      onLeadChange({
                        ...newLead,
                        gstNumber: e.target.value.toUpperCase(),
                      })
                    }
                    onBlur={() => onFieldBlur("gstNumber")}
                    maxLength={15}
                  />
                  <FieldError message={formErrors.gstNumber} />
                </div>
              )}
            </div>
          </div>

          {/* Bank Details */}
          <div className="p-6 bg-primary-50/50 rounded-[24px] space-y-6 border border-primary-100">
            <h4 className="font-bold text-primary-900 flex items-center gap-2">
              <Building size={18} className="text-primary-600" />
              Bank Details
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Account Holder Name */}
              <div
                className="space-y-2"
                data-field-error={formErrors.accountName ? "true" : undefined}
              >
                <label className="text-[10px] font-black text-primary-400 uppercase tracking-widest ml-1">
                  Account Holder Name
                </label>
                <Input
                  placeholder="Exact as per bank"
                  className={cn(
                    "h-12 rounded-xl transition-all",
                    formErrors.accountName
                      ? "border-danger-300 bg-danger-50/30"
                      : "bg-white border-primary-100",
                  )}
                  value={newLead.bankDetails?.accountName || ""}
                  onChange={(e) =>
                    onLeadChange({
                      ...newLead,
                      bankDetails: {
                        ...newLead.bankDetails!,
                        accountName: e.target.value,
                      },
                    })
                  }
                  onBlur={() => onFieldBlur("accountName")}
                />
                <FieldError message={formErrors.accountName} />
              </div>

              {/* Account Number */}
              <div
                className="space-y-2"
                data-field-error={formErrors.accountNumber ? "true" : undefined}
              >
                <label className="text-[10px] font-black text-primary-400 uppercase tracking-widest ml-1">
                  Account Number
                </label>
                <Input
                  placeholder="9 – 18 digit number"
                  className={cn(
                    "h-12 rounded-xl font-mono transition-all",
                    formErrors.accountNumber
                      ? "border-danger-300 bg-danger-50/30"
                      : "bg-white border-primary-100",
                  )}
                  value={newLead.bankDetails?.accountNumber || ""}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "");
                    onLeadChange({
                      ...newLead,
                      bankDetails: {
                        ...newLead.bankDetails!,
                        accountNumber: val,
                      },
                    });
                  }}
                  onBlur={() => onFieldBlur("accountNumber")}
                  maxLength={18}
                />
                <FieldError message={formErrors.accountNumber} />
              </div>

              {/* Bank Name */}
              <div
                className="space-y-2"
                data-field-error={formErrors.bankName ? "true" : undefined}
              >
                <label className="text-[10px] font-black text-primary-400 uppercase tracking-widest ml-1">
                  Bank Name
                </label>
                <Input
                  placeholder="e.g. HDFC Bank"
                  className={cn(
                    "h-12 rounded-xl transition-all",
                    formErrors.bankName
                      ? "border-danger-300 bg-danger-50/30"
                      : "bg-white border-primary-100",
                  )}
                  value={newLead.bankDetails?.bankName || ""}
                  onChange={(e) =>
                    onLeadChange({
                      ...newLead,
                      bankDetails: {
                        ...newLead.bankDetails!,
                        bankName: e.target.value,
                      },
                    })
                  }
                  onBlur={() => onFieldBlur("bankName")}
                />
                <FieldError message={formErrors.bankName} />
              </div>

              {/* IFSC */}
              <div
                className="space-y-2"
                data-field-error={formErrors.ifscCode ? "true" : undefined}
              >
                <label className="text-[10px] font-black text-primary-400 uppercase tracking-widest ml-1">
                  IFSC Code
                </label>
                <Input
                  placeholder="HDFC0000001"
                  className={cn(
                    "h-12 rounded-xl uppercase font-mono transition-all",
                    formErrors.ifscCode
                      ? "border-danger-300 bg-danger-50/30"
                      : "bg-white border-primary-100",
                  )}
                  value={newLead.bankDetails?.ifscCode || ""}
                  onChange={(e) =>
                    onLeadChange({
                      ...newLead,
                      bankDetails: {
                        ...newLead.bankDetails!,
                        ifscCode: e.target.value.toUpperCase(),
                      },
                    })
                  }
                  onBlur={() => onFieldBlur("ifscCode")}
                  maxLength={11}
                />
                <FieldError message={formErrors.ifscCode} />
              </div>
            </div>
          </div>

          {/* Source & Executive */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                Lead Source
              </label>
              <div className="relative">
                <Briefcase
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <select
                  className="w-full pl-12 h-14 bg-slate-50/50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-primary-500/10 transition-all appearance-none font-medium"
                  value={newLead.source}
                  onChange={(e) =>
                    onLeadChange({ ...newLead, source: e.target.value })
                  }
                >
                  <option value="Website">Website</option>
                  <option value="Reference">Reference</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Cold Call">Cold Call</option>
                  <option value="Exhibition">Exhibition</option>
                  <option value="Manual Entry">Manual Entry</option>
                </select>
              </div>
            </div>

            <div
              className="space-y-2"
              data-field-error={formErrors.assignedTo ? "true" : undefined}
            >
              <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                Sales Executive <span className="text-danger-500 ml-1">*</span>
              </label>
              <div className="relative">
                <User
                  size={18}
                  className={cn(
                    "absolute left-4 top-1/2 -translate-y-1/2",
                    formErrors.assignedTo
                      ? "text-danger-400"
                      : "text-slate-400",
                  )}
                />
                <select
                  className={cn(
                    "w-full pl-12 h-14 rounded-2xl text-sm outline-none focus:ring-4 transition-all appearance-none font-medium border",
                    formErrors.assignedTo
                      ? "border-danger-300 bg-danger-50/30 focus:ring-danger-500/10"
                      : "bg-slate-50/50 border-slate-200 focus:ring-primary-500/10",
                  )}
                  value={newLead.assignedTo || ""}
                  onChange={(e) =>
                    onLeadChange({ ...newLead, assignedTo: e.target.value })
                  }
                  onBlur={() => onFieldBlur("assignedTo")}
                >
                  <option value="" disabled>
                    Select Executive
                  </option>
                  {users.map((u) => (
                    <option key={u.id} value={u.name}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
              <FieldError message={formErrors.assignedTo} />
            </div>
          </div>

          {/* Submit row */}
          <div className="pt-4 flex items-center gap-4">
            <Button
              type="button"
              variant="ghost"
              className="flex-1 h-14 rounded-2xl font-bold text-slate-500 hover:bg-slate-100"
              onClick={onClose}
            >
              Discard
            </Button>
            <Button
              type="submit"
              className={cn(
                "flex-1 h-14 rounded-2xl font-black text-white shadow-xl text-lg flex items-center justify-center gap-3 group transition-all",
                formTouched && errorCount > 0
                  ? "bg-slate-400 cursor-not-allowed shadow-none"
                  : "bg-primary-600 hover:bg-primary-700 shadow-primary-600/20",
              )}
            >
              {editingLead ? "Save Changes" : "Create Lead"}
              <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
