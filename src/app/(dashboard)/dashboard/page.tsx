"use client";
import { THEME_COLORS } from "@/constants/theme";
import { downloadExecutiveReport as downloadExecutiveReportPdf } from "@/lib/reports/executiveReportPdf";
import React from "react";
import { motion } from "framer-motion";
import { 
  Users, 
  FileText, 
  CreditCard, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight,
  Clock,
  Package,
  AlertCircle,
  ClipboardList,
  Hammer,
  Play,
  Layers,
  Truck,
  MapPin,
  Image as ImageIcon,
  CheckCircle,
  Plus,
  Coins,
  ChevronDown
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { useCRMStore } from "@/store/crmStore";
import { Button } from "@/components/ui/button";

const REVENUE_DATA = [
  { name: "Jan", revenue: 45000, leads: 120 },
  { name: "Feb", revenue: 52000, leads: 150 },
  { name: "Mar", revenue: 48000, leads: 140 },
  { name: "Apr", revenue: 61000, leads: 190 },
  { name: "May", revenue: 55000, leads: 170 },
  { name: "Jun", revenue: 67000, leads: 210 },
];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { leads, clients, quotations, invoices, jobs, materials, payments } = useCRMStore();

  const WEEKS_LIST = [
    { label: "May 21 - May 27", start: "2026-05-21", end: "2026-05-27" },
    { label: "May 14 - May 20", start: "2026-05-14", end: "2026-05-20" },
    { label: "May 07 - May 13", start: "2026-05-07", end: "2026-05-13" },
    { label: "All Weeks", start: "2026-01-01", end: "2026-12-31" },
  ];

  const [selectedWeek, setSelectedWeek] = React.useState(WEEKS_LIST[1]); // Default to "May 14 - May 20"
  const [showWeekDropdown, setShowWeekDropdown] = React.useState(false);

  const filteredInvoices = React.useMemo(() => {
    if (selectedWeek.label === "All Weeks") return invoices;
    return invoices.filter(inv => inv.date >= selectedWeek.start && inv.date <= selectedWeek.end);
  }, [invoices, selectedWeek]);

  const filteredPayments = React.useMemo(() => {
    if (selectedWeek.label === "All Weeks") return payments;
    return payments.filter(p => p.date >= selectedWeek.start && p.date <= selectedWeek.end);
  }, [payments, selectedWeek]);

  const isAccountant = user?.role === "ACCOUNTANT";
  const isProductionManager = user?.role === "PRODUCTION_MANAGER";
  const isDeliveryManager = user?.role === "DELIVERY_MANAGER";
  const isStoreManager = user?.role === "STORE_MANAGER";

  // Helper for dynamic formatting
  const formatValue = (num: number, isCurrency = false) => {
    if (isCurrency) {
      if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
      if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
      if (num >= 1000) return `₹${(num / 1000).toFixed(1)}k`;
      return `₹${num.toLocaleString("en-IN")}`;
    }
    return num.toLocaleString("en-IN");
  };

  const getFontSizeClass = (value: string | number) => {
    const len = String(value).length;
    if (len > 14) return "text-sm sm:text-base md:text-xs lg:text-sm xl:text-base font-black font-mono text-slate-900 dark:text-white";
    if (len > 11) return "text-base sm:text-lg md:text-sm lg:text-base xl:text-lg font-black font-mono text-slate-900 dark:text-white";
    if (len > 8) return "text-lg sm:text-xl md:text-base lg:text-lg xl:text-xl font-black font-mono text-slate-900 dark:text-white";
    return "text-xl sm:text-2xl md:text-lg lg:text-xl xl:text-2xl font-black font-mono text-slate-900 dark:text-white";
  };

  // Lifetime Projects GST Analysis metrics (based on ₹2.16 Cr Selling/Rev and ₹1.775 Cr Cost)
  const ltRevNoGst = 21600000;
  const ltCostNoGst = 17750000;

  const ltRevGst = Math.round(ltRevNoGst * 0.18);
  const ltRevWithGst = ltRevNoGst + ltRevGst;

  const ltCostGst = Math.round(ltCostNoGst * 0.18);
  const ltCostWithGst = ltCostNoGst + ltCostGst;

  const ltProfitNoGst = ltRevNoGst - ltCostNoGst;
  const ltProfitWithGst = ltRevWithGst - ltCostWithGst;
  const ltNetGstPayable = ltRevGst - ltCostGst;

  const lifetimeGstChartData = [
    { name: "Revenue", "Without GST": ltRevNoGst, "With GST": ltRevWithGst },
    { name: "Expenses", "Without GST": ltCostNoGst, "With GST": ltCostWithGst },
    { name: "Profit", "Without GST": ltProfitNoGst, "With GST": ltProfitWithGst }
  ];

  // 1. Accountant Stats
  const pendingInvoicesVal = filteredInvoices.filter(inv => inv.status !== "PAID" && inv.status !== "CANCELLED").reduce((sum, inv) => sum + (inv.amount - inv.paidAmount), 0);
  const paymentsReceivedVal = filteredInvoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
  const overdueVal = filteredInvoices.filter(inv => inv.status === "OVERDUE").reduce((sum, inv) => sum + (inv.amount - inv.paidAmount), 0);
  const accountantStatsList = [
    { label: "Pending Invoices", value: formatValue(pendingInvoicesVal, true), rawValue: pendingInvoicesVal, isCurrency: true, change: `+${filteredInvoices.filter(inv => inv.status === "PENDING").length} New`, trending: "up", icon: FileText, color: "primary", bg: "bg-gradient-to-br from-primary-500 to-secondary-600", glow: "shadow-primary-500/20" },
    { label: "Payments Received (MTD)", value: formatValue(paymentsReceivedVal, true), rawValue: paymentsReceivedVal, isCurrency: true, change: `+${filteredPayments.length} Rcvd`, trending: "up", icon: CreditCard, color: "success", bg: "bg-gradient-to-br from-success-400 to-teal-500", glow: "shadow-success-500/20" },
    { label: "Overdue Amount", value: formatValue(overdueVal, true), rawValue: overdueVal, isCurrency: true, change: "Action Req", trending: "down", icon: AlertCircle, color: "danger", bg: "bg-gradient-to-br from-danger-500 to-pink-600", glow: "shadow-danger-500/20" },
    { label: "Financial Reports", value: `${filteredInvoices.length} Invoices`, change: "Sync", trending: "up", icon: TrendingUp, color: "secondary", bg: "bg-gradient-to-br from-secondary-500 to-secondary-700", glow: "shadow-secondary-500/20" },
  ];

  // 2. Production Stats
  const activeJobsCount = jobs.filter(j => j.stage !== "Completed").length;
  const pendingJobsCount = jobs.filter(j => j.stage === "Pending").length;
  const shortageCount = materials.filter(m => m.quantity <= m.minStock).length;
  const productionStatsList = [
    { label: "Active Jobs", value: activeJobsCount.toString(), change: `+${jobs.filter(j => j.stage === "Pending").length}`, trending: "up", icon: Hammer, color: "primary", bg: "bg-gradient-to-br from-primary-500 to-secondary-600", glow: "shadow-primary-500/20" },
    { label: "Pending Work Orders", value: pendingJobsCount.toString(), change: "Active", trending: "down", icon: ClipboardList, color: "warning", bg: "bg-gradient-to-br from-warning-400 to-warning-500", glow: "shadow-warning-500/20" },
    { label: "On-Time Completion", value: "95%", change: "+1.5%", trending: "up", icon: TrendingUp, color: "success", bg: "bg-gradient-to-br from-success-400 to-teal-500", glow: "shadow-success-500/20" },
    { label: "Material Shortage", value: `${shortageCount} Items`, change: shortageCount > 0 ? "Critical" : "Healthy", trending: shortageCount > 0 ? "down" : "up", icon: AlertCircle, color: shortageCount > 0 ? "danger" : "success", bg: shortageCount > 0 ? "bg-gradient-to-br from-danger-500 to-pink-600" : "bg-gradient-to-br from-success-400 to-teal-500", glow: shortageCount > 0 ? "shadow-danger-500/20" : "shadow-success-500/20" },
  ];

  // 3. Delivery Stats
  const completedJobsCount = jobs.filter(j => j.stage === "Completed").length;
  const inTransitCount = jobs.filter(j => j.stage === "Material Issued" || j.stage === "In Progress" || j.stage === "Welding").length;
  const deliveryStatsList = [
    { label: "Today's Dispatches", value: inTransitCount.toString(), change: "Live", trending: "up", icon: Truck, color: "primary", bg: "bg-gradient-to-br from-primary-500 to-secondary-600", glow: "shadow-primary-500/20" },
    { label: "Out for Delivery", value: inTransitCount.toString(), change: "Active", trending: "up", icon: MapPin, color: "warning", bg: "bg-gradient-to-br from-warning-400 to-warning-500", glow: "shadow-warning-500/20" },
    { label: "Completed Deliveries", value: completedJobsCount.toString(), change: "+8%", trending: "up", icon: CheckCircle, color: "success", bg: "bg-gradient-to-br from-success-400 to-teal-500", glow: "shadow-success-500/20" },
    { label: "Pending Proofs", value: "3", change: "Action Req", trending: "down", icon: AlertCircle, color: "danger", bg: "bg-gradient-to-br from-danger-500 to-pink-600", glow: "shadow-danger-500/20" },
  ];

  // 4. Store Stats
  const totalStockItems = materials.length;
  const lowStockItemsCount = materials.filter(m => m.quantity <= m.minStock).length;
  const totalStockValue = materials.reduce((sum, m) => sum + (m.price * m.quantity), 0);
  const storeStatsList = [
    { label: "Total Stock Items", value: totalStockItems.toString(), change: `+${materials.length} Items`, trending: "up", icon: Package, color: "primary", bg: "bg-gradient-to-br from-primary-500 to-secondary-600", glow: "shadow-primary-500/20" },
    { label: "Low Stock Items", value: lowStockItemsCount.toString(), change: lowStockItemsCount > 0 ? "Action Req" : "Optimal", trending: lowStockItemsCount > 0 ? "down" : "up", icon: AlertCircle, color: lowStockItemsCount > 0 ? "danger" : "success", bg: lowStockItemsCount > 0 ? "bg-gradient-to-br from-danger-500 to-pink-600" : "bg-gradient-to-br from-success-400 to-teal-500", glow: lowStockItemsCount > 0 ? "shadow-danger-500/20" : "shadow-success-500/20" },
    { label: "Stock Value", value: formatValue(totalStockValue, true), rawValue: totalStockValue, isCurrency: true, change: "Sync", trending: "up", icon: CreditCard, color: "success", bg: "bg-gradient-to-br from-success-400 to-teal-500", glow: "shadow-success-500/20" },
    { label: "Pending GRNs", value: "2", change: "Due Today", trending: "up", icon: ClipboardList, color: "warning", bg: "bg-gradient-to-br from-warning-400 to-warning-500", glow: "shadow-warning-500/20" },
  ];

  // 5. Executive / Default Stats
  const totalSalesVal = filteredInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const pendingPaymentsVal = filteredInvoices.reduce((sum, inv) => sum + (inv.amount - inv.paidAmount), 0);
  const executiveStatsList = [
    { label: "Total Leads", value: leads.length.toString(), change: "+12.5%", trending: "up", icon: Users, color: "primary", bg: "bg-gradient-to-br from-primary-500 to-secondary-600", glow: "shadow-primary-500/20" },
    { label: "Active Clients", value: clients.length.toString(), change: `+${clients.length} Active`, trending: "up", icon: CheckCircle, color: "success", bg: "bg-gradient-to-br from-success-400 to-teal-500", glow: "shadow-success-500/20" },
    { label: "Quotations Sent", value: quotations.filter(q => q.status === "SENT" || q.status === "APPROVED").length.toString(), change: "+4.2%", trending: "up", icon: FileText, color: "secondary", bg: "bg-gradient-to-br from-secondary-500 to-secondary-700", glow: "shadow-secondary-500/20" },
    { label: "Pending Quotations", value: quotations.filter(q => q.status === "DRAFT" || q.status === "SENT" || q.status === "VIEWED").length.toString(), change: "-2.1%", trending: "down", icon: Clock, color: "warning", bg: "bg-gradient-to-br from-warning-400 to-warning-500", glow: "shadow-warning-500/20" },
    { label: "Total Sales", value: formatValue(totalSalesVal, true), rawValue: totalSalesVal, isCurrency: true, change: "+18.1%", trending: "up", icon: TrendingUp, color: "success", bg: "bg-gradient-to-br from-success-500 to-teal-600", glow: "shadow-success-500/20" },
    { label: "Pending Payments", value: formatValue(pendingPaymentsVal, true), rawValue: pendingPaymentsVal, isCurrency: true, change: "-2.4%", trending: "down", icon: CreditCard, color: "danger", bg: "bg-gradient-to-br from-danger-500 to-pink-600", glow: "shadow-danger-500/20" },
    { label: "Active Production Jobs", value: activeJobsCount.toString(), change: "+5.0%", trending: "up", icon: Hammer, color: "primary", bg: "bg-gradient-to-br from-primary-400 to-cyan-500", glow: "shadow-primary-500/20" },
    { label: "Low Stock Alerts", value: shortageCount.toString(), change: shortageCount > 0 ? "Critical" : "Healthy", trending: shortageCount > 0 ? "down" : "up", icon: AlertCircle, color: shortageCount > 0 ? "danger" : "success", bg: shortageCount > 0 ? "bg-gradient-to-br from-red-500 to-danger-600" : "bg-gradient-to-br from-success-400 to-teal-500", glow: shortageCount > 0 ? "shadow-danger-500/20" : "shadow-success-500/20" },
  ];

  let displayStats = executiveStatsList;
  if (isAccountant) displayStats = accountantStatsList;
  if (isProductionManager) displayStats = productionStatsList;
  if (isDeliveryManager) displayStats = deliveryStatsList;
  if (isStoreManager) displayStats = storeStatsList;

  // Live active jobs for list
  const activeProductionJobs = jobs.slice(0, 5).map(j => ({
    id: j.id,
    product: j.project,
    stage: j.stage,
    progress: j.progress,
    status: j.progress > 80 ? "On Track" : j.progress < 30 ? "At Risk" : "On Track"
  }));

  // Live low stock items
  const lowStockItemsList = materials
    .filter(m => m.quantity <= m.minStock)
    .slice(0, 5)
    .map(m => ({
      id: m.id,
      name: m.name,
      category: m.category,
      stock: `${m.quantity} ${m.unit}`,
      minStock: `${m.minStock} ${m.unit}`,
      status: m.quantity <= 0 ? "Critical" : "Low Stock"
    }));
  const activeStockItems = lowStockItemsList.length > 0 ? lowStockItemsList : materials.slice(0, 3).map(m => ({
    id: m.id,
    name: m.name,
    category: m.category,
    stock: `${m.quantity} ${m.unit}`,
    minStock: `${m.minStock} ${m.unit}`,
    status: "Healthy"
  }));

  // Live active dispatches
  const activeDispatchesList = jobs
    .filter(j => j.stage === "Material Issued" || j.stage === "In Progress" || j.stage === "Welding")
    .slice(0, 3)
    .map(j => ({
      id: j.id.replace("WO-", "DL-"),
      client: j.client,
      destination: "Client Site",
      status: j.stage,
      time: "02:00 PM"
    }));
  const activeDispatches = activeDispatchesList.length > 0 ? activeDispatchesList : [
    { id: "DL-102", client: "Reliance Ind.", destination: "Navi Mumbai", status: "Out for Delivery", time: "10:30 AM" },
    { id: "DL-103", client: "Tata Projects", destination: "Pune Plant", status: "In Transit", time: "11:45 AM" },
    { id: "DL-104", client: "L&T Construction", destination: "Hyderabad", status: "Loading", time: "01:15 PM" },
  ];

  // Dynamic recent activities
  const recentActivities = [
    ...quotations.slice(0, 1).map(q => ({
      user: q.owner || "Rajesh Kumar",
      action: "created quotation",
      target: q.id,
      time: "2 mins ago",
      icon: FileText,
      color: "blue"
    })),
    ...materials.slice(0, 1).map(m => ({
      user: "Amit Sharma",
      action: "updated inventory for",
      target: m.name,
      time: "15 mins ago",
      icon: Package,
      color: "orange"
    })),
    ...invoices.slice(0, 1).map(i => ({
      user: "System",
      action: "generated invoice for",
      target: i.companyName,
      time: "1 hour ago",
      icon: CreditCard,
      color: "emerald"
    })),
    ...jobs.slice(0, 1).map(j => ({
      user: "Suresh P.",
      action: "assigned job to",
      target: j.team || "Production Team A",
      time: "2 hours ago",
      icon: Hammer,
      color: "indigo"
    }))
  ];

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full relative min-h-screen pb-12">
      <div className="absolute inset-0 bg-slate-50/50 -z-10 dark:bg-slate-950" />
      <div className="absolute top-0 inset-x-0 h-[400px] bg-gradient-to-b from-secondary-50/50 via-slate-50/20 to-transparent -z-10 dark:from-secondary-950/20 dark:via-slate-950/20" />

      {/* Welcome Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-30 flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl p-6 rounded-3xl border border-white dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-secondary-50 dark:bg-secondary-500/10 border border-secondary-100/50 dark:border-secondary-500/20 mb-2">
            <Layers size={14} className="text-secondary-600 dark:text-secondary-400" />
            <span className="text-[11px] font-bold text-secondary-700 dark:text-secondary-300 uppercase tracking-wider">Dashboard</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-slate-900 via-slate-800 to-slate-600 dark:from-white dark:via-slate-200 dark:to-slate-400 tracking-tight">
            {isAccountant ? "Financial Overview" : isProductionManager ? "Production Control" : isDeliveryManager ? "Delivery Operations" : isStoreManager ? "Inventory & Store" : "Executive Dashboard"}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-base">
            {isAccountant 
              ? "Manage invoices, payments, and financial health." 
              : isProductionManager 
                ? "Track active jobs, work orders, and floor status."
                : isDeliveryManager
                  ? "Manage dispatches, routes, and proof of delivery."
                  : isStoreManager
                    ? "Monitor stock levels, raw materials, and consumables."
                    : "Welcome back. Here's a high-level overview of your business."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto relative z-40">
          {/* Week Selection Dropdown */}
          <div className="relative flex-1 sm:flex-none">
            <Button
              onClick={() => setShowWeekDropdown(!showWeekDropdown)}
              variant="outline"
              className="h-12 px-4 py-2.5 rounded-xl gap-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/50 font-bold text-sm shadow-sm flex items-center justify-center w-full"
            >
              <Clock size={16} className="text-slate-400 shrink-0" />
              <span>{selectedWeek.label}</span>
              <ChevronDown
                size={14}
                className={cn(
                  "text-slate-400 transition-transform duration-300 shrink-0 ml-1",
                  showWeekDropdown && "rotate-180"
                )}
              />
            </Button>

            {showWeekDropdown && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 p-1.5 space-y-1">
                {WEEKS_LIST.map((week) => (
                  <button
                    key={week.label}
                    onClick={() => {
                      setSelectedWeek(week);
                      setShowWeekDropdown(false);
                    }}
                    className={cn(
                      "w-full text-left px-3.5 py-2 text-xs font-bold rounded-lg transition-all duration-200 flex items-center justify-between",
                      selectedWeek.label === week.label
                        ? "bg-primary-50 text-primary-600 dark:bg-primary-950/40 dark:text-primary-400"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    )}
                  >
                    {week.label}
                    {selectedWeek.label === week.label && (
                      <span className="h-1.5 w-1.5 rounded-full bg-primary-600 dark:bg-primary-400" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Button
            onClick={() => {
              // Generate sales performance data dynamically
              const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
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
                    if (monthIndex >= 0 && monthIndex < 6)
                      monthlySales[months[monthIndex]] += p.amount;
                  }
                }
              });
              const salesPerformanceData = months.map((m) => ({
                month: m,
                sales: monthlySales[m] || 1500000 + months.indexOf(m) * 200000,
                target: monthlyTargets[m],
              }));

              downloadExecutiveReportPdf(
                selectedWeek.label === "All Weeks" ? "YTD" : "30D",
                {
                  grossRevenue: paymentsReceivedVal || totalSalesVal,
                  profitMargin: 24, // Custom calculated profit margin
                  quoteConversionRate: 64, // Conversion rate
                  salesPerformanceData,
                  materials,
                  payments,
                  invoices,
                }
              );
            }}
            className="flex-1 sm:flex-none h-12 rounded-xl gap-2 font-bold bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white shadow-lg shadow-primary-500/20 transition-all duration-300 hover:-translate-y-0.5 border-0"
          >
            {isAccountant ? "Download Ledger" : "Export Report"}
          </Button>
        </div>
      </motion.div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {displayStats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="group relative bg-white dark:bg-slate-900 p-6 rounded-[24px] border border-slate-100 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-500 overflow-hidden hover:-translate-y-1"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 opacity-10 dark:opacity-20 rounded-full blur-3xl -mr-10 -mt-10 ${stat.bg || "bg-primary-500"}`} />
            
            <div className="relative flex items-start justify-between mb-4">
              <div className={`p-3 rounded-2xl ${stat.bg || "bg-primary-500"} shadow-lg ${stat.glow || "shadow-primary-500/20"} text-white group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}>
                <stat.icon size={22} strokeWidth={2.5} />
              </div>
              <div className={cn(
                "flex items-center gap-1 text-[11px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider",
                stat.trending === "up" ? "text-success-600 bg-success-50 dark:bg-success-500/10 dark:text-success-400" : stat.change === "Critical" || stat.change === "Action Needed" ? "text-danger-600 bg-danger-50 dark:bg-danger-500/10 dark:text-danger-400" : "text-warning-600 bg-warning-50 dark:bg-warning-500/10 dark:text-warning-400"
              )}>
                {stat.change}
                {stat.trending === "up" && <ArrowUpRight size={12} strokeWidth={3} />}
                {stat.trending === "down" && <ArrowDownRight size={12} strokeWidth={3} />}
              </div>
            </div>
            
            <div className="space-y-1 overflow-hidden">
              <p className="text-[11px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest truncate" title={stat.label}>{stat.label}</p>
              <p 
                className={cn("transition-all duration-300 truncate", getFontSizeClass(stat.value))} 
                title={String(stat.value)}
              >
                {stat.value}
              </p>
              {stat.isCurrency && typeof stat.rawValue === "number" && (
                <p className="text-[10px] font-bold font-mono text-slate-400 dark:text-slate-500 truncate mt-0.5" title={`Exact: ₹${stat.rawValue.toLocaleString("en-IN")}`}>
                  ₹{stat.rawValue.toLocaleString("en-IN")}
                </p>
              )}
            </div>
            
            <div className="absolute -right-4 -bottom-4 opacity-[0.02] dark:opacity-[0.05] group-hover:opacity-[0.04] dark:group-hover:opacity-[0.08] transition-opacity pointer-events-none">
              <stat.icon size={100} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Revenue Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Revenue Analysis</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Monthly revenue and lead conversion</p>
            </div>
            <select className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary-500/20">
              <option>Last 6 Months</option>
              <option>Last Year</option>
            </select>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_DATA}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={THEME_COLORS.primary} stopOpacity={0.1}/>
                    <stop offset="95%" stopColor={THEME_COLORS.primary} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={THEME_COLORS.bgMuted} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: THEME_COLORS.textMuted, fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: THEME_COLORS.textMuted, fontSize: 12 }}
                  tickFormatter={(value) => `₹${value/1000}k`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke={THEME_COLORS.primary} 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Financial/Production Charts Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {isAccountant ? "Cash Flow" : isProductionManager ? "Production Throughput" : isDeliveryManager ?   "Delivery Performance" : "Lead Pipeline"}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {isAccountant ? "Inflow vs Outflow" : isProductionManager ? "Jobs completed vs Target" : isDeliveryManager ? "On-time vs Delayed deliveries" : "Source distribution"}
              </p>
            </div>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REVENUE_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={THEME_COLORS.bgMuted} className="dark:stroke-slate-800" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: THEME_COLORS.textMuted, fontSize: 12 }}
                  dy={10}
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: "rgba(0,0,0,0.05)" }}
                  contentStyle={{ 
                    borderRadius: "12px", 
                    border: "none", 
                    boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                    backgroundColor: THEME_COLORS.textDarkest,
                    color: THEME_COLORS.bgLight
                  }}
                />
                <Bar 
                  dataKey={isAccountant ? "revenue" : (isProductionManager || isDeliveryManager) ? "leads" : "leads"} 
                  fill={isAccountant ? THEME_COLORS.success : isProductionManager ? THEME_COLORS.warning : isDeliveryManager ? THEME_COLORS.primary : THEME_COLORS.secondary} 
                  radius={[6, 6, 0, 0]}
                  barSize={30}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Lifetime Projects GST Analysis Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
              <Layers className="text-primary-500" size={20} />
              Lifetime Projects GST Valuation Overview
            </h2>
            <p className="text-sm font-medium text-slate-500 mt-1">
              Cumulative pre-tax vs post-tax metrics and input tax credit (ITC) analysis across all lifetime completed projects.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100/50 dark:border-emerald-500/20">
            <TrendingUp size={14} className="text-emerald-600 dark:text-emerald-400" />
            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
              {formatValue(ltProfitNoGst, true)} Lifetime Yield
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Financial Breakdown Cards Stack */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Financial Comparison</h3>
            
            {/* Revenue card */}
            <div className="bg-slate-50/50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 flex justify-between items-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Lifetime Revenue</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{formatValue(ltRevNoGst, true)}</span>
                  <span className="text-xs text-slate-400">Pre-Tax</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-primary-50 text-primary-700 dark:bg-primary-950/30 dark:text-primary-400 border border-primary-200/30">
                  {formatValue(ltRevWithGst, true)} Post-Tax
                </span>
                <p className="text-[9px] font-semibold text-slate-400 mt-1">+{formatValue(ltRevGst, true)} GST</p>
              </div>
            </div>

            {/* Expenses card */}
            <div className="bg-slate-50/50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 flex justify-between items-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Lifetime Expenses</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{formatValue(ltCostNoGst, true)}</span>
                  <span className="text-xs text-slate-400">Pre-Tax</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-secondary-50 text-secondary-700 dark:bg-secondary-950/30 dark:text-secondary-400 border border-secondary-200/30">
                  {formatValue(ltCostWithGst, true)} Post-Tax
                </span>
                <p className="text-[9px] font-semibold text-slate-400 mt-1">+{formatValue(ltCostGst, true)} GST</p>
              </div>
            </div>

            {/* Profit Margin card */}
            <div className="bg-slate-50/50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 flex justify-between items-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Cumulative Net Yield</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">{formatValue(ltProfitNoGst, true)}</span>
                  <span className="text-xs text-slate-400">Pre-Tax</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200/30">
                  {formatValue(ltProfitWithGst, true)} Post-Tax
                </span>
                <p className="text-[9px] font-semibold text-slate-400 mt-1">ITC Neutralized</p>
              </div>
            </div>
          </div>

          {/* Tax flow intelligence */}
          <div className="bg-primary-500/[0.02] dark:bg-primary-950/5 p-5 rounded-2xl border border-primary-500/10 dark:border-primary-900/30 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-primary-500 flex items-center gap-1.5 mb-4">
                <Coins size={14} /> Tax Intelligence & ITC Offset
              </h3>
              
              <div className="space-y-3.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Total GST Collected</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{formatValue(ltRevGst, true)}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">GST Paid on Costs (ITC)</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{formatValue(ltCostGst, true)}</span>
                </div>
                
                <div className="border-t border-primary-500/10 dark:border-primary-900/30 pt-3 flex justify-between items-center text-sm font-bold">
                  <span className="text-slate-700 dark:text-slate-300">Net GST Payable</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400">
                    +{formatValue(ltNetGstPayable, true)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
              By utilizing the <span className="font-bold text-slate-700 dark:text-slate-300">Input Tax Credit (ITC)</span>, the company offsets GST paid on vendor purchases ({formatValue(ltCostGst, true)}) against GST collected on sales ({formatValue(ltRevGst, true)}), optimizing net tax outflows.
            </div>
          </div>

          {/* Chart column */}
          <div className="h-[260px] bg-slate-50/50 dark:bg-slate-950/20 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={lifetimeGstChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={THEME_COLORS.borderLight || "#e2e8f0"} className="dark:stroke-slate-800/60" />
                <XAxis dataKey="name" stroke={THEME_COLORS.textLight || "#94a3b8"} fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke={THEME_COLORS.textLight || "#94a3b8"} fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v/100000).toFixed(0)}L`} />
                <Tooltip formatter={(v) => formatValue(v as number, true)} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="Without GST" fill={THEME_COLORS.secondary} radius={[4, 4, 0, 0]} barSize={28} />
                <Bar dataKey="With GST" fill={THEME_COLORS.primary} radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>

      {/* Bottom Grid: Activity & Alerts / Specialized Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {isProductionManager ? (
          <>
            {/* Live Production Jobs */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">Live Production Jobs</h3>
                <button className="text-primary-600 dark:text-primary-400 text-sm font-semibold hover:underline">View All Jobs</button>
              </div>
              <div className="divide-y divide-slate-50 dark:divide-slate-800/50">
                {activeProductionJobs.map((job, i) => (
                  <div key={i} className="p-5 flex items-center gap-6 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <div className="h-10 w-10 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
                      <Hammer size={20} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{job.product}</span>
                        <span className="text-[10px] font-mono text-slate-400 uppercase">{job.id}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-primary-500 rounded-full" style={{ width: `${job.progress}%` }} />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500">{job.progress}%</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{job.stage}</p>
                      <span className={cn(
                        "text-[10px] font-extrabold uppercase",
                        job.status === "At Risk" ? "text-danger-600" : "text-success-600"
                      )}>{job.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Work Order Pipeline */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">Work Order Pipeline</h3>
              </div>
              <div className="p-6 space-y-6">
                {[
                  { stage: "Fabrication", count: 12, color: "primary" },
                  { stage: "Welding", count: 8, color: "secondary" },
                  { stage: "Quality Check", count: 4, color: "success" },
                  { stage: "Painting", count: 6, color: "warning" },
                ].map((stage, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-500 uppercase tracking-widest">{stage.stage}</span>
                      <span className="text-slate-900 dark:text-slate-100">{stage.count} Orders</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className={cn(
                        "h-full rounded-full",
                        stage.color === "blue" && "bg-primary-500",
                        stage.color === "indigo" && "bg-secondary-500",
                        stage.color === "emerald" && "bg-success-500",
                        stage.color === "amber" && "bg-warning-500",
                      )} style={{ width: `${(stage.count / 30) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : isDeliveryManager ? (
          <>
            {/* Active Dispatches */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">Active Dispatches</h3>
                <button className="text-primary-600 dark:text-primary-400 text-sm font-semibold hover:underline">Track Map</button>
              </div>
              <div className="divide-y divide-slate-50 dark:divide-slate-800/50">
                {activeDispatches.map((dispatch, i) => (
                  <div key={i} className="p-5 flex items-center gap-6 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <div className="h-10 w-10 rounded-xl bg-warning-50 dark:bg-warning-900/20 text-warning-600 dark:text-warning-400 flex items-center justify-center shrink-0">
                      <Truck size={20} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{dispatch.client}</span>
                        <span className="text-[10px] font-mono text-slate-400 uppercase">{dispatch.id}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin size={12} />
                        {dispatch.destination}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{dispatch.status}</p>
                      <span className="text-[10px] text-slate-400 font-medium">Est: {dispatch.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Proof of Delivery Uploads */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-primary-50/50 dark:bg-primary-950/20">
                <h3 className="font-bold text-primary-900 dark:text-primary-100 flex items-center gap-2">
                  <ImageIcon size={18} className="text-primary-600" />
                  Recent Proofs
                </h3>
              </div>
              <div className="flex-1 p-4 space-y-4">
                {[
                  { order: "DL-098", client: "Adani Group", time: "2h ago", img: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=100&h=100&q=80" },
                  { order: "DL-099", client: "JSW Steel", time: "5h ago", img: "https://images.unsplash.com/photo-1566576721346-d4a3b4eaad5b?auto=format&fit=crop&w=100&h=100&q=80" },
                ].map((proof, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                    <img src={proof.img} className="h-10 w-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700" alt="Proof" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{proof.client}</p>
                      <p className="text-[10px] text-slate-500">{proof.order} • {proof.time}</p>
                    </div>
                    <div className="h-6 w-6 rounded-full bg-success-50 text-success-600 flex items-center justify-center">
                      <CheckCircle size={14} />
                    </div>
                  </div>
                ))}
                <button className="w-full py-3 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-slate-400 hover:text-primary-600 hover:border-primary-200 transition-all text-xs font-bold flex items-center justify-center gap-2">
                  <Plus size={14} />
                  Upload New POD
                </button>
              </div>
            </div>
          </>
        ) : isStoreManager ? (
          <>
            {/* Stock Management Section */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">Low Stock Management</h3>
                <button className="text-primary-600 dark:text-primary-400 text-sm font-semibold hover:underline">Full Inventory</button>
              </div>
              <div className="divide-y divide-slate-50 dark:divide-slate-800/50">
                {activeStockItems.map((item, i) => (
                  <div key={i} className="p-5 flex items-center gap-6 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <div className={cn(
                      "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
                      item.status === "Critical" ? "bg-danger-50 dark:bg-danger-900/20 text-danger-600 dark:text-danger-400" : "bg-warning-50 dark:bg-warning-900/20 text-warning-600 dark:text-warning-400"
                    )}>
                      <Package size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{item.name}</span>
                        <span className="text-[10px] font-mono text-slate-400 uppercase ml-2">{item.id}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest">{item.category}</div>
                        <div className="text-[10px] font-bold text-slate-900 dark:text-slate-100">
                          Current: <span className={cn(item.status === "Critical" ? "text-danger-600" : "text-warning-600")}>{item.stock}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Button size="sm" variant="outline" className="h-8 text-[10px] font-bold uppercase tracking-wider gap-1.5 border-slate-200 dark:border-slate-700">
                        <Plus size={12} />
                        Restock
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Inventory Actions */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">Store Operations</h3>
              </div>
              <div className="p-4 space-y-3">
                {[
                  { label: "New Stock Entry", icon: Plus, color: "primary" },
                  { label: "Material Requisition", icon: FileText, color: "secondary" },
                  { label: "Stock Adjustment", icon: Layers, color: "warning" },
                  { label: "Inventory Audit", icon: ClipboardList, color: "success" },
                ].map((action, i) => (
                  <button key={i} className="w-full p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-primary-200 dark:hover:border-primary-900 hover:bg-primary-50/50 dark:hover:bg-primary-950/20 transition-all flex items-center gap-3 group text-left">
                    <div className={cn(
                      "h-8 w-8 rounded-lg flex items-center justify-center",
                      action.color === "blue" && "bg-primary-50 text-primary-600",
                      action.color === "indigo" && "bg-secondary-50 text-secondary-600",
                      action.color === "amber" && "bg-warning-50 text-warning-600",
                      action.color === "emerald" && "bg-success-50 text-success-600",
                    )}>
                      <action.icon size={16} />
                    </div>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 group-hover:text-primary-700 dark:group-hover:text-primary-400">{action.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Recent Activities */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">Recent Activities</h3>
                <button className="text-primary-600 dark:text-primary-400 text-sm font-semibold hover:underline">View All</button>
              </div>
              <div className="divide-y divide-slate-50 dark:divide-slate-800/50">
                {recentActivities.map((activity, i) => (
                  <div key={i} className="p-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <div className={cn(
                      "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
                      activity.color === "blue" && "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400",
                      activity.color === "orange" && "bg-warning-50 dark:bg-warning-900/20 text-warning-600 dark:text-warning-400",
                      activity.color === "emerald" && "bg-success-50 dark:bg-success-900/20 text-success-600 dark:text-success-400",
                      activity.color === "indigo" && "bg-secondary-50 dark:bg-secondary-900/20 text-secondary-600 dark:text-secondary-400",
                    )}>
                      {React.createElement(activity.icon as any, { size: 18 })}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        <span className="font-bold text-slate-900 dark:text-slate-100">{activity.user}</span> {activity.action}{" "}
                        <span className="font-semibold text-primary-600 dark:text-primary-400">{activity.target}</span>
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Critical Alerts */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-danger-50/50 dark:bg-danger-950/20">
                <h3 className="font-bold text-danger-900 dark:text-danger-100 flex items-center gap-2">
                  <AlertCircle size={18} className="text-danger-600" />
                  Critical Alerts
                </h3>
              </div>
              <div className="flex-1 p-4 space-y-3">
                {[
                  { title: "Low Stock: MS Plate 12mm", desc: "Only 150kg remaining in main store.", priority: "High" },
                  { title: "Delayed Job: WO-492", desc: "Production Stage 2 delayed by 4 hours.", priority: "Medium" },
                  { title: "Payment Overdue: Tata Projects", desc: "₹4,20,000 pending since 12 days.", priority: "High" },
                ].map((alert, i) => (
                  <div key={i} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-200 dark:hover:border-slate-700 transition-all cursor-pointer group">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-primary-600 transition-colors">{alert.title}</h4>
                      <span className={cn(
                        "text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded",
                        alert.priority === "High" ? "bg-danger-100 dark:bg-danger-900/40 text-danger-700 dark:text-danger-400" : "bg-warning-100 dark:bg-warning-900/40 text-warning-700 dark:text-warning-400"
                      )}>
                        {alert.priority}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{alert.desc}</p>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
                <button className="text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors">
                  Manage All Notifications
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

