"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import {
  Plus,
  Calendar,
  LayoutGrid,
  List as ListIcon,
  Search,
  User,
  Edit2,
  Trash2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { DataTable } from "@/components/common/DataTable";
import { Lead, LeadStatus } from "@/mock/leads";
import { Client } from "@/mock/clients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useCRMStore } from "@/store/crmStore";
import FollowUpModal from "@/components/leads/FollowUpModal";

// Sub-components
import { STAGES } from "@/components/leads/constants";
import { FormErrors } from "@/components/leads/types";
import { validateLeadForm } from "@/components/leads/helpers";
import { LeadsStats } from "@/components/leads/Leadsstats";
import { DroppableStage } from "@/components/leads/DroppableStage";
import { LeadFormModal } from "@/components/leads/Leadformmodal";
import { NegotiationModal } from "@/components/leads/Negotiationmodal";
import { WonModal } from "@/components/leads/Wonmodal";
import { LostModal } from "@/components/leads/Lostmodal";
import { QuotationValidationModal } from "@/components/leads/Quotationvalidationmodal";
import { DeleteModal } from "@/components/leads/Deletemodal";

// -----------------------------------------------------------------------------
// Main leads page component
// -----------------------------------------------------------------------------
export default function LeadsPage() {
  const router = useRouter();

  const [view, setView] = useState<"table" | "kanban">("kanban");
  const {
    leads,
    quotations,
    invoices,
    clients,
    users,
    addLead,
    updateLead,
    deleteLead,
    addClient,
    updateClient,
    updateQuotation,
    deleteQuotation,
    deleteInvoice,
    deleteClient,
  } = useCRMStore();

  const [executiveSearch, setExecutiveSearch] = useState("");

  // ---------------------------------------------------------------------------
  // Derived lead list — auto-promote to QUOTATION_SENT when a quote exists
  // ---------------------------------------------------------------------------
  const mappedLeads = useMemo(() => {
    return leads.map((l) => {
      if (l.status === "NEW" || l.status === "CONTACTED") {
        const hasQuote = quotations.some(
          (q) =>
            q.leadId === l.id ||
            (l.type === "ORGANISATION" &&
              q.companyName.toLowerCase() ===
                (l.companyName || "").toLowerCase()) ||
            (l.type === "INDIVIDUAL" &&
              q.companyName.toLowerCase() ===
                (l.individualName || "").toLowerCase()),
        );
        if (hasQuote) return { ...l, status: "QUOTATION_SENT" as LeadStatus };
      }
      return l;
    });
  }, [leads, quotations]);

  const filteredLeads = useMemo(() => {
    if (!executiveSearch.trim()) return mappedLeads;
    return mappedLeads.filter((lead) =>
      (lead.assignedTo || "")
        .toLowerCase()
        .includes(executiveSearch.toLowerCase()),
    );
  }, [mappedLeads, executiveSearch]);

  // ---------------------------------------------------------------------------
  // Modal state
  // ---------------------------------------------------------------------------
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);

  const [activeLead, setActiveLead] = useState<Lead | null>(null);

  const [isNegotiationModalOpen, setIsNegotiationModalOpen] = useState(false);
  const [pendingNegotiationLead, setPendingNegotiationLead] =
    useState<Lead | null>(null);
  const [negotiatedPrice, setNegotiatedPrice] = useState<string>("");

  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);
  const [followUpLead, setFollowUpLead] = useState<Lead | null>(null);

  const [isWonModalOpen, setIsWonModalOpen] = useState(false);
  const [pendingWonLead, setPendingWonLead] = useState<Lead | null>(null);
  const [wonNegotiatedPrice, setWonNegotiatedPrice] = useState<string>("");
  const [wonRemarks, setWonRemarks] = useState<string>("");

  const [isLostModalOpen, setIsLostModalOpen] = useState(false);
  const [pendingLostLead, setPendingLostLead] = useState<Lead | null>(null);
  const [lostReasonText, setLostReasonText] = useState<string>("");

  const [isQuotedValidationModalOpen, setIsQuotedValidationModalOpen] =
    useState(false);
  const [pendingQuotedLead, setPendingQuotedLead] = useState<Lead | null>(null);

  const [feedbackMessage, setFeedbackMessage] = useState<string>("");

  // ---------------------------------------------------------------------------
  // Form validation state
  // ---------------------------------------------------------------------------
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [formTouched, setFormTouched] = useState(false);

  const initialNewLead: Partial<Lead> = {
    type: "ORGANISATION",
    status: "NEW",
    value: 0,
    source: "Manual Entry",
    assignedTo: "Rahul",
    bankDetails: {
      accountName: "",
      accountNumber: "",
      bankName: "",
      ifscCode: "",
    },
    panNumber: "",
    address: "",
  };

  const [newLead, setNewLead] = useState<Partial<Lead>>(initialNewLead);

  // ---------------------------------------------------------------------------
  // Field-level blur handler
  // ---------------------------------------------------------------------------
  const handleFieldBlur = (field: keyof FormErrors) => {
    const errors = validateLeadForm(newLead);
    setFormErrors((prev) => ({ ...prev, [field]: errors[field] }));
  };

  // ---------------------------------------------------------------------------
  // Lead display value helper
  // ---------------------------------------------------------------------------
  const getLeadDisplayValue = (l: Lead) => {
    if (
      l.status === "NEW" ||
      l.status === "CONTACTED" ||
      l.status === "WON" ||
      l.status === "LOST"
    )
      return l.value;
    const quote = quotations.find(
      (q) =>
        q.leadId === l.id ||
        (l.type === "ORGANISATION" &&
          q.companyName.toLowerCase() ===
            (l.companyName || "").toLowerCase()) ||
        (l.type === "INDIVIDUAL" &&
          q.companyName.toLowerCase() ===
            (l.individualName || "").toLowerCase()),
    );
    return quote ? quote.grandTotal : l.value;
  };

  const isLeadQuoted = (lead: Lead) => {
    const hasStatus = ["QUOTATION_SENT", "NEGOTIATION", "WON", "LOST"].includes(
      lead.status,
    );
    const hasQuote = quotations.some(
      (q) =>
        q.leadId === lead.id ||
        (lead.type === "ORGANISATION" &&
          q.companyName.toLowerCase() ===
            (lead.companyName || "").toLowerCase()) ||
        (lead.type === "INDIVIDUAL" &&
          q.companyName.toLowerCase() ===
            (lead.individualName || "").toLowerCase()),
    );
    return hasStatus || hasQuote;
  };

  // ---------------------------------------------------------------------------
  // DnD sensors
  // ---------------------------------------------------------------------------
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 3 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragStart = (event: any) => {
    const lead = mappedLeads.find((l) => l.id === event.active.id);
    if (lead) setActiveLead(lead);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const isActiveALead = active.data.current?.type === "Lead";
    const isOverAColumn = STAGES.some((s) => s.id === over.id);
    if (isActiveALead && isOverAColumn) {
      const activeLeadObj = mappedLeads.find((l) => l.id === active.id);
      if (!activeLeadObj) return;
      if (
        isLeadQuoted(activeLeadObj) &&
        (over.id === "NEW" || over.id === "CONTACTED")
      )
        return;
      if (
        over.id === "QUOTATION_SENT" ||
        over.id === "WON" ||
        over.id === "LOST"
      )
        return;
      updateLead({ ...activeLeadObj, status: over.id as LeadStatus });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveLead(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const isActiveALead = active.data.current?.type === "Lead";
    const isOverALead = leads.some((l) => l.id === over.id);
    const isOverAColumn = STAGES.some((s) => s.id === over.id);

    const showFeedback = (msg: string) => {
      setFeedbackMessage(msg);
      window.setTimeout(() => setFeedbackMessage(""), 4500);
    };

    if (isActiveALead && isOverAColumn) {
      const activeLeadObj = mappedLeads.find((l) => l.id === active.id);
      if (!activeLeadObj) return;
      const leadName =
        activeLeadObj.type === "ORGANISATION"
          ? activeLeadObj.companyName
          : activeLeadObj.individualName;

      if (
        isLeadQuoted(activeLeadObj) &&
        (over.id === "NEW" || over.id === "CONTACTED")
      ) {
        showFeedback(
          `Lead "${leadName}" has been quoted and cannot be moved back to New or Contacted.`,
        );
        return;
      }
      if (over.id === "QUOTATION_SENT") {
        const hasApprovedQuote = quotations.some(
          (q) =>
            (q.status === "SENT" || q.status === "APPROVED") &&
            (q.leadId === activeLeadObj.id ||
              q.companyName.toLowerCase() ===
                (activeLeadObj.companyName || "").toLowerCase() ||
              q.companyName.toLowerCase() ===
                (activeLeadObj.individualName || "").toLowerCase() ||
              q.contactPerson?.toLowerCase() ===
                (activeLeadObj.contactPerson || "").toLowerCase()),
        );
        if (!hasApprovedQuote) {
          setPendingQuotedLead(activeLeadObj);
          setIsQuotedValidationModalOpen(true);
          return;
        }
      }
      if (over.id === "WON") {
        if (activeLeadObj.status !== "WON") {
          openWonModal(activeLeadObj);
        }
        return;
      }
      if (over.id === "LOST") {
        if (activeLeadObj.status !== "LOST") {
          openLostModal(activeLeadObj);
        }
        return;
      }
      updateLead({ ...activeLeadObj, status: over.id as LeadStatus });
      return;
    }

    if (isActiveALead && isOverALead) {
      const activeLeadObj = mappedLeads.find((l) => l.id === active.id);
      const overLeadObj = mappedLeads.find((l) => l.id === over.id);
      if (!activeLeadObj || !overLeadObj) return;
      const leadName =
        activeLeadObj.type === "ORGANISATION"
          ? activeLeadObj.companyName
          : activeLeadObj.individualName;

      if (
        isLeadQuoted(activeLeadObj) &&
        (overLeadObj.status === "NEW" || overLeadObj.status === "CONTACTED")
      ) {
        showFeedback(
          `Lead "${leadName}" has been quoted and cannot be moved back to New or Contacted.`,
        );
        return;
      }
      if (
        overLeadObj.status === "QUOTATION_SENT" &&
        activeLeadObj.status !== "QUOTATION_SENT"
      ) {
        const hasApprovedQuote = quotations.some(
          (q) =>
            (q.status === "SENT" || q.status === "APPROVED") &&
            (q.leadId === activeLeadObj.id ||
              q.companyName.toLowerCase() ===
                (activeLeadObj.companyName || "").toLowerCase() ||
              q.companyName.toLowerCase() ===
                (activeLeadObj.individualName || "").toLowerCase() ||
              q.contactPerson?.toLowerCase() ===
                (activeLeadObj.contactPerson || "").toLowerCase()),
        );
        if (!hasApprovedQuote) {
          setPendingQuotedLead(activeLeadObj);
          setIsQuotedValidationModalOpen(true);
          return;
        }
      }
      if (overLeadObj.status === "WON" && activeLeadObj.status !== "WON") {
        openWonModal(activeLeadObj);
        return;
      }
      if (overLeadObj.status === "LOST" && activeLeadObj.status !== "LOST") {
        openLostModal(activeLeadObj);
        return;
      }

      const activeIndex = leads.findIndex((l) => l.id === active.id);
      const overIndex = leads.findIndex((l) => l.id === over.id);
      const updatedLeads = [...leads];
      if (updatedLeads[activeIndex].status !== updatedLeads[overIndex].status) {
        updatedLeads[activeIndex].status = updatedLeads[overIndex].status;
      }
      arrayMove(updatedLeads, activeIndex, overIndex);
    }
  };

  // ---------------------------------------------------------------------------
  // Negotiation
  // ---------------------------------------------------------------------------
  const openNegotiationModal = (lead: Lead) => {
    setPendingNegotiationLead(lead);
    setNegotiatedPrice(lead.value.toString());
    setIsNegotiationModalOpen(true);
  };

  const closeNegotiationModal = () => {
    setIsNegotiationModalOpen(false);
    setPendingNegotiationLead(null);
    setNegotiatedPrice("");
  };

  const confirmNegotiation = () => {
    if (!pendingNegotiationLead) return;
    const finalValue = Number(negotiatedPrice || pendingNegotiationLead.value);
    if (Number.isNaN(finalValue) || finalValue <= 0) return;
    const diff = finalValue - pendingNegotiationLead.value;
    const diffLabel =
      diff === 0
        ? "No change"
        : diff < 0
          ? `Discount ₹${Math.abs(diff).toLocaleString()}`
          : `Add-on ₹${diff.toLocaleString()}`;
    updateLead({
      ...pendingNegotiationLead,
      status: "NEGOTIATION",
      value: finalValue,
      originalQuoteValue:
        pendingNegotiationLead.originalQuoteValue ??
        pendingNegotiationLead.value,
    });
    const leadName =
      pendingNegotiationLead.type === "ORGANISATION"
        ? pendingNegotiationLead.companyName
        : pendingNegotiationLead.individualName;
    setFeedbackMessage(
      `Negotiation started for ${leadName}: ₹${pendingNegotiationLead.value.toLocaleString()} → ₹${finalValue.toLocaleString()} (${diffLabel}).`,
    );
    closeNegotiationModal();
    window.setTimeout(() => setFeedbackMessage(""), 4500);
  };

  // ---------------------------------------------------------------------------
  // Won
  // ---------------------------------------------------------------------------
  const openWonModal = (lead: Lead) => {
    setPendingWonLead(lead);
    setWonNegotiatedPrice(getLeadDisplayValue(lead).toString());
    setWonRemarks("");
    setIsWonModalOpen(true);
  };

  const closeWonModal = () => {
    setIsWonModalOpen(false);
    setPendingWonLead(null);
    setWonNegotiatedPrice("");
  };

  const confirmWon = () => {
    if (!pendingWonLead) return;
    const quotedValue = getLeadDisplayValue(pendingWonLead);
    const finalValue = Number(wonNegotiatedPrice || quotedValue);
    if (Number.isNaN(finalValue) || finalValue <= 0) return;
    if (finalValue < quotedValue && !wonRemarks.trim()) return;

    const diff = finalValue - quotedValue;
    const diffLabel =
      diff === 0
        ? "No change"
        : diff < 0
          ? `Discount ₹${Math.abs(diff).toLocaleString()}`
          : `Add-on ₹${diff.toLocaleString()}`;

    updateLead({
      ...pendingWonLead,
      status: "WON",
      value: finalValue,
      originalQuoteValue: pendingWonLead.originalQuoteValue ?? quotedValue,
      remarks: finalValue < quotedValue ? wonRemarks : undefined,
    });

    const existingClient = clients.find(
      (c) =>
        c.email === pendingWonLead.email ||
        c.phone === pendingWonLead.phone ||
        c.name ===
          (pendingWonLead.type === "ORGANISATION"
            ? pendingWonLead.companyName
            : pendingWonLead.individualName),
    );

    if (existingClient) {
      updateClient({
        ...existingClient,
        outstanding: existingClient.outstanding + finalValue,
        budget: (existingClient.budget ?? 0) + finalValue,
        totalOrders: existingClient.totalOrders + 1,
      });
    } else {
      const clientName =
        pendingWonLead.type === "ORGANISATION"
          ? pendingWonLead.companyName || pendingWonLead.contactPerson
          : pendingWonLead.individualName || pendingWonLead.contactPerson;
      const quote = quotations.find(
        (q) =>
          q.leadId === pendingWonLead.id ||
          (pendingWonLead.type === "ORGANISATION" &&
            q.companyName.toLowerCase() ===
              (pendingWonLead.companyName || "").toLowerCase()) ||
          (pendingWonLead.type === "INDIVIDUAL" &&
            q.companyName.toLowerCase() ===
              (pendingWonLead.individualName || "").toLowerCase()),
      );
      const clientValue = quote?.grandTotal ?? finalValue;
      const newClient: Client = {
        id: `CL-${1000 + clients.length + 1}`,
        name: clientName || "Unnamed Client",
        email: pendingWonLead.email,
        phone: pendingWonLead.phone,
        gstin: pendingWonLead.gstNumber ?? "N/A",
        address: pendingWonLead.address,
        totalOrders: 1,
        outstanding: clientValue,
        budget: clientValue,
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
      };
      addClient(newClient);
    }

    const quote = quotations.find(
      (q) =>
        q.leadId === pendingWonLead.id ||
        (pendingWonLead.type === "ORGANISATION" &&
          q.companyName.toLowerCase() ===
            (pendingWonLead.companyName || "").toLowerCase()) ||
        (pendingWonLead.type === "INDIVIDUAL" &&
          q.companyName.toLowerCase() ===
            (pendingWonLead.individualName || "").toLowerCase()),
    );
    if (quote) updateQuotation({ ...quote, status: "APPROVED" }, true);

    const leadName =
      pendingWonLead.type === "ORGANISATION"
        ? pendingWonLead.companyName
        : pendingWonLead.individualName;
    setFeedbackMessage(
      `Negotiation done here! ${leadName} successfully moved to WON at ₹${finalValue.toLocaleString()} (${diffLabel}).`,
    );
    closeWonModal();
    window.setTimeout(() => setFeedbackMessage(""), 4500);
  };

  // ---------------------------------------------------------------------------
  // Lost
  // ---------------------------------------------------------------------------
  const openLostModal = (lead: Lead) => {
    setPendingLostLead(lead);
    setLostReasonText("");
    setIsLostModalOpen(true);
  };
  const closeLostModal = () => {
    setIsLostModalOpen(false);
    setPendingLostLead(null);
    setLostReasonText("");
  };

  const confirmLost = () => {
    if (!pendingLostLead) return;
    const finalReason = lostReasonText.trim() || "Unspecified";

    if (pendingLostLead.status === "WON") {
      const quote = quotations.find(
        (q) =>
          q.leadId === pendingLostLead.id ||
          (pendingLostLead.type === "ORGANISATION" &&
            q.companyName.toLowerCase() ===
              (pendingLostLead.companyName || "").toLowerCase()) ||
          (pendingLostLead.type === "INDIVIDUAL" &&
            q.companyName.toLowerCase() ===
              (pendingLostLead.individualName || "").toLowerCase()),
      );
      if (quote) {
        const invoice = invoices.find((i) => i.quotationId === quote.id);
        if (invoice) deleteInvoice(invoice.id);
        deleteQuotation(quote.id);
        const existingClient = clients.find(
          (c) =>
            c.email === pendingLostLead.email ||
            c.phone === pendingLostLead.phone ||
            c.name ===
              (pendingLostLead.type === "ORGANISATION"
                ? pendingLostLead.companyName
                : pendingLostLead.individualName),
        );
        if (existingClient) {
          if (existingClient.totalOrders <= 1) {
            deleteClient(existingClient.id);
          } else {
            updateClient({
              ...existingClient,
              outstanding: Math.max(
                0,
                existingClient.outstanding - quote.grandTotal,
              ),
              budget: Math.max(
                0,
                (existingClient.budget ?? 0) - quote.grandTotal,
              ),
              totalOrders: Math.max(0, existingClient.totalOrders - 1),
            });
          }
        }
      }
    }

    updateLead({ ...pendingLostLead, status: "LOST", lostReason: finalReason });
    const leadName =
      pendingLostLead.type === "ORGANISATION"
        ? pendingLostLead.companyName
        : pendingLostLead.individualName;
    setFeedbackMessage(
      `Lead "${leadName}" marked as LOST. Reason: ${finalReason}`,
    );
    closeLostModal();
    window.setTimeout(() => setFeedbackMessage(""), 4500);
  };

  // ---------------------------------------------------------------------------
  // Lead form CRUD
  // ---------------------------------------------------------------------------
  const handleOpenEdit = (lead: Lead) => {
    setEditingLead(lead);
    setNewLead(lead);
    setFormErrors({});
    setFormTouched(false);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (lead: Lead) => {
    setLeadToDelete(lead);
    setIsDeleteModalOpen(true);
  };

  const handleAddOrUpdateLead = (e: React.FormEvent) => {
    e.preventDefault();
    setFormTouched(true);
    const errors = validateLeadForm(newLead);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      document
        .querySelector("[data-field-error]")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (editingLead) {
      updateLead({ ...editingLead, ...newLead } as Lead);
    } else {
      const id = `LD-${1000 + leads.length + 1}`;
      addLead({
        ...(newLead as Lead),
        id,
        lastFollowUp: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      });
    }
    closeModal();
  };

  const handleDeleteLead = () => {
    if (leadToDelete) {
      deleteLead(leadToDelete.id);
      setIsDeleteModalOpen(false);
      setLeadToDelete(null);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingLead(null);
    setNewLead(initialNewLead);
    setFormErrors({});
    setFormTouched(false);
  };

  const handleOpenFollowUp = (lead: Lead) => {
    setFollowUpLead(lead);
    setIsFollowUpModalOpen(true);
  };

  // ---------------------------------------------------------------------------
  // Table columns
  // ---------------------------------------------------------------------------
  const columns: ColumnDef<Lead>[] = [
    {
      accessorFn: (row) =>
        row.type === "ORGANISATION"
          ? row.companyName || ""
          : row.individualName || "",
      id: "name",
      header: "Lead Name",
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-bold text-primary-900">
            {row.original.type === "ORGANISATION"
              ? row.original.companyName
              : row.original.individualName}
          </span>
          <span className="text-xs text-slate-500">
            {row.original.contactPerson}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => (
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
          {row.original.type}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const stage = STAGES.find((s) => s.id === row.original.status);
        return (
          <span
            className={cn(
              "px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border",
              stage?.color
                .replace("bg-", "bg-")
                .replace("-500", "-50 text-")
                .replace("-500", "-700 border-")
                .replace("-500", "-100"),
            )}
          >
            {row.original.status.replace("_", " ")}
          </span>
        );
      },
    },
    {
      accessorKey: "value",
      header: "Value",
      cell: ({ row }) => {
        const lead = row.original;
        const isQuoted = lead.status !== "NEW" && lead.status !== "CONTACTED";
        const displayValue = (() => {
          if (lead.status === "NEW" || lead.status === "CONTACTED")
            return lead.value;
          const quote = quotations.find(
            (q) =>
              q.leadId === lead.id ||
              (lead.type === "ORGANISATION" &&
                q.companyName.toLowerCase() ===
                  (lead.companyName || "").toLowerCase()) ||
              (lead.type === "INDIVIDUAL" &&
                q.companyName.toLowerCase() ===
                  (lead.individualName || "").toLowerCase()),
          );
          return quote ? quote.grandTotal : lead.value;
        })();
        return (
          <div className="flex flex-col gap-0.5">
            <span className="font-mono font-bold text-slate-800">
              ₹{displayValue.toLocaleString()}
            </span>
            <span
              className={cn(
                "text-[9px] font-black uppercase tracking-wider block w-max px-1 rounded",
                isQuoted
                  ? "bg-secondary-50 text-secondary-600"
                  : "bg-slate-100 text-slate-400",
              )}
            >
              {isQuoted ? "Quoted Cost" : "Est. Value"}
            </span>
          </div>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenFollowUp(row.original)}
            className="p-2 hover:bg-warning-50 text-slate-400 hover:text-warning-600 rounded-lg transition-colors relative"
          >
            <Calendar size={16} />
            {row.original.followUps && row.original.followUps.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary-500 text-[8px] font-black text-white shadow-sm border border-white">
                {row.original.followUps.length}
              </span>
            )}
          </button>
          <button
            onClick={() => handleOpenEdit(row.original)}
            className="p-2 hover:bg-primary-50 text-slate-400 hover:text-primary-600 rounded-lg transition-colors"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => handleOpenDelete(row.original)}
            className="p-2 hover:bg-danger-50 text-slate-400 hover:text-danger-600 rounded-lg transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-primary-900 tracking-tight">
            Leads Pipeline
          </h1>
          <p className="text-slate-500 font-medium">
            Drive your business growth with data-driven insights
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-slate-100 border border-slate-200 rounded-2xl p-1 flex items-center shadow-sm">
            <button
              onClick={() => setView("table")}
              className={cn(
                "px-4 py-2 rounded-xl transition-all font-bold text-sm flex items-center gap-2",
                view === "table"
                  ? "bg-white text-primary-700 shadow-sm border border-slate-200/50"
                  : "text-slate-500 hover:text-slate-700 hover:bg-white/50",
              )}
            >
              <ListIcon size={16} /> List View
            </button>
            <button
              onClick={() => setView("kanban")}
              className={cn(
                "px-4 py-2 rounded-xl transition-all font-bold text-sm flex items-center gap-2",
                view === "kanban"
                  ? "bg-white text-primary-700 shadow-sm border border-slate-200/50"
                  : "text-slate-500 hover:text-slate-700 hover:bg-white/50",
              )}
            >
              <LayoutGrid size={16} /> Board View
            </button>
          </div>
          <Button
            className="h-12 px-6 rounded-xl gap-2 bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white font-bold shadow-lg shadow-primary-500/20 transition-all border-0"
            onClick={() => setIsModalOpen(true)}
          >
            <Plus size={20} /> New Lead
          </Button>
        </div>
      </div>

      {/* Feedback Toast */}
      {feedbackMessage && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="rounded-3xl border border-success-100 bg-success-50 px-5 py-4 text-sm text-success-900 shadow-sm"
        >
          {feedbackMessage}
        </motion.div>
      )}

      {/* Stats */}
      <LeadsStats mappedLeads={mappedLeads} />

      {/* Executive Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
          <Input
            placeholder="Search by Sales Executive..."
            value={executiveSearch}
            onChange={(e) => setExecutiveSearch(e.target.value)}
            className="pl-12 h-12 bg-slate-50/50 border-slate-200 rounded-xl focus:ring-4 focus:ring-primary-500/10 transition-all font-semibold text-sm"
          />
          {executiveSearch && (
            <button
              type="button"
              onClick={() => setExecutiveSearch("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-wider"
            >
              Clear
            </button>
          )}
        </div>
        <div className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">
          Showing {filteredLeads.length} of {mappedLeads.length} leads
        </div>
      </div>

      {/* Content — Table or Kanban */}
      <AnimatePresence mode="wait">
        {view === "table" ? (
          <motion.div
            key="table"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <DataTable
              columns={columns}
              data={filteredLeads}
              searchKey="name"
            />
          </motion.div>
        ) : (
          <motion.div
            key="kanban"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="overflow-x-auto pb-8 custom-scrollbar"
          >
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
            >
              <div className="flex gap-6 min-w-max pr-6">
                {STAGES.map((stage) => (
                  <DroppableStage
                    key={stage.id}
                    stage={stage}
                    stageLeads={filteredLeads.filter(
                      (l) => l.status === stage.id,
                    )}
                    onEdit={handleOpenEdit}
                    onDelete={handleOpenDelete}
                    onFollowUp={handleOpenFollowUp}
                  />
                ))}
              </div>

              <DragOverlay>
                {activeLead ? (
                  <div className="bg-white p-4 rounded-xl border-2 border-primary-500 shadow-xl w-[276px] rotate-3 opacity-90">
                    <h4 className="font-bold text-slate-900 mb-1">
                      {activeLead.type === "ORGANISATION"
                        ? activeLead.companyName
                        : activeLead.individualName}
                    </h4>
                    {activeLead.status !== "NEW" &&
                    activeLead.status !== "CONTACTED" ? (
                      <p className="text-xs text-slate-500 font-bold">
                        ₹{getLeadDisplayValue(activeLead).toLocaleString()}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400">
                        No value disclosed
                      </p>
                    )}
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== Modals ===== */}

      <AnimatePresence>
        {isModalOpen && (
          <LeadFormModal
            isOpen={isModalOpen}
            editingLead={editingLead}
            newLead={newLead}
            formErrors={formErrors}
            formTouched={formTouched}
            users={users}
            onClose={closeModal}
            onSubmit={handleAddOrUpdateLead}
            onLeadChange={setNewLead}
            onFieldBlur={handleFieldBlur}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isNegotiationModalOpen && (
          <NegotiationModal
            isOpen={isNegotiationModalOpen}
            lead={pendingNegotiationLead}
            negotiatedPrice={negotiatedPrice}
            onPriceChange={setNegotiatedPrice}
            onConfirm={confirmNegotiation}
            onClose={closeNegotiationModal}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isWonModalOpen && (
          <WonModal
            isOpen={isWonModalOpen}
            lead={pendingWonLead}
            quotedValue={
              pendingWonLead ? getLeadDisplayValue(pendingWonLead) : 0
            }
            wonNegotiatedPrice={wonNegotiatedPrice}
            wonRemarks={wonRemarks}
            onPriceChange={setWonNegotiatedPrice}
            onRemarksChange={setWonRemarks}
            onConfirm={confirmWon}
            onClose={closeWonModal}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isLostModalOpen && (
          <LostModal
            isOpen={isLostModalOpen}
            lostReasonText={lostReasonText}
            onReasonChange={setLostReasonText}
            onConfirm={confirmLost}
            onClose={closeLostModal}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isQuotedValidationModalOpen && (
          <QuotationValidationModal
            isOpen={isQuotedValidationModalOpen}
            onClose={() => {
              setIsQuotedValidationModalOpen(false);
              setPendingQuotedLead(null);
            }}
            onGoToQuotations={() => {
              setIsQuotedValidationModalOpen(false);
              setPendingQuotedLead(null);
              router.push("/quotations");
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isDeleteModalOpen && (
          <DeleteModal
            isOpen={isDeleteModalOpen}
            lead={leadToDelete}
            onConfirm={handleDeleteLead}
            onClose={() => {
              setIsDeleteModalOpen(false);
              setLeadToDelete(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Follow-Up Modal */}
      <FollowUpModal
        isOpen={isFollowUpModalOpen}
        onClose={() => {
          setIsFollowUpModalOpen(false);
          setFollowUpLead(null);
        }}
        lead={followUpLead}
        onSave={(updatedLead) => setFollowUpLead(updatedLead)}
      />
    </div>
  );
}
