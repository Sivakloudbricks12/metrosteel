"use client";

import React, { useMemo, useState, useRef, useEffect } from "react";
import { ColumnDef } from "@tanstack/react-table";
import {
  Plus,
  Mail,
  Phone,
  MapPin,
  Building,
  ShieldCheck,
  X,
  User,
  Fingerprint,
  Trash2,
  Edit2,
  Globe,
  CheckCircle2,
  Clock,
  TrendingUp,
  IndianRupee,
  PhoneCall,
  ChevronDown,
  ChevronUp,
  ListChecks,
  Search,
  Check,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DataTable } from "@/components/common/DataTable";
import { Client } from "@/mock/clients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useCRMStore } from "@/store/crmStore";

// ─── Types ────────────────────────────────────────────────────────────────────

interface DummyClient {
  id: number;
  name: string;
  email: string;
  phone: string;
  gstin: string;
  address: string;
  budget: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const DUMMY_CLIENTS: DummyClient[] = [
  {
    id: 1,
    name: "Tata Steel",
    email: "contact@tatasteel.com",
    phone: "+91 9876543210",
    gstin: "29ABCDE1234F1Z5",
    address: "Mumbai, India",
    budget: 500000,
  },
  {
    id: 2,
    name: "Infosys Pvt Ltd",
    email: "admin@infosys.com",
    phone: "+91 9123456780",
    gstin: "27XYZAB1234Q1Z2",
    address: "Hyderabad, India",
    budget: 750000,
  },
  {
    id: 3,
    name: "Reliance Industries",
    email: "support@reliance.com",
    phone: "+91 9988776655",
    gstin: "36QWERT5678L1Z1",
    address: "Delhi, India",
    budget: 1200000,
  },
];

// ─── Helper: Format large Indian currency values ───────────────────────────

function formatIndianCurrency(value: number): string {
  if (value >= 10000000) {
    const crore = value / 10000000;
    return `₹${crore % 1 === 0 ? crore.toFixed(0) : crore.toFixed(2)}Cr`;
  } else if (value >= 100000) {
    const lakh = value / 100000;
    return `₹${lakh % 1 === 0 ? lakh.toFixed(0) : lakh.toFixed(2)}L`;
  } else if (value >= 1000) {
    const k = value / 1000;
    return `₹${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}K`;
  }
  return `₹${value.toLocaleString("en-IN")}`;
}

// ─── Multi-Select Dropdown Component ─────────────────────────────────────────

interface MultiSelectDropdownProps {
  options: DummyClient[];
  selected: Set<string>;
  onToggle: (name: string) => void;
  onRemove: (name: string) => void;
}

function MultiSelectDropdown({
  options,
  selected,
  onToggle,
  onRemove,
}: MultiSelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = options.filter((o) =>
    o.name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedNames = Array.from(selected);

  return (
    <div className="space-y-3">
      {selectedNames.length > 0 && (
        <div className="flex flex-wrap gap-2 p-3 bg-primary-50/60 border border-primary-100 rounded-xl min-h-[48px]">
          {selectedNames.map((name) => (
            <motion.span
              key={name}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-primary-200 text-primary-700 text-[12px] font-bold rounded-full shadow-sm"
            >
              <div className="w-4 h-4 rounded-full bg-primary-100 flex items-center justify-center text-[9px] font-black text-primary-600">
                {name.charAt(0)}
              </div>
              {name}
              <button
                type="button"
                onClick={() => onRemove(name)}
                className="ml-0.5 text-primary-400 hover:text-primary-700 transition-colors"
              >
                <X size={12} />
              </button>
            </motion.span>
          ))}
        </div>
      )}

      <div ref={dropdownRef} className="relative">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className={cn(
            "w-full flex items-center justify-between px-4 h-12 bg-slate-50 border rounded-xl text-sm font-medium transition-all duration-200",
            isOpen
              ? "border-primary-400 ring-2 ring-primary-500/20 bg-white"
              : "border-slate-200 hover:border-primary-300 text-slate-500"
          )}
        >
          <span className={selected.size > 0 ? "text-slate-700" : "text-slate-400"}>
            {selected.size > 0
              ? `${selected.size} client${selected.size > 1 ? "s" : ""} selected`
              : "Select clients to onboard…"}
          </span>
          <ChevronDown
            size={16}
            className={cn(
              "text-slate-400 transition-transform duration-200",
              isOpen && "rotate-180"
            )}
          />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute top-[calc(100%+6px)] left-0 right-0 z-50 bg-white border border-slate-200 rounded-2xl shadow-[0_20px_60px_rgb(0,0,0,0.12)] overflow-hidden"
            >
              <div className="p-2 border-b border-slate-100">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    autoFocus
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search clients…"
                    className="w-full pl-8 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary-400 focus:ring-1 focus:ring-primary-400/30 transition-all"
                  />
                </div>
              </div>

              <div className="max-h-52 overflow-y-auto py-1">
                {filtered.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-slate-400 font-medium">
                    No clients found
                  </div>
                ) : (
                  filtered.map((opt) => {
                    const isSelected = selected.has(opt.name);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onToggle(opt.name)}
                        className={cn(
                          "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors duration-150",
                          isSelected
                            ? "bg-primary-50 text-primary-700"
                            : "hover:bg-slate-50 text-slate-700"
                        )}
                      >
                        <div
                          className={cn(
                            "h-8 w-8 rounded-lg flex items-center justify-center text-[11px] font-black shrink-0 transition-colors",
                            isSelected
                              ? "bg-primary-100 text-primary-700"
                              : "bg-slate-100 text-slate-600"
                          )}
                        >
                          {opt.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold truncate">{opt.name}</p>
                          <p className="text-[11px] text-slate-400 truncate">{opt.email}</p>
                        </div>
                        <div
                          className={cn(
                            "h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all",
                            isSelected
                              ? "border-primary-500 bg-primary-500"
                              : "border-slate-300"
                          )}
                        >
                          {isSelected && <Check size={11} className="text-white" strokeWidth={3} />}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {selected.size > 0 && (
                <div className="p-2 border-t border-slate-100 bg-slate-50/50">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="w-full py-2 text-xs font-bold text-primary-600 hover:text-primary-700 transition-colors"
                  >
                    Done — {selected.size} selected ✓
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {selected.size > 1 && (
        <p className="text-[11px] font-medium text-warning-600 bg-warning-50 px-3 py-2 rounded-xl border border-warning-100">
          {selected.size} clients selected — each will be onboarded using their
          pre-filled data. You can still override fields below.
        </p>
      )}
    </div>
  );
}

// ─── Stat Card Component ───────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string;
  subValue?: string;
  icon: React.ElementType;
  bg: string;
  glow: string;
  delay: number;
}

function StatCard({ label, value, subValue, icon: Icon, bg, glow, delay }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="group relative bg-white p-5 rounded-[24px] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-500 overflow-hidden hover:-translate-y-1 flex flex-col justify-between min-h-[120px]"
    >
      {/* background glow blob */}
      <div className={`absolute top-0 right-0 w-28 h-28 opacity-10 rounded-full blur-3xl -mr-8 -mt-8 ${bg}`} />

      {/* label row */}
      <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">
        {label}
      </p>

      {/* value + icon row */}
      <div className="relative flex items-end justify-between gap-2 mt-3">
        <div className="flex flex-col gap-0.5 min-w-0 flex-1">
          <p
            className="font-black text-slate-900 tracking-tight leading-none truncate"
            style={{ fontSize: "clamp(1.1rem, 3.5vw, 1.75rem)" }}
            title={value}
          >
            {value}
          </p>
          {subValue && (
            <p className="text-[10px] text-slate-400 font-semibold mt-1 truncate">{subValue}</p>
          )}
        </div>
        <div
          className={`p-3 rounded-2xl ${bg} shadow-lg ${glow} text-white group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500 shrink-0`}
        >
          <Icon size={20} strokeWidth={2.5} />
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ClientsPage() {
  const { clients, leads, quotations, addClient, updateClient, deleteClient } =
    useCRMStore();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [newClient, setNewClient] = useState<Partial<Client>>({
    status: "ACTIVE",
    totalOrders: 0,
    outstanding: 0,
    budget: 0,
  });
  const [selectedChips, setSelectedChips] = useState<Set<string>>(new Set());

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);

  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);

  // ── Derived values ──────────────────────────────────────────────────────────

  const pipelineCounts = useMemo(
    () =>
      leads.reduce<Record<string, number>>((acc, lead) => {
        acc[lead.status] = (acc[lead.status] || 0) + 1;
        return acc;
      }, {}),
    [leads]
  );

  const followUpReminders = useMemo(() => {
    const soon = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).getTime();
    return leads
      .filter((lead) => new Date(lead.lastFollowUp).getTime() <= soon)
      .sort(
        (a, b) =>
          new Date(a.lastFollowUp).getTime() - new Date(b.lastFollowUp).getTime()
      )
      .slice(0, 4);
  }, [leads]);

  const conversionRate = useMemo(() => {
    const won = leads.filter((l) => l.status === "WON").length;
    const lost = leads.filter((l) => l.status === "LOST").length;
    const closed = won + lost;
    return closed ? Math.round((won / closed) * 100) : 0;
  }, [leads]);

  const activeClientCount = clients.length;

  const totalOutstanding = useMemo(
    () =>
      clients.reduce((sum, client) => {
        const quote = quotations.find(
          (q) =>
            q.status === "APPROVED" &&
            q.companyName.toLowerCase() === client.name.toLowerCase()
        );
        return sum + (quote ? quote.grandTotal : client.outstanding);
      }, 0),
    [clients, quotations]
  );

  const totalBudget = useMemo(
    () =>
      clients.reduce((sum, client) => {
        const quote = quotations.find(
          (q) =>
            q.status === "APPROVED" &&
            q.companyName.toLowerCase() === client.name.toLowerCase()
        );
        return sum + (quote ? quote.grandTotal : client.budget ?? 0);
      }, 0),
    [clients, quotations]
  );

  const averageOrders = useMemo(
    () =>
      clients.length
        ? Math.round(
          clients.reduce((sum, c) => sum + c.totalOrders, 0) / clients.length
        )
        : 0,
    [clients]
  );

  // ── Dynamic remaining-to-onboard count ─────────────────────────────────────
  const remainingToOnboard = useMemo(
    () =>
      DUMMY_CLIENTS.filter(
        (dc) =>
          !clients.some(
            (c) => c.name.toLowerCase() === dc.name.toLowerCase()
          )
      ).length,
    [clients]
  );

  // ── Stats config ─────────────────────────────────────────────────────────────

  const stats: StatCardProps[] = [
    {
      label: "Active Clients",
      value: activeClientCount.toString(),
      subValue: "Onboarded",
      icon: ShieldCheck,
      bg: "bg-gradient-to-br from-success-400 to-success-500",
      glow: "shadow-success-500/20",
      delay: 0,
    },
    {
      label: "Total Budget",
      value: formatIndianCurrency(totalBudget),
      subValue: `₹${totalBudget.toLocaleString("en-IN")} total`,
      icon: IndianRupee,
      bg: "bg-gradient-to-br from-secondary-500 to-secondary-600",
      glow: "shadow-secondary-500/20",
      delay: 0.1,
    },
    {
      label: "Total Outstanding",
      value: formatIndianCurrency(totalOutstanding),
      subValue: `₹${totalOutstanding.toLocaleString("en-IN")} total`,
      icon: Phone,
      bg: "bg-gradient-to-br from-danger-500 to-danger-600",
      glow: "shadow-danger-500/20",
      delay: 0.2,
    },
    {
      label: "Avg. Orders",
      value: averageOrders.toString(),
      subValue: "Per client",
      icon: Building,
      bg: "bg-gradient-to-br from-primary-500 to-secondary-500",
      glow: "shadow-primary-500/20",
      delay: 0.3,
    },
  ];

  // ── Chip/Selection helpers ──────────────────────────────────────────────────

  const toggleChip = (clientName: string) => {
    const next = new Set(selectedChips);
    if (next.has(clientName)) {
      next.delete(clientName);
    } else {
      next.add(clientName);
    }
    setSelectedChips(next);

    const names = Array.from(next);
    if (names.length === 1) {
      const found = DUMMY_CLIENTS.find((c) => c.name === names[0]);
      if (found) {
        setNewClient({
          name: found.name,
          email: found.email,
          phone: found.phone,
          gstin: found.gstin,
          address: found.address,
          budget: found.budget,
          outstanding: 0,
          totalOrders: 0,
          status: "ACTIVE",
        });
      }
    } else if (names.length > 1) {
      setNewClient((prev) => ({
        ...prev,
        name: "",
        email: "",
        phone: "",
        gstin: "",
        address: "",
        budget: 0,
      }));
    } else {
      setNewClient({
        status: "ACTIVE",
        totalOrders: 0,
        outstanding: 0,
        budget: 0,
      });
    }
  };

  const removeChip = (clientName: string) => {
    toggleChip(clientName);
  };

  // ── Drawer open/close ───────────────────────────────────────────────────────

  const openDrawer = (client?: Client) => {
    if (client) {
      setEditingClient(client);
      setNewClient(client);
      setSelectedChips(new Set());
    } else {
      setEditingClient(null);
      setNewClient({ status: "ACTIVE", totalOrders: 0, outstanding: 0, budget: 0 });
      setSelectedChips(new Set());
    }
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setEditingClient(null);
    setSelectedChips(new Set());
    setNewClient({ status: "ACTIVE", totalOrders: 0, outstanding: 0, budget: 0 });
  };

  // ── Submit ──────────────────────────────────────────────────────────────────

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingClient) {
      updateClient({ ...editingClient, ...newClient } as Client);
      closeDrawer();
    } else {
      const names = Array.from(selectedChips);
      if (names.length > 1) {
        names.forEach((name, i) => {
          const dummy = DUMMY_CLIENTS.find((c) => c.name === name);
          const id = `CL-${1000 + clients.length + i + 1}`;
          addClient({
            id,
            name: dummy?.name ?? name,
            email: dummy?.email ?? "",
            phone: dummy?.phone ?? "",
            gstin: dummy?.gstin ?? "",
            address: dummy?.address ?? "",
            budget: dummy?.budget ?? 0,
            outstanding: 0,
            totalOrders: 0,
            status: "ACTIVE",
            createdAt: new Date().toISOString().split("T")[0],
          } as Client);
        });
      } else {
        const id = `CL-${1000 + clients.length + 1}`;
        addClient({
          ...(newClient as Client),
          id,
          createdAt: new Date().toISOString().split("T")[0],
        });
      }
      closeDrawer();
    }
  };

  // ── Delete ──────────────────────────────────────────────────────────────────

  const handleOpenDelete = (client: Client) => {
    setClientToDelete(client);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteClient = () => {
    if (clientToDelete) {
      deleteClient(clientToDelete.id);
      setIsDeleteModalOpen(false);
      setClientToDelete(null);
    }
  };

  // ── Table columns ───────────────────────────────────────────────────────────

  const columns: ColumnDef<Client>[] = [
    {
      accessorKey: "name",
      header: "Client Name",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 font-bold text-sm shrink-0">
            {row.original.name.charAt(0)}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-slate-900 truncate">{row.original.name}</span>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
              {row.original.id}
            </span>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "gstin",
      header: "GSTIN",
      cell: ({ row }) => (
        <span className="text-xs font-mono text-slate-500 font-medium">
          {row.original.gstin}
        </span>
      ),
    },
    {
      accessorKey: "budget",
      header: "Budget",
      cell: ({ row }) => {
        const client = row.original;
        const quote = quotations.find(
          (q) =>
            q.status === "APPROVED" &&
            q.companyName.toLowerCase() === client.name.toLowerCase()
        );
        const display = quote ? quote.grandTotal : client.budget || 0;
        return (
          <div className="flex flex-col">
            <span className="font-mono font-bold text-slate-900 text-sm">
              {formatIndianCurrency(display)}
            </span>
            <span
              className="text-[9px] text-slate-400 font-medium"
              title={`₹${display.toLocaleString("en-IN")}`}
            >
              ₹{display.toLocaleString("en-IN")}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "outstanding",
      header: "Outstanding",
      cell: ({ row }) => {
        const client = row.original;
        const quote = quotations.find(
          (q) =>
            q.status === "APPROVED" &&
            q.companyName.toLowerCase() === client.name.toLowerCase()
        );
        const display = quote ? quote.grandTotal : client.outstanding || 0;
        return (
          <div className="flex flex-col">
            <span
              className={cn(
                "font-mono font-bold text-sm",
                display > 0 ? "text-danger-600" : "text-success-600"
              )}
            >
              {formatIndianCurrency(display)}
            </span>
            <span
              className="text-[9px] text-slate-400 font-medium"
              title={`₹${display.toLocaleString("en-IN")}`}
            >
              ₹{display.toLocaleString("en-IN")}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "totalOrders",
      header: "Total Orders",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Building size={14} className="text-slate-400" />
          <span className="text-sm font-semibold text-slate-700">
            {row.original.totalOrders}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <span
          className={cn(
            "px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest border",
            row.original.status === "ACTIVE"
              ? "bg-success-50 text-success-700 border-success-100"
              : "bg-slate-50 text-slate-700 border-slate-100"
          )}
        >
          {row.original.status}
        </span>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => openDrawer(row.original)}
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

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full relative min-h-screen">
      {/* Background */}
      <div className="absolute inset-0 bg-slate-50/50 -z-10" />
      <div className="absolute top-0 inset-x-0 h-[400px] bg-gradient-to-b from-primary-50/50 via-slate-50/20 to-transparent -z-10" />

      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-primary-50 border border-primary-100/50 mb-2">
            <User size={14} className="text-primary-600" />
            <span className="text-[11px] font-bold text-primary-700 uppercase tracking-wider">
              Directory
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-slate-900 via-slate-800 to-slate-600 tracking-tight">
            Clients & CRM Pipeline
          </h1>
          <p className="text-slate-500 font-medium text-sm sm:text-base">
            Manage clients while tracking leads, reminders, and conversion performance
          </p>
        </div>

        <div className="relative">
          {/* ── Dynamic badge: only shown when there are remaining clients ── */}
          {remainingToOnboard > 0 && (
            <div className="absolute -top-2 -right-2 z-20 flex items-center gap-1">
              <span className="absolute inline-flex h-5 w-5 rounded-full bg-rose-400 opacity-75 animate-ping" />
              <span className="relative h-5 min-w-[20px] px-1 rounded-full bg-gradient-to-r from-rose-500 to-red-500 border-2 border-white flex items-center justify-center text-[10px] font-black text-white shadow-lg">
                {remainingToOnboard}
              </span>
            </div>
          )}
          <Button
            onClick={() => openDrawer()}
            className="group relative overflow-hidden flex-1 sm:flex-none h-12 rounded-2xl px-5 gap-3 font-black bg-gradient-to-r from-primary-600 via-primary-700 to-secondary-600 hover:from-primary-700 hover:via-primary-800 hover:to-secondary-700 text-white shadow-[0_10px_30px_rgba(79,70,229,0.30)] hover:shadow-[0_14px_35px_rgba(79,70,229,0.40)] transition-all duration-300 hover:-translate-y-1 border-0"
          >
            <Plus size={18} />
            <span className="text-sm font-black tracking-wide ">Yet To Onboard</span>
          </Button>
        </div>
      </motion.div>

      {/* ── Stats Grid ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      {/* ── Follow-up + Pipeline ── */}
      <div className="flex flex-col gap-6">

        {/* Follow-up Reminders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-500"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-xl bg-warning-50 text-warning-600 border border-warning-100/50">
              <Clock size={20} strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Follow-up Reminders
              </h2>
              <p className="text-[13px] font-medium text-slate-500">
                Click a lead to view details and call
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {followUpReminders.length ? (
              followUpReminders.map((lead) => {
                const isExpanded = expandedLeadId === lead.id;
                const displayName = lead.companyName || lead.individualName || "—";
                return (
                  <div key={lead.id}>
                    <button
                      onClick={() =>
                        setExpandedLeadId(isExpanded ? null : lead.id)
                      }
                      className={cn(
                        "w-full text-left rounded-xl border p-3 sm:p-4 transition-all duration-200 flex items-start justify-between gap-2 group",
                        isExpanded
                          ? "bg-primary-50 border-primary-200"
                          : "bg-slate-50/50 border-slate-100 hover:bg-slate-50"
                      )}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="h-8 w-8 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-primary-600 font-bold text-xs shrink-0 mt-0.5">
                          {displayName.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 text-[13px] sm:text-sm leading-snug">
                            {displayName}
                          </p>
                          <p className="text-[10px] sm:text-[11px] font-medium text-slate-500 mt-1">
                            {lead.source} · {lead.assignedTo}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[9px] sm:text-[10px] font-bold text-warning-600 bg-warning-50 px-2 py-1 rounded-md">
                          {new Date(lead.lastFollowUp).toLocaleDateString()}
                        </span>
                        {isExpanded ? (
                          <ChevronUp size={14} className="text-primary-500" />
                        ) : (
                          <ChevronDown size={14} className="text-slate-400" />
                        )}
                      </div>
                    </button>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-1 rounded-xl border border-primary-100 bg-white p-4 shadow-sm">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="h-10 w-10 rounded-full bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 font-bold text-sm shrink-0">
                                {displayName.charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-slate-900 text-sm">
                                  {displayName}
                                </p>
                                <p className="text-[11px] text-slate-500 font-medium">
                                  {lead.contactPerson}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                              <div className="flex items-center gap-2 text-[12px] text-slate-600">
                                <Mail size={13} className="text-slate-400 shrink-0" />
                                <span className="truncate">{lead.email}</span>
                              </div>
                              <div className="flex items-center gap-2 text-[12px] text-slate-600">
                                <Phone size={13} className="text-slate-400 shrink-0" />
                                <span>{lead.phone}</span>
                              </div>
                              <div className="flex items-center gap-2 text-[12px] text-slate-600">
                                <Globe size={13} className="text-slate-400 shrink-0" />
                                <span>Source: {lead.source}</span>
                              </div>
                              <div className="flex items-center gap-2 text-[12px] text-slate-600">
                                <IndianRupee size={13} className="text-slate-400 shrink-0" />
                                <span>Value: {formatIndianCurrency(lead.value ?? 0)}</span>
                              </div>
                            </div>

                            <a
                              href={`tel:${lead.phone}`}
                              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-success-500 to-teal-500 text-white text-sm font-bold shadow-sm hover:opacity-90 transition-opacity"
                            >
                              <PhoneCall size={16} />
                              Call {lead.contactPerson || displayName}
                            </a>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center space-y-2">
                <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                  <CheckCircle2 size={24} />
                </div>
                <p className="text-sm font-bold text-slate-700">All Caught Up!</p>
                <p className="text-xs text-slate-400">
                  No reminders due in the next 3 days.
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Pipeline Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-500"
        >
          <div className="flex items-center justify-between gap-2 mb-6">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100/50 shrink-0">
                <TrendingUp size={20} strokeWidth={2.5} />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  Sales Pipeline
                </h2>
                <p className="text-[11px] sm:text-[13px] font-medium text-slate-500">
                  Monitor lead stages
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-slate-900 px-2 py-1 sm:px-3 sm:py-1.5 text-[9px] sm:text-[11px] font-bold uppercase tracking-wider text-white shadow-sm shrink-0">
              {leads.length} Active
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3 sm:grid-cols-3">
            {[
              { label: "New", key: "NEW", color: "text-primary-600" },
              { label: "Contacted", key: "CONTACTED", color: "text-secondary-600" },
              { label: "Quotation", key: "QUOTATION_SENT", color: "text-purple-600" },
              { label: "Negotiation", key: "NEGOTIATION", color: "text-warning-600" },
              { label: "Won", key: "WON", color: "text-success-600" },
              { label: "Lost", key: "LOST", color: "text-danger-600" },
            ].map((stage) => (
              <div
                key={stage.key}
                className="rounded-2xl border border-slate-100 p-3 sm:p-4 bg-slate-50/50 hover:bg-slate-50 transition-colors"
              >
                <p className="text-[9px] sm:text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  {stage.label}
                </p>
                <p className={`mt-1 sm:mt-2 text-2xl sm:text-3xl font-black ${stage.color} tracking-tight`}>
                  {pipelineCounts[stage.key] || 0}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-5 border border-slate-800 shadow-xl shadow-slate-900/20">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  Conversion Rate
                </p>
                <p className="text-2xl font-black text-white mt-1">
                  {conversionRate}%
                </p>
              </div>
              <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-success-400 backdrop-blur-sm">
                <CheckCircle2 size={24} strokeWidth={2.5} />
              </div>
            </div>
            <div className="mt-5 h-2.5 rounded-full bg-slate-700/50 overflow-hidden ring-1 ring-inset ring-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${conversionRate}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-success-500 to-teal-400 rounded-full"
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Client Directory Table ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-[24px] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden"
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-black text-slate-900 tracking-tight">
            Onboarded Clients
          </h2>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
            {clients.length} total
          </span>
        </div>
        <div className="p-6">
          <DataTable columns={columns} data={clients} searchKey="name" />
        </div>
      </motion.div>

      {/* ════════════════════════════════════════════════════════════════════
          DRAWER — Onboard (new) OR Edit (existing client)
      ════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-[100] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeDrawer}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative flex h-full w-full max-w-[600px] flex-col bg-slate-50 shadow-[0_0_80px_rgb(0,0,0,0.2)] overflow-hidden"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-white bg-white px-8 py-6 z-10 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
                <div className="relative flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 border border-primary-100/50 shadow-sm shrink-0">
                    <User size={28} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                      {editingClient ? "Update Client" : "Onboard Clients"}
                    </h2>
                    <p className="mt-1 text-sm font-medium text-slate-500">
                      {editingClient
                        ? `Modifying ${editingClient.name}`
                        : "Select one or more clients to onboard"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="rounded-full h-10 w-10 flex items-center justify-center bg-white border border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm z-10"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Drawer Body */}
              <form
                onSubmit={handleSubmit}
                className="flex-1 overflow-y-auto px-8 py-8 space-y-6 scrollbar-hide"
              >
                {!editingClient && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative z-20">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
                      <ListChecks size={16} className="text-primary-500" />
                      Select clients to onboard
                    </h3>
                    <MultiSelectDropdown
                      options={DUMMY_CLIENTS}
                      selected={selectedChips}
                      onToggle={toggleChip}
                      onRemove={removeChip}
                    />
                  </div>
                )}

                {/* Company info */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6 relative z-10">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
                    <Building size={16} className="text-primary-500" />
                    Company Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                        Company Name
                      </label>
                      <div className="relative">
                        <Building size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <Input
                          placeholder="e.g. Tata Projects"
                          className="pl-11 h-12 bg-slate-50 border-slate-200 rounded-xl hover:border-primary-300 focus:border-primary-500 transition-colors shadow-sm"
                          required
                          value={newClient.name || ""}
                          onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                        GSTIN Number
                      </label>
                      <div className="relative">
                        <Fingerprint size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <Input
                          placeholder="GST Registration No."
                          className="pl-11 h-12 bg-slate-50 border-slate-200 rounded-xl hover:border-primary-300 focus:border-primary-500 transition-colors shadow-sm"
                          required
                          value={newClient.gstin || ""}
                          onChange={(e) => setNewClient({ ...newClient, gstin: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contact details */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6 relative z-10">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
                    <Mail size={16} className="text-primary-500" />
                    Contact Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <Input
                          type="email"
                          placeholder="billing@company.com"
                          className="pl-11 h-12 bg-slate-50 border-slate-200 rounded-xl hover:border-primary-300 focus:border-primary-500 transition-colors shadow-sm"
                          required
                          value={newClient.email || ""}
                          onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                        Phone Number
                      </label>
                      <div className="relative">
                        <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <Input
                          placeholder="+91 00000 00000"
                          className="pl-11 h-12 bg-slate-50 border-slate-200 rounded-xl hover:border-primary-300 focus:border-primary-500 transition-colors shadow-sm"
                          required
                          value={newClient.phone || ""}
                          onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                        Budget / Project Value
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">₹</span>
                        <Input
                          type="number"
                          placeholder="0"
                          className="pl-11 h-12 bg-slate-50 border-slate-200 rounded-xl hover:border-primary-300 focus:border-primary-500 transition-colors shadow-sm"
                          required
                          value={newClient.budget?.toString() || "0"}
                          onChange={(e) => setNewClient({ ...newClient, budget: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                        Outstanding Amount
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">₹</span>
                        <Input
                          type="number"
                          placeholder="0"
                          className="pl-11 h-12 bg-slate-50 border-slate-200 rounded-xl hover:border-danger-300 focus:border-danger-500 transition-colors shadow-sm"
                          required
                          value={newClient.outstanding?.toString() || "0"}
                          onChange={(e) => setNewClient({ ...newClient, outstanding: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                        Registered Address
                      </label>
                      <div className="relative">
                        <MapPin size={16} className="absolute left-4 top-4 text-slate-400" />
                        <textarea
                          placeholder="Full billing address..."
                          className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm min-h-[100px] outline-none hover:border-primary-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all shadow-sm resize-none"
                          required
                          value={newClient.address || ""}
                          onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="h-24" />
              </form>

              {/* Drawer Footer */}
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t border-slate-100 shadow-[0_-10px_30px_rgb(0,0,0,0.05)] z-20">
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 h-14 rounded-xl font-bold text-slate-600 border-slate-200 hover:bg-slate-50"
                    onClick={closeDrawer}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    form=""
                    onClick={handleSubmit}
                    className="flex-[2] h-14 rounded-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white shadow-[0_8px_20px_rgb(79,70,229,0.25)] hover:-translate-y-0.5 transition-all border-0"
                  >
                    {editingClient
                      ? "Save Changes"
                      : selectedChips.size > 1
                        ? `Onboard ${selectedChips.size} Clients`
                        : "Onboard Client"}
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ════════════════════════════════════════════════════════════════════
          Delete Confirmation Modal
      ════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {isDeleteModalOpen && clientToDelete && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsDeleteModalOpen(false);
                setClientToDelete(null);
              }}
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
                transition={{ delay: 0.1, type: "spring", stiffness: 300, damping: 20 }}
                className="h-24 w-24 bg-danger-100 text-danger-600 rounded-full flex items-center justify-center mx-auto mb-6 relative"
              >
                <div className="absolute inset-0 rounded-full border-4 border-white shadow-sm" />
                <Trash2 size={40} strokeWidth={1.5} />
              </motion.div>

              <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">
                Remove Client?
              </h3>
              <p className="text-slate-500 text-base mb-8 leading-relaxed px-2">
                Are you sure you want to remove{" "}
                <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                  {clientToDelete.name}
                </span>
                ?<br />
                This will permanently unregister them.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <Button
                  variant="outline"
                  className="w-full sm:flex-1 h-14 rounded-2xl font-bold text-slate-600 border-slate-200 hover:bg-slate-50 transition-all duration-300"
                  onClick={() => {
                    setIsDeleteModalOpen(false);
                    setClientToDelete(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleDeleteClient}
                  className="w-full sm:flex-1 h-14 rounded-2xl font-bold bg-danger-600 hover:bg-danger-700 text-white shadow-[0_8px_25px_rgb(225,29,72,0.25)] hover:shadow-[0_12px_30px_rgb(225,29,72,0.35)] hover:-translate-y-0.5 transition-all duration-300 border-0"
                >
                  Yes, Remove
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}