"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  UserCog,
  Save,
  ChevronRight,
  Info,
  Users,
  UserPlus,
  X,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Package,
  Plus,
  AlertTriangle,
  Camera,
  Check,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useCRMStore } from "@/store/crmStore";
import { DataTable } from "@/components/common/DataTable";
import { ColumnDef } from "@tanstack/react-table";

// ─── Types ────────────────────────────────────────────────────────────────────

type PermissionType = "create" | "read" | "update" | "delete";

interface RolePermissions {
  [moduleId: string]: {
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
  };
}

interface CustomRole {
  id: string;
  name: string;
  label: string;
  isBuiltIn: boolean;
  permissions: RolePermissions;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const BUILT_IN_ROLES: string[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "SALES_MANAGER",
  "SALES_EXECUTIVE",
  "ACCOUNTANT",
  "PRODUCTION_MANAGER",
  "STORE_MANAGER",
  "DELIVERY_MANAGER",
  "VIEWER",
];

const MODULES = [
  { id: "leads", name: "Leads Management" },
  { id: "clients", name: "Client Database" },
  { id: "quotations", name: "Quotation Builder" },
  { id: "invoices", name: "Invoicing & Billing" },
  { id: "inventory", name: "Inventory & Stock" },
  { id: "production", name: "Production Tracking" },
  { id: "deliveries", name: "Delivery Logistics" },
  { id: "reports", name: "Financial Reports" },
];

const PERM_TYPES: PermissionType[] = ["create", "read", "update", "delete"];

const defaultPermissions = (): RolePermissions =>
  Object.fromEntries(
    MODULES.map((m) => [m.id, { create: false, read: true, update: false, delete: false }])
  );

const superAdminPermissions = (): RolePermissions =>
  Object.fromEntries(
    MODULES.map((m) => [m.id, { create: true, read: true, update: true, delete: true }])
  );

const viewerPermissions = (): RolePermissions =>
  Object.fromEntries(
    MODULES.map((m) => [m.id, { create: false, read: true, update: false, delete: false }])
  );

const getDefaultPermsForBuiltIn = (role: string): RolePermissions => {
  if (role === "SUPER_ADMIN" || role === "ADMIN") return superAdminPermissions();
  if (role === "VIEWER") return viewerPermissions();
  return defaultPermissions();
};

const buildInitialRoles = (): CustomRole[] =>
  BUILT_IN_ROLES.map((r) => ({
    id: r,
    name: r,
    label: r.replace(/_/g, " "),
    isBuiltIn: true,
    permissions: getDefaultPermsForBuiltIn(r),
  }));

// ─── Delete Confirmation Modal ─────────────────────────────────────────────────

interface DeleteConfirmModalProps {
  roleLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function DeleteConfirmModal({ roleLabel, onConfirm, onCancel }: DeleteConfirmModalProps) {
  const [inputValue, setInputValue] = useState("");
  const matches = inputValue.trim().toLowerCase() === roleLabel.trim().toLowerCase();

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-red-100 dark:border-red-900/50"
      >
        <div className="p-6">
          {/* Icon + title row */}
          <div className="flex items-start gap-4 mb-4">
            <div className="h-10 w-10 rounded-xl bg-red-50 dark:bg-red-900/30 flex items-center justify-center shrink-0">
              <AlertTriangle size={20} className="text-red-500" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Delete Role</h3>
              <p className="text-xs text-slate-500 mt-0.5">This action cannot be undone</p>
            </div>
            <button
              onClick={onCancel}
              className="ml-auto h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
            Permanently delete the{" "}
            <span className="font-bold text-slate-900 dark:text-slate-100">{roleLabel}</span>{" "}
            role. Members with this role will lose their permissions.
          </p>

          <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-3.5 mb-5 border border-red-100 dark:border-red-800">
            <p className="text-xs text-red-700 dark:text-red-400 font-semibold mb-2">
              Type <span className="font-extrabold">{roleLabel}</span> to confirm:
            </p>
            <input
              autoFocus
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={roleLabel}
              className="w-full px-3 py-2 rounded-lg border text-sm font-medium bg-white dark:bg-slate-800 border-red-200 dark:border-red-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-400"
            />
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={onCancel}
              className="flex-1 h-10 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={!matches}
              className={cn(
                "flex-1 h-10 rounded-xl text-sm font-bold transition-all",
                matches
                  ? "bg-red-500 hover:bg-red-600 text-white shadow-md shadow-red-500/25"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
              )}
            >
              Delete Role
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Role Modal (Create / Edit) ───────────────────────────────────────────────

interface RoleModalProps {
  initial?: CustomRole | null;
  onSave: (role: CustomRole) => void;
  onClose: () => void;
}

function RoleModal({ initial, onSave, onClose }: RoleModalProps) {
  const [name, setName] = useState(initial?.label ?? "");
  const [perms, setPerms] = useState<RolePermissions>(
    initial?.permissions ?? defaultPermissions()
  );

  const togglePerm = (moduleId: string, type: PermissionType) => {
    setPerms((prev) => ({
      ...prev,
      [moduleId]: { ...prev[moduleId], [type]: !prev[moduleId][type] },
    }));
  };

  const handleSave = () => {
    if (!name.trim()) return;
    const id = initial?.id ?? `CUSTOM_${Date.now()}`;
    onSave({
      id,
      name: name.trim().toUpperCase().replace(/\s+/g, "_"),
      label: name.trim(),
      isBuiltIn: false,
      permissions: perms,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {initial ? "Edit Role" : "Create New Role"}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Define name and module permissions</p>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[68vh] overflow-y-auto">
          {/* Role Name */}
          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5 block">
              Role Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Regional Manager"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
            />
          </div>

          {/* Permissions Table */}
          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2 block">
              Module Permissions
            </label>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                    <th className="px-4 py-2.5 text-xs font-extrabold uppercase tracking-widest text-slate-500">Module</th>
                    {PERM_TYPES.map((t) => (
                      <th key={t} className="px-3 py-2.5 text-center text-xs font-extrabold uppercase tracking-widest text-slate-500">
                        {t}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MODULES.map((module, i) => (
                    <tr
                      key={module.id}
                      className={cn(
                        "hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors",
                        i < MODULES.length - 1 && "border-b border-slate-100 dark:border-slate-800"
                      )}
                    >
                      <td className="px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {module.name}
                      </td>
                      {PERM_TYPES.map((type) => (
                        <td key={type} className="px-3 py-3 text-center">
                          <button
                            onClick={() => togglePerm(module.id, type)}
                            className={cn(
                              "h-5 w-5 rounded border-2 flex items-center justify-center mx-auto transition-all",
                              perms[module.id]?.[type]
                                ? "bg-primary-600 border-primary-600 text-white"
                                : "border-slate-300 dark:border-slate-600 hover:border-primary-400"
                            )}
                          >
                            {perms[module.id]?.[type] && <Check size={11} strokeWidth={3} />}
                          </button>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex gap-2.5">
          <button
            onClick={onClose}
            className="flex-1 h-10 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="flex-1 h-10 rounded-xl bg-primary-600 hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold shadow-md shadow-primary-500/20 transition-all"
          >
            {initial ? "Save Changes" : "Create Role"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Avatar Upload ─────────────────────────────────────────────────────────────

interface AvatarUploadProps {
  name: string;
  value: string;
  onChange: (dataUrl: string) => void;
}

function AvatarUpload({ name, value, onChange }: AvatarUploadProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) onChange(ev.target.result as string);
    };
    reader.readAsDataURL(file);
  };

  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex items-center gap-4">
      <div
        onClick={() => fileRef.current?.click()}
        className="relative h-16 w-16 rounded-full cursor-pointer group shrink-0"
      >
        {value ? (
          <img src={value} alt={name} className="h-16 w-16 rounded-full object-cover border-2 border-slate-200 dark:border-slate-700" />
        ) : (
          <div className="h-16 w-16 rounded-full bg-gradient-to-br from-primary-400 to-primary-700 flex items-center justify-center text-white text-lg font-bold border-2 border-primary-300">
            {initials || "?"}
          </div>
        )}
        <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <Camera size={18} className="text-white" />
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Profile Photo</p>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary-200 dark:border-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all"
        >
          <Camera size={12} />
          {value ? "Change Photo" : "Upload Photo"}
        </button>
        <p className="text-[10px] text-slate-400 mt-1">JPG, PNG or GIF · Max 2MB</p>
      </div>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const router = useRouter();
  const { users } = useCRMStore();

  // Members
  const [members, setMembers] = useState<any[]>(users || []);
  const [activeTab, setActiveTab] = useState<"members" | "permissions">("members");
  const [isSaving, setIsSaving] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [editingMember, setEditingMember] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "SALES_EXECUTIVE",
    avatar: "",
  });

  // Roles / Permissions
  const [roles, setRoles] = useState<CustomRole[]>(buildInitialRoles());
  const [activeRoleId, setActiveRoleId] = useState<string>("SALES_MANAGER");
  const [rolePermissions, setRolePermissions] = useState<{ [roleId: string]: RolePermissions }>(
    Object.fromEntries(buildInitialRoles().map((r) => [r.id, r.permissions]))
  );
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<CustomRole | null>(null);
  const [deleteConfirmRole, setDeleteConfirmRole] = useState<CustomRole | null>(null);

  // ── Members helpers ──

  const resetForm = () => {
    setFormData({ name: "", email: "", password: "", role: "SALES_EXECUTIVE", avatar: "" });
    setEditingMember(null);
  };

  const handleSavePermissions = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1500);
  };

  const handleCreateMember = () => {
    if (!formData.name || !formData.email) return;
    if (editingMember) {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === editingMember.id
            ? { ...m, name: formData.name, email: formData.email, role: formData.role, avatar: formData.avatar || m.avatar }
            : m
        )
      );
    } else {
      setMembers((prev) => [
        ...prev,
        {
          id: `EMP-${Date.now()}`,
          name: formData.name,
          email: formData.email,
          role: formData.role,
          avatar: formData.avatar || "",
        },
      ]);
    }
    resetForm();
    setIsMemberModalOpen(false);
  };

  const handleDeleteMember = (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const handleEditMember = (member: any) => {
    setEditingMember(member);
    setFormData({ name: member.name, email: member.email, password: "", role: member.role, avatar: member.avatar || "" });
    setIsMemberModalOpen(true);
  };

  // ── Role helpers ──

  const activeRole = roles.find((r) => r.id === activeRoleId);
  const activePerms = rolePermissions[activeRoleId] ?? defaultPermissions();

  const togglePerm = (moduleId: string, type: PermissionType) => {
    setRolePermissions((prev) => ({
      ...prev,
      [activeRoleId]: {
        ...prev[activeRoleId],
        [moduleId]: {
          ...prev[activeRoleId][moduleId],
          [type]: !prev[activeRoleId][moduleId][type],
        },
      },
    }));
  };

  const handleSaveRole = (role: CustomRole) => {
    const exists = roles.some((r) => r.id === role.id);
    if (exists) {
      setRoles((prev) => prev.map((r) => (r.id === role.id ? { ...role } : r)));
      setRolePermissions((prev) => ({ ...prev, [role.id]: role.permissions }));
    } else {
      setRoles((prev) => [...prev, role]);
      setRolePermissions((prev) => ({ ...prev, [role.id]: role.permissions }));
    }
    setActiveRoleId(role.id);
    setRoleModalOpen(false);
    setEditingRole(null);
  };

  const handleDeleteRole = (role: CustomRole) => {
    const remaining = roles.filter((r) => r.id !== role.id);
    setRoles(remaining);
    setRolePermissions((prev) => {
      const next = { ...prev };
      delete next[role.id];
      return next;
    });
    if (activeRoleId === role.id) setActiveRoleId(remaining[0]?.id ?? "");
    setDeleteConfirmRole(null);
  };

  // ── Role label lookup ──
  const allRoleLabels = roles.reduce<{ [id: string]: string }>((acc, r) => {
    acc[r.name] = r.label;
    return acc;
  }, {});

  // ── Member columns ──
  const memberColumns: ColumnDef<any>[] = [
    {
      accessorKey: "name",
      header: () => (
        <div className="pl-5 py-3 text-xs font-extrabold uppercase tracking-widest text-slate-500">Member</div>
      ),
      cell: ({ row }) => {
        const initials = (row.original.name as string)
          ?.split(" ")
          .map((w: string) => w[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();
        return (
          <div className="flex items-center gap-3 py-2.5 pl-5">
            {row.original.avatar ? (
              <img
                src={row.original.avatar}
                alt={row.original.name}
                className="h-9 w-9 rounded-full border-2 border-slate-100 object-cover shadow-sm shrink-0"
              />
            ) : (
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-700 flex items-center justify-center text-white text-xs font-bold border-2 border-primary-300 shadow-sm shrink-0">
                {initials || "?"}
              </div>
            )}
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">{row.original.name}</span>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{row.original.id}</span>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "email",
      header: () => (
        <div className="py-3 text-xs font-extrabold uppercase tracking-widest text-slate-500">Email</div>
      ),
      cell: ({ row }) => (
        <div className="py-2.5">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{row.original.email}</span>
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: () => (
        <div className="py-3 text-xs font-extrabold uppercase tracking-widest text-slate-500">Role</div>
      ),
      cell: ({ row }) => (
        <div className="py-2.5">
          <span
            className={cn(
              "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-[1.5px] border",
              (row.original.role as string)?.includes("ADMIN")
                ? "bg-purple-50 text-purple-700 border-purple-100"
                : "bg-primary-50 text-primary-700 border-primary-100"
            )}
          >
            {allRoleLabels[row.original.role] ?? (row.original.role as string)?.replace(/_/g, " ")}
          </span>
        </div>
      ),
    },
    {
      id: "actions",
      header: () => (
        <div className="text-center py-3 text-xs font-extrabold uppercase tracking-widest text-slate-500">Actions</div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center justify-center gap-2 py-2.5">
          <button
            onClick={() => handleEditMember(row.original)}
            className="h-8 w-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={() => handleDeleteMember(row.original.id)}
            className="h-8 w-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full relative min-h-screen pb-12">
      <div className="absolute inset-0 bg-slate-50/50 -z-10 dark:bg-slate-950" />
      <div className="absolute top-0 inset-x-0 h-[400px] bg-gradient-to-b from-secondary-50/50 via-slate-50/20 to-transparent -z-10 dark:from-secondary-950/20 dark:via-slate-950/20" />

      {/* PAGE HEADER */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl p-6 rounded-3xl border border-white dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-secondary-50 dark:bg-secondary-500/10 border border-secondary-100/50 dark:border-secondary-500/20 mb-2">
            <Shield size={14} className="text-secondary-600 dark:text-secondary-400" />
            <span className="text-[11px] font-bold text-secondary-700 dark:text-secondary-300 uppercase tracking-wider">Access Control</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-slate-900 via-slate-800 to-slate-600 dark:from-white dark:via-slate-200 dark:to-slate-400 tracking-tight">
            Access Control Center
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-base">
            Manage your team, define roles, and adjust module permission layers.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3.5 w-full sm:w-auto shrink-0">
          <Button 
            onClick={() => router.push("/settings/profile")} 
            variant="outline" 
            className="h-12 rounded-xl gap-2 font-bold bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:hover:bg-slate-700 hover:-translate-y-0.5"
          >
            <UserCog size={15} />
            Workspace Settings
          </Button>
          <div className="flex bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-xl border border-slate-200/20 shadow-inner shrink-0">
            <button
              onClick={() => setActiveTab("members")}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all",
                activeTab === "members"
                  ? "bg-white dark:bg-slate-700 text-primary-600 shadow-md"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              <Users size={14} />
              Members
            </button>
            <button
              onClick={() => setActiveTab("permissions")}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all",
                activeTab === "permissions"
                  ? "bg-white dark:bg-slate-700 text-primary-600 shadow-md"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              <Shield size={14} />
              Permissions
            </button>
          </div>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {/* ═══ MEMBERS TAB ═══ */}
        {activeTab === "members" ? (
          <motion.div
            key="members"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-xl text-slate-900 dark:text-slate-100 tracking-tight">
                  Organization Members
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  Manage users, roles and member access permissions
                </p>
              </div>
              <Button
                className="h-10 px-5 rounded-xl gap-2 shadow-md shadow-primary-500/20 text-sm"
                onClick={() => { resetForm(); setIsMemberModalOpen(true); }}
              >
                <UserPlus size={16} />
                Add Member
              </Button>
            </div>

            <DataTable columns={memberColumns} data={members} searchKey="name" pageSize={8} />
          </motion.div>

        ) : (
          /* ═══ PERMISSIONS TAB ═══ */
          <motion.div
            key="permissions"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="grid grid-cols-1 lg:grid-cols-4 gap-6"
          >
            {/* ROLES SIDEBAR */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                {/* Sidebar header */}
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h3 className="font-bold text-xs uppercase tracking-widest flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <UserCog size={13} />
                    Roles
                  </h3>
                  <button
                    onClick={() => { setEditingRole(null); setRoleModalOpen(true); }}
                    className="h-6 w-6 rounded-md bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors"
                    title="Create new role"
                  >
                    <Plus size={13} />
                  </button>
                </div>

                {/* Role list — uniform for ALL roles */}
                <div className="p-2 space-y-0.5">
                  {roles.map((role) => (
                    <div
                      key={role.id}
                      className={cn(
                        "group flex items-center gap-1 rounded-xl transition-all",
                        activeRoleId === role.id
                          ? "bg-primary-600"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800"
                      )}
                    >
                      {/* Role select button */}
                      <button
                        onClick={() => setActiveRoleId(role.id)}
                        className="flex-1 flex items-center justify-between px-3 py-2.5 rounded-xl text-left min-w-0"
                      >
                        <span
                          className={cn(
                            "text-xs font-bold truncate",
                            activeRoleId === role.id
                              ? "text-white"
                              : "text-slate-700 dark:text-slate-300"
                          )}
                        >
                          {role.label}
                        </span>
                        <ChevronRight
                          size={13}
                          className={cn(
                            "shrink-0 ml-1",
                            activeRoleId === role.id ? "text-white/70" : "text-slate-400"
                          )}
                        />
                      </button>

                      {/* Action buttons — same for ALL roles, shown on hover or when active */}
                      <div
                        className={cn(
                          "flex items-center gap-0.5 pr-1.5 transition-all duration-150",
                          activeRoleId === role.id
                            ? "opacity-100"
                            : "opacity-0 group-hover:opacity-100"
                        )}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingRole(role);
                            setRoleModalOpen(true);
                          }}
                          className={cn(
                            "h-6 w-6 rounded-md flex items-center justify-center transition-all",
                            activeRoleId === role.id
                              ? "text-white/70 hover:text-white hover:bg-white/20"
                              : "text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20"
                          )}
                          title="Edit role"
                        >
                          <Edit2 size={11} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteConfirmRole(role);
                          }}
                          className={cn(
                            "h-6 w-6 rounded-md flex items-center justify-center transition-all",
                            activeRoleId === role.id
                              ? "text-white/70 hover:text-white hover:bg-white/20"
                              : "text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                          )}
                          title="Delete role"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Create role CTA */}
                <div className="px-3 pb-3 pt-1">
                  <button
                    onClick={() => { setEditingRole(null); setRoleModalOpen(true); }}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-primary-600 border border-dashed border-primary-300 dark:border-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all"
                  >
                    <Plus size={12} />
                    Create New Role
                  </button>
                </div>
              </div>
            </div>

            {/* PERMISSIONS TABLE */}
            <div className="lg:col-span-3">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                {/* Table header */}
                <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-bold text-sm uppercase tracking-wide text-slate-900 dark:text-slate-100">
                      {activeRole?.label ?? ""}
                    </h3>
                    {activeRole && !activeRole.isBuiltIn && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-primary-50 text-primary-600 border border-primary-100">
                        Custom
                      </span>
                    )}
                    {activeRole?.isBuiltIn && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400">
                        Built-in
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => { setEditingRole(activeRole ?? null); setRoleModalOpen(true); }}
                      className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center gap-1.5"
                    >
                      <Edit2 size={12} />
                      Edit
                    </button>
                    <button
                      onClick={() => activeRole && setDeleteConfirmRole(activeRole)}
                      className="h-8 px-3 rounded-lg border border-red-200 dark:border-red-800 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all flex items-center gap-1.5"
                    >
                      <Trash2 size={12} />
                      Delete
                    </button>
                    <Button onClick={handleSavePermissions} isLoading={isSaving} className="gap-1.5 h-8 text-xs px-3">
                      <Save size={13} />
                      Apply
                    </Button>
                  </div>
                </div>

                {/* Permissions table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                        <th className="px-5 py-3 text-xs font-extrabold uppercase tracking-widest text-slate-500">Module</th>
                        {(["Create", "Read", "Update", "Delete"] as const).map((t) => (
                          <th key={t} className="px-4 py-3 text-center text-xs font-extrabold uppercase tracking-widest text-slate-500">
                            {t}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {MODULES.map((module, i) => (
                        <tr
                          key={module.id}
                          className={cn(
                            "hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors",
                            i < MODULES.length - 1 && "border-b border-slate-100 dark:border-slate-800"
                          )}
                        >
                          <td className="px-5 py-3 font-semibold text-sm text-slate-700 dark:text-slate-300">
                            {module.name}
                          </td>
                          {PERM_TYPES.map((type) => (
                            <td key={type} className="px-4 py-3 text-center">
                              <button
                                onClick={() => togglePerm(module.id, type)}
                                className={cn(
                                  "h-5 w-5 rounded border-2 flex items-center justify-center mx-auto transition-all",
                                  activePerms[module.id]?.[type]
                                    ? "bg-primary-600 border-primary-600 text-white"
                                    : "border-slate-300 dark:border-slate-600 hover:border-primary-400"
                                )}
                              >
                                {activePerms[module.id]?.[type] && <Check size={11} strokeWidth={3} />}
                              </button>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══ Member Modal ══ */}
      {isMemberModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
          >
            {/* Modal header */}
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {editingMember ? "Edit Member" : "Onboard New Member"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Configure credentials and role access</p>
              </div>
              <button
                onClick={() => setIsMemberModalOpen(false)}
                className="h-8 w-8 rounded-lg flex items-center justify-center border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <form
              className="p-6 space-y-4"
              onSubmit={(e) => { e.preventDefault(); handleCreateMember(); }}
            >
              {/* Avatar */}
              <AvatarUpload
                name={formData.name}
                value={formData.avatar}
                onChange={(url) => setFormData({ ...formData, avatar: url })}
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Full Name"
                  placeholder="e.g. Rajesh Kumar"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                    Role
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="flex h-10 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.name}>{r.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <Input
                label="Business Email"
                type="email"
                placeholder="name@company.com"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />

              <div className="relative">
                <Input
                  label="Temporary Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 8 characters"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-[30px] text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>

              <div className="p-3 rounded-xl bg-yellow-50 border border-yellow-100 flex gap-2.5">
                <Info size={15} className="text-yellow-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-yellow-800 leading-relaxed font-medium">
                  An invitation email will be sent to verify the account.
                </p>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <Button type="button" variant="outline" className="flex-1 h-10 text-sm" onClick={() => setIsMemberModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1 h-10 text-sm">
                  {editingMember ? "Update Member" : "Create Account"}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ══ Role Create/Edit Modal ══ */}
      <AnimatePresence>
        {roleModalOpen && (
          <RoleModal
            initial={editingRole}
            onSave={handleSaveRole}
            onClose={() => { setRoleModalOpen(false); setEditingRole(null); }}
          />
        )}
      </AnimatePresence>

      {/* ══ Delete Confirm Modal ══ */}
      <AnimatePresence>
        {deleteConfirmRole && (
          <DeleteConfirmModal
            roleLabel={deleteConfirmRole.label}
            onConfirm={() => handleDeleteRole(deleteConfirmRole)}
            onCancel={() => setDeleteConfirmRole(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}