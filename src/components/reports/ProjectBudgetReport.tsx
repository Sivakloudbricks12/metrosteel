"use client";

import React, { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  Layers,
  Eye,
  ArrowLeft,
  Briefcase,
  Calendar,
  User,
  Scale,
  DollarSign,
  Truck,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

/** Expanded project data model structure */
interface Project {
  id: string;
  name: string;
  budget: number; // total budget allocated (INR)
  invested: number; // amount already spent (INR)
  purchaseCost: number; // core capital equipment cost price (INR)
  materialCost: number; // raw building materials cost price (INR)
  sellingPrice: number; // Project Contract Selling Price (INR)
  costPrice: number; // Project Total Cost Price (INR)
  clientName: string; // Client metadata
  startDate: string; // Commencement date marker
  transportCost: number; // Logistical/Freight costs
  labourCost: number; // On-site personnel allocation
  miscCost: number; // Miscellaneous reserve overheads
  wastage: number; // Additional material wastage/scrap loss overheads (INR)
}

const dummyProjects: Project[] = [
  {
    id: "p1",
    name: "Metro Plant Expansion",
    budget: 5_000_000,
    invested: 3_200_000,
    purchaseCost: 1_800_000,
    materialCost: 900_000,
    sellingPrice: 5_500_000,
    costPrice: 4_100_000,
    clientName: "Metro Infra Corp",
    startDate: "2026-02-15",
    transportCost: 150_000,
    labourCost: 800_000,
    miscCost: 450_000,
    wastage: 120_000,
  },
  {
    id: "p2",
    name: "New Pipe Line",
    budget: 2_500_000,
    invested: 1_100_000,
    purchaseCost: 600_000,
    materialCost: 350_000,
    sellingPrice: 2_300_000,
    costPrice: 2_450_000,
    clientName: "Apex Utilities Ltd",
    startDate: "2026-04-01",
    transportCost: 90_000,
    labourCost: 300_000,
    miscCost: 110_000,
    wastage: 45_000,
  },
  {
    id: "p3",
    name: "Factory Automation",
    budget: 3_800_000,
    invested: 2_700_000,
    purchaseCost: 1_500_000,
    materialCost: 700_000,
    sellingPrice: 4_200_000,
    costPrice: 3_700_000,
    clientName: "Global Manufacturing Inc",
    startDate: "2025-11-10",
    transportCost: 200_000,
    labourCost: 600_000,
    miscCost: 200_000,
    wastage: 80_000,
  },
];

const fmtINR = (v: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v);

export default function ProjectBudgetReport() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Search, Filter, & Pagination States
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "profit" | "loss"
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Global summary values (Calculated over all data points)
  const { totalSelling, totalCost, totalNet, totalWastage } = useMemo(() => {
    return dummyProjects.reduce(
      (acc, p) => {
        acc.totalSelling += p.sellingPrice;
        acc.totalCost += p.costPrice;
        acc.totalWastage += p.wastage;
        acc.totalNet += p.sellingPrice - p.costPrice - p.wastage;
        return acc;
      },
      { totalSelling: 0, totalCost: 0, totalNet: 0, totalWastage: 0 },
    );
  }, []);

  const isOverallProfit = totalNet >= 0;

  // Processed Data Matrix (Filtering & Searching)
  const filteredProjects = useMemo(() => {
    return dummyProjects.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.clientName.toLowerCase().includes(searchQuery.toLowerCase());

      const profitNoGst = p.sellingPrice - p.costPrice - p.wastage;
      if (statusFilter === "profit") return matchesSearch && profitNoGst >= 0;
      if (statusFilter === "loss") return matchesSearch && profitNoGst < 0;

      return matchesSearch;
    });
  }, [searchQuery, statusFilter]);

  // Pagination Segmenting Logic
  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredProjects.length / itemsPerPage));
  }, [filteredProjects.length, itemsPerPage]);

  const paginatedProjects = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredProjects.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProjects, currentPage, itemsPerPage]);

  // Reset pagination indexes on filtering alterations
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, itemsPerPage]);

  if (selectedProject) {
    return (
      <ProjectDetailsPage
        project={selectedProject}
        onBack={() => setSelectedProject(null)}
      />
    );
  }

  return (
    <section className="space-y-6 rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.03)] border border-slate-100 dark:border-slate-800">
      <div>
        <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
          <Layers className="text-blue-500" size={22} />
          Project Profitability Dashboard
        </h2>
        <p className="text-sm font-medium text-slate-500 mt-1">
          Track Selling Price, Cost Price, tax thresholds, and net yields.
        </p>
      </div>

      {/* Aggregate Financial Metrics Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-inner">
        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Total Selling Value (Revenue)
          </span>
          <h4 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            {fmtINR(totalSelling)}
          </h4>
        </div>
        <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-slate-800/80 sm:pl-4 pt-3 sm:pt-0">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Total Cost Value (Expenses)
          </span>
          <h4 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            {fmtINR(totalCost)}
          </h4>
        </div>
        <div className="space-y-1 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800/80 lg:pl-4 pt-3 lg:pt-0">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Total Wastage Loss
          </span>
          <h4 className="text-xl font-black text-rose-600 dark:text-rose-400 tracking-tight">
            {fmtINR(totalWastage)}
          </h4>
        </div>
        <div className="space-y-1 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800/80 lg:pl-4 pt-3 lg:pt-0">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Overall Net Yield
          </span>
          <h4
            className={cn(
              "text-xl font-black tracking-tight",
              isOverallProfit
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400",
            )}
          >
            {isOverallProfit ? "+" : "-"}
            {fmtINR(Math.abs(totalNet))}
          </h4>
        </div>
      </div>

      {/* Management & Filter controls bar */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-center bg-white dark:bg-slate-900 pt-2">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            size={16}
          />
          <input
            type="text"
            placeholder="Search project or client..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="text-slate-400 hidden sm:block" size={16} />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-44 h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-bold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
          >
            <option value="all">All Margins</option>
            <option value="profit">Profit Only</option>
            <option value="loss">Loss Only</option>
          </select>
        </div>
      </div>

      {/* Main Tabular Interface Area */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-black uppercase tracking-wider text-slate-400">
              <th className="p-4">Project</th>
              <th className="p-4 text-right">SP (Pre-Tax)</th>
              <th className="p-4 text-right">CP (Pre-Tax)</th>
              <th className="p-4 text-right">Wastage Loss</th>
              <th className="p-4 text-right">Profit / Loss</th>
              <th className="p-4 text-right">Est. GST (18%)</th>
              <th className="p-4 text-right">Net Profit (Post-Tax)</th>
              <th className="p-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
            {paginatedProjects.length > 0 ? (
              paginatedProjects.map((p) => {
                const profitNoGst = p.sellingPrice - p.costPrice - p.wastage;
                const isProfit = profitNoGst >= 0;

                const revGst = Math.round(p.sellingPrice * 0.18);
                const expGst = Math.round(p.costPrice * 0.18);
                const netGstPayable = revGst - expGst;

                const postTaxProfit =
                  p.sellingPrice + revGst - (p.costPrice + expGst + p.wastage);

                return (
                  <tr
                    key={p.id}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors"
                  >
                    <td className="p-4 max-w-[220px]">
                      <p className="font-bold text-slate-900 dark:text-slate-100 truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-slate-400 font-medium mt-0.5 truncate">
                        {p.clientName}
                      </p>
                    </td>
                    <td className="p-4 text-right font-mono text-slate-600 dark:text-slate-300">
                      {fmtINR(p.sellingPrice)}
                    </td>
                    <td className="p-4 text-right font-mono text-slate-600 dark:text-slate-300">
                      {fmtINR(p.costPrice)}
                    </td>
                    <td className="p-4 text-right font-mono text-rose-600 dark:text-rose-400 font-bold">
                      {fmtINR(p.wastage)}
                    </td>
                    <td
                      className={cn(
                        "p-4 text-right font-mono font-bold",
                        isProfit
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400",
                      )}
                    >
                      {isProfit ? "+" : ""}
                      {fmtINR(profitNoGst)}
                    </td>
                    <td className="p-4 text-right font-mono text-slate-500">
                      {fmtINR(netGstPayable)}
                    </td>
                    <td
                      className={cn(
                        "p-4 text-right font-mono font-extrabold",
                        postTaxProfit >= 0
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-rose-700 dark:text-rose-400",
                      )}
                    >
                      {fmtINR(postTaxProfit)}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => setSelectedProject(p)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950/40 dark:hover:text-blue-400 transition-all border border-transparent hover:border-blue-200 dark:hover:border-blue-900/50"
                      >
                        <Eye size={14} />
                        View
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={8}
                  className="p-8 text-center text-sm font-medium text-slate-400"
                >
                  No matching projects found. Check filter parameters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── FOOTER PAGINATION PANEL (Reordered Options Layout) ── */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800/60 pt-4 text-sm font-semibold text-slate-500">
        {/* Row count overview metadata */}
        <span>
          Showing{" "}
          {filteredProjects.length === 0
            ? 0
            : (currentPage - 1) * itemsPerPage + 1}{" "}
          to {Math.min(currentPage * itemsPerPage, filteredProjects.length)} of{" "}
          {filteredProjects.length} rows
        </span>

        {/* Dynamic Controls Action Core */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto justify-end">
          {/* Items Per Page Selector (Placed explicitly BEFORE page buttons) */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 uppercase tracking-wider">
              Show:
            </span>
            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="h-9 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
            >
              <option value={2}>2 rows</option>
              <option value={5}>5 rows</option>
              <option value={10}>10 rows</option>
              <option value={20}>20 rows</option>
            </select>
          </div>

          {/* Page Action Trigger Buttons Block */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-slate-800 dark:text-slate-200 px-1 font-bold text-xs">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Isolated Detail Breakdown Page View Component */
interface DetailsProps {
  project: Project;
  onBack: () => void;
}

function ProjectDetailsPage({ project, onBack }: DetailsProps) {
  const revGst = Math.round(project.sellingPrice * 0.18);
  const expGst = Math.round(project.costPrice * 0.18);
  const netGstPayable = revGst - expGst;
  const netProfit =
    project.sellingPrice + revGst - (project.costPrice + expGst + project.wastage);

  return (
    <section className="space-y-6 rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.03)] border border-slate-100 dark:border-slate-800 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-2">
          <button
            onClick={onBack}
            className="group inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            <ArrowLeft
              size={14}
              className="transition-transform group-hover:-translate-x-0.5"
            />
            Back to Project Overview
          </button>
          <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
            {project.name}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-500">
            <User size={18} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Client Identity
            </p>
            <p className="text-sm font-black text-slate-800 dark:text-slate-200">
              {project.clientName}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 sm:border-l border-slate-200 dark:border-slate-800 sm:pl-4">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500">
            <Calendar size={18} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Commencement Date
            </p>
            <p className="text-sm font-black text-slate-800 dark:text-slate-200">
              {project.startDate}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 sm:border-l border-slate-200 dark:border-slate-800 sm:pl-4">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
            <Briefcase size={18} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Allocated Core Budget
            </p>
            <p className="text-sm font-black text-slate-800 dark:text-slate-200">
              {fmtINR(project.budget)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-950 px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <DollarSign className="text-blue-500" size={16} />
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
              1. Core Price Matrix Breakdown
            </h3>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr className="hover:bg-slate-50/30">
                <td className="p-3 font-medium text-slate-500">
                  Contract Selling Price (Pre-Tax SP)
                </td>
                <td className="p-3 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                  {fmtINR(project.sellingPrice)}
                </td>
              </tr>
              <tr className="hover:bg-slate-50/30">
                <td className="p-3 font-medium text-slate-500">
                  Base Cost Price Valuation (Pre-Tax CP)
                </td>
                <td className="p-3 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                  {fmtINR(project.costPrice)}
                </td>
              </tr>
              <tr className="hover:bg-slate-50/30">
                <td className="p-3 font-medium text-slate-500">
                  Material Procurement Log
                </td>
                <td className="p-3 text-right font-mono text-slate-600 dark:text-slate-400">
                  {fmtINR(project.materialCost)}
                </td>
              </tr>
              <tr className="hover:bg-slate-50/30">
                <td className="p-3 font-medium text-slate-500">
                  Capital Purchases Account
                </td>
                <td className="p-3 text-right font-mono text-slate-600 dark:text-slate-400">
                  {fmtINR(project.purchaseCost)}
                </td>
              </tr>
              <tr className="hover:bg-slate-50/30">
                <td className="p-3 font-medium text-slate-500">
                  Material Wastage Loss (Scrap)
                </td>
                <td className="p-3 text-right font-mono font-bold text-rose-600 dark:text-rose-400">
                  -{fmtINR(project.wastage)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-950 px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <Truck className="text-amber-500" size={16} />
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
              2. Operational &amp; Logistic Sinks
            </h3>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr className="hover:bg-slate-50/30">
                <td className="p-3 font-medium text-slate-500">
                  Freight &amp; Logistical Transport
                </td>
                <td className="p-3 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                  {fmtINR(project.transportCost)}
                </td>
              </tr>
              <tr className="hover:bg-slate-50/30">
                <td className="p-3 font-medium text-slate-500">
                  On-Site Direct Labour Account
                </td>
                <td className="p-3 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                  {fmtINR(project.labourCost)}
                </td>
              </tr>
              <tr className="hover:bg-slate-50/30">
                <td className="p-3 font-medium text-slate-500">
                  Miscellaneous Unallocated Reserves
                </td>
                <td className="p-3 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                  {fmtINR(project.miscCost)}
                </td>
              </tr>
              <tr className="bg-slate-50/40 font-bold">
                <td className="p-3 text-slate-600">
                  Total Auxiliary Overheads
                </td>
                <td className="p-3 text-right font-mono text-slate-900 dark:text-white">
                  {fmtINR(
                    project.transportCost +
                      project.labourCost +
                      project.miscCost,
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
        <div className="lg:col-span-2 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-950 px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <Scale className="text-purple-500" size={16} />
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
              3. Statutory GST Ledger Tracking
            </h3>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr className="hover:bg-slate-50/30">
                <td className="p-3 font-medium text-slate-500">
                  Output Liability Ledger (Collected via Invoice @18%)
                </td>
                <td className="p-3 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                  +{fmtINR(revGst)}
                </td>
              </tr>
              <tr className="hover:bg-slate-50/30">
                <td className="p-3 font-medium text-slate-500">
                  Input Tax Credit (ITC Offset Claimable on Outflows @18%)
                </td>
                <td className="p-3 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                  -{fmtINR(expGst)}
                </td>
              </tr>
              <tr className="bg-amber-500/[0.02] font-bold">
                <td className="p-3 text-slate-700 dark:text-slate-300">
                  Net Estimated Tax Due Payable
                </td>
                <td className="p-3 text-right font-mono text-amber-600 dark:text-amber-400">
                  {fmtINR(netGstPayable)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="bg-emerald-500/[0.03] dark:bg-emerald-950/10 rounded-2xl p-5 border border-emerald-500/10 flex flex-col justify-between">
          <div className="space-y-1">
            <h4 className="text-xs font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">
              4. Corporate Yield Summary
            </h4>
            <p className="text-xs text-slate-400 font-medium">
              Final clear-cut structural profit adjustment after processing all
              combined tax offsets.
            </p>
          </div>
          <div className="pt-6 lg:pt-0">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
              Net Yield Margin
            </p>
            <p
              className={cn(
                "text-3xl font-black tracking-tight font-mono mt-1",
                netProfit >= 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400",
              )}
            >
              {netProfit >= 0 ? "+" : ""}
              {fmtINR(netProfit)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
