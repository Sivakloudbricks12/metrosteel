"use client";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  pageIndex: number;
  pageSize: number;
  totalRows: number;
  onPageChange: (pageIndex: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
  className?: string;
};

export function TablePagination({
  pageIndex,
  pageSize,
  totalRows,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20, 50],
  className,
}: Props) {
  const pageCount = Math.max(1, Math.ceil(totalRows / pageSize) || 1);
  const safeIndex = Math.min(pageIndex, pageCount - 1);
  const from = totalRows === 0 ? 0 : safeIndex * pageSize + 1;
  const to = Math.min((safeIndex + 1) * pageSize, totalRows);

  const canPrev = safeIndex > 0;
  const canNext = safeIndex < pageCount - 1;

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-3 px-2 py-1",
        className,
      )}
    >
      <div className="text-xs sm:text-sm text-slate-500 text-center sm:text-left">
        Showing <span className="font-semibold text-slate-700">{from}</span>–
        <span className="font-semibold text-slate-700">{to}</span> of{" "}
        <span className="font-semibold text-slate-700">{totalRows}</span>
      </div>

      <div className="flex flex-nowrap items-center justify-center sm:justify-end gap-1.5 sm:gap-2">
        {onPageSizeChange ? (
          <label className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-600 sm:mr-2">
            <span className="whitespace-nowrap hidden sm:inline">Rows</span>
            <select
              className="h-8 rounded-lg border border-slate-200 bg-white px-1.5 sm:px-2 text-xs sm:text-sm font-medium"
              value={pageSize}
              onChange={(e) => {
                onPageSizeChange(Number(e.target.value));
                onPageChange(0);
              }}
            >
              {pageSizeOptions.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-8 w-8 hidden sm:inline-flex"
          disabled={!canPrev}
          onClick={() => onPageChange(0)}
          aria-label="First page"
        >
          <ChevronsLeft size={16} />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-8 w-8"
          disabled={!canPrev}
          onClick={() => onPageChange(safeIndex - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </Button>
        <span className="text-xs sm:text-sm font-medium text-slate-700 mx-1 tabular-nums whitespace-nowrap">
          <span className="hidden sm:inline">Page </span>{safeIndex + 1} of {pageCount}
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-8 w-8"
          disabled={!canNext}
          onClick={() => onPageChange(safeIndex + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-8 w-8 hidden sm:inline-flex"
          disabled={!canNext}
          onClick={() => onPageChange(pageCount - 1)}
          aria-label="Last page"
        >
          <ChevronsRight size={16} />
        </Button>
      </div>
    </div>
  );
}
