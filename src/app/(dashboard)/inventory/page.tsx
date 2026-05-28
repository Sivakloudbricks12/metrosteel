"use client";
import { THEME_COLORS } from "@/constants/theme";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  Boxes,
  AlertTriangle,
  ShoppingCart,
  Recycle,
  TrendingDown,
  Plus,
  Search,
  Trash2,
  Pencil,
  ArrowDownToLine,
  MapPin,
  History,
  X,
  Settings,
  ExternalLink,
  IndianRupee,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useCRMStore } from "@/store/crmStore";

const COLORS = [
  THEME_COLORS.primary, // blue
  THEME_COLORS.secondary, // violet
  "#ec4899", // pink
  THEME_COLORS.danger, // rose
  THEME_COLORS.warning, // amber
  THEME_COLORS.success, // emerald
  "#06b6d4", // cyan
];

function inr(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  return `₹${n.toLocaleString("en-IN")}`;
}

function statusBadge(status: string) {
  const map: Record<string, string> = {
    "in-stock":
      "bg-success-50 text-success-700 border-success-200/50 shadow-sm",
    "low-stock":
      "bg-warning-50 text-warning-700 border-warning-200/50 shadow-sm",
    "out-of-stock":
      "bg-danger-50 text-danger-700 border-danger-200/50 shadow-sm",
  };

  const bgMap: Record<string, string> = {
    "in-stock": "bg-success-500",
    "low-stock": "bg-warning-500",
    "out-of-stock": "bg-danger-500",
  };

  const label: Record<string, string> = {
    "in-stock": "In Stock",
    "low-stock": "Low Stock",
    "out-of-stock": "Out of Stock",
  };
  return (
    <span
      className={cn(
        "px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border flex w-max items-center gap-1.5",
        map[status],
      )}
    >
      <div className={cn("h-1.5 w-1.5 rounded-full", bgMap[status])} />
      {label[status]}
    </span>
  );
}

export default function InventoryPage() {
  const router = useRouter();
  const {
    materials,
    stockMovements,
    vendorPurchases,
    vendors,
    categories,
    addVendorPurchase,
  } = useCRMStore();
  const [query, setQuery] = useState("");

  // Drawer PO State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedItemId, setSelectedItemId] = useState("");
  const [quantity, setQuantity] = useState<number>(0);
  const [vendorName, setVendorName] = useState("");
  const [rate, setRate] = useState<number>(0);
  const [orderDate, setOrderDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  // Dynamic calculations based on selected item
  const selectedItem = useMemo(() => {
    return materials.find((m) => m.id === selectedItemId);
  }, [selectedItemId, materials]);

  const handleItemChange = (itemId: string) => {
    setSelectedItemId(itemId);
    const item = materials.find((m) => m.id === itemId);
    if (item) {
      setVendorName(item.vendor);
      setRate(item.price);
    } else {
      setVendorName("");
      setRate(0);
    }
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setSelectedItemId("");
    setVendorName("");
    setRate(0);
  };

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem || quantity <= 0 || rate <= 0 || !vendorName) return;

    const totalAmount = quantity * rate;
    const poNumber = `PO-2026-${String(100 + vendorPurchases.length + 1).padStart(3, "0")}`;

    // Add Purchase Order entry (which automatically triggers inventory increment and movement logging)
    const newPO = {
      id: poNumber,
      material: selectedItem.name,
      vendor: vendorName,
      amount: totalAmount,
      quantity: quantity,
      date: orderDate,
    };
    addVendorPurchase(newPO);

    // Reset and close
    setSelectedItemId("");
    setQuantity(0);
    setVendorName("");
    setRate(0);
    setIsModalOpen(false);
  };

  // Analytics Calculations
  const filtered = useMemo(() => {
    return materials.filter((m) => {
      if (
        query &&
        !`${m.id} ${m.name} ${m.vendor}`
          .toLowerCase()
          .includes(query.toLowerCase())
      )
        return false;
      return true;
    });
  }, [materials, query]);

  const totalValue = materials.reduce((a, m) => a + m.price * m.quantity, 0);
  const lowStock = materials.filter((m) => m.status === "low-stock").length;
  const outStock = materials.filter((m) => m.status === "out-of-stock").length;
  const vendorTotal = vendorPurchases.reduce((a, p) => a + p.amount, 0);
  const consumption = stockMovements
    .filter((s) => s.type === "issue")
    .reduce((a, s) => a + s.quantity, 0);
  const scrap = stockMovements
    .filter((s) => s.type === "scrap")
    .reduce((a, s) => a + s.quantity, 0);

  const stats = [
    {
      label: "Raw Materials",
      value: materials.length.toString(),
      icon: Package,
      bg: "bg-gradient-to-br from-primary-500 to-secondary-600",
      glow: "shadow-primary-500/20",
    },
    {
      label: "Stock Value",
      value: inr(totalValue),
      icon: Boxes,
      bg: "bg-gradient-to-br from-primary-400 to-secondary-500",
      glow: "shadow-secondary-500/20",
    },
    {
      label: "Low Stock",
      value: lowStock.toString(),
      subValue: `${outStock} out of stock`,
      icon: AlertTriangle,
      bg: "bg-gradient-to-br from-warning-400 to-warning-500",
      glow: "shadow-warning-500/20",
    },
    {
      label: "Vendor Purchases",
      value: inr(vendorTotal),
      icon: ShoppingCart,
      bg: "bg-gradient-to-br from-secondary-400 to-secondary-600",
      glow: "shadow-secondary-500/20",
    },
    {
      label: "Consumption",
      value: `${consumption} u`,
      icon: TrendingDown,
      bg: "bg-gradient-to-br from-success-400 to-teal-500",
      glow: "shadow-success-500/20",
    },
    {
      label: "Scrap / Wastage",
      value: `${scrap} u`,
      icon: Recycle,
      bg: "bg-gradient-to-br from-danger-500 to-pink-600",
      glow: "shadow-danger-500/20",
    },
  ];

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full relative min-h-screen pb-12">
      {/* Background styling */}
      <div className="absolute inset-0 bg-slate-50/50 -z-10 dark:bg-slate-950" />
      <div className="absolute top-0 inset-x-0 h-[400px] bg-gradient-to-b from-primary-50/50 via-slate-50/20 to-transparent -z-10 dark:from-primary-950/20 dark:via-slate-950/20" />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl p-6 rounded-3xl border border-white dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-primary-50 dark:bg-primary-500/10 border border-primary-100/50 dark:border-primary-500/20 mb-2">
            <Package
              size={14}
              className="text-primary-600 dark:text-primary-400"
            />
            <span className="text-[11px] font-bold text-primary-700 dark:text-primary-300 uppercase tracking-wider">
              Inventory Control
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-slate-900 via-slate-800 to-slate-600 dark:from-white dark:via-slate-200 dark:to-slate-400 tracking-tight">
            Inventory Management
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-base">
            Track raw materials, vendors, stock movements, and consumption.
          </p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="group relative bg-white dark:bg-slate-900 p-5 rounded-[24px] border border-slate-100 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-500 overflow-hidden hover:-translate-y-1"
          >
            <div
              className={`absolute top-0 right-0 w-32 h-32 opacity-10 dark:opacity-20 rounded-full blur-3xl -mr-10 -mt-10 ${stat.bg}`}
            />
            <div className="flex items-center justify-between mb-4">
              <div
                className={`p-3 rounded-2xl ${stat.bg} shadow-lg ${stat.glow} text-white group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}
              >
                <stat.icon size={20} strokeWidth={2.5} />
              </div>
            </div>
            <p className="text-[11px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">
              {stat.label}
            </p>
            <div className="flex items-end gap-2">
              <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {stat.value}
              </p>
            </div>
            {stat.subValue && (
              <p className="text-xs text-slate-500 font-medium mt-1">
                {stat.subValue}
              </p>
            )}
          </motion.div>
        ))}
      </div>

      {/* Analytics */}

      {/* Main Inventory Table */}
      <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[280px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by ID, name, vendor..."
              className="w-full pl-11 pr-4 h-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 shadow-sm"
            />
          </div>
          <div className="flex flex-wrap gap-2"></div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800">
              <tr className="text-left text-xs font-black uppercase tracking-widest text-slate-400">
                <th className="px-6 py-4">Material Details</th>

                <th className="px-6 py-4 text-right">Available Qty</th>
                <th className="px-6 py-4">Vendor</th>
                <th className="px-6 py-4 text-right">Cost Price</th>
                <th className="px-6 py-4 text-right">Selling Price</th>
                <th className="px-6 py-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {filtered.map((m) => (
                  <motion.tr
                    key={m.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={cn(
                      "border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors",
                      m.status === "low-stock" && "bg-warning-50/30",
                      m.status === "out-of-stock" && "bg-danger-50/30",
                    )}
                  >
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                          {m.name}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                          {m.id}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex flex-col items-end">
                        <span
                          className={cn(
                            "font-mono font-black text-base",
                            m.status === "out-of-stock"
                              ? "text-danger-600"
                              : m.status === "low-stock"
                                ? "text-warning-600"
                                : "text-success-600",
                          )}
                        >
                          {m.quantity}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          {m.unit} (Min: {m.minStock})
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-500 font-medium text-xs">
                        <ShoppingCart size={12} className="text-slate-400" />
                        {m.vendor}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        ₹{(m.costPrice ?? Math.round(m.price * 0.8)).toLocaleString("en-IN")}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {(() => {
                        const costVal = m.costPrice ?? Math.round(m.price * 0.8);
                        let sellVal = m.sellingPrice ?? m.price;
                        if (costVal > 0 && sellVal <= costVal) {
                          sellVal = Math.round(costVal * 1.25);
                        }
                        return (
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            ₹{sellVal.toLocaleString("en-IN")}
                          </span>
                        );
                      })()}
                    </td>
                    <td className="px-6 py-4 flex justify-center">
                      {statusBadge(m.status)}
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-12 text-center flex flex-col items-center justify-center text-slate-500">
              <Package size={48} className="text-slate-300 mb-4" />
              <p className="font-bold text-lg text-slate-900">
                No materials found
              </p>
              <p className="text-sm">Adjust your filters or search query.</p>
            </div>
          )}
        </div>
      </div>

      {/* Vendor + Movements Grid */}
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <ShoppingCart size={20} className="text-primary-600" />
              Recent Vendor Purchases
            </h2>
            <Button
              variant="ghost"
              size="sm"
              className="text-primary-600 font-bold"
            >
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {vendorPurchases.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 hover:border-primary-200 transition-colors group"
              >
                <div className="flex flex-col">
                  <span className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-primary-600 transition-colors">
                    {p.material}
                  </span>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                    <span>{p.vendor}</span>
                    <span className="h-1 w-1 rounded-full bg-slate-300" />
                    <span>{p.id}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-black text-slate-900 dark:text-slate-100">
                    {inr(p.amount)}
                  </div>
                  <div className="text-xs font-bold text-slate-500">
                    {p.quantity} units
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <History size={20} className="text-secondary-600" />
              Stock Movement History
            </h2>
            <Button
              variant="ghost"
              size="sm"
              className="text-secondary-600 font-bold"
            >
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {stockMovements.map((s) => {
              const colors =
                {
                  purchase: "bg-success-50 text-success-700",
                  issue: "bg-primary-50 text-primary-700",
                  scrap: "bg-danger-50 text-danger-700",
                }[s.type] || "bg-slate-50 text-slate-700";

              return (
                <div
                  key={s.id}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 hover:border-secondary-200 transition-colors group"
                >
                  <span
                    className={cn(
                      "px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest",
                      colors,
                    )}
                  >
                    {s.type}
                  </span>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <span className="font-bold text-slate-900 dark:text-slate-100 truncate group-hover:text-secondary-600 transition-colors">
                      {s.material}
                    </span>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                      <span>
                        {new Date(s.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                      {s.workOrder && (
                        <>
                          <span className="h-1 w-1 rounded-full bg-slate-300" />
                          <span className="text-primary-600">
                            {s.workOrder}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-base font-black text-slate-900 dark:text-slate-100 tabular-nums">
                    {s.type === "purchase" ? "+" : "-"}
                    {s.quantity}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
