"use client";
 
import React, { useEffect, useState, useMemo } from "react";
import {
  CreditCard,
  Building2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Eye,
  Plus,
  X,
  ChevronDown,
  Wallet,
  SplitSquareHorizontal,
  CalendarClock,
  Calendar,
  KeyRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCRMStore } from "@/store/crmStore";
import { Payment } from "@/mock/payments";
import { DUMMY_CLIENTS, type ClientProfile } from "@/mock/payment-clients";
 
// Unique ID generator
const genPaymentId = () =>
  `PAY-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
 
interface PaymentFormDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  editingPaymentId: string | null;
  openReceiptPreview: (payment: Payment) => void;
}
 
export default function PaymentFormDrawer({
  isOpen,
  onClose,
  editingPaymentId,
  openReceiptPreview,
}: PaymentFormDrawerProps) {
  const { payments, addPayment, updatePayment } = useCRMStore();
 
  // Selected client profile for autofill
  const [selectedClient, setSelectedClient] = useState<ClientProfile | null>(null);
 
  // Form field states
  const [formClientName, setFormClientName] = useState("");
  const [formInvoiceId, setFormInvoiceId] = useState("");
  const [formMethod, setFormMethod] = useState<"NEFT" | "UPI" | "CHEQUE" | "CASH">("NEFT");
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [formStatus, setFormStatus] = useState<"COMPLETED" | "PENDING" | "FAILED">("COMPLETED");
 
  // Amount type, invoice total, amount received
  const [formAmountType, setFormAmountType] = useState<"FULL" | "PARTIAL" | "ADVANCE">("FULL");
  const [formInvoiceTotal, setFormInvoiceTotal] = useState("");
  const [formAmountReceived, setFormAmountReceived] = useState("");
 
  // Payment ref fields
  const [formUpiId, setFormUpiId] = useState("");
  const [formNeftRef, setFormNeftRef] = useState("");
 
  // Derived calculations
  const remainingBalance = useMemo(() => {
    const total = Number(formInvoiceTotal) || 0;
    const recv = Number(formAmountReceived) || 0;
    return Math.max(0, total - recv);
  }, [formInvoiceTotal, formAmountReceived]);
 
  const pctPaid = useMemo(() => {
    const total = Number(formInvoiceTotal) || 0;
    const recv = Number(formAmountReceived) || 0;
    return total > 0 ? Math.min(100, Math.round((recv / total) * 100)) : 0;
  }, [formInvoiceTotal, formAmountReceived]);
 
  const showBalanceBar = Number(formInvoiceTotal) > 0 || Number(formAmountReceived) > 0;
 
  // Load initial data on Edit mode
  useEffect(() => {
    if (isOpen) {
      if (editingPaymentId) {
        const payment = payments.find((p) => p.id === editingPaymentId);
        if (payment) {
          const client = DUMMY_CLIENTS.find((c) => c.name === payment.client) || null;
          setSelectedClient(client);
          setFormClientName(payment.client);
          setFormInvoiceId(payment.invoiceId || "");
          setFormMethod(payment.method);
          setFormDate(payment.date);
          setFormStatus(payment.status);
          setFormUpiId(payment.upiId || "");
          setFormNeftRef(payment.neftRef || "");
          setFormAmountReceived(String(payment.amount));
          
          if (client) {
            setFormInvoiceTotal(String(client.totalInvoiced));
            const total = client.totalInvoiced;
            const recv = payment.amount;
            if (recv >= total) {
              setFormAmountType("FULL");
            } else if (recv > 0) {
              setFormAmountType("PARTIAL");
            } else {
              setFormAmountType("ADVANCE");
            }
          } else {
            setFormInvoiceTotal("");
            setFormAmountType("FULL");
          }
        }
      } else {
        // Reset states for a brand new payment record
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
      }
    }
  }, [isOpen, editingPaymentId, payments]);
 
  if (!isOpen) return null;
 
  // Client selection autocomplete
  const handleClientSelect = (clientName: string) => {
    const client = DUMMY_CLIENTS.find((c) => c.name === clientName) || null;
    setSelectedClient(client);
    setFormClientName(clientName);
    if (client) {
      setFormInvoiceId(client.lastInvoiceId);
      setFormInvoiceTotal(client.totalInvoiced > 0 ? String(client.totalInvoiced) : "");
      const outstanding = Math.max(0, client.totalInvoiced);
      setFormAmountReceived(formAmountType === "FULL" && outstanding > 0 ? String(outstanding) : "");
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
 
  const openReceiptPreviewFromForm = () => {
    const paymentData: Payment = {
      id: editingPaymentId || "PREVIEW",
      client: formClientName || "Unknown Client",
      invoiceId: formInvoiceId || "N/A",
      amount: Number(formAmountReceived) || 0,
      method: formMethod,
      date: formDate,
      status: formStatus,
      upiId: formMethod === "UPI" && formUpiId ? formUpiId : undefined,
      neftRef: (formMethod === "NEFT" || formMethod === "CHEQUE") && formNeftRef ? formNeftRef : undefined,
    };
    openReceiptPreview(paymentData);
  };
 
  const handleSave = () => {
    if (!formClientName || !formAmountReceived) {
      alert("Client and amount received are required.");
      return;
    }
    if (Number(formAmountReceived) <= 0) {
      alert("Amount received must be greater than zero.");
      return;
    }
    if (Number(formInvoiceTotal) > 0 && Number(formAmountReceived) > Number(formInvoiceTotal)) {
      alert(`Validation Error: Overpayment detected. The amount received (₹${Number(formAmountReceived).toLocaleString("en-IN")}) cannot exceed the total invoice budget (₹${Number(formInvoiceTotal).toLocaleString("en-IN")}).`);
      return;
    }
    if (formAmountType === "FULL" && remainingBalance > 0) {
      alert("Validation Error: 'Full Payment' is selected but there is a remaining balance. The amount received must cover the total budget.");
      return;
    }
    if (formAmountType === "PARTIAL" && remainingBalance === 0) {
      alert("Validation Error: 'Partial' is selected but the invoice is fully covered. Please select 'Full Payment' instead.");
      return;
    }
    if (remainingBalance > 0 && formStatus === "COMPLETED") {
      alert("Validation Error: Cannot mark the clearance status as 'Completed (Settled)' when there is a remaining balance. Please set it to 'Pending (Awaiting)'.");
      return;
    }
 
    const paymentData = {
      id: editingPaymentId || genPaymentId(),
      client: formClientName,
      invoiceId: formInvoiceId || `INV-${Date.now().toString().slice(-4)}`,
      amount: Number(formAmountReceived),
      method: formMethod,
      date: formDate,
      status: formStatus,
      upiId: formMethod === "UPI" && formUpiId ? formUpiId : undefined,
      neftRef: (formMethod === "NEFT" || formMethod === "CHEQUE") && formNeftRef ? formNeftRef : undefined,
    };
 
    if (editingPaymentId) {
      updatePayment(paymentData);
    } else {
      addPayment(paymentData);
    }
    onClose();
  };
 
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-md z-50 p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-xl border border-slate-200/50 dark:border-slate-800/80 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors z-10"
        >
          <X size={18} />
        </button>
 
        <div className="p-7 pb-0">
          <h2 className="text-2xl font-black text-slate-900 dark:text-slate-50 flex items-center gap-2">
            <CreditCard className="text-primary-600" />
            {editingPaymentId ? "Update Payment Record" : "Record New Payment"}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 leading-relaxed">
            {editingPaymentId
              ? "Update the details for this payment record."
              : "Select a client to auto-fill invoice details. Enter the amount received — remaining balance calculates automatically."}
          </p>
        </div>
 
        <div className="p-7 space-y-5">
          {/* ── SECTION 1: INVOICE DETAILS ──────────────────────────────── */}
          <div className="bg-slate-50/50 dark:bg-slate-800/20 border border-slate-200/50 dark:border-slate-700/50 rounded-2xl p-5 space-y-5">
            <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2 flex items-center gap-2">
              <span className="bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-400 w-5 h-5 rounded flex items-center justify-center text-[10px]">1</span>
              Invoice Details
            </h3>
 
            {/* Client Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Select Client
              </label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <select
                  value={formClientName}
                  onChange={(e) => handleClientSelect(e.target.value)}
                  className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all cursor-pointer appearance-none font-bold"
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
 
            {/* Invoice Reference & Budget */}
            {selectedClient && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Invoice Reference
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={formInvoiceId}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-sm text-slate-600 dark:text-slate-400 font-mono font-bold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Invoice Total (₹)
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={(Number(formInvoiceTotal) || 0).toLocaleString("en-IN")}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-sm text-slate-600 dark:text-slate-400 font-mono font-bold focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>
 
          {/* ── SECTION 2: PAYMENT AMOUNT ───────────────────────────────── */}
          <div className="bg-primary-50/30 dark:bg-primary-950/10 border border-primary-100 dark:border-primary-900/30 rounded-2xl p-5 space-y-5">
            <h3 className="text-sm font-black text-primary-900 dark:text-primary-100 uppercase tracking-wider mb-2 flex items-center gap-2">
              <span className="bg-primary-200 text-primary-800 dark:bg-primary-800 dark:text-primary-200 w-5 h-5 rounded flex items-center justify-center text-[10px]">2</span>
              Payment Amount
            </h3>
 
            {/* Client Financial Summary */}
            {selectedClient && (
              <div className="bg-gradient-to-br from-slate-50 to-primary-50/30 dark:from-slate-800/60 dark:to-primary-950/20 rounded-2xl border border-slate-200/70 dark:border-slate-700/50 p-4 space-y-3">
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-8 w-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <Building2 className="h-4 w-4 text-primary-600 dark:text-primary-400" />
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
                    <p className="text-base font-black text-slate-800 dark:text-slate-100 font-mono">
                      ₹{(Number(formInvoiceTotal) || selectedClient.totalInvoiced).toLocaleString("en-IN")}
                    </p>
                  </div>
 
                  <div className={cn(
                    "rounded-xl p-3 border",
                    remainingBalance > 0
                      ? "bg-rose-50/60 dark:bg-rose-950/20 border-rose-200/60 dark:border-rose-900/40"
                      : "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200/60 dark:border-emerald-900/40"
                  )}>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Remaining Amount
                    </p>
                    <p className={cn(
                      "text-base font-black mt-0.5 font-mono",
                      remainingBalance > 0
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-emerald-600 dark:text-emerald-400"
                    )}>
                      ₹{remainingBalance.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[9px] text-slate-400 mt-0.5">
                      Budget − Pay Now
                    </p>
                  </div>
                </div>
              </div>
            )}
 
            {/* Amount Received */}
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
                  } else if (rem === 0 && formStatus === "PENDING" && numVal > 0) {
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
 
            {/* Amount Type Pills */}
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
                      active: "bg-emerald-50 border-emerald-400 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-700 dark:text-emerald-400",
                      inactive: "bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400",
                    },
                    {
                      key: "PARTIAL" as const,
                      label: "Partial",
                      icon: <SplitSquareHorizontal size={13} />,
                      active: "bg-amber-50 border-amber-400 text-amber-700 dark:bg-amber-950/30 dark:border-amber-700 dark:text-amber-400",
                      inactive: "bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400",
                    },
                    {
                      key: "ADVANCE" as const,
                      label: "Advance",
                      icon: <CalendarClock size={13} />,
                      active: "bg-primary-50 border-primary-400 text-primary-700 dark:bg-primary-950/30 dark:border-primary-700 dark:text-primary-400",
                      inactive: "bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400",
                    },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => handleAmountTypeChange(t.key)}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-xl border transition-all active:scale-95",
                      formAmountType === t.key ? t.active : t.inactive
                    )}
                  >
                    {t.icon}
                    {t.label}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 pl-0.5 leading-relaxed">
                {formAmountType === "FULL" && "Full settlement — amount received equals the total invoice value."}
                {formAmountType === "PARTIAL" && "Partial payment — enter the portion received; remaining balance is tracked."}
                {formAmountType === "ADVANCE" && "Advance deposit — received before invoice is due; remaining calculated against total."}
              </p>
            </div>
 
            {/* Live Balance Breakdown */}
            {showBalanceBar && (
              <div className="bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/50 rounded-2xl p-4 space-y-2.5">
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">
                  Payment Breakdown
                </p>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Total Invoice</span>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                    ₹{(Number(formInvoiceTotal) || 0).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      pctPaid >= 100 ? "bg-emerald-500" : pctPaid >= 50 ? "bg-primary-500" : "bg-amber-500"
                    )}
                    style={{ width: `${pctPaid}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Received <span className="font-bold text-slate-600 dark:text-slate-300">({pctPaid}%)</span>
                  </span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    ₹{(Number(formAmountReceived) || 0).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2.5 border-t border-slate-200/70 dark:border-slate-700/50">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Remaining Balance
                  </span>
                  <span className={cn(
                    "font-mono font-black text-sm",
                    remainingBalance === 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                  )}>
                    ₹{remainingBalance.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            )}
          </div>
 
          {/* ── SECTION 3: CLEARANCE & METHOD (RECONSTRUCTED) ──────────────── */}
          <div className="bg-slate-50/50 dark:bg-slate-800/20 border border-slate-200/50 dark:border-slate-700/50 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2 flex items-center gap-2">
              <span className="bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-400 w-5 h-5 rounded flex items-center justify-center text-[10px]">3</span>
              Clearance & Method
            </h3>
 
            <div className="grid grid-cols-2 gap-4">
              {/* Payment Method Select */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Payment Method
                </label>
                <div className="relative">
                  <select
                    value={formMethod}
                    onChange={(e) => handleMethodChange(e.target.value as any)}
                    className="w-full h-11 px-3.5 pr-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 font-bold focus:outline-none focus:ring-2 focus:ring-primary-500/20 cursor-pointer appearance-none"
                  >
                    <option value="NEFT">NEFT Transfer</option>
                    <option value="UPI">UPI Payment</option>
                    <option value="CHEQUE">Cheque payment</option>
                    <option value="CASH">Cash payment</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                </div>
              </div>
 
              {/* Transaction Date datepicker */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Calendar size={12} className="text-slate-400" /> Transaction Date
                </label>
                <input
                  type="date"
                  required
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>
 
            {/* Dynamic reference input based on method */}
            {formMethod === "UPI" && (
              <div className="animate-slide-down">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  UPI ID / Mobile Number
                </label>
                <input
                  type="text"
                  required
                  value={formUpiId}
                  onChange={(e) => setFormUpiId(e.target.value)}
                  placeholder="e.g. mobile@upi or reference-no"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            )}
 
            {(formMethod === "NEFT" || formMethod === "CHEQUE") && (
              <div className="animate-slide-down">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  {formMethod === "NEFT" ? "NEFT Transaction Reference" : "Cheque Serial Number"}
                </label>
                <input
                  type="text"
                  required
                  value={formNeftRef}
                  onChange={(e) => setFormNeftRef(e.target.value)}
                  placeholder={formMethod === "NEFT" ? "e.g. N12345678A" : "e.g. CHQ-987654"}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            )}
 
            {/* Clearance Status Dropdown */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Clearance Status
              </label>
              <div className="relative">
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as any)}
                  className="w-full h-11 px-3.5 pr-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary-500/20 cursor-pointer appearance-none"
                >
                  <option value="COMPLETED">Completed (Settled)</option>
                  <option value="PENDING">Pending (Awaiting Clearance)</option>
                  <option value="FAILED">Failed / Bounced</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 pl-0.5">
                Ensure status aligns with balance rules: Outstanding balances cannot be recorded as Completed.
              </p>
            </div>
          </div>
 
          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200/50 dark:border-slate-800/80">
            <Button
              type="button"
              onClick={onClose}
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
              onClick={handleSave}
              className="bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-md shadow-primary-500/10 active:scale-95 border-0"
            >
              {editingPaymentId ? "Save Changes" : "Save Entry"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
