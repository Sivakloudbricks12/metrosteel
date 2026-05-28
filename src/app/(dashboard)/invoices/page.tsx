"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import {
  Plus,
  Receipt,
  Download,
  Search,
  X,
  Building2,
  Edit2,
  Trash2,
  Eye,
  FileArchive,
  ChevronDown,
  Package,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DataTable } from "@/components/common/DataTable";
import {
  Invoice,
  InvoiceLineItem,
  MOCK_INVOICES,
  normalizeInvoiceItems,
} from "@/mock/invoices";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useCRMStore } from "@/store/crmStore";
import {
  buildInvoiceHtml,
  downloadInvoicePdf,
} from "@/lib/invoices/invoicePdf";
import { BulkInvoicesModal } from "@/components/invoices/BulkInvoicesModal";
import { DocumentPreviewModal } from "@/components/common/DocumentPreviewModal";

interface ExtendedInvoice extends Invoice {
  labourGstRate?: number;
  transportGstRate?: number;
  labourGstAmount?: number;
  transportGstAmount?: number;
  materialGstAmount?: number;
}

const GST_OPTIONS = [0, 5, 12, 18, 28];

const PROJECT_OPTIONS = MOCK_INVOICES.map((inv) => ({
  id: inv.id,
  label: `${inv.companyName} — ${inv.projectReference}`,
  companyName: inv.companyName,
  projectReference: inv.projectReference,
  billToAddress: inv.billToAddress,
  contactPerson: inv.contactPerson,
  contactPhone: inv.contactPhone,
  clientGstin: inv.clientGstin,
  placeOfSupply: inv.placeOfSupply,
  paymentTerms: inv.paymentTerms,
  billingPeriod: inv.billingPeriod,
  items: inv.items,
  labourCost: inv.labourCost ?? 0,
  transportCost: inv.transportCost ?? 0,
  miscCost: inv.miscCost ?? 0,
  globalDiscount: inv.globalDiscount ?? 0,
  gstRate: inv.gstRate ?? 18,
  labourGstRate: 18,
  transportGstRate: 18,
}));

function MoneyCell({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const full = `₹${value.toLocaleString("en-IN")}`;
  return (
    <span
      className={cn(
        "font-mono tabular-nums whitespace-nowrap block max-w-[9rem] truncate",
        className,
      )}
      title={full}
    >
      {fmtINR(value)}
    </span>
  );
}

function fmtINR(v: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v);
}

const emptyLine = (): InvoiceLineItem => ({
  description: "",
  sac: "995439",
  qty: 1,
  unit: "Lot",
  unitPrice: 0,
  amount: 0,
  gstRate: 18,
});

const defaultInvoicePartial = (): Partial<ExtendedInvoice> => ({
  status: "PENDING",
  amount: 0,
  paidAmount: 0,
  taxableAmount: 0,
  taxAmount: 0,
  date: new Date().toISOString().split("T")[0],
  dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0],
  projectReference: "",
  billToAddress: "",
  contactPerson: "",
  contactPhone: "",
  clientGstin: "",
  placeOfSupply: "Telangana, India",
  paymentTerms: "Net 15 Days",
  billingPeriod: new Date().toLocaleString("en-IN", {
    month: "long",
    year: "numeric",
  }),
  items: [emptyLine()],
  labourCost: 0,
  labourGstRate: 18,
  labourGstAmount: 0,
  transportCost: 0,
  transportGstRate: 18,
  transportGstAmount: 0,
  materialGstAmount: 0,
  miscCost: 0,
  globalDiscount: 0,
  gstRate: 18,
});

export default function InvoicesPage() {
  const { invoices, addInvoice, updateInvoice, deleteInvoice } = useCRMStore();
  const [urlQuery, setUrlQuery] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("query");
      if (q) setUrlQuery(q);
    }
  }, []);

  const displayedInvoices = useMemo(() => {
    if (!urlQuery) return invoices;
    const q = urlQuery.toLowerCase();
    return invoices.filter(
      (inv) =>
        inv.id.toLowerCase().includes(q) ||
        inv.companyName.toLowerCase().includes(q) ||
        inv.projectReference?.toLowerCase().includes(q),
    );
  }, [invoices, urlQuery]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<ExtendedInvoice | null>(
    null,
  );
  const [invoiceToDelete, setInvoiceToDelete] =
    useState<ExtendedInvoice | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [newInvoice, setNewInvoice] = useState<Partial<ExtendedInvoice>>(
    defaultInvoicePartial(),
  );

  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [previewTitle, setPreviewTitle] = useState("");
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);

  const openInvoicePreview = (inv: Invoice) => {
    setPreviewInvoice(inv);
    setPreviewHtml(buildInvoiceHtml(inv));
    setPreviewTitle(`Tax Invoice — ${inv.id}`);
  };

  const closeInvoicePreview = () => {
    setPreviewHtml(null);
    setPreviewInvoice(null);
    setPreviewTitle("");
  };

  // ── Fixed Inline Calculation Pipeline ───────────────────────────────────────
  const updateTaxFields = (partial: Partial<ExtendedInvoice>) => {
    const merged = { ...newInvoice, ...partial };
    const items = normalizeInvoiceItems(merged.items ?? [emptyLine()]);

    // Calculate Section 1: Materials (Bypassing external mock bugs)
    let calculatedMaterialBase = 0;
    let calculatedMaterialGst = 0;

    items.forEach((item) => {
      const qty = item.qty ?? 0;
      const price = item.unitPrice ?? 0;
      const rate = item.gstRate ?? 0;

      const lineBase = qty * price;
      const lineGst = (lineBase * rate) / 100;

      calculatedMaterialBase += lineBase;
      calculatedMaterialGst += lineGst;
    });

    calculatedMaterialGst = Math.round(calculatedMaterialGst);

    // Calculate Section 2: Labour & Transport
    const labour = merged.labourCost ?? 0;
    const labourGstRate = merged.labourGstRate ?? 0;
    const labourGstAmount = Math.round((labour * labourGstRate) / 100);

    const transport = merged.transportCost ?? 0;
    const transportGstRate = merged.transportGstRate ?? 0;
    const transportGstAmount = Math.round((transport * transportGstRate) / 100);

    // Calculate Section 3: Misc & Discount
    const misc = merged.miscCost ?? 0;
    const discount = merged.globalDiscount ?? 0;

    // Strict Rule: Total GST sums up ONLY itemized parts (No Misc Tax applied!)
    const totalGst =
      calculatedMaterialGst + labourGstAmount + transportGstAmount;
    const totalAmount =
      calculatedMaterialBase + labour + transport + misc + totalGst - discount;

    setNewInvoice({
      ...merged,
      items,
      taxableAmount: calculatedMaterialBase,
      materialGstAmount: calculatedMaterialGst,
      taxAmount: totalGst,
      labourGstAmount,
      transportGstAmount,
      amount: totalAmount,
    });
  };

  const applyProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    const proj = PROJECT_OPTIONS.find((p) => p.id === projectId);
    if (!proj) return;

    const items = normalizeInvoiceItems(proj.items);

    let calculatedMaterialBase = 0;
    let calculatedMaterialGst = 0;

    items.forEach((item) => {
      const qty = item.qty ?? 0;
      const price = item.unitPrice ?? 0;
      const rate = item.gstRate ?? 0;

      const lineBase = qty * price;
      const lineGst = (lineBase * rate) / 100;

      calculatedMaterialBase += lineBase;
      calculatedMaterialGst += lineGst;
    });

    calculatedMaterialGst = Math.round(calculatedMaterialGst);

    const labour = proj.labourCost;
    const labourGstRate = proj.labourGstRate;
    const labourGstAmount = Math.round((labour * labourGstRate) / 100);

    const transport = proj.transportCost;
    const transportGstRate = proj.transportGstRate;
    const transportGstAmount = Math.round((transport * transportGstRate) / 100);

    const misc = proj.miscCost;
    const discount = proj.globalDiscount;

    const totalGst =
      calculatedMaterialGst + labourGstAmount + transportGstAmount;
    const totalAmount =
      calculatedMaterialBase + labour + transport + misc + totalGst - discount;

    setNewInvoice({
      ...newInvoice,
      companyName: proj.companyName,
      projectReference: proj.projectReference,
      billToAddress: proj.billToAddress,
      contactPerson: proj.contactPerson,
      contactPhone: proj.contactPhone,
      clientGstin: proj.clientGstin,
      placeOfSupply: proj.placeOfSupply,
      paymentTerms: proj.paymentTerms,
      billingPeriod: proj.billingPeriod,
      gstRate: proj.gstRate,
      items,
      taxableAmount: calculatedMaterialBase,
      materialGstAmount: calculatedMaterialGst,
      taxAmount: totalGst,
      labourCost: labour,
      labourGstRate,
      labourGstAmount,
      transportCost: transport,
      transportGstRate,
      transportGstAmount,
      miscCost: misc,
      globalDiscount: discount,
      amount: totalAmount,
    });
  };

  const invoiceMetrics = useMemo(() => {
    const now = new Date();
    const cm = now.getMonth();
    const cy = now.getFullYear();
    let receivables = 0,
      pendingAmount = 0,
      gstCollected = 0,
      monthlySales = 0,
      monthlyPayments = 0,
      pendingCount = 0,
      partialCount = 0,
      overdueCount = 0;

    displayedInvoices.forEach((inv) => {
      const outstanding = inv.amount - inv.paidAmount;
      if (outstanding > 0) receivables += outstanding;
      if (["PENDING", "PARTIAL", "OVERDUE"].includes(inv.status))
        pendingAmount += outstanding;
      if (inv.date) {
        const d = new Date(inv.date);
        if (d.getMonth() === cm && d.getFullYear() === cy) {
          monthlySales += inv.amount;
          gstCollected += inv.taxAmount;
          monthlyPayments += inv.paidAmount;
        }
      }
      if (inv.status === "PENDING") pendingCount++;
      if (inv.status === "PARTIAL") partialCount++;
      if (inv.status === "OVERDUE") overdueCount++;
    });

    return {
      receivables,
      pendingAmount,
      gstCollected,
      monthlySales,
      monthlyPayments,
      pendingCount,
      partialCount,
      overdueCount,
    };
  }, [displayedInvoices]);

  const handleOpenEdit = (invoice: ExtendedInvoice) => {
    setEditingInvoice(invoice);
    const items = invoice.items?.length ? [...invoice.items] : [emptyLine()];

    let calculatedMaterialBase = 0;
    let calculatedMaterialGst = 0;
    items.forEach((item) => {
      const lineBase = (item.qty ?? 0) * (item.unitPrice ?? 0);
      calculatedMaterialBase += lineBase;
      calculatedMaterialGst += (lineBase * (item.gstRate ?? 0)) / 100;
    });

    calculatedMaterialGst = Math.round(calculatedMaterialGst);

    const labour = invoice.labourCost ?? 0;
    const labourGstRate = invoice.labourGstRate ?? invoice.gstRate ?? 18;
    const labourGstAmount = Math.round((labour * labourGstRate) / 100);

    const transport = invoice.transportCost ?? 0;
    const transportGstRate = invoice.transportGstRate ?? invoice.gstRate ?? 18;
    const transportGstAmount = Math.round((transport * transportGstRate) / 100);

    const misc = invoice.miscCost ?? 0;
    const discount = invoice.globalDiscount ?? 0;

    const totalGst = calculatedMaterialGst + labourGstAmount + transportGstAmount;
    const totalAmount = calculatedMaterialBase + labour + transport + misc + totalGst - discount;

    setNewInvoice({
      ...invoice,
      items,
      taxableAmount: calculatedMaterialBase,
      materialGstAmount: calculatedMaterialGst,
      labourGstRate,
      transportGstRate,
      labourGstAmount,
      transportGstAmount,
      taxAmount: totalGst,
      amount: totalAmount,
    });
    setSelectedProjectId("");
    setIsModalOpen(true);
  };

  const handleOpenDelete = (invoice: ExtendedInvoice) => {
    setInvoiceToDelete(invoice);
    setIsDeleteModalOpen(true);
  };

  const handleAddOrUpdateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const items = normalizeInvoiceItems(newInvoice.items ?? []);

    let calculatedMaterialBase = 0;
    let calculatedMaterialGst = 0;

    items.forEach((item) => {
      const lineBase = (item.qty ?? 0) * (item.unitPrice ?? 0);
      calculatedMaterialBase += lineBase;
      calculatedMaterialGst += (lineBase * (item.gstRate ?? 0)) / 100;
    });

    const labour = newInvoice.labourCost ?? 0;
    const labourGstRate = newInvoice.labourGstRate ?? 0;
    const labourGstAmount = Math.round((labour * labourGstRate) / 100);

    const transport = newInvoice.transportCost ?? 0;
    const transportGstRate = newInvoice.transportGstRate ?? 0;
    const transportGstAmount = Math.round((transport * transportGstRate) / 100);

    const misc = newInvoice.miscCost ?? 0;
    const discount = newInvoice.globalDiscount ?? 0;

    const totalGst =
      Math.round(calculatedMaterialGst) + labourGstAmount + transportGstAmount;
    const totalAmount =
      calculatedMaterialBase + labour + transport + misc + totalGst - discount;

    const invoiceToSave = {
      ...newInvoice,
      items,
      taxableAmount: calculatedMaterialBase,
      taxAmount: totalGst,
      labourGstAmount,
      transportGstAmount,
      amount: totalAmount,
      quotationId: "DUMMY",
    } as Invoice;

    if (editingInvoice) {
      updateInvoice({ ...invoiceToSave, id: editingInvoice.id });
    } else {
      const id = `INV-2026-${String(100 + invoices.length + 1).padStart(3, "0")}`;
      addInvoice({ ...invoiceToSave, id });
    }
    closeModal();
  };

  const handleDeleteInvoice = () => {
    if (invoiceToDelete) {
      deleteInvoice(invoiceToDelete.id);
      setIsDeleteModalOpen(false);
      setInvoiceToDelete(null);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingInvoice(null);
    setSelectedProjectId("");
    setNewInvoice(defaultInvoicePartial());
  };

  const columns: ColumnDef<ExtendedInvoice>[] = [
    {
      accessorKey: "id",
      header: "Invoice ID",
      cell: ({ row }) => (
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 shrink-0 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 border border-primary-100/50">
            <Receipt size={16} />
          </div>
          <span className="font-bold text-slate-900 truncate">
            {row.original.id}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "companyName",
      header: "Client",
      cell: ({ row }) => (
        <span
          className="font-semibold text-slate-700 truncate block max-w-[10rem]"
          title={row.original.companyName}
        >
          {row.original.companyName}
        </span>
      ),
    },
    {
      accessorKey: "projectReference",
      header: "Project",
      cell: ({ row }) => (
        <span className="inline-flex max-w-[10rem] truncate text-xs font-bold text-primary-700 bg-primary-50 px-2 py-1 rounded-lg border border-primary-100">
          {row.original.projectReference || "—"}
        </span>
      ),
    },
    {
      accessorKey: "taxableAmount",
      header: "Materials Base",
      cell: ({ row }) => (
        <MoneyCell
          value={row.original.taxableAmount ?? 0}
          className="font-medium text-slate-600"
        />
      ),
    },
    {
      accessorKey: "labourCost",
      header: "Labour Cost",
      cell: ({ row }) => {
        const base = row.original.labourCost ?? 0;
        const rate = row.original.labourGstRate ?? 0;
        const amt =
          row.original.labourGstAmount ?? Math.round((base * rate) / 100);
        return (
          <div className="flex flex-col">
            <MoneyCell value={base} className="font-medium text-slate-600" />
            <span className="text-[10px] text-primary-600 font-bold font-mono">
              {rate}% = +{fmtINR(amt)}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "transportCost",
      header: "Transport Cost",
      cell: ({ row }) => {
        const base = row.original.transportCost ?? 0;
        const rate = row.original.transportGstRate ?? 0;
        const amt =
          row.original.transportGstAmount ?? Math.round((base * rate) / 100);
        return (
          <div className="flex flex-col">
            <MoneyCell value={base} className="font-medium text-slate-600" />
            <span className="text-[10px] text-violet-600 font-bold font-mono">
              {rate}% = +{fmtINR(amt)}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "miscCost",
      header: "Misc (Exempt)",
      cell: ({ row }) => (
        <MoneyCell
          value={row.original.miscCost ?? 0}
          className="font-medium text-slate-600"
        />
      ),
    },
    {
      accessorKey: "globalDiscount",
      header: "Discount",
      cell: ({ row }) => (
        <MoneyCell
          value={row.original.globalDiscount ?? 0}
          className="font-medium text-red-500"
        />
      ),
    },
    {
      accessorKey: "taxAmount",
      header: "Total GST",
      cell: ({ row }) => (
        <MoneyCell
          value={row.original.taxAmount ?? 0}
          className="font-semibold text-slate-800"
        />
      ),
    },
    {
      accessorKey: "amount",
      header: "Grand Total",
      cell: ({ row }) => (
        <MoneyCell
          value={row.original.amount}
          className="font-black text-slate-900 text-sm"
        />
      ),
    },
    {
      id: "pdf",
      header: "PDF",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => openInvoicePreview(row.original)}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl"
          >
            <Eye size={17} />
          </button>
          <button
            type="button"
            onClick={() => downloadInvoicePdf(row.original)}
            className="p-2 text-slate-500 hover:bg-primary-50 rounded-xl"
          >
            <Download size={17} />
          </button>
        </div>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={() => handleOpenEdit(row.original)}
            className="p-2 text-slate-400 hover:text-primary-600 rounded-xl"
          >
            <Edit2 size={17} />
          </button>
          <button
            onClick={() => handleOpenDelete(row.original)}
            className="p-2 text-slate-400 hover:text-danger-600 rounded-xl"
          >
            <Trash2 size={17} />
          </button>
        </div>
      ),
    },
  ];

  const lineItems = newInvoice.items ?? [emptyLine()];

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full relative min-h-screen">
      <div className="absolute inset-0 bg-slate-50/50 -z-10" />
      <div className="absolute top-0 inset-x-0 h-[400px] bg-gradient-to-b from-primary-50/50 via-slate-50/20 to-transparent -z-10" />

      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-sm">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-primary-50 border border-primary-100/50 mb-1">
            <Receipt size={14} className="text-primary-600" />
            <span className="text-[11px] font-bold text-primary-700 uppercase tracking-wider">
              Billing Dashboard
            </span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Invoices &amp; Balancing
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => setBulkOpen(true)}
            className="h-12 rounded-xl font-bold"
          >
            <FileArchive size={18} className="mr-2 text-primary-500" />
            Bulk Invoices
          </Button>
          <Button
            onClick={() => {
              setEditingInvoice(null);
              setNewInvoice(defaultInvoicePartial());
              setSelectedProjectId("");
              setIsModalOpen(true);
            }}
            className="h-12 rounded-xl font-bold bg-primary-600 text-white border-0"
          >
            <Plus size={18} className="mr-2" />
            Create Tax Invoice
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            label: "Receivables",
            value: invoiceMetrics.receivables,
            sub: `${invoiceMetrics.pendingCount} open`,
            color: "text-danger-600",
          },
          {
            label: "Pending Amount",
            value: invoiceMetrics.pendingAmount,
            sub: `${invoiceMetrics.partialCount} partial`,
            color: "text-warning-600",
          },
          {
            label: "Sales MTD",
            value: invoiceMetrics.monthlySales,
            sub: `${fmtINR(invoiceMetrics.monthlyPayments)} received`,
            color: "text-success-600",
          },
          {
            label: "GST Collected",
            value: invoiceMetrics.gstCollected,
            sub: `${invoiceMetrics.overdueCount} overdue`,
            color: "text-primary-600",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm relative overflow-hidden"
          >
            <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
              {stat.label}
            </p>
            <p className="text-2xl font-black text-slate-900 mt-2 tabular-nums">
              {fmtINR(stat.value)}
            </p>
            <p className={cn("text-xs font-bold mt-2", stat.color)}>
              {stat.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Main Table Interface */}
      <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm p-4 overflow-x-auto">
        <DataTable
          columns={columns}
          data={displayedInvoices}
          searchKey="companyName"
        />
      </div>

      <BulkInvoicesModal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        invoices={invoices}
      />
      <DocumentPreviewModal
        open={Boolean(previewHtml)}
        onClose={closeInvoicePreview}
        html={previewHtml}
        title={previewTitle}
        onDownload={
          previewInvoice ? () => downloadInvoicePdf(previewInvoice) : undefined
        }
      />

      {/* ══════════════════════════ CREATE / EDIT TAX DIALOG ══════════════════════ */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[32px] shadow-2xl w-full max-w-4xl overflow-hidden border my-8"
            >
              <div className="p-6 border-b border-slate-100 bg-gradient-to-br from-slate-50 to-white flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-slate-900">
                    {editingInvoice
                      ? "Update Tax Invoice"
                      : "Create Tax Invoice"}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Auditable GST Segmentation — Split Itemized Breakdown
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="h-9 w-9 rounded-full border flex items-center justify-center text-slate-400 hover:bg-slate-50"
                >
                  <X size={18} />
                </button>
              </div>

              <form
                onSubmit={handleAddOrUpdateInvoice}
                className="p-6 max-h-[72vh] overflow-y-auto space-y-8"
              >
                {/* Profile Registry Selection */}
                {!editingInvoice && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                      Project Profile Template
                    </label>
                    <div className="relative">
                      <Package
                        size={16}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <select
                        className="w-full pl-11 pr-10 h-12 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium appearance-none cursor-pointer"
                        value={selectedProjectId}
                        onChange={(e) => applyProject(e.target.value)}
                      >
                        <option value="">— Blank Profile Canvas —</option>
                        {PROJECT_OPTIONS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={14}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                      />
                    </div>
                  </div>
                )}

                {/* Corporate Metadata Block */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                  <div className="sm:col-span-3">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                      Client / Enterprise Account
                    </label>
                    <Input
                      required
                      className="h-11 rounded-lg mt-1"
                      value={newInvoice.companyName || ""}
                      onChange={(e) =>
                        setNewInvoice({
                          ...newInvoice,
                          companyName: e.target.value,
                        })
                      }
                      placeholder="Corporate Entity Business Name"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                      Billing Destination Physical Address
                    </label>
                    <textarea
                      required
                      rows={2}
                      className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm resize-none"
                      value={newInvoice.billToAddress || ""}
                      onChange={(e) =>
                        setNewInvoice({
                          ...newInvoice,
                          billToAddress: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                      Project Reference Identifier
                    </label>
                    <Input
                      required
                      className="h-11 rounded-lg mt-1"
                      value={newInvoice.projectReference || ""}
                      onChange={(e) =>
                        setNewInvoice({
                          ...newInvoice,
                          projectReference: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                      Client Tax GSTIN Identification
                    </label>
                    <Input
                      className="h-11 rounded-lg mt-1"
                      value={newInvoice.clientGstin || ""}
                      onChange={(e) =>
                        setNewInvoice({
                          ...newInvoice,
                          clientGstin: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                      Place of Supply State
                    </label>
                    <Input
                      className="h-11 rounded-lg mt-1"
                      value={newInvoice.placeOfSupply || ""}
                      onChange={(e) =>
                        setNewInvoice({
                          ...newInvoice,
                          placeOfSupply: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                      Billing Cycle Period
                    </label>
                    <Input
                      className="h-11 rounded-lg mt-1"
                      value={newInvoice.billingPeriod || ""}
                      onChange={(e) =>
                        setNewInvoice({
                          ...newInvoice,
                          billingPeriod: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                      Execution Issue Date
                    </label>
                    <Input
                      type="date"
                      required
                      className="h-11 rounded-lg mt-1"
                      value={newInvoice.date || ""}
                      onChange={(e) =>
                        setNewInvoice({ ...newInvoice, date: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                      Due Maturity Date
                    </label>
                    <Input
                      type="date"
                      required
                      className="h-11 rounded-lg mt-1"
                      value={newInvoice.dueDate || ""}
                      onChange={(e) =>
                        setNewInvoice({
                          ...newInvoice,
                          dueDate: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                {/* ── SECTION 1: MATERIALS (LINE ITEMS) ── */}
                <div className="space-y-4 border border-slate-200 rounded-2xl p-5 bg-white shadow-sm">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h4 className="text-sm font-black text-slate-800 tracking-tight uppercase">
                      1. Inventory Materials Valuation
                    </h4>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs font-bold px-2.5 rounded-lg"
                      onClick={() =>
                        updateTaxFields({ items: [...lineItems, emptyLine()] })
                      }
                    >
                      + Append Entry Row
                    </Button>
                  </div>

                  <div className="hidden sm:grid grid-cols-12 gap-2 px-1 text-[10px] font-bold text-slate-400 uppercase">
                    <span className="col-span-5">Product Description</span>
                    <span className="col-span-2">SAC/HSN Code</span>
                    <span className="col-span-1">Qty</span>
                    <span className="col-span-2">Unit Price (₹)</span>
                    <span className="col-span-1">GST %</span>
                    <span className="col-span-1 text-right">Summation</span>
                  </div>

                  <div className="space-y-2.5">
                    {lineItems.map((line, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-12 gap-2 items-center p-2.5 bg-slate-50/60 rounded-xl border border-slate-100"
                      >
                        <div className="col-span-12 sm:col-span-5">
                          <Input
                            placeholder="Material Specifications Details"
                            className="h-9 text-xs bg-white"
                            value={line.description}
                            onChange={(e) => {
                              const items = [...lineItems];
                              items[idx] = {
                                ...items[idx],
                                description: e.target.value,
                              };
                              updateTaxFields({ items });
                            }}
                          />
                        </div>
                        <div className="col-span-4 sm:col-span-2">
                          <Input
                            placeholder="995439"
                            className="h-9 text-xs bg-white font-mono"
                            value={line.sac}
                            onChange={(e) => {
                              const items = [...lineItems];
                              items[idx] = {
                                ...items[idx],
                                sac: e.target.value,
                              };
                              updateTaxFields({ items });
                            }}
                          />
                        </div>
                        <div className="col-span-4 sm:col-span-1">
                          <Input
                            type="number"
                            min={0}
                            className="h-9 text-xs bg-white font-mono"
                            value={line.qty || ""}
                            onChange={(e) => {
                              const items = [...lineItems];
                              items[idx] = {
                                ...items[idx],
                                qty: Number(e.target.value),
                              };
                              updateTaxFields({ items });
                            }}
                          />
                        </div>
                        <div className="col-span-4 sm:col-span-2">
                          <Input
                            type="number"
                            min={0}
                            className="h-9 text-xs bg-white font-mono"
                            value={line.unitPrice || ""}
                            onChange={(e) => {
                              const items = [...lineItems];
                              items[idx] = {
                                ...items[idx],
                                unitPrice: Number(e.target.value),
                              };
                              updateTaxFields({ items });
                            }}
                          />
                        </div>
                        <div className="col-span-4 sm:col-span-1">
                          <select
                            className="w-full h-9 px-1 bg-white border border-slate-200 rounded-md text-xs font-medium appearance-none cursor-pointer"
                            value={line.gstRate ?? 18}
                            onChange={(e) => {
                              const items = [...lineItems];
                              items[idx] = {
                                ...items[idx],
                                gstRate: Number(e.target.value),
                              };
                              updateTaxFields({ items });
                            }}
                          >
                            {GST_OPTIONS.map((r) => (
                              <option key={r} value={r}>
                                {r}%
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="col-span-8 sm:col-span-1 text-right flex flex-col justify-center h-9 pr-1 font-mono">
                          <span className="text-xs font-bold text-slate-700">
                            {fmtINR(line.qty * line.unitPrice)}
                          </span>
                          <span className="text-[9px] text-slate-400 font-semibold">
                            +₹
                            {(
                              (line.qty *
                                line.unitPrice *
                                (line.gstRate || 0)) /
                              100
                            ).toFixed(0)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── SECTION 2: LABOUR & TRANSPORT OVERHEAD (DYNAMIC EXTRACTS) ── */}
                <div className="space-y-4 border border-slate-200 rounded-2xl p-5 bg-white shadow-sm">
                  <h4 className="text-sm font-black text-slate-800 tracking-tight uppercase border-b pb-2">
                    2. Labour &amp; Logistics Operational Overhead
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Labour Field Card */}
                    <div className="p-4 bg-primary-50/30 rounded-xl border border-primary-100/50 flex flex-col justify-between gap-3 shadow-inner">
                      <div>
                        <label className="block text-xs font-bold text-primary-700 uppercase tracking-wider">
                          Labour Cost Assessment (₹)
                        </label>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Workforce, structural welding, assembly, processing
                          operations execution layout
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-2 items-center">
                        <div className="col-span-2">
                          <Input
                            type="number"
                            min={0}
                            className="h-10 w-full rounded-lg bg-white border-slate-200 font-mono font-semibold"
                            value={newInvoice.labourCost ?? 0}
                            onChange={(e) =>
                              updateTaxFields({
                                labourCost: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div>
                          <select
                            className="w-full h-10 px-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-primary-700 cursor-pointer shadow-sm focus:ring-1"
                            value={newInvoice.labourGstRate ?? 18}
                            onChange={(e) =>
                              updateTaxFields({
                                labourGstRate: Number(e.target.value),
                              })
                            }
                          >
                            {GST_OPTIONS.map((rate) => (
                              <option key={rate} value={rate}>
                                {rate}% GST
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Line Item Base Extraction Text */}
                      <div className="text-[11px] font-mono bg-white p-2.5 rounded-lg border border-primary-100/60 flex items-center justify-between text-slate-600">
                        <span className="flex items-center gap-1">
                          Calculated Fraction{" "}
                          <strong className="text-slate-800">
                            ({newInvoice.labourGstRate}%)
                          </strong>
                          :
                        </span>
                        <span className="font-extrabold text-primary-600 font-mono">
                          + {fmtINR(newInvoice.labourGstAmount ?? 0)}
                        </span>
                      </div>
                    </div>

                    {/* Logistics Card */}
                    <div className="p-4 bg-violet-50/30 rounded-xl border border-violet-100/50 flex flex-col justify-between gap-3 shadow-inner">
                      <div>
                        <label className="block text-xs font-bold text-violet-700 uppercase tracking-wider">
                          Transport &amp; Freight Charges (₹)
                        </label>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Shipping carrier logs, distribution transport routing
                          parameters, freight handling
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-2 items-center">
                        <div className="col-span-2">
                          <Input
                            type="number"
                            min={0}
                            className="h-10 w-full rounded-lg bg-white border-slate-200 font-mono font-semibold"
                            value={newInvoice.transportCost ?? 0}
                            onChange={(e) =>
                              updateTaxFields({
                                transportCost: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div>
                          <select
                            className="w-full h-10 px-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-violet-700 cursor-pointer shadow-sm focus:ring-1"
                            value={newInvoice.transportGstRate ?? 18}
                            onChange={(e) =>
                              updateTaxFields({
                                transportGstRate: Number(e.target.value),
                              })
                            }
                          >
                            {GST_OPTIONS.map((rate) => (
                              <option key={rate} value={rate}>
                                {rate}% GST
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Line Item Base Extraction Text */}
                      <div className="text-[11px] font-mono bg-white p-2.5 rounded-lg border border-violet-100/60 flex items-center justify-between text-slate-600">
                        <span className="flex items-center gap-1">
                          Calculated Fraction{" "}
                          <strong className="text-slate-800">
                            ({newInvoice.transportGstRate}%)
                          </strong>
                          :
                        </span>
                        <span className="font-extrabold text-violet-600 font-mono">
                          + {fmtINR(newInvoice.transportGstAmount ?? 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── SECTION 3: MISCELLANEOUS & DISCOUNT (TAX EXEMPT) ── */}
                <div className="space-y-4 border border-slate-200 rounded-2xl p-5 bg-white shadow-sm">
                  <h4 className="text-sm font-black text-slate-800 tracking-tight uppercase border-b pb-2">
                    3. Miscellaneous &amp; Flat Deductions (Tax Exempt)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Miscellaneous Parameter */}
                    <div className="p-4 bg-amber-50/20 rounded-xl border border-amber-100 flex flex-col justify-between gap-2">
                      <div>
                        <label className="block text-xs font-bold text-amber-700 uppercase tracking-wider">
                          Miscellaneous Outlays (₹)
                        </label>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Incidental items or fixed standard non-taxable
                          processing expenditures
                        </p>
                      </div>
                      <Input
                        type="number"
                        min={0}
                        className="h-11 rounded-xl bg-white border-slate-200 font-mono text-sm font-semibold shadow-sm"
                        value={newInvoice.miscCost ?? 0}
                        onChange={(e) =>
                          updateTaxFields({ miscCost: Number(e.target.value) })
                        }
                      />
                      <span className="text-[10px] text-amber-600 font-bold italic block">
                        ⬤ Explicitly exempted from systemic cascading GST
                        calculation logic
                      </span>
                    </div>

                    {/* Global Post-Tax Deductions */}
                    <div className="p-4 bg-red-50/20 rounded-xl border border-red-100 flex flex-col justify-between gap-2">
                      <div>
                        <label className="block text-xs font-bold text-red-700 uppercase tracking-wider">
                          Global Post-Tax Discount Deductions (₹)
                        </label>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Absolute value deduction factor subtracted directly
                          from the global summation index balance
                        </p>
                      </div>
                      <Input
                        type="number"
                        min={0}
                        className="h-11 rounded-xl bg-white border-slate-200 text-red-600 font-mono text-sm font-semibold shadow-sm"
                        value={newInvoice.globalDiscount ?? 0}
                        onChange={(e) =>
                          updateTaxFields({
                            globalDiscount: Number(e.target.value),
                          })
                        }
                      />
                      <span className="text-[10px] text-red-500 font-bold italic block">
                        ⬤ Applied cleanly onto the final comprehensive aggregate
                        balance
                      </span>
                    </div>
                  </div>
                </div>

                {/* Live System Invoice Summary Panel */}
                <div className="p-5 bg-slate-900 rounded-3xl text-white shadow-2xl space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        Material Base
                      </p>
                      <p className="text-base font-bold font-mono text-slate-200">
                        {fmtINR(newInvoice.taxableAmount ?? 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        Labour Base
                      </p>
                      <p className="text-base font-bold font-mono text-sky-300">
                        {fmtINR(newInvoice.labourCost ?? 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        Transport Base
                      </p>
                      <p className="text-base font-bold font-mono text-violet-300">
                        {fmtINR(newInvoice.transportCost ?? 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        Misc Base (Exempt)
                      </p>
                      <p className="text-base font-bold font-mono text-amber-300">
                        {fmtINR(newInvoice.miscCost ?? 0)}
                      </p>
                    </div>
                  </div>

                  {/* Auditable Component Breakdown Matching Global Summation */}
                  <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 space-y-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block border-b border-slate-800 pb-1">
                      Segmented Audit: Collected GST Breakdown
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono font-medium text-slate-300">
                      <div className="flex justify-between sm:block bg-white/5 px-2.5 py-1.5 rounded">
                        <span className="text-[10px] text-slate-400 block sm:inline">
                          1. Materials GST:
                        </span>{" "}
                        <span className="font-bold text-slate-100">
                          {fmtINR(newInvoice.materialGstAmount ?? 0)}
                        </span>
                      </div>
                      <div className="flex justify-between sm:block bg-primary-500/10 px-2.5 py-1.5 rounded border border-primary-500/20">
                        <span className="text-[10px] text-sky-400 block sm:inline">
                          2. Labour GST ({newInvoice.labourGstRate}%):
                        </span>{" "}
                        <span className="font-bold text-sky-300">
                          +{fmtINR(newInvoice.labourGstAmount ?? 0)}
                        </span>
                      </div>
                      <div className="flex justify-between sm:block bg-violet-500/10 px-2.5 py-1.5 rounded border border-violet-500/20">
                        <span className="text-[10px] text-violet-400 block sm:inline">
                          3. Transport GST ({newInvoice.transportGstRate}%):
                        </span>{" "}
                        <span className="font-bold text-violet-300">
                          +{fmtINR(newInvoice.transportGstAmount ?? 0)}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-between items-center text-xs text-slate-400 font-semibold font-mono">
                      <span>Total Combined GST Component Matrix Sum:</span>
                      <span className="text-sm font-bold text-emerald-400">
                        {fmtINR(newInvoice.taxAmount ?? 0)}
                      </span>
                    </div>
                  </div>

                  <div className="col-span-2 sm:col-span-5 border-t border-slate-700/60 pt-3 flex justify-between items-end">
                    <div>
                      <p className="text-[10px] font-bold text-red-400 uppercase tracking-wider">
                        Adjustment Deduction Modifications
                      </p>
                      <p className="text-sm font-bold font-mono text-red-400">
                        -{fmtINR(newInvoice.globalDiscount ?? 0)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                        Total Invoice Valuation Balance
                      </p>
                      <p className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
                        {fmtINR(newInvoice.amount ?? 0)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Row */}
                <div className="pt-2 flex flex-col-reverse sm:flex-row gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 h-12 rounded-xl font-bold"
                    onClick={closeModal}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 h-12 rounded-xl font-bold bg-primary-600 text-white border-0"
                  >
                    {editingInvoice
                      ? "Save Modifications"
                      : "Generate Invoice Record"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════ SYSTEM DELETE CONFIRMATION ════════════════════════════ */}
      <AnimatePresence>
        {isDeleteModalOpen && invoiceToDelete && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[32px] shadow-2xl w-full max-w-md p-8 text-center"
            >
              <h3 className="text-xl font-black text-slate-900 mb-2">
                Delete invoice?
              </h3>
              <p className="text-slate-500 mb-6 font-mono text-xs bg-slate-50 py-2 rounded-lg">
                {invoiceToDelete.id}
              </p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 h-12 rounded-xl"
                  onClick={() => setIsDeleteModalOpen(false)}
                >
                  Keep Record
                </Button>
                <Button
                  className="flex-1 h-12 rounded-xl bg-danger-600 text-white"
                  onClick={handleDeleteInvoice}
                >
                  Delete
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
