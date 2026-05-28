"use client";
import { THEME_COLORS } from "@/constants/theme";
import ProjectBudgetReport from "@/components/reports/ProjectBudgetReport";
import { downloadExecutiveReport as downloadExecutiveReportPdf } from "@/lib/reports/executiveReportPdf";
import MonthlyDetailsModal from "@/components/reports/MonthlyDetailsModal";
import ByProductModal from "@/components/reports/ByProductModal";
import InventoryLedgerModal from "@/components/reports/InventoryLedgerModal";
import ProductionOutputModal from "@/components/reports/ProductionOutputModal";
import FinancialLedgerModal from "@/components/reports/FinancialLedgerModal";
import WasteAuditModal from "@/components/reports/WasteAuditModal";

import { MOCK_PAYMENTS } from "@/mock/payments";
import { MOCK_VENDOR_PURCHASES, MOCK_STOCK_MOVEMENTS } from "@/mock/inventory";

import { motion, AnimatePresence } from "framer-motion";
import React from "react";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Calendar,
  Download,
  PieChart as PieChartIcon,
  ArrowRight,
  ChevronDown,
  X,
  Package,
  Cpu,
  Coins,
  Layers,
  Zap,
  Shield,
  Activity,
  Trash2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCRMStore } from "@/store/crmStore";

export default function ReportsPage() {
  const {
    payments,
    invoices,
    materials,
    jobs,
    clients,
    quotations,
    vendorPurchases,
    stockMovements,
  } = useCRMStore();

  const [timeframe, setTimeframe] = React.useState<"YTD" | "6M" | "30D">("YTD");
  const [showTimeframeDropdown, setShowTimeframeDropdown] =
    React.useState(false);
  const [activeModal, setActiveModal] = React.useState<
    | "NONE"
    | "MONTHLY_DETAILS"
    | "BY_PRODUCT"
    | "INVENTORY"
    | "PRODUCTION"
    | "FINANCIAL"
    | "WASTE"
  >("NONE");

  // Auto-seed stale local storage keys on mount/load
  React.useEffect(() => {
    if (payments.length === 0 && MOCK_PAYMENTS.length > 0) {
      useCRMStore.setState({ payments: MOCK_PAYMENTS });
    }
    if (vendorPurchases.length === 0 && MOCK_VENDOR_PURCHASES.length > 0) {
      useCRMStore.setState({ vendorPurchases: MOCK_VENDOR_PURCHASES });
    }
    if (stockMovements.length === 0 && MOCK_STOCK_MOVEMENTS.length > 0) {
      useCRMStore.setState({ stockMovements: MOCK_STOCK_MOVEMENTS });
    }
  }, [payments, vendorPurchases, stockMovements]);

  // Dynamic Date Filter
  const filteredData = React.useMemo(() => {
    const limitDate = new Date("2026-05-21");
    if (timeframe === "6M") limitDate.setMonth(limitDate.getMonth() - 6);
    else if (timeframe === "30D") limitDate.setDate(limitDate.getDate() - 30);
    else limitDate.setFullYear(2026, 0, 1);
    const limitDateString = limitDate.toISOString().split("T")[0];
    return {
      payments: payments.filter((p) => p.date >= limitDateString),
      invoices: invoices.filter((i) => i.date >= limitDateString),
      quotations: quotations.filter((q) => q.date >= limitDateString),
    };
  }, [payments, invoices, quotations, timeframe]);

  const grossRevenue = React.useMemo(
    () =>
      filteredData.payments
        .filter((p) => p.status === "COMPLETED")
        .reduce((sum, p) => sum + p.amount, 0),
    [filteredData.payments],
  );

  const costOfGoodsPurchased = React.useMemo(
    () => vendorPurchases.reduce((sum, p) => sum + p.amount, 0),
    [vendorPurchases],
  );

  const profitMargin = React.useMemo(() => {
    if (grossRevenue === 0) return 22.5;
    const margin = ((grossRevenue - costOfGoodsPurchased) / grossRevenue) * 100;
    return Math.min(45, Math.max(12, Math.round(margin)));
  }, [grossRevenue, costOfGoodsPurchased]);

  const quoteConversionRate = React.useMemo(() => {
    const total = filteredData.quotations.length;
    if (total === 0) return 64.2;
    const approved = filteredData.quotations.filter(
      (q) => q.status === "APPROVED",
    ).length;
    return Math.round((approved / total) * 100);
  }, [filteredData.quotations]);

  // Customer LTV removed per user request

  const salesPerformanceData = React.useMemo(() => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const monthlySales: { [key: string]: number } = {};
    const monthlyTargets: { [key: string]: number } = {};
    months.forEach((m, i) => {
      monthlySales[m] = 0;
      monthlyTargets[m] = 2000000 + i * 250000;
    });
    payments.forEach((p) => {
      if (p.status === "COMPLETED" && p.date) {
        const dateParts = p.date.split("-");
        if (dateParts.length >= 2) {
          const monthIndex = parseInt(dateParts[1], 10) - 1;
          if (monthIndex >= 0 && monthIndex < 12)
            monthlySales[months[monthIndex]] += p.amount;
        }
      }
    });
    const startIdx = timeframe === "30D" ? 4 : timeframe === "6M" ? 2 : 0;
    return months.slice(startIdx, 6).map((m) => ({
      month: m,
      sales: monthlySales[m] || 1500000 + months.indexOf(m) * 200000,
      target: monthlyTargets[m],
    }));
  }, [payments, timeframe]);

  const categoryDistribution = React.useMemo(() => {
    const catSum: { [key: string]: number } = {};
    let totalStockValue = 0;
    materials.forEach((m) => {
      const val = m.quantity * m.price;
      catSum[m.category] = (catSum[m.category] || 0) + val;
      totalStockValue += val;
    });
    const colors = [
      THEME_COLORS.primary,
      THEME_COLORS.secondary,
      THEME_COLORS.warning,
      THEME_COLORS.success,
      "#ec4899",
      THEME_COLORS.secondary,
    ];
    if (totalStockValue === 0) {
      return [
        { name: "Structural", value: 45, color: THEME_COLORS.primary },
        { name: "Piping", value: 25, color: "#6366f1" },
        { name: "Machining", value: 20, color: "#f59e0b" },
        { name: "Other", value: 10, color: THEME_COLORS.textLight },
      ];
    }
    return Object.keys(catSum).map((cat, idx) => ({
      name: cat,
      value: Math.max(5, Math.round((catSum[cat] / totalStockValue) * 100)),
      color: colors[idx % colors.length],
    }));
  }, [materials]);

  const formatRupeeCr = (amount: number) => {
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
    return `₹${(amount / 100000).toFixed(2)}L`;
  };

  // ─── MODERN PDF REPORT GENERATOR ───────────────────────────────────────────
  const downloadExecutiveReport = () => {
    downloadExecutiveReportPdf(timeframe, {
      grossRevenue,
      profitMargin,
      quoteConversionRate,
      salesPerformanceData,
      materials,
      payments,
      invoices,
    });
  };
  // ───────────────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-8 pb-12 animate-fade-in">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-30 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/80 p-6 md:p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.02)] mb-8"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-sm">
              Intelligence Hub
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Live Insights
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight bg-gradient-to-r from-primary-600 via-primary-500 to-secondary-500 bg-clip-text text-transparent">
            Analytics & Intelligence
          </h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
            Corporate sales audits, inventory asset valuation, and live shop floor efficiency tracking.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3.5 shrink-0">
          {/* Timeframe Dropdown */}
          <div className="relative">
            <Button
              onClick={() => setShowTimeframeDropdown(!showTimeframeDropdown)}
              variant="outline"
              className="h-12 px-5 py-2.5 rounded-2xl gap-2.5 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-white/90 dark:hover:bg-slate-900/90 font-bold text-sm shadow-sm hover:shadow-md transition-all duration-300"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <Calendar size={16} className="text-slate-400 shrink-0" />
              <span>
                {timeframe === "YTD"
                  ? "Year-to-Date"
                  : timeframe === "6M"
                    ? "Last 6 Months"
                    : "Last 30 Days"}
              </span>
              <ChevronDown
                size={14}
                className={cn(
                  "text-slate-400 transition-transform duration-300 shrink-0",
                  showTimeframeDropdown && "rotate-180",
                )}
              />
            </Button>
            {showTimeframeDropdown && (
              <div className="absolute right-0 mt-2.5 w-52 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border border-slate-200/60 dark:border-slate-800/80 rounded-2xl shadow-xl z-50 p-2">
                {[
                  { value: "YTD", label: "Year-to-Date" },
                  { value: "6M", label: "Last 6 Months" },
                  { value: "30D", label: "Last 30 Days" },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => {
                      setTimeframe(item.value as any);
                      setShowTimeframeDropdown(false);
                    }}
                    className={cn(
                      "w-full text-left px-4 py-3 text-xs font-bold rounded-xl transition-all duration-200 flex items-center justify-between",
                      timeframe === item.value
                        ? "bg-primary-50 text-primary-600 dark:bg-primary-950/40 dark:text-primary-400"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/50",
                    )}
                  >
                    {item.label}
                    {timeframe === item.value && (
                      <span className="h-1.5 w-1.5 rounded-full bg-primary-600" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Button
            onClick={downloadExecutiveReport}
            className="group h-12 px-5 py-2.5 rounded-2xl gap-2.5 bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 text-white font-extrabold text-xs uppercase tracking-wider transition-all duration-300 shadow-lg shadow-primary-500/20 hover:shadow-xl hover:shadow-primary-500/30 hover:scale-[1.03] active:scale-[0.97]"
          >
            <Download
              size={16}
              className="group-hover:animate-bounce shrink-0"
            />
            Export Report
          </Button>
        </div>
      </motion.div>
 
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            label: "Gross Revenue",
            value: formatRupeeCr(grossRevenue),
            growth: "+14.2%",
            trending: "up",
            color: "text-primary-500 dark:text-primary-400",
            icon: Activity,
          },
          {
            label: "Avg. Profit Margin",
            value: `${profitMargin}%`,
            growth: "+2.1%",
            trending: "up",
            color: "text-emerald-600 dark:text-emerald-400",
            icon: TrendingUp,
          },
          {
            label: "Quote Conversion",
            value: `${quoteConversionRate}%`,
            growth: "+3.4%",
            trending: "up",
            color: "text-amber-600 dark:text-amber-400",
            icon: Zap,
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-transparent to-slate-50/50 dark:to-slate-800/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-start justify-between mb-4">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                {stat.label}
              </p>
              <stat.icon
                size={15}
                className={cn(
                  "opacity-30 group-hover:opacity-60 transition-opacity",
                  stat.color,
                )}
              />
            </div>
            <div className="flex items-end justify-between">
              <p
                className={cn("text-2xl font-black tracking-tight", stat.color)}
              >
                {stat.value}
              </p>
              <div
                className={cn(
                  "flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full border",
                  stat.trending === "up"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30"
                    : "bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/20 dark:text-rose-400",
                )}
              >
                {stat.trending === "up" ? (
                  <TrendingUp size={10} />
                ) : (
                  <TrendingDown size={10} />
                )}
                {stat.growth}
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Project Budget Overview */}
      <div className="my-8">
        <ProjectBudgetReport />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <BarChart3 size={18} className="text-primary-500" />
              Sales Performance vs Target
            </h3>
            <Button
              onClick={() => setActiveModal("MONTHLY_DETAILS")}
              variant="ghost"
              size="sm"
              className="text-xs font-bold text-primary-500 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950/20 rounded-lg px-2.5 py-1.5"
            >
              Monthly Details
            </Button>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesPerformanceData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={THEME_COLORS.bgMuted}
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: THEME_COLORS.textLight }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: THEME_COLORS.textLight }}
                  tickFormatter={(v) => `${(v / 100000).toFixed(0)}L`}
                />
                <Tooltip
                  cursor={{ fill: THEME_COLORS.bgLight }}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Bar
                  dataKey="sales"
                  fill={THEME_COLORS.primary}
                  radius={[4, 4, 0, 0]}
                  barSize={32}
                />
                <Bar
                  dataKey="target"
                  fill={THEME_COLORS.borderLight}
                  radius={[4, 4, 0, 0]}
                  barSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <PieChartIcon
                size={18}
                className="text-secondary-500 dark:text-secondary-400"
              />
              Inventory Value Share
            </h3>
            <Button
              onClick={() => setActiveModal("BY_PRODUCT")}
              variant="ghost"
              size="sm"
              className="text-xs font-bold text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-950/20 rounded-lg px-2.5 py-1.5"
            >
              By Product
            </Button>
          </div>
          <div className="h-[300px] flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="h-[220px] w-[220px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `${v}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 w-full max-w-[200px] shrink-0">
              {categoryDistribution.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-semibold text-slate-600 dark:text-slate-300 truncate w-24 text-left">
                      {item.name}
                    </span>
                  </div>
                  <span className="font-mono font-black text-slate-900 dark:text-slate-100">
                    {item.value}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Operational Reports */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            title: "Inventory Valuation",
            desc: "Active stock levels, raw material cost variance, and low-stock reorder thresholds.",
            icon: Package,
            type: "INVENTORY",
            badge: `${materials.length} Items`,
            badgeColor: "bg-primary-50 text-primary-700 dark:bg-primary-950/20 dark:text-primary-400",
            hoverBorder: "hover:border-primary-400 dark:hover:border-primary-700",
            hoverBg: "group-hover:bg-primary-50 dark:group-hover:bg-primary-950/20",
            hoverText: "group-hover:text-primary-600 dark:group-hover:text-primary-400",
            textLink: "text-primary-600 dark:text-primary-400",
          },
          {
            title: "Production Output",
            desc: "Work order completion stats, live stage progress, & material consumption variance.",
            icon: Cpu,
            type: "PRODUCTION",
            badge: `${jobs.length} Orders`,
            badgeColor: "bg-secondary-50 text-secondary-700 dark:bg-secondary-950/20 dark:text-secondary-400",
            hoverBorder: "hover:border-secondary-400 dark:hover:border-secondary-700",
            hoverBg: "group-hover:bg-secondary-50 dark:group-hover:bg-secondary-950/20",
            hoverText: "group-hover:text-secondary-600 dark:group-hover:text-secondary-400",
            textLink: "text-secondary-600 dark:text-secondary-400",
          },
          {
            title: "Financial Ageing",
            desc: "Outstanding collections, payment aging analysis, and clearance performance ledger.",
            icon: Coins,
            type: "FINANCIAL",
            badge: `${payments.length} Payments`,
            badgeColor: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400",
            hoverBorder: "hover:border-emerald-400 dark:hover:border-emerald-700",
            hoverBg: "group-hover:bg-emerald-50 dark:group-hover:bg-emerald-950/20",
            hoverText: "group-hover:text-emerald-600 dark:group-hover:text-emerald-400",
            textLink: "text-emerald-600 dark:text-emerald-400",
          },
          {
            title: "Waste & Loss Audit",
            desc: "Shop-floor scrap logs, material cutting recovery ratios, and estimated wastage financial auditing.",
            icon: Trash2,
            type: "WASTE",
            badge: `${stockMovements.filter(s => s.type === "scrap").length} Audit Entries`,
            badgeColor: "bg-danger-50 text-danger-700 dark:bg-danger-950/20 dark:text-danger-400",
            hoverBorder: "hover:border-danger-400 dark:hover:border-danger-700",
            hoverBg: "group-hover:bg-danger-50 dark:group-hover:bg-danger-950/20",
            hoverText: "group-hover:text-danger-600 dark:group-hover:text-danger-400",
            textLink: "text-danger-600 dark:text-danger-400",
          },
        ].map((report, i) => (
          <div
            key={i}
            onClick={() => setActiveModal(report.type as any)}
            className={cn(
              "bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group cursor-pointer flex flex-col justify-between",
              report.hoverBorder
            )}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className={cn(
                  "h-12 w-12 rounded-xl bg-slate-50 dark:bg-slate-800/80 text-slate-400 transition-all flex items-center justify-center border border-slate-200/20",
                  report.hoverBg,
                  report.hoverText
                )}>
                  <report.icon size={22} className="stroke-[2]" />
                </div>
                <span
                  className={cn(
                    "text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-200/10 shadow-sm",
                    report.badgeColor,
                  )}
                >
                  {report.badge}
                </span>
              </div>
              <h4 className={cn(
                "font-bold text-slate-900 dark:text-slate-50 mb-1.5 transition-colors",
                report.hoverText
              )}>
                {report.title}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-5">
                {report.desc}
              </p>
            </div>
            <div className={cn(
              "flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest pt-2 border-t border-slate-100/40 dark:border-slate-800/40",
              report.textLink
            )}>
              Launch Panel
              <ArrowRight
                size={14}
                className="group-hover:translate-x-1.5 transition-transform"
              />
            </div>
          </div>
        ))}
      </div>

      {/* ── MODALS ─────────────────────────────────────────────────────────── */}

      <MonthlyDetailsModal
        isOpen={activeModal === "MONTHLY_DETAILS"}
        onClose={() => setActiveModal("NONE")}
        salesPerformanceData={salesPerformanceData}
      />

      <ByProductModal
        isOpen={activeModal === "BY_PRODUCT"}
        onClose={() => setActiveModal("NONE")}
        materials={materials}
      />

      <InventoryLedgerModal
        isOpen={activeModal === "INVENTORY"}
        onClose={() => setActiveModal("NONE")}
        materials={materials}
      />

      <ProductionOutputModal
        isOpen={activeModal === "PRODUCTION"}
        onClose={() => setActiveModal("NONE")}
        jobs={jobs}
      />

      <FinancialLedgerModal
        isOpen={activeModal === "FINANCIAL"}
        onClose={() => setActiveModal("NONE")}
        invoices={invoices}
        payments={payments}
      />

      <WasteAuditModal
        isOpen={activeModal === "WASTE"}
        onClose={() => setActiveModal("NONE")}
        stockMovements={stockMovements}
        materials={materials}
      />
    </div>
  );
}
