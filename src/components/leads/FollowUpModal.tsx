"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Clock,
  MessageSquare,
  History,
  AlertCircle,
  X,
  Plus,
  Search,
  Briefcase,
  ArrowRight,
  Check,
  Activity,
  FileText,
  Mail,
  Phone,
  User,
  Bell,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Award,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Lead, FollowUp } from "@/mock/leads";
import { Quotation } from "@/mock/quotations";
import { useCRMStore } from "@/store/crmStore";
import { useAuthStore } from "@/store/authStore";

interface FollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead | null;
  onSave?: (updatedLead: Lead) => void;
}

export default function FollowUpModal({
  isOpen,
  onClose,
  lead,
  onSave,
}: FollowUpModalProps) {
  const router = useRouter();
  const { user } = useAuthStore();
  const { updateLead, addQuotation, quotations } = useCRMStore();

  // Decision State: "QUOTATION" or "FOLLOW_UP"
  const [decision, setDecision] = useState<"QUOTATION" | "FOLLOW_UP">(
    "FOLLOW_UP",
  );

  // Form Inputs State
  const [priority, setPriority] = useState<"High" | "Medium" | "Low">("Medium");
  const [followUpDate, setFollowUpDate] = useState("");
  const [followUpTime, setFollowUpTime] = useState("10:00");
  const [reasonText, setReasonText] = useState("");
  const [notesText, setNotesText] = useState("");
  const [nextActionType, setNextActionType] = useState("Call Back");

  // Filter/Search State for history list
  const [historySearch, setHistorySearch] = useState("");

  // Validation Error messages
  const [validationError, setValidationError] = useState("");
  const [successAnimation, setSuccessAnimation] = useState(false);

  // Initialize fields on open
  useEffect(() => {
    if (isOpen && lead) {
      setValidationError("");
      setNotesText("");
      setReasonText("");
      setPriority("Medium");
      setDecision("FOLLOW_UP");
      setNextActionType("Call Back");

      // Set default date to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const yyyy = tomorrow.getFullYear();
      const mm = String(tomorrow.getMonth() + 1).padStart(2, "0");
      const dd = String(tomorrow.getDate()).padStart(2, "0");
      setFollowUpDate(`${yyyy}-${mm}-${dd}`);
      setFollowUpTime("10:00");
    }
  }, [isOpen, lead]);

  // Quick Action Chips definitions
  const quickActionChips = [
    {
      label: " Call Back",
      action: "Call Back",
      reason: "Follow up phone call to discuss interest & timeline.",
    },
    {
      label: " Send Mail",
      action: "Send Mail",
      reason:
        "Send company brochure, metal specification documents, or project scope.",
    },
    {
      label: " Meeting",
      action: "Client Meeting",
      reason: "F2F site meeting to evaluate steel structural specifications.",
    },
    {
      label: " Negotiation",
      action: "Negotiation",
      reason:
        "Discussion regarding volumetric steel discounts and payment terms.",
    },
  ];

  // Chip click handler
  const handleChipClick = (chip: (typeof quickActionChips)[0]) => {
    setNextActionType(chip.action);
    setReasonText(chip.reason);
    if (!notesText) {
      setNotesText(
        `Scheduled: ${chip.action} to discuss project requirements.`,
      );
    }
  };

  // Check if a follow-up is overdue
  const isOverdue = (fDate: string, fTime: string) => {
    try {
      const combinedString = `${fDate}T${fTime}`;
      const fDateTime = new Date(combinedString);
      return fDateTime < new Date();
    } catch (e) {
      return false;
    }
  };

  // Localized state follow-ups history list (sorted by latest at top)
  const historyList = useMemo(() => {
    if (!lead || !lead.followUps) return [];

    // Create copy and sort chronological descending
    const sorted = [...lead.followUps].sort((a, b) => {
      return new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime();
    });

    // Filter based on search query
    if (!historySearch.trim()) return sorted;
    return sorted.filter(
      (item) =>
        (item.remarks || "")
          .toLowerCase()
          .includes(historySearch.toLowerCase()) ||
        (item.reason || "")
          .toLowerCase()
          .includes(historySearch.toLowerCase()) ||
        (item.status || "")
          .toLowerCase()
          .includes(historySearch.toLowerCase()) ||
        (item.nextAction || "")
          .toLowerCase()
          .includes(historySearch.toLowerCase()) ||
        (item.createdBy || "")
          .toLowerCase()
          .includes(historySearch.toLowerCase()),
    );
  }, [lead, historySearch]);

  // Perform form validation
  const validateForm = () => {
    if (decision === "FOLLOW_UP") {
      if (!followUpDate) {
        setValidationError("Please select a follow-up date.");
        return false;
      }
      if (!followUpTime) {
        setValidationError("Please select a follow-up time.");
        return false;
      }
      if (!reasonText.trim()) {
        setValidationError(
          "Please enter a follow-up reason or select a quick action chip.",
        );
        return false;
      }
    }
    if (!notesText.trim()) {
      setValidationError("Please enter follow-up discussion notes.");
      return false;
    }
    setValidationError("");
    return true;
  };

  // Dynamic status badges mapping
  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "Pending":
        return "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800/40";
      case "Completed":
        return "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800/40";
      case "Quotation Sent":
        return "bg-primary-50 text-primary-700 border border-primary-200 dark:bg-primary-900/20 dark:text-primary-300 dark:border-primary-800/40";
      case "Negotiation":
        return "bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800/40";
      default:
        return "bg-slate-50 text-slate-700 border border-slate-200";
    }
  };

  // Dynamic priority badge styles
  const getPriorityBadgeClass = (p: string) => {
    switch (p) {
      case "High":
        return "bg-rose-50 text-rose-700 border border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30";
      case "Medium":
        return "bg-amber-50 text-amber-700 border border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30";
      case "Low":
        return "bg-primary-50 text-primary-700 border border-primary-100 dark:bg-primary-950/20 dark:text-primary-400 dark:border-primary-900/30";
      default:
        return "bg-slate-50 text-slate-700 border border-slate-100";
    }
  };

  // Log follow up dynamic sub-action ("+ Add New Follow Up")
  const handleAddNewFollowUp = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!lead) return;
    if (!validateForm()) return;

    // Create the follow-up log item
    const formattedDateTime = `${followUpDate}T${followUpTime}`;
    const newFollowUp: FollowUp = {
      id: `FW-${Date.now()}`,
      dateTime: formattedDateTime,
      status: decision === "QUOTATION" ? "Quotation Sent" : "Pending",
      remarks: notesText.trim(),
      reason:
        decision === "QUOTATION"
          ? "Proceeded to quotation workflow"
          : reasonText.trim(),
      priority: decision === "QUOTATION" ? undefined : priority,
      createdBy: user?.name || lead.assignedTo || "Sales Agent",
      nextAction: decision === "QUOTATION" ? "Quotation Sent" : nextActionType,
      notes: notesText.trim(),
    } as any;

    const updatedFollowUps = [newFollowUp, ...(lead.followUps || [])];
    const updatedLead: Lead = {
      ...lead,
      followUps: updatedFollowUps,
      lastFollowUp: formattedDateTime,
      status: decision === "QUOTATION" ? "QUOTATION_SENT" : lead.status,
    };

    // Save to global CRM Store
    updateLead(updatedLead);

    // Call onSave callback if exists
    if (onSave) {
      onSave(updatedLead);
    }

    // Direct success notification animation triggers
    setSuccessAnimation(true);
    setTimeout(() => {
      setSuccessAnimation(false);
    }, 1500);

    // Clear form fields for next entry
    setNotesText("");
    setReasonText("");
    setValidationError("");
  };

  // Save changes & close modal handler
  const handleSaveAndClose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead) return;

    if (!validateForm()) return;

    const formattedDateTime = `${followUpDate}T${followUpTime}`;
    const newFollowUp: FollowUp = {
      id: `FW-${Date.now()}`,
      dateTime: formattedDateTime,
      status: decision === "QUOTATION" ? "Quotation Sent" : "Pending",
      remarks: notesText.trim(),
      reason:
        decision === "QUOTATION"
          ? "Proceeded to quotation workflow"
          : reasonText.trim(),
      priority: decision === "QUOTATION" ? undefined : priority,
      createdBy: user?.name || lead.assignedTo || "Sales Agent",
      nextAction: decision === "QUOTATION" ? "Quotation Sent" : nextActionType,
      notes: notesText.trim(),
    } as any;

    const updatedFollowUps = [newFollowUp, ...(lead.followUps || [])];
    const updatedLead: Lead = {
      ...lead,
      followUps: updatedFollowUps,
      lastFollowUp: formattedDateTime,
      status: decision === "QUOTATION" ? "QUOTATION_SENT" : lead.status,
    };

    updateLead(updatedLead);

    if (onSave) {
      onSave(updatedLead);
    }

    onClose();
  };

  // Convert to quotation and route
  const handleConvertToQuotation = () => {
    if (!lead) return;

    // Create automatically generated draft quotation
    const leadValue = lead.value || 50000;
    const newQuote: Quotation = {
      id: `QT-2026-${100 + quotations.length + 1}`,
      leadId: lead.id,
      companyName:
        lead.type === "ORGANISATION"
          ? lead.companyName || ""
          : lead.individualName || "",
      contactPerson: lead.contactPerson,
      contactEmail: lead.email,
      projectReference: `PROJ-${lead.id}`,
      date: new Date().toISOString().split("T")[0],
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      currency: "INR",
      items: [
        {
          id: "1",
          description:
            "Steel Fabrication Work (Auto-Generated Initial Estimate)",
          qty: 1,
          unit: "Nos",
          rate: leadValue,
          discount: 0,
          taxRate: 18,
          amount: leadValue,
        },
      ],
      subTotal: leadValue,
      discountTotal: 0,
      taxTotal: leadValue * 0.18,
      grandTotal: leadValue * 1.18,
      status: "DRAFT",
      version: 1,
      notes: `Auto-generated from Follow-Up transition for ${lead.type === "ORGANISATION" ? lead.companyName : lead.individualName}`,
    };

    // Add to Store
    addQuotation(newQuote);

    // Save the follow up log
    const nowStr = new Date().toISOString();
    const newFollowUp: FollowUp = {
      id: `FW-${Date.now()}`,
      dateTime: nowStr,
      status: "Quotation Sent",
      remarks:
        notesText.trim() ||
        `Proceeded to create structural steel quotation for ₹${leadValue.toLocaleString()}`,
      reason: "Proceeded to quotation stage",
      createdBy: user?.name || lead.assignedTo || "Sales Agent",
      nextAction: "Quotation Review",
      notes:
        notesText.trim() ||
        `Proceeded to create structural steel quotation for ₹${leadValue.toLocaleString()}`,
    } as any;

    const updatedFollowUps = [newFollowUp, ...(lead.followUps || [])];
    const updatedLead: Lead = {
      ...lead,
      followUps: updatedFollowUps,
      lastFollowUp: nowStr,
      status: "QUOTATION_SENT",
    };

    updateLead(updatedLead);

    if (onSave) {
      onSave(updatedLead);
    }

    onClose();
  };

  if (!isOpen || !lead) return null;

  const leadName =
    lead.type === "ORGANISATION" ? lead.companyName : lead.individualName;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
        {/* Animated modal wrapper */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl w-full max-w-5xl overflow-hidden border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row max-h-[90vh]"
        >
          {/* LEFT SIDE: FORM & DECISION PANEL */}
          <div className="flex-1 p-6 md:p-8 overflow-y-auto custom-scrollbar flex flex-col justify-between border-r border-slate-100 dark:border-slate-800">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary-500 bg-primary-50 dark:bg-primary-950/30 px-2.5 py-1 rounded-full">
                    Client Follow-Up Manager
                  </span>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-2 tracking-tight">
                    Follow Up Decision
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400 text-xs font-semibold mt-1">
                    Manage sales pipeline actions for{" "}
                    <span className="text-primary-600 dark:text-primary-400 font-bold">
                      {leadName}
                    </span>
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="h-10 w-10 md:hidden rounded-xl flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-400 hover:text-slate-600 transition-all"
                >
                  <X size={18} />
                </button>
              </div>

              {/* SUCCESS MESSAGE POP */}
              <AnimatePresence>
                {successAnimation && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mb-4 bg-emerald-50 text-emerald-800 p-3 rounded-2xl text-xs font-bold border border-emerald-100 flex items-center gap-2"
                  >
                    <Check
                      size={14}
                      className="h-4 w-4 bg-emerald-500 text-white rounded-full p-0.5"
                    />
                    New follow-up added successfully to timeline!
                  </motion.div>
                )}
              </AnimatePresence>

              {/* VALIDATION ERROR PANEL */}
              {validationError && (
                <div className="mb-4 bg-rose-50 border border-rose-100 text-rose-800 p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2.5">
                  <AlertTriangle size={16} className="text-rose-600 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}

              <form onSubmit={handleSaveAndClose} className="space-y-6">
                {/* 2. DYNAMIC FIELD PANEL */}
                <div className="space-y-4">
                  {/* Date & Time Picker */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Follow Up Date *
                      </label>
                      <div className="relative">
                        <Calendar
                          size={16}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <Input
                          type="date"
                          value={followUpDate}
                          onChange={(e) => setFollowUpDate(e.target.value)}
                          className="pl-10 h-11 bg-slate-50/50 border-slate-200 rounded-xl text-xs font-semibold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Follow Up Time *
                      </label>
                      <div className="relative">
                        <Clock
                          size={16}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <Input
                          type="time"
                          value={followUpTime}
                          onChange={(e) => setFollowUpTime(e.target.value)}
                          className="pl-10 h-11 bg-slate-50/50 border-slate-200 rounded-xl text-xs font-semibold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Quick Action Chips */}
                  <div className="space-y-2">
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                      Quick Action Chips (click to auto-fill)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {quickActionChips.map((chip, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleChipClick(chip)}
                          className={cn(
                            "px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer",
                            nextActionType === chip.action
                              ? "bg-primary-600 text-white border-primary-600 shadow-sm"
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
                          )}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Follow Up Reason and Priority Dropdown */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2 space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Follow Up Reason / Target *
                      </label>
                      <Input
                        placeholder="e.g. Discuss steel volumetric pricing discount structures..."
                        value={reasonText}
                        onChange={(e) => setReasonText(e.target.value)}
                        className="h-11 bg-slate-50/50 border-slate-200 rounded-xl text-xs font-semibold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Priority Status
                      </label>
                      <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as any)}
                        className="w-full h-11 px-3.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all appearance-none"
                      >
                        <option value="High">🔴 High Priority</option>
                        <option value="Medium">🟡 Medium Priority</option>
                        <option value="Low">🔵 Low Priority</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 3. FOLLOW UP NOTES SECTION */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Follow Up Discussion Notes *
                  </label>
                  <textarea
                    placeholder="Enter follow up discussion notes... (Include specific customer requests, metal thickness variants discussed, site logistics requirements)"
                    className="w-full min-h-[100px] h-[120px] p-4 bg-slate-50/50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-700 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none resize-none"
                    value={notesText}
                    onChange={(e) => setNotesText(e.target.value)}
                    required
                  />
                </div>
              </form>
            </div>

            {/* STICKY FOOTER IN LEFT PANEL */}
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900">
              <Button
                type="button"
                variant="ghost"
                className="h-12 px-5 rounded-2xl font-bold text-slate-500 hover:bg-slate-100"
                onClick={onClose}
              >
                Cancel
              </Button>

              <button
                type="button"
                onClick={handleAddNewFollowUp}
                className="h-12 px-5 rounded-2xl border border-slate-200 hover:bg-slate-50 active:bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
              >
                <Plus size={16} />+ Add New Follow Up
              </button>

              <Button
                onClick={handleSaveAndClose}
                className="flex-1 h-12 rounded-2xl font-black bg-primary-600 hover:bg-primary-700 text-white shadow-xl shadow-primary-600/20 text-xs"
              >
                Save & Close Follow Up
              </Button>
            </div>
          </div>

          {/* RIGHT SIDE: TIMELINE HISTORY LOGS PANEL */}
          <div className="w-full md:w-[420px] bg-slate-50 dark:bg-slate-900/60 p-6 md:p-8 flex flex-col justify-between max-h-full">
            <div className="h-full flex flex-col overflow-hidden">
              {/* History Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/60 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl flex items-center justify-center shrink-0">
                    <History size={16} />
                  </div>
                  <div>
                    <h4 className="font-black text-sm text-slate-950 dark:text-white">
                      Follow Up History
                    </h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">
                      Timeline records for this lead
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="hidden md:flex h-8 w-8 rounded-lg items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-all border border-slate-200 dark:border-slate-800"
                >
                  <X size={16} />
                </button>
              </div>

              {/* History Search/Filter Bar */}
              <div className="my-4 relative">
                <Search
                  size={14}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                  placeholder="Filter history log..."
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  className="pl-9 h-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl text-[11px] font-semibold"
                />
                {historySearch && (
                  <button
                    onClick={() => setHistorySearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-400 hover:text-slate-600 uppercase"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Scrollable Timeline List */}
              <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-4 max-h-[50vh] md:max-h-[60vh]">
                {historyList.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-48 text-slate-300 border-2 border-dashed border-slate-200/50 rounded-2xl bg-white dark:bg-slate-800/20 p-6 text-center">
                    <MessageSquare size={28} className="opacity-20 mb-2" />
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      No Records Found
                    </p>
                    <p className="text-[9px] font-medium text-slate-400 mt-1 max-w-[180px]">
                      Add follow-ups using the form to populate the
                      chronological timeline.
                    </p>
                  </div>
                ) : (
                  <div className="relative pl-4 border-l-2 border-slate-200 dark:border-slate-800 ml-2 space-y-6 py-2">
                    {historyList.map((item, idx) => {
                      const fDateTime = new Date(item.dateTime);
                      const displayDate = fDateTime.toLocaleDateString(
                        undefined,
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        },
                      );
                      const displayTime = fDateTime.toLocaleTimeString(
                        undefined,
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      );

                      const overdueFlag =
                        item.status === "Pending" &&
                        isOverdue(
                          item.dateTime.split("T")[0],
                          item.dateTime.split("T")[1] || "00:00",
                        );

                      return (
                        <div key={item.id || idx} className="relative group">
                          {/* Timeline node icon */}
                          <div
                            className={cn(
                              "absolute -left-[25px] top-1 h-5 w-5 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] shadow-sm z-10 transition-transform group-hover:scale-110",
                              item.status === "Pending"
                                ? "bg-amber-500 text-white"
                                : "bg-emerald-500 text-white",
                              overdueFlag &&
                                "bg-rose-500 border-rose-300 animate-pulse",
                            )}
                          >
                            {item.status === "Pending" ? (
                              <Clock size={10} />
                            ) : (
                              <Check size={10} />
                            )}
                          </div>

                          {/* Historical Card Content */}
                          <div
                            className={cn(
                              "bg-white dark:bg-slate-800 p-4 rounded-2xl border transition-all hover:shadow-md",
                              overdueFlag
                                ? "border-rose-200 dark:border-rose-900 bg-rose-50/20 dark:bg-rose-950/5 shadow-sm"
                                : "border-slate-100 dark:border-slate-700/60",
                            )}
                          >
                            {/* Card Header metadata */}
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <span className="text-[10px] font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                                <Calendar
                                  size={10}
                                  className="text-slate-400"
                                />
                                {displayDate} @ {displayTime}
                              </span>

                              <div className="flex flex-col items-end gap-1.5 shrink-0">
                                <span
                                  className={cn(
                                    "px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider shrink-0",
                                    getStatusBadgeClass(item.status),
                                  )}
                                >
                                  {item.status}
                                </span>
                                {item.priority && (
                                  <span
                                    className={cn(
                                      "px-1.5 py-0.5 rounded text-[8px] font-black uppercase shrink-0",
                                      getPriorityBadgeClass(item.priority),
                                    )}
                                  >
                                    {item.priority}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Overdue highlight element */}
                            {overdueFlag && (
                              <div className="mb-2 px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 text-[8px] font-black uppercase tracking-widest w-max flex items-center gap-1">
                                <AlertCircle size={8} /> OVERDUE FOLLOW UP
                              </div>
                            )}

                            {/* Reason details */}
                            <p className="text-[11px] font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 line-clamp-2">
                              <span className="h-1.5 w-1.5 rounded-full bg-primary-500 shrink-0" />
                              {item.reason}
                            </p>

                            {/* Discussion Notes / Remarks */}
                            {item.remarks && (
                              <div className="mt-2 text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-normal border-t border-slate-50 dark:border-slate-700/50 pt-2 bg-slate-50 dark:bg-slate-800/40 p-2 rounded-xl">
                                <span className="font-extrabold uppercase text-[7px] text-slate-400 block mb-1 tracking-wider">
                                  Discussion Notes
                                </span>
                                {item.remarks}
                              </div>
                            )}

                            {/* Footer tags */}
                            <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 dark:border-slate-700/50 pt-2 gap-3 text-[9px] text-slate-400">
                              <span className="font-semibold text-slate-400 dark:text-slate-500">
                                👤 By:{" "}
                                <span className="font-black text-slate-600 dark:text-slate-300">
                                  {item.createdBy || "System"}
                                </span>
                              </span>
                              {item.nextAction && (
                                <span
                                  className="font-extrabold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 uppercase tracking-widest shrink-0 max-w-[120px] truncate"
                                  title={item.nextAction}
                                >
                                  ➔ {item.nextAction}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom details card */}
            <div className="mt-6 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm shrink-0 flex items-center gap-3">
              <div className="h-10 w-10 bg-primary-50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 rounded-xl flex items-center justify-center shrink-0">
                <Bell size={18} className="animate-bounce" />
              </div>
              <div>
                <span className="text-[8px] font-black uppercase tracking-wider text-slate-400 block">
                  Total touchpoints
                </span>
                <span className="text-sm font-black text-slate-900 dark:text-white">
                  {lead.followUps ? lead.followUps.length : 0} logs registered
                </span>
                <p className="text-[9px] text-slate-500 mt-0.5 leading-none">
                  Keeps customer relations synchronized.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
