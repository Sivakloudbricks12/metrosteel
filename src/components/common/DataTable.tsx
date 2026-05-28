"use client";

import React from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  getFilteredRowModel,
  ColumnFiltersState,
  PaginationState,
  FilterFn,
} from "@tanstack/react-table";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { TablePagination } from "@/components/common/TablePagination";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  /** Single-column text filter (legacy) */
  searchKey?: string;
  /** Multi-field search (team name, lead, email, etc.) */
  searchKeys?: (keyof TData & string)[];
  pageSize?: number;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchKey,
  searchKeys,
  pageSize: defaultPageSize = 10,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = React.useState("");
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: defaultPageSize,
  });

  const useGlobalSearch = Boolean(searchKeys?.length);

  const multiFieldFilter = React.useCallback<FilterFn<TData>>(
    (row, _columnId, filterValue) => {
      if (!filterValue || !searchKeys?.length) return true;
      const q = String(filterValue).toLowerCase();
      return searchKeys.some((key) => {
        const val = row.getValue(key);
        if (val == null) return false;
        return String(val).toLowerCase().includes(q);
      });
    },
    [searchKeys],
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onPaginationChange: setPagination,
    onGlobalFilterChange: useGlobalSearch ? setGlobalFilter : undefined,
    globalFilterFn: useGlobalSearch ? multiFieldFilter : undefined,
    state: {
      sorting,
      columnFilters,
      pagination,
      ...(useGlobalSearch ? { globalFilter } : {}),
    },
  });

  const rows = table.getPaginationRowModel().rows;
  const filteredCount = table.getFilteredRowModel().rows.length;
  const pageCount = Math.max(1, Math.ceil(filteredCount / pagination.pageSize) || 1);
  const safePageIndex = Math.min(pagination.pageIndex, pageCount - 1);

  React.useEffect(() => {
    setPagination((p) => ({ ...p, pageSize: defaultPageSize }));
  }, [defaultPageSize]);

  React.useEffect(() => {
    setPagination((p) => ({ ...p, pageIndex: 0 }));
  }, [data, columnFilters, globalFilter]);

  React.useEffect(() => {
    if (pagination.pageIndex > pageCount - 1) {
      setPagination((p) => ({ ...p, pageIndex: Math.max(0, pageCount - 1) }));
    }
  }, [pageCount, pagination.pageIndex]);

  const searchPlaceholder = useGlobalSearch
    ? `Search ${searchKeys!.slice(0, 2).join(", ")}…`
    : searchKey
      ? `Search ${searchKey}...`
      : "";

  return (
    <div className="space-y-4">
      {useGlobalSearch || searchKey ? (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input
              placeholder={searchPlaceholder}
              value={
                useGlobalSearch
                  ? globalFilter
                  : ((table.getColumn(searchKey!)?.getFilterValue() as string) ?? "")
              }
              onChange={(event) => {
                const value = event.target.value;
                if (useGlobalSearch) {
                  setGlobalFilter(value);
                } else {
                  table.getColumn(searchKey!)?.setFilterValue(value);
                }
                table.setPageIndex(0);
              }}
              className="pl-10"
            />
          </div>
        </div>
      ) : null}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[11px] font-bold tracking-wider">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th key={header.id} className="px-6 py-4">
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.length ? (
                rows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-6 py-4 text-slate-600 dark:text-slate-300">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="h-24 text-center text-slate-500">
                    No results found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TablePagination
        pageIndex={safePageIndex}
        pageSize={pagination.pageSize}
        totalRows={filteredCount}
        onPageChange={(pageIndex) => table.setPageIndex(pageIndex)}
        onPageSizeChange={(pageSize) => table.setPageSize(pageSize)}
      />
    </div>
  );
}
