"use client";
import { Search, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { type QuotationStatus } from "@/mock/quotations";
import { STATUS_META } from "@/components/quotations/Quotation constants";

interface QuotationToolbarProps {
  query: string;
  onQueryChange: (q: string) => void;
  filter: QuotationStatus | "ALL";
  onFilterChange: (f: QuotationStatus | "ALL") => void;
  onExport: () => void;
}

const STATUS_FILTERS = [
  "ALL",
  "DRAFT",
  "SENT",
  "VIEWED",
  "APPROVED",
  "REJECTED",
  "EXPIRED",
] as const;

export function QuotationToolbar({
  query,
  onQueryChange,
  filter,
  onFilterChange,
  onExport,
}: QuotationToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-3 rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <div className="relative min-w-[240px] flex-1 max-w-sm">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <Input
            placeholder="Search by ID, client or project..."
            className="h-12 rounded-xl border-slate-200 bg-slate-50/50 hover:bg-slate-50 pl-11 text-base transition-colors"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 scrollbar-hide">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => onFilterChange(s)}
              className={cn(
                "rounded-lg px-4 py-2 text-[13px] font-bold transition-all whitespace-nowrap",
                filter === s
                  ? "bg-slate-900 text-white shadow-md"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
              )}
            >
              {s === "ALL" ? "All Statuses" : STATUS_META[s].label}
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={onExport}
        className="inline-flex items-center gap-2 rounded-xl border border-primary-200 bg-primary-50/80 px-4 py-2.5 text-sm font-bold text-primary-700 hover:bg-primary-100 transition-colors shrink-0"
      >
        <Download size={16} />
        Bulk export (ZIP)
      </button>
    </div>
  );
}
