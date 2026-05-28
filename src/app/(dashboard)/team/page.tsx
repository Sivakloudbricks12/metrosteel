"use client";

import React, { useState, useMemo, useCallback } from "react";
import { ColumnDef } from "@tanstack/react-table";
import {
  Users,
  UserPlus,
  Mail,
  ShieldCheck,
  Check,
  X,
  Edit2,
  Trash2,
  Crown,
  AlertCircle,
} from "lucide-react";

import { DataTable } from "@/components/common/DataTable";
import { cn } from "@/lib/utils";

type Team = {
  id: string;
  teamName: string;
  teamLead: string;
  members: string[];
  email: string;
  status: "ACTIVE" | "INACTIVE";
};

/* ─── colour tokens (mirrors your brand palette) ─────────────── */
const token = {
  indigo: {
    50: "#eff4fb",
    100: "#dfe8f7",
    200: "#b7cfe9",
    400: "#5e81cc",
    500: "#3466b8",
    600: "#0e245d",
    700: "#081c4a",
  },
  violet: {
    50: "#f4edff",
    100: "#e7d6ff",
    400: "#a74ff5",
    500: "#9442ea",
    600: "#7c2acf",
  },
  emerald: {
    50: "#ecfdf5",
    100: "#d1fae5",
    500: "#10b981",
    600: "#059669",
    700: "#047857",
  },
  amber: {
    50: "#fffbeb",
    100: "#fef3c7",
    500: "#f59e0b",
    600: "#d97706",
  },
  rose: {
    50: "#fff1f2",
    100: "#ffe4e6",
    400: "#fb7185",
    500: "#f43f5e",
    600: "#e11d48",
  },
  slate: {
    50: "#f8fafc",
    100: "#f1f5f9",
    200: "#e2e8f0",
    300: "#cbd5e1",
    400: "#94a3b8",
    500: "#64748b",
    600: "#475569",
    700: "#334155",
    800: "#1e293b",
    900: "#0f172a",
  },
};

/* ─── seed data ─────────────────────────────────────────────────────── */
const SEED: Team[] = [
  {
    id: "TEAM-001",
    teamName: "Sales Team",
    teamLead: "Rahul Sharma",
    members: ["Akhil", "Kiran", "Siva", "Vamsi", "Priya"],
    email: "sales@metrocrm.com",
    status: "ACTIVE",
  },
  {
    id: "TEAM-002",
    teamName: "Production Team",
    teamLead: "Ramesh Kumar",
    members: ["Ajay", "Pavan", "Harsha"],
    email: "production@metrocrm.com",
    status: "ACTIVE",
  },
];

/* ─── avatar initials helper ─────────────────────────────────────────── */
function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const AVATAR_COLORS = [
  { bg: token.indigo[100], text: token.indigo[700] },
  { bg: token.violet[100], text: token.violet[600] },
  { bg: token.emerald[100], text: token.emerald[700] },
  { bg: token.amber[100], text: token.amber[600] },
];

function avatarColor(name: string) {
  const idx =
    name.split("").reduce((a, c) => a + c.charCodeAt(0), 0) %
    AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

/* ─── sub-components ────────────────────────────────────────────────── */

function StatCard({
  label,
  value,
  icon: Icon,
  bg,
  iconColor,
  accent,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  bg: string;
  iconColor: string;
  accent: string;
}) {
  return (
    <div
      style={{
        background: "#fff",
        border: `1px solid ${token.slate[200]}`,
        borderRadius: 16,
        padding: "20px 22px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* accent stripe */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: accent,
          borderRadius: "16px 16px 0 0",
        }}
      />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.07em",
            textTransform: "uppercase",
            color: token.slate[500],
          }}
        >
          {label}
        </span>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: iconColor,
          }}
        >
          <Icon size={17} />
        </div>
      </div>

      <span
        style={{
          fontSize: 30,
          fontWeight: 700,
          color: token.slate[900],
          lineHeight: 1,
        }}
      >
        {value}
      </span>
    </div>
  );
}

/* ─── Field wrapper ─────────────────────────────────────────────────── */
function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: token.slate[700],
        }}
      >
        {label}
      </label>
      {children}
      {hint && (
        <span style={{ fontSize: 12, color: token.slate[400] }}>{hint}</span>
      )}
    </div>
  );
}

/* ─── Main Page ─────────────────────────────────────────────────────── */
export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>(SEED);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [form, setForm] = useState({
    teamName: "",
    teamLead: "",
    email: "",
    members: "",
    status: "ACTIVE" as "ACTIVE" | "INACTIVE",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  /* modal helpers */
  const openCreate = () => {
    setEditingId(null);
    setForm({
      teamName: "",
      teamLead: "",
      email: "",
      members: "",
      status: "ACTIVE",
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const openEdit = useCallback((team: Team) => {
    setEditingId(team.id);
    setForm({
      teamName: team.teamName,
      teamLead: team.teamLead,
      email: team.email,
      members: team.members.join(", "),
      status: team.status,
    });
    setErrors({});
    setIsModalOpen(true);
  }, []);

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  /* validation */
  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.teamName.trim()) e.teamName = "Team name is required";
    if (!form.teamLead.trim()) e.teamLead = "Team lead is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Enter a valid email";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }

    const members = form.members
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);

    if (editingId) {
      setTeams((prev) =>
        prev.map((t) =>
          t.id === editingId
            ? {
                ...t,
                teamName: form.teamName,
                teamLead: form.teamLead,
                email: form.email,
                members,
                status: form.status,
              }
            : t,
        ),
      );
    } else {
      const newId = `TEAM-${String(teams.length + 1).padStart(3, "0")}`;
      setTeams((prev) => [
        ...prev,
        {
          id: newId,
          teamName: form.teamName,
          teamLead: form.teamLead,
          email: form.email,
          members,
          status: form.status,
        },
      ]);
    }
    closeModal();
  };

  const handleDelete = (id: string) => {
    setTeams((prev) => prev.filter((t) => t.id !== id));
    setDeleteConfirmId(null);
  };

  /* ── columns ── */
  const columns = useMemo<ColumnDef<Team>[]>(
    () => [
      {
        accessorKey: "teamName",
        header: "Team",
        cell: ({ row }) => {
          const av = avatarColor(row.original.teamName);
          return (
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: av.bg,
                  color: av.text,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14,
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {initials(row.original.teamName)}
              </div>
              <div>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: 14,
                    color: token.slate[900],
                  }}
                >
                  {row.original.teamName}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: token.slate[400],
                    fontWeight: 500,
                    marginTop: 1,
                  }}
                >
                  {row.original.id}
                </div>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "teamLead",
        header: "Team Lead",
        cell: ({ row }) => (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                padding: "4px 6px",
                borderRadius: 8,
                background: token.amber[50],
                color: token.amber[600],
                display: "flex",
              }}
            >
              <Crown size={13} />
            </div>
            <span
              style={{ fontWeight: 500, fontSize: 14, color: token.slate[700] }}
            >
              {row.original.teamLead}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "members",
        header: "Members",
        cell: ({ row }) => (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              flexWrap: "wrap",
            }}
          >
            {row.original.members.slice(0, 3).map((m, i) => {
              const av = avatarColor(m);
              return (
                <div
                  key={i}
                  style={{
                    height: 28,
                    paddingInline: 10,
                    borderRadius: 100,
                    background: av.bg,
                    color: av.text,
                    fontSize: 12,
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {m}
                </div>
              );
            })}
            {row.original.members.length > 3 && (
              <div
                style={{
                  height: 28,
                  paddingInline: 10,
                  borderRadius: 100,
                  background: token.indigo[50],
                  color: token.indigo[600],
                  fontSize: 12,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                +{row.original.members.length - 3}
              </div>
            )}
          </div>
        ),
      },
      {
        accessorKey: "email",
        header: "Team Email",
        cell: ({ row }) => (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Mail size={13} color={token.slate[400]} />
            <span style={{ fontSize: 13, color: token.slate[600] }}>
              {row.original.email}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const active = row.original.status === "ACTIVE";
          return (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                paddingInline: 12,
                paddingBlock: 4,
                borderRadius: 100,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.06em",
                background: active ? token.emerald[50] : token.rose[50],
                color: active ? token.emerald[700] : token.rose[600],
                border: `1px solid ${active ? token.emerald[100] : token.rose[100]}`,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: active ? token.emerald[500] : token.rose[500],
                  display: "inline-block",
                }}
              />
              {row.original.status}
            </div>
          );
        },
      },
      {
        id: "actions",
        cell: ({ row }) => (
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <button
              onClick={() => openEdit(row.original)}
              className={cn(
                "p-2 rounded-lg transition-all text-slate-400",
                "hover:bg-secondary-50 hover:text-secondary-600",
              )}
            >
              <Edit2 size={15} />
            </button>
            <button
              onClick={() => setDeleteConfirmId(row.original.id)}
              className={cn(
                "p-2 rounded-lg transition-all text-slate-400",
                "hover:bg-rose-50 hover:text-rose-600",
              )}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ),
      },
    ],
    [openEdit],
  );

  /* ── input style helper ── */
  const inputStyle = (hasError?: boolean): React.CSSProperties => ({
    width: "100%",
    padding: "10px 14px",
    borderRadius: 10,
    border: `1.5px solid ${hasError ? token.rose[400] : token.slate[200]}`,
    fontSize: 14,
    color: token.slate[800],
    background: hasError ? token.rose[50] : "#fff",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
  });

  return (
    <div
      style={{
        minHeight: "100vh",
        background: token.slate[50],
        padding: "28px 32px",
      }}
    >
      {/* ── Header ── */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 28,
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 24,
              fontWeight: 800,
              color: token.slate[900],
              margin: 0,
            }}
          >
            Team Management
          </h1>
          <p style={{ fontSize: 14, color: token.slate[500], marginTop: 4 }}>
            Manage organisation teams, members and leads
          </p>
        </div>

        <button
          onClick={openCreate}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 20px",
            borderRadius: 12,
            background: `linear-gradient(135deg, ${token.indigo[600]}, ${token.violet[600]})`,
            color: "#fff",
            border: "none",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: `0 4px 14px ${token.indigo[200]}`,
            transition: "opacity 0.2s, transform 0.15s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.opacity = "0.9";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.opacity = "1";
          }}
        >
          <UserPlus size={17} />
          Add Team
        </button>
      </div>

      {/* ── Stats ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
          marginBottom: 28,
        }}
      >
        <StatCard
          label="Total Teams"
          value={teams.length}
          icon={Users}
          bg={token.indigo[100]}
          iconColor={token.indigo[600]}
          accent={`linear-gradient(90deg, ${token.indigo[500]}, ${token.violet[500]})`}
        />
        <StatCard
          label="Active Teams"
          value={teams.filter((t) => t.status === "ACTIVE").length}
          icon={ShieldCheck}
          bg={token.emerald[100]}
          iconColor={token.emerald[600]}
          accent={`linear-gradient(90deg, ${token.emerald[500]}, #34d399)`}
        />
        <StatCard
          label="Total Members"
          value={teams.reduce((a, t) => a + t.members.length, 0)}
          icon={Check}
          bg={token.violet[100]}
          iconColor={token.violet[600]}
          accent={`linear-gradient(90deg, ${token.violet[500]}, ${token.indigo[500]})`}
        />
        <StatCard
          label="Pending Requests"
          value="2"
          icon={Mail}
          bg={token.amber[100]}
          iconColor={token.amber[600]}
          accent={`linear-gradient(90deg, ${token.amber[500]}, #fb923c)`}
        />
      </div>

      <DataTable
        columns={columns}
        data={teams}
        searchKeys={["teamName", "teamLead", "email"]}
        pageSize={5}
      />

      {/* ── Create / Edit Modal ── */}
      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.55)",
            backdropFilter: "blur(4px)",
            zIndex: 200,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 20,
              width: "100%",
              maxWidth: 500,
              boxShadow: "0 24px 64px rgba(0,0,0,0.18)",
              overflow: "hidden",
              animation: "popIn 0.18s ease",
            }}
          >
            {/* modal header */}
            <div
              style={{
                background: `linear-gradient(135deg, ${token.indigo[600]}, ${token.violet[600]})`,
                padding: "22px 24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                  }}
                >
                  <Users size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: "#fff" }}>
                    {editingId ? "Edit Team" : "Create New Team"}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "rgba(255,255,255,0.7)",
                      marginTop: 1,
                    }}
                  >
                    {editingId
                      ? "Update team details"
                      : "Fill in details to create a team"}
                  </div>
                </div>
              </div>
              <button
                onClick={closeModal}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  border: "none",
                  background: "rgba(255,255,255,0.15)",
                  color: "#fff",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* modal body */}
            <div
              style={{
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                gap: 18,
              }}
            >
              {/* row 1 */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 14,
                }}
              >
                <Field label="Team Name" hint={errors.teamName}>
                  <input
                    style={inputStyle(!!errors.teamName)}
                    placeholder="e.g. Sales Team"
                    value={form.teamName}
                    onChange={(e) => {
                      setForm({ ...form, teamName: e.target.value });
                      setErrors((prev) => ({ ...prev, teamName: "" }));
                    }}
                  />
                </Field>
                <Field label="Team Lead" hint={errors.teamLead}>
                  <input
                    style={inputStyle(!!errors.teamLead)}
                    placeholder="e.g. Rahul Sharma"
                    value={form.teamLead}
                    onChange={(e) => {
                      setForm({ ...form, teamLead: e.target.value });
                      setErrors((prev) => ({ ...prev, teamLead: "" }));
                    }}
                  />
                </Field>
              </div>

              {/* email + status row */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  gap: 14,
                  alignItems: "start",
                }}
              >
                <Field label="Team Email" hint={errors.email}>
                  <input
                    style={inputStyle(!!errors.email)}
                    type="email"
                    placeholder="sales@company.com"
                    value={form.email}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value });
                      setErrors((prev) => ({ ...prev, email: "" }));
                    }}
                  />
                </Field>

                <Field label="Status">
                  <div style={{ display: "flex", gap: 8 }}>
                    {(["ACTIVE", "INACTIVE"] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => setForm({ ...form, status: s })}
                        style={{
                          padding: "9px 14px",
                          borderRadius: 10,
                          border: `1.5px solid ${form.status === s ? (s === "ACTIVE" ? token.emerald[500] : token.rose[400]) : token.slate[200]}`,
                          background:
                            form.status === s
                              ? s === "ACTIVE"
                                ? token.emerald[50]
                                : token.rose[50]
                              : "#fff",
                          color:
                            form.status === s
                              ? s === "ACTIVE"
                                ? token.emerald[700]
                                : token.rose[600]
                              : token.slate[500],
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                          transition: "all 0.15s",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {s === "ACTIVE" ? "● Active" : "○ Inactive"}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>

              {/* divider */}
              <div style={{ height: 1, background: token.slate[100] }} />

              {/* members */}
              <Field
                label="Team Members"
                hint="Separate multiple names with commas"
              >
                <textarea
                  rows={3}
                  style={{
                    ...inputStyle(),
                    resize: "vertical",
                    fontFamily: "inherit",
                    lineHeight: 1.6,
                  }}
                  placeholder="Akhil, Kiran, Siva, Vamsi…"
                  value={form.members}
                  onChange={(e) =>
                    setForm({ ...form, members: e.target.value })
                  }
                />
              </Field>

              {/* preview pills */}
              {form.members.trim() && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {form.members
                    .split(",")
                    .map((m) => m.trim())
                    .filter(Boolean)
                    .map((m, i) => {
                      const av = avatarColor(m);
                      return (
                        <div
                          key={i}
                          style={{
                            padding: "3px 10px",
                            borderRadius: 100,
                            background: av.bg,
                            color: av.text,
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          {m}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            {/* modal footer */}
            <div
              style={{
                padding: "16px 24px",
                borderTop: `1px solid ${token.slate[100]}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: 10,
              }}
            >
              <button
                onClick={closeModal}
                style={{
                  padding: "10px 20px",
                  borderRadius: 10,
                  border: `1.5px solid ${token.slate[200]}`,
                  background: "#fff",
                  fontSize: 14,
                  fontWeight: 500,
                  color: token.slate[600],
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                style={{
                  padding: "10px 22px",
                  borderRadius: 10,
                  border: "none",
                  background: `linear-gradient(135deg, ${token.indigo[600]}, ${token.violet[600]})`,
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  boxShadow: `0 4px 12px ${token.indigo[200]}`,
                }}
              >
                <Check size={15} />
                {editingId ? "Update Team" : "Create Team"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete confirm ── */}
      {deleteConfirmId && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.55)",
            backdropFilter: "blur(4px)",
            zIndex: 300,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 18,
              maxWidth: 380,
              width: "100%",
              padding: 28,
              boxShadow: "0 20px 60px rgba(0,0,0,0.16)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                background: token.rose[50],
                color: token.rose[500],
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
              }}
            >
              <AlertCircle size={26} />
            </div>
            <h3
              style={{
                fontSize: 17,
                fontWeight: 700,
                color: token.slate[900],
                marginBottom: 8,
              }}
            >
              Delete Team?
            </h3>
            <p
              style={{
                fontSize: 14,
                color: token.slate[500],
                marginBottom: 24,
              }}
            >
              This action cannot be undone. The team and all its data will be
              permanently removed.
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => setDeleteConfirmId(null)}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: 10,
                  border: `1.5px solid ${token.slate[200]}`,
                  background: "#fff",
                  fontSize: 14,
                  fontWeight: 500,
                  color: token.slate[600],
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: 10,
                  border: "none",
                  background: token.rose[500],
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <Trash2 size={15} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes popIn {
          from { transform: scale(0.94); opacity: 0; }
          to   { transform: scale(1);    opacity: 1; }
        }
      `}</style>
    </div>
  );
}
