import { motion } from "framer-motion";
import {
  FileText,
  Calendar,
  Edit2,
  Trash2,
  FileCheck2,
  Search,
  Eye,
  Building2,
  User2,
} from "lucide-react";
import { type Quotation } from "@/mock/quotations";
import { StatusBadge } from "./StatusBadge";
import { TablePagination } from "@/components/common/TablePagination";
import { fmtINR } from "@/components/quotations/Formatters";

interface QuotationTableProps {
  quotations: Quotation[];
  totalCount: number;
  pageIndex: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onPreview: (q: Quotation) => void;
  onApprove: (q: Quotation) => void;
  onEdit: (q: Quotation) => void;
  onDelete: (q: Quotation) => void;
}

export function QuotationTable({
  quotations,
  totalCount,
  pageIndex,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onPreview,
  onApprove,
  onEdit,
  onDelete,
}: QuotationTableProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-white rounded-[24px] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50/80 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-left text-[11px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">
                Quotation Details
              </th>
              <th className="px-6 py-4 text-left text-[11px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">
                Client Info
              </th>
              <th className="px-6 py-4 text-right text-[11px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">
                Total Amount
              </th>
              <th className="px-6 py-4 text-center text-[11px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">
                Status
              </th>
              <th className="px-6 py-4 text-left text-[11px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">
                Quoted Date
              </th>
              <th className="px-6 py-4 text-left text-[11px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">
                Owner
              </th>
              <th className="px-6 py-4 text-right text-[11px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {quotations.map((q, i) => (
              <tr
                key={`${q.id}-${q.version}-${i}`}
                className="group transition-all duration-300 hover:bg-slate-50/80"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600 border border-primary-100/50 shrink-0">
                      <FileText size={20} strokeWidth={1.5} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-base">
                        {q.id}
                      </p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">
                        v{q.version}.0 ·{" "}
                        <span className="text-slate-400">
                          {q.projectReference || "No Reference"}
                        </span>
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <Building2 size={16} className="text-slate-400 shrink-0" />
                    <div>
                      <p className="font-bold text-slate-800">
                        {q.companyName}
                      </p>
                      <p className="text-xs font-medium text-slate-500">
                        {q.contactEmail || "No Email"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-right whitespace-nowrap">
                  <p className="font-black text-slate-900 text-base tracking-tight tabular-nums">
                    {fmtINR(q.grandTotal)}
                  </p>
                </td>
                <td className="px-6 py-4 text-center whitespace-nowrap">
                  <StatusBadge status={q.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2 text-slate-600 font-bold">
                    <Calendar size={16} className="text-slate-400 shrink-0" />
                    {new Date(q.date).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2 text-slate-600 font-medium">
                    <User2 size={16} className="text-slate-400" />
                    {q.owner}
                  </div>
                </td>
                <td className="px-6 py-4 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <button
                      title="Preview"
                      onClick={() => onPreview(q)}
                      className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      title="Approve & Convert to Invoice"
                      onClick={() => onApprove(q)}
                      className="rounded-xl p-2 text-slate-400 hover:bg-success-50 hover:text-success-600 transition-colors animate-pulse"
                    >
                      <FileCheck2 size={18} />
                    </button>
                    <button
                      title="Edit"
                      onClick={() => onEdit(q)}
                      className="rounded-xl p-2 text-slate-400 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      title="Delete"
                      onClick={() => onDelete(q)}
                      className="rounded-xl p-2 text-slate-400 hover:bg-danger-50 hover:text-danger-600 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {quotations.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <div className="h-16 w-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mb-4">
                      <Search size={32} />
                    </div>
                    <p className="text-lg font-bold text-slate-700">
                      No quotations found
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Try adjusting your filters or search query.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="border-t border-slate-100 px-4 py-4">
        <TablePagination
          pageIndex={pageIndex}
          pageSize={pageSize}
          totalRows={totalCount}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </div>
    </motion.div>
  );
}
