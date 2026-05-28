"use client";

import React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { 
  ClipboardList, 
  User, 
  Clock, 
  Terminal, 
  ShieldCheck, 
  AlertCircle,
  Search,
  Filter,
  Download
} from "lucide-react";
import { DataTable } from "@/components/common/DataTable";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AuditLog {
  id: string;
  user: string;
  action: string;
  module: string;
  timestamp: string;
  ip: string;
  status: "SUCCESS" | "FAILURE" | "WARNING";
}

const MOCK_LOGS: AuditLog[] = [
  { id: "LOG-1001", user: "Admin User", action: "Updated System Permissions", module: "Settings", timestamp: "2026-05-14T14:20:00Z", ip: "192.168.1.42", status: "SUCCESS" },
  { id: "LOG-1002", user: "Rahul Sales", action: "Deleted Quotation QT-2026-004", module: "Quotations", timestamp: "2026-05-14T13:45:00Z", ip: "192.168.1.15", status: "WARNING" },
  { id: "LOG-1003", user: "Amit Accounts", action: "Created Invoice INV-2026-042", module: "Invoices", timestamp: "2026-05-14T12:10:00Z", ip: "192.168.1.28", status: "SUCCESS" },
  { id: "LOG-1004", user: "Unknown", action: "Failed Login Attempt", module: "Auth", timestamp: "2026-05-14T11:55:00Z", ip: "45.12.8.192", status: "FAILURE" },
  { id: "LOG-1005", user: "Suresh Prod", action: "Updated Stock SKU-MS-001", module: "Inventory", timestamp: "2026-05-14T10:30:00Z", ip: "192.168.1.34", status: "SUCCESS" },
];

export default function AuditLogsPage() {
  const columns: ColumnDef<AuditLog>[] = [
    {
      accessorKey: "timestamp",
      header: "Timestamp",
      cell: ({ row }) => (
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <Clock size={12} />
          {new Date(row.original.timestamp).toLocaleString()}
        </div>
      ),
    },
    {
      accessorKey: "user",
      header: "User",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600">
            {row.original.user.charAt(0)}
          </div>
          <span className="font-bold text-slate-900">{row.original.user}</span>
        </div>
      ),
    },
    {
      accessorKey: "action",
      header: "Action",
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="text-sm text-slate-700 font-semibold">{row.original.action}</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{row.original.module}</span>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <span className={cn(
            "px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-widest border",
            status === "SUCCESS" && "bg-success-50 text-success-700 border-success-100",
            status === "WARNING" && "bg-warning-50 text-warning-700 border-warning-100",
            status === "FAILURE" && "bg-danger-50 text-danger-700 border-danger-100",
          )}>
            {status}
          </span>
        );
      },
    },
    {
      accessorKey: "ip",
      header: "IP Address",
      cell: ({ row }) => <span className="font-mono text-[11px] text-slate-400">{row.original.ip}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Security Audit Logs</h1>
          <p className="text-slate-500">Immutable record of all critical system actions and user activities</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2">
            <Terminal size={18} />
            Live Logs
          </Button>
          <Button className="gap-2 shadow-lg shadow-primary-600/10">
            <Download size={18} />
            Export Audit Trial
          </Button>
        </div>
      </div>

      {/* Security Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl shadow-slate-900/10 relative overflow-hidden">
          <ShieldCheck className="absolute -right-4 -bottom-4 h-24 w-24 text-white/5" />
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">System Status</p>
          <h3 className="text-2xl font-bold mb-4">Fully Secured</h3>
          <div className="flex items-center gap-2 text-success-400 text-xs font-bold uppercase tracking-widest">
            <div className="h-2 w-2 rounded-full bg-success-500 animate-pulse" />
            Integrity Verified
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Actions Recorded (24h)</p>
          <h3 className="text-2xl font-bold text-slate-900">1,248</h3>
          <p className="text-xs text-slate-500 mt-2">Across 14 active sessions</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Critical Warnings</p>
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold text-danger-600">3</h3>
            <AlertCircle className="text-danger-600" size={24} />
          </div>
          <p className="text-xs text-slate-500 mt-2">Review suggested</p>
        </div>
      </div>

      <DataTable columns={columns} data={MOCK_LOGS} searchKey="action" />
    </div>
  );
}
