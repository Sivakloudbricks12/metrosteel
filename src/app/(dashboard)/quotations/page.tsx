"use client";

import { useMemo, useState, useEffect, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Plus, FileText, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCRMStore } from "@/store/crmStore";
import {
  type LineItem,
  type Quotation,
  type QuotationStatus,
} from "@/mock/quotations";
import { type Client } from "@/mock/clients";
import { calcTotals } from "@/lib/quotations/calcTotals";
import { buildQuotationHtml } from "@/lib/quotations/quotationPdf";
import { DocumentPreviewModal } from "@/components/common/DocumentPreviewModal";
import { ExportQuotationsModal } from "@/components/quotations/ExportQuotationsModal";

import { QuotationStatsCards } from "@/components/quotations/QuotationStatsCards";
import { QuotationToolbar } from "@/components/quotations/Quotationtoolbar";
import { QuotationTable } from "@/components/quotations/QuotationTable";
import { QuotationDrawer } from "@/components/quotations/Quotationdrawer";
import { DeleteQuotationDialog } from "@/components/quotations/DeleteQuotationDialog";

import {
  type FormState,
  newItem,
  emptyForm,
} from "@/components/quotations/Formstate";

function QuotationsPage() {
  const {
    leads,
    clients,
    quotations,
    materials,
    addQuotation,
    updateQuotation,
    deleteQuotation,
    updateLead,
    addClient,
    updateClient,
  } = useCRMStore();

  // ── UI state ──────────────────────────────────────────────────────────────
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<QuotationStatus | "ALL">("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<Quotation | null>(null);
  const [toDelete, setToDelete] = useState<Quotation | null>(null);
  const [toastMessage, setToastMessage] = useState("");
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [previewTitle, setPreviewTitle] = useState("");
  const [form, setForm] = useState<FormState>(() =>
    emptyForm(`QT-2026-${100 + quotations.length + 1}`),
  );

  // Read ?query= from URL on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const q = new URLSearchParams(window.location.search).get("query");
      if (q) setQuery(q);
    }
  }, []);

  // ── Derived data ──────────────────────────────────────────────────────────
  const totals = useMemo(
    () =>
      calcTotals(form.items, {
        labourCost: form.labourCost,
        miscCost: form.miscCost,
        gstRate: form.gstRate,
        labourGstRate: form.labourGstRate,
        transportGstRate: form.transportGstRate,
        transportCost: form.transportCost,
        globalDiscount: form.globalDiscount,
      }),
    [
      form.items,
      form.labourCost,
      form.miscCost,
      form.gstRate,
      form.labourGstRate,
      form.transportGstRate,
      form.transportCost,
      form.globalDiscount,
    ],
  );

  const stats = useMemo(() => {
    const approved = quotations.filter((q) => q.status === "APPROVED");
    const pending = quotations.filter((q) =>
      ["SENT", "VIEWED"].includes(q.status),
    );
    return {
      total: quotations.reduce((s, q) => s + q.grandTotal, 0),
      approvedValue: approved.reduce((s, q) => s + q.grandTotal, 0),
      pending: pending.length,
      conversion: quotations.length
        ? Math.round((approved.length / quotations.length) * 100)
        : 0,
      active: quotations.length,
    };
  }, [quotations]);

  const filtered = useMemo(() => {
    return quotations.filter((q) => {
      if (filter !== "ALL" && q.status !== filter) return false;
      if (!query) return true;
      const t = query.toLowerCase();
      return (
        q.id.toLowerCase().includes(t) ||
        q.companyName.toLowerCase().includes(t) ||
        q.projectReference?.toLowerCase().includes(t)
      );
    });
  }, [quotations, query, filter]);

  useEffect(() => {
    setPageIndex(0);
  }, [query, filter]);

  const paginatedQuotations = useMemo(() => {
    const start = pageIndex * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, pageIndex, pageSize]);

  // ── Helpers ───────────────────────────────────────────────────────────────
  const generateId = () =>
    `QT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage(""), 3800);
  };

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm(generateId()));
    setIsModalOpen(true);
  };

  const openEdit = (q: Quotation) => {
    setEditing(q);
    setForm({
      ...q,
      sendViaEmail: q.sendViaEmail ?? false,
      sendViaWhatsApp: q.sendViaWhatsApp ?? false,
      labourCost: q.labourCost ?? 0,
      miscCost: q.miscCost ?? 0,
      gstRate: q.gstRate ?? 18,
      labourGstRate: q.labourGstRate ?? q.gstRate ?? 18,
      transportGstRate: q.transportGstRate ?? q.gstRate ?? 18,
      transportCost: q.transportCost ?? 0,
      globalDiscount: q.globalDiscount ?? 0,
      remark: q.remark ?? "",
    });
    setIsModalOpen(true);
  };

  const close = () => {
    setIsModalOpen(false);
    setEditing(null);
  };

  const handleFormChange = (patch: Partial<FormState>) =>
    setForm((f) => ({ ...f, ...patch }));

  const updateItem = (id: string, patch: Partial<LineItem>) =>
    setForm((f) => ({
      ...f,
      items: f.items.map((i) => {
        if (i.id !== id) return i;
        const next = { ...i, ...patch };
        const base = next.qty * next.rate * (1 - next.discount / 100);
        next.amount = base + (base * next.taxRate) / 100;
        return next;
      }),
    }));

  const addItem = () =>
    setForm((f) => ({ ...f, items: [...f.items, newItem()] }));
  const removeItem = (id: string) =>
    setForm((f) => ({
      ...f,
      items: f.items.length > 1 ? f.items.filter((i) => i.id !== id) : f.items,
    }));

  // ── Side-effects shared between save paths ────────────────────────────────
  const applyLeadClientSideEffects = (full: Quotation) => {
    if (!full.leadId) return;
    const lead = leads.find((l) => l.id === full.leadId);
    if (!lead) return;

    if (full.status === "APPROVED" && lead.status !== "WON") {
      updateLead({ ...lead, status: "WON" });
      upsertClient(lead, full.grandTotal);
    } else if (
      full.status === "SENT" &&
      !["WON", "NEGOTIATION", "LOST"].includes(lead.status)
    ) {
      updateLead({ ...lead, status: "QUOTATION_SENT" });
    }
  };

  const upsertClient = (lead: any, finalValue: number) => {
    const existing = clients.find(
      (c) =>
        c.email === lead.email ||
        c.phone === lead.phone ||
        c.name ===
          (lead.type === "ORGANISATION"
            ? lead.companyName
            : lead.individualName),
    );
    if (existing) {
      updateClient({
        ...existing,
        outstanding: existing.outstanding + finalValue,
        budget: (existing.budget ?? 0) + finalValue,
        totalOrders: existing.totalOrders + 1,
      });
    } else {
      const clientName =
        lead.type === "ORGANISATION"
          ? lead.companyName || lead.contactPerson
          : lead.individualName || lead.contactPerson;
      const newClient: Client = {
        id: `CL-${1000 + clients.length + 1}`,
        name: clientName || "Unnamed Client",
        email: lead.email,
        phone: lead.phone,
        gstin: lead.gstNumber ?? "N/A",
        address: lead.address,
        totalOrders: 1,
        outstanding: finalValue,
        budget: finalValue,
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
      };
      addClient(newClient);
    }
  };

  // ── Save ──────────────────────────────────────────────────────────────────
  const save = (e: FormEvent, forceStatus?: QuotationStatus) => {
    e.preventDefault();
    const status: QuotationStatus = forceStatus ?? editing?.status ?? "DRAFT";
    const full: Quotation = { ...form, ...totals, status };
    editing ? updateQuotation(full) : addQuotation(full);

    if (status === "SENT" || status === "APPROVED") {
      const channels = [
        full.sendViaEmail && "Email",
        full.sendViaWhatsApp && "WhatsApp",
      ].filter(Boolean);
      showToast(
        `Quotation ${full.id} sent successfully${channels.length ? ` via ${channels.join(" & ")}` : ""}.`,
      );
      applyLeadClientSideEffects(full);
    }
    close();
  };

  // ── Approve from table row ────────────────────────────────────────────────
  const handleApprove = (q: Quotation) => {
    const updated: Quotation = { ...q, status: "APPROVED" };
    updateQuotation(updated, true);
    applyLeadClientSideEffects(updated);
    showToast(`Quotation ${q.id} approved & converted to invoice!`);
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const confirmDelete = () => {
    if (toDelete) {
      deleteQuotation(toDelete.id);
      setToDelete(null);
      setIsDeleteOpen(false);
    }
  };

  // ── Preview ───────────────────────────────────────────────────────────────
  const formAsQuotation = (status?: QuotationStatus): Quotation => ({
    ...form,
    ...calcTotals(form.items, {
      labourCost: form.labourCost,
      miscCost: form.miscCost,
      gstRate: form.gstRate,
      labourGstRate: form.labourGstRate,
      transportGstRate: form.transportGstRate,
      transportCost: form.transportCost,
      globalDiscount: form.globalDiscount,
    }),
    status: status ?? editing?.status ?? form.status,
  });

  const openPreview = (quote?: Quotation) => {
    const q = quote ?? formAsQuotation();
    setPreviewHtml(buildQuotationHtml(q));
    setPreviewTitle(`Quotation — ${q.id}`);
  };

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full relative min-h-screen">
      <div className="absolute inset-0 bg-slate-50/50 -z-10" />
      <div className="absolute top-0 inset-x-0 h-[400px] bg-gradient-to-b from-primary-50/50 via-slate-50/20 to-transparent -z-10" />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-primary-50 border border-primary-100/50 mb-2">
            <FileText size={14} className="text-primary-600" />
            <span className="text-[11px] font-bold text-primary-700 uppercase tracking-wider">
              Proposals
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-slate-900 via-slate-800 to-slate-600 tracking-tight">
            Quotations
          </h1>
          <p className="text-slate-500 font-medium text-sm sm:text-base">
            Build, version, and track proposals across your pipeline
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <Button
            variant="outline"
            className="flex-1 sm:flex-none h-12 rounded-xl gap-2 font-bold border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all duration-300 shadow-sm"
            onClick={() => setIsExportOpen(true)}
          >
            <Filter size={18} className="text-slate-400" />
            Export ZIP
          </Button>
          <Button
            onClick={openNew}
            className="flex-1 sm:flex-none h-12 rounded-xl gap-2 font-bold bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white shadow-lg shadow-primary-500/20 hover:shadow-xl hover:shadow-primary-500/30 transition-all duration-300 hover:-translate-y-0.5 border-0"
          >
            <Plus size={18} className="animate-pulse" />
            New Quotation
          </Button>
        </div>
      </motion.div>

      {/* Stats */}
      <QuotationStatsCards {...stats} />

      {/* Toolbar */}
      <QuotationToolbar
        query={query}
        onQueryChange={setQuery}
        filter={filter}
        onFilterChange={setFilter}
        onExport={() => setIsExportOpen(true)}
      />

      {/* Toast */}
      {toastMessage && (
        <div className="rounded-3xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm font-medium text-primary-700 shadow-sm">
          {toastMessage}
        </div>
      )}

      {/* Table */}
      <QuotationTable
        quotations={paginatedQuotations}
        totalCount={filtered.length}
        pageIndex={pageIndex}
        pageSize={pageSize}
        onPageChange={setPageIndex}
        onPageSizeChange={setPageSize}
        onPreview={openPreview}
        onApprove={handleApprove}
        onEdit={openEdit}
        onDelete={(q) => {
          setToDelete(q);
          setIsDeleteOpen(true);
        }}
      />

      {/* Drawer */}
      <QuotationDrawer
        open={isModalOpen}
        editing={editing}
        form={form}
        totals={totals}
        leads={leads}
        clients={clients}
        materials={materials}
        onClose={close}
        onFormChange={handleFormChange}
        onUpdateItem={updateItem}
        onAddItem={addItem}
        onRemoveItem={removeItem}
        onSave={save}
        onPreview={() => openPreview()}
      />

      {/* Modals */}
      <DocumentPreviewModal
        open={Boolean(previewHtml)}
        onClose={() => {
          setPreviewHtml(null);
          setPreviewTitle("");
        }}
        html={previewHtml}
        title={previewTitle}
      />

      <ExportQuotationsModal
        open={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        quotations={quotations}
      />

      <DeleteQuotationDialog
        open={isDeleteOpen}
        quotation={toDelete}
        onConfirm={confirmDelete}
        onCancel={() => {
          setIsDeleteOpen(false);
          setToDelete(null);
        }}
      />
    </div>
  );
}

export default QuotationsPage;
