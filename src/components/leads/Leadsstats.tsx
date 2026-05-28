import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  IndianRupee,
  User,
  Calendar,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Lead } from "@/mock/leads";
import { useCRMStore } from "@/store/crmStore";

interface LeadsStatsProps {
  mappedLeads: Lead[];
}

export const LeadsStats = ({ mappedLeads }: LeadsStatsProps) => {
  const { quotations } = useCRMStore();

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

  const stats = useMemo(() => {
    const totalValue = mappedLeads.reduce(
      (sum, lead) => sum + getLeadDisplayValue(lead),
      0,
    );
    const activeLeads = mappedLeads.filter(
      (l) => l.status !== "WON" && l.status !== "LOST",
    ).length;
    const wonValue = mappedLeads
      .filter((l) => l.status === "WON")
      .reduce((sum, l) => sum + getLeadDisplayValue(l), 0);
    const wonCount = mappedLeads.filter((l) => l.status === "WON").length;
    const lostCount = mappedLeads.filter((l) => l.status === "LOST").length;
    const closedCount = wonCount + lostCount;
    const conversionRate = closedCount > 0 ? (wonCount / closedCount) * 100 : 0;
    
    const activeFollowUps = mappedLeads
      .filter((l) => l.status !== "WON" && l.status !== "LOST")
      .reduce(
        (sum, l) =>
          sum +
          (l.followUps ?? []).filter((f) => f.status === "Pending").length,
        0,
      );

    const newCount = mappedLeads.filter((l) => l.status === "NEW").length;
    const contactedCount = mappedLeads.filter((l) => l.status === "CONTACTED").length;

    // Follow-ups breakdown
    const todaysFollowUps = mappedLeads
      .filter((l) => l.status !== "WON" && l.status !== "LOST")
      .reduce(
        (sum, l) =>
          sum +
          (l.followUps ?? []).filter((f) => {
            const todayStr = new Date().toISOString().split("T")[0];
            return f.dateTime.startsWith(todayStr);
          }).length,
        0,
      );

    const avgLeadValue = mappedLeads.length > 0 ? totalValue / mappedLeads.length : 0;
    const avgWonValue = wonCount > 0 ? wonValue / wonCount : 0;

    return {
      totalValue,
      activeLeads,
      wonValue,
      wonCount,
      lostCount,
      avgLeadValue,
      avgWonValue,
      newCount,
      contactedCount,
      conversionRate,
      activeFollowUps,
      todaysFollowUps,
    };
  }, [mappedLeads, quotations]);

  const formatCurrency = (amount: number) => {
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)}Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)}L`;
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}k`;
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  const getFontSizeClass = (value: string | number) => {
    const len = String(value).length;
    if (len > 14) return "text-sm sm:text-base md:text-[10px] lg:text-sm xl:text-base font-black font-mono text-slate-900 dark:text-slate-50";
    if (len > 11) return "text-base sm:text-lg md:text-xs lg:text-base xl:text-lg font-black font-mono text-slate-900 dark:text-slate-50";
    if (len > 8) return "text-lg sm:text-xl md:text-sm lg:text-lg xl:text-xl font-black font-mono text-slate-900 dark:text-slate-50";
    return "text-xl sm:text-2xl md:text-base lg:text-xl xl:text-2xl font-black font-mono text-slate-900 dark:text-slate-50";
  };

  const statItems = [
    {
      label: "Pipeline Value",
      value: formatCurrency(stats.totalValue),
      rawValue: stats.totalValue,
      isCurrency: true,
      sub: "Across all stages",
      icon: IndianRupee,
      color: "text-primary-600 dark:text-primary-400",
      bg: "bg-primary-50 dark:bg-primary-950/30",
    },
    {
      label: "Active Leads",
      value: stats.activeLeads,
      rawValue: stats.activeLeads,
      isCurrency: false,
      sub: "Excluding won/lost",
      icon: User,
      color: "text-warning-600 dark:text-warning-400",
      bg: "bg-warning-50 dark:bg-warning-950/30",
    },
    {
      label: "Active Follow-Ups",
      value: stats.activeFollowUps,
      rawValue: stats.activeFollowUps,
      isCurrency: false,
      sub: "Pending across pipeline",
      icon: Calendar,
      color: "text-warning-600 dark:text-warning-400",
      bg: "bg-warning-50 dark:bg-warning-950/30",
    },
    {
      label: "Won",
      value: formatCurrency(stats.wonValue),
      rawValue: stats.wonValue,
      isCurrency: true,
      sub: "Successfully converted",
      icon: CheckCircle2,
      color: "text-success-600 dark:text-success-400",
      bg: "bg-success-50 dark:bg-success-950/30",
    },
    {
      label: "Conv. Rate",
      value: `${stats.conversionRate.toFixed(1)}%`,
      rawValue: null,
      isCurrency: false,
      sub: "Lead to Won ratio",
      icon: ArrowRight,
      color: "text-purple-600 dark:text-purple-400",
      bg: "bg-purple-50 dark:bg-purple-950/30",
    },
  ];

  const getDetailBlock = (label: string) => {
    switch (label) {
      case "Pipeline Value":
        return (
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
            <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-bold gap-2">
              <span className="shrink-0">Total Leads</span>
              <span className="font-mono text-slate-700 dark:text-slate-300 truncate text-right">{mappedLeads.length}</span>
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-bold gap-2">
              <span className="shrink-0">Avg Value</span>
              <span 
                className="font-mono text-slate-700 dark:text-slate-300 truncate max-w-[65%] text-right"
                title={formatCurrency(stats.avgLeadValue)}
              >
                {formatCurrency(stats.avgLeadValue)}
              </span>
            </div>
          </div>
        );
      case "Active Leads":
        return (
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
            <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-bold gap-2">
              <span className="shrink-0">New</span>
              <span className="font-mono text-primary-600 dark:text-primary-400 truncate text-right">{stats.newCount}</span>
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-bold gap-2">
              <span className="shrink-0">Contacted</span>
              <span className="font-mono text-warning-600 dark:text-warning-400 truncate text-right">{stats.contactedCount}</span>
            </div>
          </div>
        );
      case "Active Follow-Ups":
        return (
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
            <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-bold gap-2">
              <span className="shrink-0">Due Today</span>
              <span className="font-mono text-warning-600 dark:text-warning-400 truncate text-right">{stats.todaysFollowUps}</span>
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-bold gap-2">
              <span className="shrink-0">Total Pending</span>
              <span className="font-mono text-slate-700 dark:text-slate-300 truncate text-right">{stats.activeFollowUps}</span>
            </div>
          </div>
        );
      case "Won":
        return (
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
            <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-bold gap-2">
              <span className="shrink-0">Converted Deals</span>
              <span className="font-mono text-success-600 dark:text-success-400 truncate text-right">{stats.wonCount}</span>
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-bold gap-2">
              <span className="shrink-0">Avg Deal Size</span>
              <span 
                className="font-mono text-slate-700 dark:text-slate-300 truncate max-w-[65%] text-right"
                title={formatCurrency(stats.avgWonValue)}
              >
                {formatCurrency(stats.avgWonValue)}
              </span>
            </div>
          </div>
        );
      case "Conv. Rate":
        return (
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
            <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-bold gap-2">
              <span className="shrink-0">Won</span>
              <span className="font-mono text-success-600 dark:text-success-400 truncate text-right">{stats.wonCount}</span>
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-bold gap-2">
              <span className="shrink-0">Lost</span>
              <span className="font-mono text-danger-600 dark:text-danger-400 truncate text-right">{stats.lostCount}</span>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
      {statItems.map((stat, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-primary-500/20 dark:hover:border-primary-500/20 transition-all duration-300 group overflow-hidden"
        >
          <div className="flex items-center justify-between mb-4">
            <div className={cn("p-3 rounded-2xl", stat.bg)}>
              <stat.icon size={22} className={stat.color} />
            </div>
            <div className="h-2 w-2 rounded-full bg-slate-200 dark:bg-slate-800 group-hover:bg-primary-400 transition-colors" />
          </div>
          <p className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest truncate" title={stat.label}>
            {stat.label}
          </p>
          <h3 
            className={cn("mt-1 truncate transition-all duration-300", getFontSizeClass(stat.value))}
            title={String(stat.value)}
          >
            {stat.value}
          </h3>
          {stat.isCurrency && typeof stat.rawValue === "number" && (
            <p className="text-[10px] font-bold font-mono text-slate-400 dark:text-slate-500 truncate mt-0.5" title={`Exact: ₹${stat.rawValue.toLocaleString("en-IN")}`}>
              ₹{stat.rawValue.toLocaleString("en-IN")}
            </p>
          )}
          {getDetailBlock(stat.label)}
        </motion.div>
      ))}
    </div>
  );
};
