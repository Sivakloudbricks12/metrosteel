"use client";

import React from "react";
import { ColumnDef } from "@tanstack/react-table";
import {
  CreditCard,
  ArrowUpRight,
  Calendar,
  Plus,
  Search,
  CheckCircle2,
  Download,
  Trash2,
  Clock,
  FileDown,
  X,
  RefreshCw,
  Eye,
  Building2,
  ChevronDown,
  FileText,
  TrendingUp,
  AlertCircle,
  FileArchive,
  XCircle,
  Wallet,
  SplitSquareHorizontal,
  CalendarClock,
} from "lucide-react";
import { DataTable } from "@/components/common/DataTable";
import { DocumentPreviewModal } from "@/components/common/DocumentPreviewModal";
import { BulkPaymentsModal } from "@/components/payments/BulkPaymentsModal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCRMStore } from "@/store/crmStore";
import { Payment } from "@/mock/payments";
import { DUMMY_CLIENTS, type ClientProfile } from "@/mock/payment-clients";
import {
  buildPaymentReceiptHtml,
  downloadPaymentReceiptPdf,
} from "@/lib/payments/paymentReceiptPdf";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// ─── Unique ID generator — never collides ─────────────────────────────────────
const genPaymentId = () =>
  `PAY-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

// ─── Component ────────────────────────────────────────────────────────────────
export default function PaymentsPage() {
  const { payments, addPayment, updatePayment, deletePayment } = useCRMStore();

  // Modal visibility
  const [showForm, setShowForm] = React.useState(false);
  const [previewMode, setPreviewMode] = React.useState<"report" | null>(null);
  const [bulkOpen, setBulkOpen] = React.useState(false);
  const [previewHtml, setPreviewHtml] = React.useState<string | null>(null);
  const [previewTitle, setPreviewTitle] = React.useState("");
  const [previewPayment, setPreviewPayment] = React.useState<Payment | null>(
    null,
  );

  // Selected client profile for autofill
  const [selectedClient, setSelectedClient] =
    React.useState<ClientProfile | null>(null);

  // Form field states
  const [formClientName, setFormClientName] = React.useState("");
  const [formInvoiceId, setFormInvoiceId] = React.useState("");
  const [formMethod, setFormMethod] = React.useState<
    "NEFT" | "UPI" | "CHEQUE" | "CASH"
  >("NEFT");
  const [formDate, setFormDate] = React.useState(
    new Date().toISOString().split("T")[0],
  );
  const [formStatus, setFormStatus] = React.useState<
    "COMPLETED" | "PENDING" | "FAILED"
  >("COMPLETED");

  // New: Amount type, invoice total, amount received
  const [formAmountType, setFormAmountType] = React.useState<
    "FULL" | "PARTIAL" | "ADVANCE"
  >("FULL");
  const [formInvoiceTotal, setFormInvoiceTotal] = React.useState("");
  const [formAmountReceived, setFormAmountReceived] = React.useState("");
  const [editingPaymentId, setEditingPaymentId] = React.useState<string | null>(
    null,
  );

  // Payment ref fields — always manual, never auto-filled
  const [formUpiId, setFormUpiId] = React.useState("");
  const [formNeftRef, setFormNeftRef] = React.useState("");

  // Filter states
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedMethod, setSelectedMethod] = React.useState("ALL");
  const [selectedStatus, setSelectedStatus] = React.useState("ALL");
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");

  // ── Derived balance calculations ─────────────────────────────────────────────

  // Remaining = total − amountReceived now
  const remainingBalance = React.useMemo(() => {
    const total = Number(formInvoiceTotal) || 0;
    const recv = Number(formAmountReceived) || 0;
    return Math.max(0, total - recv);
  }, [formInvoiceTotal, formAmountReceived]);

  // pctPaid = amountReceived / total — shows true coverage
  const pctPaid = React.useMemo(() => {
    const total = Number(formInvoiceTotal) || 0;
    const recv = Number(formAmountReceived) || 0;
    return total > 0 ? Math.min(100, Math.round((recv / total) * 100)) : 0;
  }, [formInvoiceTotal, formAmountReceived]);

  const showBalanceBar =
    Number(formInvoiceTotal) > 0 || Number(formAmountReceived) > 0;

  // ── KPI metrics ─────────────────────────────────────────────────────────────
  const collectionTotal = payments
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingTotal = payments
    .filter((p) => p.status === "PENDING")
    .reduce((sum, p) => sum + p.amount, 0);
  const efficiency = payments.length
    ? Math.round(
        (payments.filter((p) => p.status === "COMPLETED").length /
          payments.length) *
          100,
      )
    : 0;

  // ── Grand totals from client profiles ───────────────────────────────────────
  const grandTotalInvoiced = React.useMemo(() => {
    return payments.reduce((sum, p) => {
      const client = DUMMY_CLIENTS.find((c) => c.name === p.client);
      return sum + (client?.totalInvoiced ?? 0);
    }, 0);
  }, [payments]);

  const grandTotalReceived = React.useMemo(() => {
    return payments.reduce((sum, p) => sum + p.amount, 0);
  }, [payments]);

  const grandTotalPending = React.useMemo(() => {
    return payments.reduce((sum, p) => {
      const client = DUMMY_CLIENTS.find((c) => c.name === p.client);
      const total = client?.totalInvoiced ?? 0;
      return sum + Math.max(0, total - p.amount);
    }, 0);
  }, [payments]);

  const formatCurrencyLakhs = (amount: number) => {
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)}L`;
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  // ── Filtered data ────────────────────────────────────────────────────────────
  const filteredPayments = React.useMemo(() => {
    return payments.filter((p) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.client.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        (p.invoiceId && p.invoiceId.toLowerCase().includes(q));
      const matchesMethod =
        selectedMethod === "ALL" || p.method === selectedMethod;
      const matchesStatus =
        selectedStatus === "ALL" || p.status === selectedStatus;
      const matchesStart = !startDate || p.date >= startDate;
      const matchesEnd = !endDate || p.date <= endDate;
      return (
        matchesSearch &&
        matchesMethod &&
        matchesStatus &&
        matchesStart &&
        matchesEnd
      );
    });
  }, [
    payments,
    searchQuery,
    selectedMethod,
    selectedStatus,
    startDate,
    endDate,
  ]);

  // Report stats derived from filtered payments
  const reportStats = React.useMemo(() => {
    const completed = filteredPayments.filter((p) => p.status === "COMPLETED");
    const pending = filteredPayments.filter((p) => p.status === "PENDING");
    const failed = filteredPayments.filter((p) => p.status === "FAILED");
    return {
      totalCompleted: completed.reduce((s, p) => s + p.amount, 0),
      totalPending: pending.reduce((s, p) => s + p.amount, 0),
      totalFailed: failed.reduce((s, p) => s + p.amount, 0),
      countCompleted: completed.length,
      countPending: pending.length,
      countFailed: failed.length,
      efficiency: filteredPayments.length
        ? Math.round((completed.length / filteredPayments.length) * 100)
        : 0,
    };
  }, [filteredPayments]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedMethod("ALL");
    setSelectedStatus("ALL");
    setStartDate("");
    setEndDate("");
  };

  // ── Form helpers ─────────────────────────────────────────────────────────────
  const openRecordForm = () => {
    setEditingPaymentId(null);
    setSelectedClient(null);
    setFormClientName("");
    setFormInvoiceId("");
    setFormInvoiceTotal("");
    setFormAmountReceived("");
    setFormAmountType("FULL");
    setFormMethod("NEFT");
    setFormDate(new Date().toISOString().split("T")[0]);
    setFormStatus("COMPLETED");
    setFormUpiId("");
    setFormNeftRef("");
    setShowForm(true);
  };

  const handleClientSelect = (clientName: string) => {
    const client = DUMMY_CLIENTS.find((c) => c.name === clientName) || null;
    setSelectedClient(client);
    setFormClientName(clientName);
    if (client) {
      setFormInvoiceId(client.lastInvoiceId);
      setFormInvoiceTotal(
        client.totalInvoiced > 0 ? String(client.totalInvoiced) : "",
      );
      const outstanding = Math.max(0, client.totalInvoiced);
      setFormAmountReceived(
        formAmountType === "FULL" && outstanding > 0 ? String(outstanding) : "",
      );
      setFormMethod(client.preferredMethod);
      setFormUpiId("");
      setFormNeftRef("");
    } else {
      setFormInvoiceId("");
      setFormInvoiceTotal("");
      setFormAmountReceived("");
      setFormUpiId("");
      setFormNeftRef("");
    }
  };

  const handleAmountTypeChange = (type: "FULL" | "PARTIAL" | "ADVANCE") => {
    setFormAmountType(type);
  };

  const handleMethodChange = (m: "NEFT" | "UPI" | "CHEQUE" | "CASH") => {
    setFormMethod(m);
    setFormUpiId("");
    setFormNeftRef("");
  };

  // ── Preview helpers ──────────────────────────────────────────────────────────
  const openReceiptPreview = React.useCallback((payment: Payment) => {
    setPreviewPayment(payment);
    setPreviewHtml(buildPaymentReceiptHtml(payment));
    setPreviewTitle(`Payment Receipt — ${payment.id}`);
  }, []);

  const closeReceiptPreview = () => {
    setPreviewHtml(null);
    setPreviewPayment(null);
    setPreviewTitle("");
  };

  const openReceiptPreviewFromForm = () => {
    if (!formClientName || !formAmountReceived) {
      alert(
        "Please select a client and enter amount received before previewing.",
      );
      return;
    }
    const tempPayment: Payment = {
      id: genPaymentId(),
      client: formClientName,
      invoiceId: formInvoiceId || `INV-${Date.now().toString().slice(-4)}`,
      amount: Number(formAmountReceived),
      method: formMethod,
      date: formDate,
      status: formStatus,
      upiId: formMethod === "UPI" && formUpiId ? formUpiId : undefined,
      neftRef: formMethod === "NEFT" && formNeftRef ? formNeftRef : undefined,
    };
    openReceiptPreview(tempPayment);
  };

  const setPaymentStatus = React.useCallback(
    (paymentId: string, status: Payment["status"]) => {
      const found = payments.find((p) => p.id === paymentId);
      if (!found) return;
      // Only update the one exact match — spread fresh copy from store
      updatePayment({ ...found, status });
    },
    [payments, updatePayment],
  );

  const openReportPreview = () => {
    setPreviewMode("report");
  };

  const closePreview = () => {
    setPreviewMode(null);
  };

  // ── PDF: Full Report ──────────────────────────────────────────────────────────
  const downloadAllPaymentsReport = (dataToExport: Payment[]) => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 42, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("METRO STEEL FABRICATORS", 14, 18);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(203, 213, 225);
    doc.text("Comprehensive Collections and Ledger Report", 14, 25);
    doc.text(
      `Generated: ${new Date().toLocaleDateString("en-IN")} at ${new Date().toLocaleTimeString("en-IN")}`,
      14,
      30,
    );
    doc.text(`Filtered Count: ${dataToExport.length} transactions`, 14, 35);

    const sumCompleted = dataToExport
      .filter((p) => p.status === "COMPLETED")
      .reduce((s, p) => s + p.amount, 0);
    const sumPending = dataToExport
      .filter((p) => p.status === "PENDING")
      .reduce((s, p) => s + p.amount, 0);
    const sumFailed = dataToExport
      .filter((p) => p.status === "FAILED")
      .reduce((s, p) => s + p.amount, 0);
    const efficiencyRate = dataToExport.length
      ? Math.round(
          (dataToExport.filter((p) => p.status === "COMPLETED").length /
            dataToExport.length) *
            100,
        )
      : 0;

    doc.setFillColor(248, 250, 252);
    doc.rect(14, 50, 182, 22, "F");
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(100, 116, 139);
    doc.text("TOTAL COLLECTED", 20, 58);
    doc.text("PENDING CLEARANCE", 84, 58);
    doc.text("FAILED / REVERSED", 154, 58);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(16, 185, 129);
    doc.text(`INR ${sumCompleted.toLocaleString("en-IN")}`, 20, 65);
    doc.setTextColor(245, 158, 11);
    doc.text(`INR ${sumPending.toLocaleString("en-IN")}`, 84, 65);
    doc.setTextColor(239, 68, 68);
    doc.text(`INR ${sumFailed.toLocaleString("en-IN")}`, 154, 65);

    doc.setFillColor(241, 245, 249);
    doc.rect(14, 75, 182, 16, "F");
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(100, 116, 139);
    doc.text("TOTAL TRANSACTIONS", 20, 83);
    doc.text("COLLECTION EFFICIENCY", 84, 83);
    doc.text("REPORT DATE", 154, 83);
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(`${dataToExport.length} payments`, 20, 88);
    doc.setTextColor(16, 185, 129);
    doc.text(`${efficiencyRate}%`, 84, 88);
    doc.setTextColor(15, 23, 42);
    doc.text(new Date().toLocaleDateString("en-IN"), 154, 88);

    autoTable(doc, {
      startY: 98,
      head: [
        [
          "Payment ID",
          "Client Name",
          "Invoice Ref",
          "Total Amount",
          "Received",
          "Pending",
          "Method",
          "Date",
          "Status",
        ],
      ],
      body: dataToExport.map((p) => {
        const client = DUMMY_CLIENTS.find((c) => c.name === p.client);
        const total = client?.totalInvoiced ?? 0;
        const pending = Math.max(0, total - p.amount);
        return [
          p.id,
          p.client,
          p.invoiceId || "N/A",
          total > 0 ? `INR ${total.toLocaleString("en-IN")}` : "N/A",
          `INR ${p.amount.toLocaleString("en-IN")}`,
          total > 0 ? `INR ${pending.toLocaleString("en-IN")}` : "N/A",
          p.method,
          p.date,
          p.status,
        ];
      }),
      theme: "striped",
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8,
        halign: "left",
      },
      styles: { fontSize: 7.5, cellPadding: 3.5, font: "helvetica" },
      columnStyles: {
        3: { halign: "right" },
        4: {
          halign: "right",
          fontStyle: "bold",
          textColor: [16, 185, 129] as any,
        },
        5: {
          halign: "right",
          fontStyle: "bold",
          textColor: [239, 68, 68] as any,
        },
        8: { fontStyle: "bold", halign: "center" },
      },
      didParseCell: (cellData) => {
        if (cellData.column.index === 8 && cellData.cell.section === "body") {
          const val = cellData.cell.raw;
          if (val === "COMPLETED")
            cellData.cell.styles.textColor = [16, 185, 129];
          else if (val === "PENDING")
            cellData.cell.styles.textColor = [245, 158, 11];
          else cellData.cell.styles.textColor = [239, 68, 68];
        }
      },
    });

    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text(
        `Metro Steel CRM · Confidential · Page ${i} of ${pageCount}`,
        105,
        doc.internal.pageSize.height - 8,
        { align: "center" },
      );
    }

    doc.save(
      `MetroSteel-Payments-Report-${new Date().toISOString().split("T")[0]}.pdf`,
    );
  };

  // ── Table columns ────────────────────────────────────────────────────────────
  const columns: ColumnDef<Payment>[] = React.useMemo(
    () => [
      {
        accessorKey: "id",
        header: "Payment ID",
        cell: ({ row }) => (
          <span className="font-bold text-slate-900 dark:text-slate-100 text-xs font-mono">
            {row.original.id}
          </span>
        ),
      },
      {
        accessorKey: "client",
        header: "Client",
        cell: ({ row }) => (
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {row.original.client}
          </span>
        ),
      },
      {
        accessorKey: "invoiceId",
        header: "Invoice Reference",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200/40 dark:border-slate-700/40">
            {row.original.invoiceId || "N/A"}
          </span>
        ),
      },
      // ── NEW: Total Amount ──────────────────────────────────────────────────────
      {
        id: "totalAmount",
        header: "Total Amount",
        cell: ({ row }) => {
          const client = DUMMY_CLIENTS.find(
            (c) => c.name === row.original.client,
          );
          const total = client?.totalInvoiced ?? null;
          return total !== null ? (
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
              ₹{total.toLocaleString("en-IN")}
            </span>
          ) : (
            <span className="text-xs text-slate-400 dark:text-slate-500 italic">
              —
            </span>
          );
        },
      },
      // ── NEW: Received Amount ───────────────────────────────────────────────────
      {
        accessorKey: "amount",
        header: "Received Amount",
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
              ₹{row.original.amount.toLocaleString("en-IN")}
            </span>
            {(() => {
              const client = DUMMY_CLIENTS.find(
                (c) => c.name === row.original.client,
              );
              const total = client?.totalInvoiced ?? 0;
              if (!total) return null;
              const pct = Math.min(
                100,
                Math.round((row.original.amount / total) * 100),
              );
              return (
                <div className="flex items-center gap-1.5">
                  <div className="w-16 h-1 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        pct >= 100
                          ? "bg-emerald-500"
                          : pct >= 50
                            ? "bg-primary-500"
                            : "bg-amber-500",
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-bold text-slate-400">
                    {pct}%
                  </span>
                </div>
              );
            })()}
          </div>
        ),
      },
      // ── NEW: Pending Amount ────────────────────────────────────────────────────
      {
        id: "pendingAmount",
        header: "Pending Amount",
        cell: ({ row }) => {
          const client = DUMMY_CLIENTS.find(
            (c) => c.name === row.original.client,
          );
          const total = client?.totalInvoiced ?? null;
          if (total === null) {
            return (
              <span className="text-xs text-slate-400 dark:text-slate-500 italic">
                —
              </span>
            );
          }
          const pending = Math.max(0, total - row.original.amount);
          return pending === 0 ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-900/30">
              <CheckCircle2 size={10} className="shrink-0" />
              Cleared
            </span>
          ) : (
            <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
              ₹{pending.toLocaleString("en-IN")}
            </span>
          );
        },
      },
      {
        accessorKey: "method",
        header: "Method",
        cell: ({ row }) => {
          const method = row.original.method;
          const p = row.original;
          const refId: string | null =
            method === "UPI" && typeof p.upiId === "string"
              ? p.upiId
              : method === "NEFT" && typeof p.neftRef === "string"
                ? p.neftRef
                : null;
          return (
            <div className="flex flex-col gap-0.5">
              <span
                className={cn(
                  "text-[10px] font-bold px-2 py-0.5 rounded-full border shadow-sm w-fit",
                  method === "NEFT"
                    ? "bg-secondary-50 text-secondary-700 border-secondary-150 dark:bg-secondary-950/20 dark:text-secondary-400"
                    : method === "UPI"
                      ? "bg-purple-50 text-purple-700 border-purple-150 dark:bg-purple-950/20 dark:text-purple-400"
                      : method === "CHEQUE"
                        ? "bg-amber-50 text-amber-700 border-amber-150 dark:bg-amber-950/20 dark:text-amber-400"
                        : "bg-teal-50 text-teal-700 border-teal-150 dark:bg-teal-950/20 dark:text-teal-400",
                )}
              >
                {method}
              </span>
              {refId && (
                <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 truncate max-w-[130px]">
                  {refId}
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = row.original.status;
          return (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest border",
                status === "COMPLETED" &&
                  "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400",
                status === "PENDING" &&
                  "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400",
                status === "FAILED" &&
                  "bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/20 dark:text-rose-400",
              )}
            >
              {status === "COMPLETED" ? (
                <CheckCircle2 size={12} className="shrink-0" />
              ) : status === "PENDING" ? (
                <Clock size={12} className="shrink-0" />
              ) : (
                <XCircle size={12} className="shrink-0" />
              )}
              {status}
            </span>
          );
        },
      },
      {
        accessorKey: "date",
        header: "Date",
        cell: ({ row }) => (
          <span className="text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap text-sm">
            {row.original.date}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const payment = row.original;
          const paymentId = payment.id;
          const isPending = payment.status === "PENDING";
          const isCompleted = payment.status === "COMPLETED";
          const isFailed = payment.status === "FAILED";

          return (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingPaymentId(paymentId);
                  const client = DUMMY_CLIENTS.find(
                    (c) => c.name === payment.client,
                  );
                  setSelectedClient(client || null);
                  setFormClientName(payment.client);
                  setFormInvoiceId(payment.invoiceId || "");
                  const total = client?.totalInvoiced ?? 0;
                  setFormInvoiceTotal(total > 0 ? String(total) : "");
                  setFormAmountReceived(String(payment.amount));
                  setFormAmountType(
                    payment.amount >= total && total > 0 ? "FULL" : "PARTIAL",
                  );
                  setFormMethod(payment.method as any);
                  setFormDate(payment.date);
                  setFormStatus(payment.status);
                  setFormUpiId(payment.upiId || "");
                  setFormNeftRef(payment.neftRef || "");
                  setShowForm(true);
                }}
                title="Edit record"
                className="p-1.5 rounded-lg text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-950/20 transition-all"
              >
                <FileText size={16} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openReceiptPreview(payment);
                }}
                title="Preview receipt PDF"
                className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/20 transition-all"
              >
                <Eye className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  downloadPaymentReceiptPdf(payment);
                }}
                title="Download receipt PDF"
                className="p-1.5 rounded-lg text-secondary-600 hover:bg-secondary-50 dark:hover:bg-secondary-950/20 transition-all"
              >
                <Download className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`Delete payment reference ${paymentId}?`))
                    deletePayment(paymentId);
                }}
                title="Delete record"
                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          );
        },
      },
    ],
    [
      setPaymentStatus,
      openReceiptPreview,
      deletePayment,
      setEditingPaymentId,
      setSelectedClient,
      setFormClientName,
      setFormInvoiceId,
      setFormInvoiceTotal,
      setFormAmountReceived,
      setFormAmountType,
      setFormMethod,
      setFormDate,
      setFormStatus,
      setFormUpiId,
      setFormNeftRef,
      setShowForm,
    ],
  );

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/60 dark:border-slate-800/60 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
            Payment Collections
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Real-time verification ledger, interactive search filters & PDF
            accounting reports.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setBulkOpen(true)}
            className="h-11 px-5 gap-2 rounded-xl border-slate-200 font-medium"
          >
            <FileArchive size={18} className="text-sky-600" />
            Bulk Receipts (ZIP)
          </Button>

          {/* Record Payment */}
          <Button
            onClick={openRecordForm}
            className="
              h-11 px-6
              gap-2
              rounded-xl
              bg-gradient-to-r from-primary-600 to-secondary-600
              hover:from-primary-700 hover:to-secondary-700
              text-white
              font-semibold
              shadow-md shadow-primary-500/10
              transition-all duration-200
              active:scale-95
            "
          >
            <Plus size={18} />
            Record Payment
          </Button>
        </div>
      </div>

      {/* KPI Cards — existing 3 + NEW summary row */}

      {/* ── NEW: Project-level Financial Summary Bar ─────────────────────────── */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <TrendingUp size={16} className="text-primary-600" />
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Project Financial Summary
          </h4>
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded-full ml-auto border border-slate-200/50 dark:border-slate-700/50">
            Across all {payments.length} payment records
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800">
          {/* Total Invoiced */}
          <div className="px-6 py-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center border border-slate-200/50 dark:border-slate-700/50 shrink-0">
              <FileText
                size={20}
                className="text-slate-600 dark:text-slate-400"
              />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">
                Total Project Value
              </p>
              <p className="text-2xl font-black text-slate-800 dark:text-slate-100">
                {formatCurrencyLakhs(grandTotalInvoiced)}
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                ₹{grandTotalInvoiced.toLocaleString("en-IN")} invoiced
              </p>
            </div>
          </div>
          {/* Total Received */}
          <div className="px-6 py-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center border border-emerald-100/50 dark:border-emerald-900/30 shrink-0">
              <CheckCircle2
                size={20}
                className="text-emerald-600 dark:text-emerald-400"
              />
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">
                Total Received
              </p>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {formatCurrencyLakhs(grandTotalReceived)}
              </p>
              {grandTotalInvoiced > 0 && (
                <div className="flex items-center gap-1.5 mt-1">
                  <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                      style={{
                        width: `${Math.min(100, Math.round((grandTotalReceived / grandTotalInvoiced) * 100))}%`,
                      }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                    {Math.min(
                      100,
                      Math.round(
                        (grandTotalReceived / grandTotalInvoiced) * 100,
                      ),
                    )}
                    %
                  </span>
                </div>
              )}
            </div>
          </div>
          {/* Total Pending */}
          <div className="px-6 py-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-rose-50 dark:bg-rose-950/30 flex items-center justify-center border border-rose-100/50 dark:border-rose-900/30 shrink-0">
              <Clock size={20} className="text-rose-600 dark:text-rose-400" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">
                Total Pending
              </p>
              <p className="text-2xl font-black text-rose-600 dark:text-rose-400">
                {formatCurrencyLakhs(grandTotalPending)}
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                ₹{grandTotalPending.toLocaleString("en-IN")} outstanding
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-slate-50/70 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm space-y-4 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Advanced Filters
          </h4>
          {(searchQuery ||
            selectedMethod !== "ALL" ||
            selectedStatus !== "ALL" ||
            startDate ||
            endDate) && (
            <button
              onClick={resetFilters}
              className="text-xs font-semibold text-rose-500 hover:text-rose-600 flex items-center gap-1 bg-rose-50 dark:bg-rose-950/20 px-2.5 py-1 rounded-full border border-rose-200/20 active:scale-95"
            >
              <RefreshCw size={12} />
              Reset Filters
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4" />
            <input
              type="text"
              placeholder="Search Client or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            />
          </div>
          <div className="relative">
            <select
              value={selectedMethod}
              onChange={(e) => setSelectedMethod(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all cursor-pointer appearance-none"
            >
              <option value="ALL">Method: All</option>
              <option value="NEFT">NEFT</option>
              <option value="UPI">UPI</option>
              <option value="CHEQUE">CHEQUE</option>
              <option value="CASH">CASH</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          </div>
          <div className="relative">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all cursor-pointer appearance-none"
            >
              <option value="ALL">Status: All</option>
              <option value="COMPLETED">Completed</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          </div>
          <div className="relative flex flex-col justify-center">
            <span className="absolute left-3 text-[10px] font-bold text-slate-400 pointer-events-none -mt-4 uppercase tracking-widest scale-75">
              From Date
            </span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full h-11 pl-3 pr-2 pt-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            />
          </div>
          <div className="relative flex flex-col justify-center">
            <span className="absolute left-3 text-[10px] font-bold text-slate-400 pointer-events-none -mt-4 uppercase tracking-widest scale-75">
              To Date
            </span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full h-11 pl-3 pr-2 pt-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={filteredPayments}
        searchKey="client"
        pageSize={8}
      />

      <BulkPaymentsModal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        payments={payments}
      />

      <DocumentPreviewModal
        open={Boolean(previewHtml)}
        onClose={closeReceiptPreview}
        html={previewHtml}
        title={previewTitle}
        onDownload={
          previewPayment
            ? () => downloadPaymentReceiptPdf(previewPayment)
            : undefined
        }
      />

      {/* ═══════════════════════════════════════════════════════════════════════
          RECORD PAYMENT MODAL
      ═══════════════════════════════════════════════════════════════════════ */}
      {showForm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-md z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-xl border border-slate-200/50 dark:border-slate-800/80 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors z-10"
            >
              <X size={18} />
            </button>

            <div className="p-7 pb-0">
              <h2 className="text-2xl font-black text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <CreditCard className="text-primary-600" />
                {editingPaymentId
                  ? "Update Payment Record"
                  : "Record New Payment"}
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                {editingPaymentId
                  ? "Update the details for this payment record."
                  : "Select a client to auto-fill invoice details. Enter the amount received — remaining balance calculates automatically."}
              </p>
            </div>

            <div className="p-7 space-y-5">
              {/* ── SECTION 1: INVOICE DETAILS ──────────────────────────────── */}
              <div className="bg-slate-50/50 dark:bg-slate-800/20 border border-slate-200/50 dark:border-slate-700/50 rounded-2xl p-5 space-y-5">
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <span className="bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-400 w-5 h-5 rounded flex items-center justify-center text-[10px]">
                    1
                  </span>
                  Invoice Details
                </h3>

                {/* ── Client Selector ─────────────────────────────────────────── */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Select Client
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <select
                      value={formClientName}
                      onChange={(e) => handleClientSelect(e.target.value)}
                      className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all cursor-pointer appearance-none"
                    >
                      <option value="">— Choose a client —</option>
                      {DUMMY_CLIENTS.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  </div>
                </div>
              </div>

              {/* ── SECTION 2: PAYMENT AMOUNT ───────────────────────────────── */}
              <div className="bg-primary-50/30 dark:bg-primary-950/10 border border-primary-100 dark:border-primary-900/30 rounded-2xl p-5 space-y-5">
                <h3 className="text-sm font-black text-primary-900 dark:text-primary-100 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <span className="bg-primary-200 text-primary-800 dark:bg-primary-800 dark:text-primary-200 w-5 h-5 rounded flex items-center justify-center text-[10px]">
                    2
                  </span>
                  Payment Amount
                </h3>

                {/* ── Client Financial Summary ─────────────────────────────────── */}
                {selectedClient && (
                  <div className="bg-gradient-to-br from-slate-50 to-primary-50/30 dark:from-slate-800/60 dark:to-primary-950/20 rounded-2xl border border-slate-200/70 dark:border-slate-700/50 p-4 space-y-3">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="h-8 w-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                        <Building2 className="h-4 w-4 text-primary-600 dark:blue-400" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {selectedClient.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {selectedClient.city} · GSTIN: {selectedClient.gstin}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white dark:bg-slate-900/50 rounded-xl p-3 border border-slate-200/50 dark:border-slate-700/40">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                          Total Budget (Invoiced)
                        </p>
                        <p className="text-base font-black text-slate-800 dark:text-slate-100">
                          ₹
                          {(
                            Number(formInvoiceTotal) ||
                            selectedClient.totalInvoiced
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>

                      <div
                        className={cn(
                          "rounded-xl p-3 border",
                          remainingBalance > 0
                            ? "bg-rose-50/60 dark:bg-rose-950/20 border-rose-200/60 dark:border-rose-900/40"
                            : "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200/60 dark:border-emerald-900/40",
                        )}
                      >
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Remaining Amount
                        </p>
                        <p
                          className={cn(
                            "text-base font-black mt-0.5",
                            remainingBalance > 0
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-emerald-600 dark:text-emerald-400",
                          )}
                        >
                          ₹{remainingBalance.toLocaleString("en-IN")}
                        </p>
                        <p className="text-[9px] text-slate-400 mt-0.5">
                          Budget − Pay Now
                        </p>
                      </div>
                    </div>

                    {remainingBalance === 0 &&
                      Number(formAmountReceived) > 0 && (
                        <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg px-3 py-2 border border-emerald-100 dark:border-emerald-900/30">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          All invoices cleared — no outstanding balance.
                        </div>
                      )}
                  </div>
                )}

                {/* ── Amount Received ─────────────────────────────────────────── */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Amount Received (₹){" "}
                    <span className="text-primary-500 normal-case font-normal">
                      — actual amount paid now
                    </span>
                  </label>
                  <input
                    type="number"
                    value={formAmountReceived}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormAmountReceived(val);
                      const numVal = Number(val) || 0;
                      const total = Number(formInvoiceTotal) || 0;
                      const rem = Math.max(0, total - numVal);

                      if (numVal > total && total > 0) {
                        setFormAmountType("ADVANCE");
                      } else if (numVal === total && total > 0) {
                        setFormAmountType("FULL");
                      } else if (numVal < total && numVal > 0) {
                        setFormAmountType("PARTIAL");
                      }

                      if (rem > 0 && formStatus === "COMPLETED") {
                        setFormStatus("PENDING");
                      } else if (
                        rem === 0 &&
                        formStatus === "PENDING" &&
                        numVal > 0
                      ) {
                        setFormStatus("COMPLETED");
                      }
                    }}
                    placeholder={
                      formAmountType === "FULL"
                        ? "Auto-filled from pending total"
                        : formAmountType === "PARTIAL"
                          ? "Enter partial amount received"
                          : "Enter advance amount received"
                    }
                    min="1"
                    className="w-full h-12 px-3.5 rounded-xl border-2 border-primary-200 dark:border-primary-900/60 bg-primary-50/30 dark:bg-primary-950/10 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-mono font-bold"
                  />
                </div>

                {/* ── Amount Type Pills ────────────────────────────────────────── */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Amount Type
                  </label>
                  <div className="flex gap-2">
                    {(
                      [
                        {
                          key: "FULL" as const,
                          label: "Full Payment",
                          icon: <Wallet size={13} />,
                          active:
                            "bg-emerald-50 border-emerald-400 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-700 dark:text-emerald-400",
                          inactive:
                            "bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400",
                        },
                        {
                          key: "PARTIAL" as const,
                          label: "Partial",
                          icon: <SplitSquareHorizontal size={13} />,
                          active:
                            "bg-amber-50 border-amber-400 text-amber-700 dark:bg-amber-950/30 dark:border-amber-700 dark:text-amber-400",
                          inactive:
                            "bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400",
                        },
                        {
                          key: "ADVANCE" as const,
                          label: "Advance",
                          icon: <CalendarClock size={13} />,
                          active:
                            "bg-primary-50 border-primary-400 text-primary-700 dark:bg-primary-950/30 dark:border-primary-700 dark:text-primary-400",
                          inactive:
                            "bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400",
                        },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => handleAmountTypeChange(t.key)}
                        className={cn(
                          "flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-xl border transition-all active:scale-95",
                          formAmountType === t.key ? t.active : t.inactive,
                        )}
                      >
                        {t.icon}
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 pl-0.5">
                    {formAmountType === "FULL" &&
                      "Full settlement — amount received equals the total invoice value."}
                    {formAmountType === "PARTIAL" &&
                      "Partial payment — enter the portion received; remaining balance is tracked."}
                    {formAmountType === "ADVANCE" &&
                      "Advance deposit — received before invoice is due; remaining calculated against total."}
                  </p>
                </div>

                {/* ── Live Balance Breakdown ───────────────────────────────────── */}
                {showBalanceBar && (
                  <div className="bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/50 rounded-2xl p-4 space-y-2.5">
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">
                      Payment Breakdown
                    </p>

                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        Total Invoice
                      </span>
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                        ₹
                        {(Number(formInvoiceTotal) || 0).toLocaleString(
                          "en-IN",
                        )}
                      </span>
                    </div>

                    <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          pctPaid >= 100
                            ? "bg-emerald-500"
                            : pctPaid >= 50
                              ? "bg-primary-500"
                              : "bg-amber-500",
                        )}
                        style={{ width: `${pctPaid}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        Received{" "}
                        <span className="font-bold text-slate-600 dark:text-slate-300">
                          ({pctPaid}%)
                        </span>
                      </span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        ₹
                        {(Number(formAmountReceived) || 0).toLocaleString(
                          "en-IN",
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between items-center pt-2.5 border-t border-slate-200/70 dark:border-slate-700/50">
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                        Remaining Balance
                      </span>
                      <span
                        className={cn(
                          "font-mono font-black text-lg",
                          remainingBalance === 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400",
                        )}
                      >
                        ₹{remainingBalance.toLocaleString("en-IN")}
                      </span>
                    </div>

                    {remainingBalance === 0 &&
                      Number(formAmountReceived) > 0 &&
                      Number(formAmountReceived) <=
                        Number(formInvoiceTotal) && (
                        <div className="flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg px-3 py-2 border border-emerald-100 dark:border-emerald-900/30">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          <div>
                            <strong>Fully Paid:</strong> Invoice fully settled —
                            no remaining balance.
                          </div>
                        </div>
                      )}

                    {Number(formInvoiceTotal) > 0 &&
                      Number(formAmountReceived) > Number(formInvoiceTotal) && (
                        <div className="flex items-start gap-2 text-xs text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 rounded-lg px-3 py-2 border border-rose-100 dark:border-rose-900/30">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          <div>
                            <strong>Overpayment Detected:</strong> The amount
                            received exceeds the total invoice budget by ₹
                            {(
                              Number(formAmountReceived) -
                              Number(formInvoiceTotal)
                            ).toLocaleString("en-IN")}
                            .
                          </div>
                        </div>
                      )}

                    {remainingBalance > 0 && Number(formAmountReceived) > 0 && (
                      <div className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 rounded-lg px-3 py-2 border border-amber-100 dark:border-amber-900/30">
                        <Clock className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <div>
                          <strong>Partially Paid:</strong> ₹
                          {remainingBalance.toLocaleString("en-IN")} still
                          outstanding after this payment.
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ── SECTION 3: CLEARANCE & METHOD ───────────────────────────── */}
              <div className="bg-slate-50/50 dark:bg-slate-800/20 border border-slate-200/50 dark:border-slate-700/50 rounded-2xl p-5 space-y-5">
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <span className="bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-400 w-5 h-5 rounded flex items-center justify-center text-[10px]">
                    3
                  </span>
                  Clearance & Method
                </h3>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200/50 dark:border-slate-800/80">
                <Button
                  type="button"
                  onClick={() => setShowForm(false)}
                  variant="outline"
                  className="rounded-xl border-slate-200 dark:border-slate-800 font-bold"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={openReceiptPreviewFromForm}
                  variant="outline"
                  className="rounded-xl gap-2 border-primary-200 text-primary-600 hover:bg-primary-50 dark:border-primary-800 dark:text-primary-400 dark:hover:bg-primary-950/20 font-bold"
                >
                  <Eye size={16} />
                  Preview Receipt
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    if (!formClientName || !formAmountReceived) {
                      alert("Client and amount received are required.");
                      return;
                    }
                    if (Number(formAmountReceived) <= 0) {
                      alert("Amount received must be greater than zero.");
                      return;
                    }
                    if (
                      Number(formInvoiceTotal) > 0 &&
                      Number(formAmountReceived) > Number(formInvoiceTotal)
                    ) {
                      alert(
                        `Validation Error: Overpayment detected. The amount received (₹${Number(formAmountReceived).toLocaleString("en-IN")}) cannot exceed the total invoice budget (₹${Number(formInvoiceTotal).toLocaleString("en-IN")}).`,
                      );
                      return;
                    }
                    if (formAmountType === "FULL" && remainingBalance > 0) {
                      alert(
                        "Validation Error: 'Full Payment' is selected but there is a remaining balance. The amount received must cover the total budget.",
                      );
                      return;
                    }
                    if (
                      formAmountType === "PARTIAL" &&
                      remainingBalance === 0
                    ) {
                      alert(
                        "Validation Error: 'Partial' is selected but the invoice is fully covered. Please select 'Full Payment' instead.",
                      );
                      return;
                    }
                    if (remainingBalance > 0 && formStatus === "COMPLETED") {
                      alert(
                        "Validation Error: Cannot mark the clearance status as 'Completed (Settled)' when there is a remaining balance. Please set it to 'Pending (Awaiting)'.",
                      );
                      return;
                    }
                    const paymentData = {
                      id: editingPaymentId || genPaymentId(),
                      client: formClientName,
                      invoiceId:
                        formInvoiceId ||
                        `INV-${Date.now().toString().slice(-4)}`,
                      amount: Number(formAmountReceived),
                      method: formMethod,
                      date: formDate,
                      status: formStatus,
                      upiId:
                        formMethod === "UPI" && formUpiId
                          ? formUpiId
                          : undefined,
                      neftRef:
                        (formMethod === "NEFT" || formMethod === "CHEQUE") &&
                        formNeftRef
                          ? formNeftRef
                          : undefined,
                    };
                    if (editingPaymentId) {
                      updatePayment(paymentData);
                    } else {
                      addPayment(paymentData);
                    }
                    setShowForm(false);
                  }}
                  className="bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-md shadow-primary-500/10 active:scale-95"
                >
                  {editingPaymentId ? "Save Changes" : "Save Entry"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          FULL REPORT PREVIEW MODAL
      ═══════════════════════════════════════════════════════════════════════ */}
      {previewMode === "report" && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-md z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-3xl border border-slate-200/50 dark:border-slate-800/80 relative flex flex-col max-h-[90vh]">
            <button
              onClick={closePreview}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors z-10"
            >
              <X size={18} />
            </button>

            <div className="p-6 pb-4 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <FileText className="text-primary-600" size={20} />
                Payment Report Preview
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                Preview of the PDF report for{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {filteredPayments.length} filtered payment
                  {filteredPayments.length !== 1 ? "s" : ""}
                </span>
                . Filters currently applied will be reflected in the export.
              </p>
            </div>

            <div className="overflow-y-auto flex-1 p-6 space-y-5">
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="bg-slate-900 dark:bg-slate-950 px-6 py-5">
                  <p className="text-white font-bold text-lg tracking-wide">
                    METRO STEEL FABRICATORS
                  </p>
                  <p className="text-slate-300 text-sm mt-1">
                    Comprehensive Collections and Ledger Report
                  </p>
                  <div className="flex items-center gap-6 mt-2">
                    <p className="text-slate-400 text-xs">
                      Generated:{" "}
                      {new Date().toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      at {new Date().toLocaleTimeString("en-IN")}
                    </p>
                    <p className="text-slate-400 text-xs">
                      Transactions: {filteredPayments.length}
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/40 px-6 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Collected
                    </p>
                    <p className="text-base font-black text-emerald-600 dark:text-emerald-400">
                      ₹{reportStats.totalCompleted.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {reportStats.countCompleted} transactions
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Pending
                    </p>
                    <p className="text-base font-black text-amber-600 dark:text-amber-400">
                      ₹{reportStats.totalPending.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {reportStats.countPending} transactions
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Failed
                    </p>
                    <p className="text-base font-black text-rose-600 dark:text-rose-400">
                      ₹{reportStats.totalFailed.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {reportStats.countFailed} transactions
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Efficiency
                    </p>
                    <p className="text-base font-black text-primary-600 dark:text-primary-400">
                      {reportStats.efficiency}%
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Collection rate
                    </p>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900">
                  {filteredPayments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-slate-400 dark:text-slate-500">
                      <AlertCircle size={32} className="mb-3 opacity-50" />
                      <p className="text-sm font-semibold">
                        No transactions match the current filters
                      </p>
                      <p className="text-xs mt-1">
                        Adjust your filters to include payments in the report.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-slate-900 dark:bg-slate-950">
                            {[
                              "Payment ID",
                              "Client Name",
                              "Invoice Ref",
                              "Total Amount",
                              "Received",
                              "Pending",
                              "Method",
                              "Date",
                              "Status",
                            ].map((h) => (
                              <th
                                key={h}
                                className="px-4 py-2.5 text-left font-bold text-slate-300 uppercase tracking-wider text-[10px] whitespace-nowrap"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {filteredPayments.slice(0, 50).map((p, i) => {
                            const client = DUMMY_CLIENTS.find(
                              (c) => c.name === p.client,
                            );
                            const total = client?.totalInvoiced ?? 0;
                            const pendingAmt =
                              total > 0 ? Math.max(0, total - p.amount) : null;
                            return (
                              <tr
                                key={p.id}
                                className={cn(
                                  "border-b border-slate-50 dark:border-slate-800/50",
                                  i % 2 === 0
                                    ? "bg-white dark:bg-slate-900"
                                    : "bg-slate-50/60 dark:bg-slate-800/20",
                                )}
                              >
                                <td className="px-4 py-2.5 font-mono font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                  {p.id}
                                </td>
                                <td className="px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                                  {p.client}
                                </td>
                                <td className="px-4 py-2.5 font-mono text-slate-500 dark:text-slate-400">
                                  {p.invoiceId || "N/A"}
                                </td>
                                <td className="px-4 py-2.5 font-mono font-semibold text-slate-700 dark:text-slate-300 text-right whitespace-nowrap">
                                  {total > 0
                                    ? `₹${total.toLocaleString("en-IN")}`
                                    : "—"}
                                </td>
                                <td className="px-4 py-2.5 font-mono font-bold text-emerald-700 dark:text-emerald-400 text-right whitespace-nowrap">
                                  ₹{p.amount.toLocaleString("en-IN")}
                                </td>
                                <td className="px-4 py-2.5 font-mono font-bold text-right whitespace-nowrap">
                                  {pendingAmt === null ? (
                                    <span className="text-slate-400">—</span>
                                  ) : pendingAmt === 0 ? (
                                    <span className="text-emerald-600 dark:text-emerald-400 text-[10px] font-extrabold">
                                      Cleared
                                    </span>
                                  ) : (
                                    <span className="text-rose-600 dark:text-rose-400">
                                      ₹{pendingAmt.toLocaleString("en-IN")}
                                    </span>
                                  )}
                                </td>
                                <td className="px-4 py-2.5">
                                  <span
                                    className={cn(
                                      "text-[10px] font-bold px-2 py-0.5 rounded-full",
                                      p.method === "NEFT"
                                        ? "bg-secondary-50 text-secondary-700 dark:bg-secondary-950/30 dark:text-secondary-400"
                                        : p.method === "UPI"
                                          ? "bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400"
                                          : p.method === "CHEQUE"
                                            ? "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400"
                                            : "bg-teal-50 text-teal-700 dark:bg-teal-950/30 dark:text-teal-400",
                                    )}
                                  >
                                    {p.method}
                                  </span>
                                </td>
                                <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                  {p.date}
                                </td>
                                <td className="px-4 py-2.5 text-center">
                                  <span
                                    className={cn(
                                      "text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider",
                                      p.status === "COMPLETED"
                                        ? "text-emerald-700 dark:text-emerald-400"
                                        : p.status === "PENDING"
                                          ? "text-amber-700 dark:text-amber-400"
                                          : "text-rose-700 dark:text-rose-400",
                                    )}
                                  >
                                    {p.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>

                      {filteredPayments.length > 50 && (
                        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800 text-center">
                          <p className="text-xs text-slate-400 dark:text-slate-500">
                            Showing first 50 of {filteredPayments.length}{" "}
                            transactions.{" "}
                            <span className="font-semibold text-slate-600 dark:text-slate-300">
                              All {filteredPayments.length} will be included in
                              the downloaded PDF.
                            </span>
                          </p>
                        </div>
                      )}

                      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/30 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                        <p className="text-[10px] text-slate-400">
                          Metro Steel CRM · Confidential · Page 1 of N
                        </p>
                        <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                          Total:{" "}
                          <span className="text-slate-800 dark:text-slate-200 font-black">
                            ₹
                            {filteredPayments
                              .reduce((s, p) => s + p.amount, 0)
                              .toLocaleString("en-IN")}
                          </span>
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {(searchQuery ||
                selectedMethod !== "ALL" ||
                selectedStatus !== "ALL" ||
                startDate ||
                endDate) && (
                <div className="bg-primary-50 dark:bg-primary-950/20 border border-primary-100 dark:border-primary-900/30 rounded-xl px-4 py-3">
                  <p className="text-xs font-bold text-primary-700 dark:text-primary-400 mb-1.5 uppercase tracking-wider">
                    Active filters applied to this report
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {searchQuery && (
                      <span className="text-[10px] bg-white dark:bg-slate-900 border border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-full font-semibold">
                        Search: "{searchQuery}"
                      </span>
                    )}
                    {selectedMethod !== "ALL" && (
                      <span className="text-[10px] bg-white dark:bg-slate-900 border border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-full font-semibold">
                        Method: {selectedMethod}
                      </span>
                    )}
                    {selectedStatus !== "ALL" && (
                      <span className="text-[10px] bg-white dark:bg-slate-900 border border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-full font-semibold">
                        Status: {selectedStatus}
                      </span>
                    )}
                    {startDate && (
                      <span className="text-[10px] bg-white dark:bg-slate-900 border border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-full font-semibold">
                        From: {startDate}
                      </span>
                    )}
                    {endDate && (
                      <span className="text-[10px] bg-white dark:bg-slate-900 border border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-full font-semibold">
                        To: {endDate}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex-shrink-0">
              <p className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <TrendingUp size={12} />
                {filteredPayments.length} transactions ·{" "}
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  {reportStats.efficiency}% efficiency
                </span>
              </p>
              <div className="flex gap-3">
                <Button
                  type="button"
                  onClick={closePreview}
                  variant="outline"
                  className="rounded-xl border-slate-200 dark:border-slate-800 font-bold"
                >
                  Close
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    downloadAllPaymentsReport(filteredPayments);
                    closePreview();
                  }}
                  className="gap-2 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-md shadow-primary-500/10 active:scale-95"
                  disabled={filteredPayments.length === 0}
                >
                  <Download size={16} />
                  Download PDF Report
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
