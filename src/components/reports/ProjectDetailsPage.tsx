// src/components/reports/ProjectDetailsPage.tsx
"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  User,
  Scale,
  DollarSign,
  Truck,
} from "lucide-react";

interface Project {
  id: string;
  name: string;
  budget: number;
  invested: number;
  purchaseCost: number;
  materialCost: number;
  sellingPrice: number;
  costPrice: number;
  clientName: string;
  startDate: string;
  transportCost: number;
  labourCost: number;
  miscCost: number;
}

interface DetailsProps {
  project: Project;
  onBack: () => void;
}

const fmtINR = (v: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v);

export default function ProjectDetailsPage({ project, onBack }: DetailsProps) {
  // Tax computations
  const revGst = Math.round(project.sellingPrice * 0.18);
  const expGst = Math.round(project.costPrice * 0.18);
  const netGstPayable = revGst - expGst;
  const netProfit =
    project.sellingPrice + revGst - (project.costPrice + expGst);

  return (
    <section className="space-y-6 rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.03)] border border-slate-100 dark:border-slate-800">
      {/* Navigation & Header */}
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
            Back to Dashboard
          </button>
          <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
            {project.name}
          </h2>
        </div>
      </div>

      {/* Meta Profile Section */}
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
              Total Project Budget
            </p>
            <p className="text-sm font-black text-slate-800 dark:text-slate-200">
              {fmtINR(project.budget)}
            </p>
          </div>
        </div>
      </div>

      {/* Two-Column Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section 1: Core Financial Evaluation */}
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
                  Contract Selling Price (Pre-Tax)
                </td>
                <td className="p-3 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                  {fmtINR(project.sellingPrice)}
                </td>
              </tr>
              <tr className="hover:bg-slate-50/30">
                <td className="p-3 font-medium text-slate-500">
                  Base Cost Price Valuation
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
            </tbody>
          </table>
        </div>

        {/* Section 2: Operational and Logistical Costs */}
        <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-950 px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <Truck className="text-amber-500" size={16} />
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
              2. Operational & Freight Cost Sinks
            </h3>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr className="hover:bg-slate-50/30">
                <td className="p-3 font-medium text-slate-500">
                  Freight & Logistical Transport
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
                <td className="p-3 text-slate-600">Total Auxiliary Overhead</td>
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

      {/* Tax Intelligence Ledger & Final Bottom-Line Yield */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
        {/* GST Audit Ledger */}
        <div className="lg:col-span-2 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-950 px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <Scale className="text-purple-500" size={16} />
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
              3. statutory GST Breakdown & Input Credits
            </h3>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr className="hover:bg-slate-50/30">
                <td className="p-3 font-medium text-slate-500">
                  Output Liability (Collected from Client @18%)
                </td>
                <td className="p-3 text-right font-mono text-slate-800 dark:text-slate-200">
                  +{fmtINR(revGst)}
                </td>
              </tr>
              <tr className="hover:bg-slate-50/30">
                <td className="p-3 font-medium text-slate-500">
                  Input Tax Credit (ITC Offset on Costs @18%)
                </td>
                <td className="p-3 text-right font-mono text-slate-800 dark:text-slate-200">
                  -{fmtINR(expGst)}
                </td>
              </tr>
              <tr className="bg-amber-500/[0.02] font-bold">
                <td className="p-3 text-slate-700 dark:text-slate-300">
                  Net Fiscal Tax Due Payable
                </td>
                <td className="p-3 text-right font-mono text-amber-600 dark:text-amber-400">
                  {fmtINR(netGstPayable)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Summary Net Profit Yield Display */}
        <div className="bg-emerald-500/[0.03] dark:bg-emerald-950/10 rounded-2xl p-5 border border-emerald-500/10 flex flex-col justify-between">
          <div className="space-y-1">
            <h4 className="text-xs font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">
              4. Corporate Yield
            </h4>
            <p className="text-xs text-slate-400 font-medium">
              Final structural net cash adjustments after tax liability
              clearings.
            </p>
          </div>
          <div className="pt-6 lg:pt-0">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
              Net Realised Margin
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
