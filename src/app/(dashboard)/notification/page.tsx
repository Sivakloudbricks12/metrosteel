"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type NotificationType = "success" | "warning" | "info" | "primary" | "danger" | "secondary";

interface TypeConfig {
    bg: string;
    text: string;
    icon: string;
    label: string;
}

interface Notification {
    id: number;
    title: string;
    description: string;
    time: string;
    type: NotificationType;
    read: boolean;
}

interface FormState {
    title: string;
    description: string;
    type: NotificationType;
}

const TYPE_CONFIG: Record<NotificationType, TypeConfig> = {
    success: { bg: "#d1fae5", text: "#065f46", icon: "✓", label: "Success" },
    warning: { bg: "#fef3c7", text: "#92400e", icon: "⏰", label: "Warning" },
    info: { bg: "#e0f2fe", text: "#075985", icon: "📄", label: "Info" },
    primary: { bg: "#ede9fe", text: "#4c1d95", icon: "👥", label: "Team" },
    danger: { bg: "#ffe4e6", text: "#9f1239", icon: "⚠", label: "Alert" },
    secondary: { bg: "#f3e8ff", text: "#6b21a8", icon: "💬", label: "Message" },
};

const ICONS: Record<NotificationType, React.ReactElement> = {
    success: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="20" height="20"><path d="M20 6L9 17l-5-5" /></svg>
    ),
    warning: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="20" height="20"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
    ),
    info: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="20" height="20"><rect x="4" y="4" width="16" height="16" rx="2" /><line x1="8" y1="10" x2="16" y2="10" /><line x1="8" y1="14" x2="12" y2="14" /></svg>
    ),
    primary: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="20" height="20"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
    ),
    danger: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="20" height="20"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
    ),
    secondary: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="20" height="20"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
    ),
};

const INITIAL: Notification[] = [
    { id: 1, title: "New Client Onboarded", description: "Tata Steel has been successfully onboarded.", time: "2 min ago", type: "success", read: false },
    { id: 2, title: "Pending Follow Up", description: "Infosys quotation follow-up is pending today.", time: "10 min ago", type: "warning", read: false },
    { id: 3, title: "New Quotation Generated", description: "Quotation #QT-2026 generated successfully.", time: "30 min ago", type: "info", read: true },
    { id: 4, title: "Team Member Added", description: "Rahul Sharma joined Sales Team.", time: "1 hour ago", type: "primary", read: false },
    { id: 5, title: "Payment Alert", description: "Outstanding payment received from Reliance.", time: "2 hours ago", type: "danger", read: true },
    { id: 6, title: "New Message Received", description: "You received a WhatsApp inquiry.", time: "3 hours ago", type: "secondary", read: true },
];

type FilterType = "all" | "unread" | NotificationType;

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>(INITIAL);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState<FormState>({ title: "", description: "", type: "info" });
    const [filter, setFilter] = useState<FilterType>("all");

    const unread = notifications.filter((n) => !n.read).length;
    const followups = notifications.filter((n) => n.type === "warning").length;
    const alerts = notifications.filter((n) => n.type === "danger").length;

    const filtered =
        filter === "all"
            ? notifications
            : filter === "unread"
                ? notifications.filter((n) => !n.read)
                : notifications.filter((n) => n.type === filter);

    function markAllRead() {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }

    function markRead(id: number) {
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    }

    function createNotification() {
        if (!form.title.trim() || !form.description.trim()) return;
        const newN: Notification = {
            id: Date.now(),
            title: form.title,
            description: form.description,
            type: form.type,
            time: "just now",
            read: false,
        };
        setNotifications((prev) => [newN, ...prev]);
        setForm({ title: "", description: "", type: "info" });
        setShowModal(false);
    }

    const stats = [
        { label: "Total", value: notifications.length, accent: "#6366f1" },
        { label: "Unread", value: unread, accent: "#f43f5e" },
        { label: "Follow Ups", value: followups, accent: "#f59e0b" },
        { label: "Alerts", value: alerts, accent: "#10b981" },
    ];

    const FILTER_OPTIONS: FilterType[] = ["all", "unread", "success", "warning", "danger", "info"];

    return (
        <div style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif", minHeight: "100vh", background: "#f8f7ff", padding: "2rem 1.5rem", maxWidth: 900, margin: "0 auto" }}>

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -18 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: "2rem" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
                    <div>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#ede9fe", borderRadius: 20, padding: "4px 14px", marginBottom: 10 }}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2.2" width="14" height="14"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
                            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", color: "#7c3aed", textTransform: "uppercase" }}>Alerts Center</span>
                        </div>
                        <h1 style={{ fontSize: 34, fontWeight: 900, color: "#1e1b4b", margin: 0, letterSpacing: "-0.03em", lineHeight: 1.1 }}>Notifications</h1>
                        <p style={{ color: "#6b7280", marginTop: 6, fontSize: 15 }}>Stay updated with all CRM activities</p>
                    </div>

                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        <button
                            onClick={markAllRead}
                            style={{ height: 42, padding: "0 20px", borderRadius: 14, border: "1.5px solid #d1d5db", background: "white", color: "#374151", fontWeight: 700, fontSize: 14, cursor: "pointer" }}
                        >
                            Mark all read
                        </button>
                        <button
                            onClick={() => setShowModal(true)}
                            style={{ height: 42, padding: "0 20px", borderRadius: 14, border: "none", background: "linear-gradient(135deg, #6366f1, #a855f7)", color: "white", fontWeight: 700, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 4px 14px rgba(99,102,241,0.35)" }}
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" width="16" height="16"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                            Create Notification
                        </button>
                    </div>
                </div>
            </motion.div>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 14, marginBottom: "1.75rem" }}>
                {stats.map((s, i) => (
                    <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                        style={{ background: "white", borderRadius: 18, padding: "1.1rem 1.25rem", boxShadow: "0 2px 12px rgba(0,0,0,0.05)", border: "1.5px solid #f3f4f6", position: "relative", overflow: "hidden" }}>
                        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: s.accent, borderRadius: "18px 18px 0 0" }} />
                        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", color: "#9ca3af", textTransform: "uppercase", margin: "6px 0 8px" }}>{s.label}</p>
                        <p style={{ fontSize: 36, fontWeight: 900, color: "#1e1b4b", margin: 0, letterSpacing: "-0.02em", lineHeight: 1 }}>{String(s.value).padStart(2, "0")}</p>
                    </motion.div>
                ))}
            </div>

            {/* Filter tabs */}
            <div style={{ display: "flex", gap: 8, marginBottom: "1.5rem", flexWrap: "wrap" }}>
                {FILTER_OPTIONS.map((f) => (
                    <button key={f} onClick={() => setFilter(f)}
                        style={{ padding: "6px 16px", borderRadius: 20, border: "1.5px solid", borderColor: filter === f ? "#6366f1" : "#e5e7eb", background: filter === f ? "#6366f1" : "white", color: filter === f ? "white" : "#6b7280", fontWeight: 600, fontSize: 13, cursor: "pointer", textTransform: "capitalize" }}>
                        {f}
                    </button>
                ))}
            </div>

            {/* Notification List */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                style={{ background: "white", borderRadius: 22, border: "1.5px solid #f3f4f6", boxShadow: "0 4px 24px rgba(0,0,0,0.06)", overflow: "hidden" }}>

                <div style={{ padding: "1.2rem 1.5rem", borderBottom: "1.5px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <h2 style={{ fontWeight: 800, fontSize: 18, color: "#1e1b4b", margin: 0 }}>Recent Notifications</h2>
                    <span style={{ fontSize: 13, color: "#9ca3af", fontWeight: 600 }}>{filtered.length} items</span>
                </div>

                <AnimatePresence>
                    {filtered.length === 0 ? (
                        <div style={{ padding: "3rem", textAlign: "center", color: "#9ca3af" }}>No notifications found.</div>
                    ) : (
                        filtered.map((n, i) => {
                            const cfg = TYPE_CONFIG[n.type];
                            return (
                                <motion.div key={n.id}
                                    initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}
                                    transition={{ delay: i * 0.04 }}
                                    onClick={() => markRead(n.id)}
                                    style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 14, padding: "1.1rem 1.5rem", borderBottom: "1.5px solid #f9fafb", cursor: "pointer", background: n.read ? "white" : "#fafaff" }}
                                >
                                    <div style={{ display: "flex", gap: 14, flex: 1 }}>
                                        <div style={{ width: 44, height: 44, borderRadius: 14, background: cfg.bg, color: cfg.text, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                            {ICONS[n.type]}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                                                <span style={{ fontWeight: 700, color: "#1e1b4b", fontSize: 15 }}>{n.title}</span>
                                                {!n.read && <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#6366f1", display: "inline-block", flexShrink: 0 }} />}
                                                <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, background: cfg.bg, color: cfg.text, fontWeight: 700 }}>{TYPE_CONFIG[n.type].label}</span>
                                            </div>
                                            <p style={{ fontSize: 13.5, color: "#6b7280", margin: "3px 0 0", lineHeight: 1.5 }}>{n.description}</p>
                                            <p style={{ fontSize: 12, color: "#d1d5db", margin: "6px 0 0", fontWeight: 600 }}>{n.time}</p>
                                        </div>
                                    </div>
                                    <svg viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="2" width="18" height="18" style={{ flexShrink: 0, marginTop: 4 }}><polyline points="9 18 15 12 9 6" /></svg>
                                </motion.div>
                            );
                        })
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={() => setShowModal(false)}
                        style={{ position: "fixed", inset: 0, background: "rgba(30,27,75,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}>
                        <motion.div initial={{ scale: 0.92, opacity: 0, y: 24 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.92, opacity: 0, y: 24 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{ background: "white", borderRadius: 24, padding: "2rem", width: "100%", maxWidth: 480, boxShadow: "0 24px 60px rgba(0,0,0,0.18)" }}>

                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
                                <div>
                                    <h2 style={{ fontSize: 22, fontWeight: 900, color: "#1e1b4b", margin: 0, letterSpacing: "-0.02em" }}>Create Notification</h2>
                                    <p style={{ fontSize: 13.5, color: "#9ca3af", margin: "4px 0 0" }}>Broadcast a new alert to the CRM</p>
                                </div>
                                <button onClick={() => setShowModal(false)} style={{ width: 36, height: 36, borderRadius: 10, border: "1.5px solid #e5e7eb", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280" }}>
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="16" height="16"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                                </button>
                            </div>

                            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                                <div>
                                    <label style={{ fontSize: 12, fontWeight: 700, color: "#6b7280", letterSpacing: "0.06em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>Title</label>
                                    <input
                                        value={form.title}
                                        onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                                        placeholder="e.g. New deal closed"
                                        style={{ width: "100%", height: 44, borderRadius: 12, border: "1.5px solid #e5e7eb", padding: "0 14px", fontSize: 14.5, color: "#1e1b4b", boxSizing: "border-box", outline: "none" }}
                                    />
                                </div>

                                <div>
                                    <label style={{ fontSize: 12, fontWeight: 700, color: "#6b7280", letterSpacing: "0.06em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>Description</label>
                                    <textarea
                                        value={form.description}
                                        onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                                        placeholder="Describe the notification..."
                                        rows={3}
                                        style={{ width: "100%", borderRadius: 12, border: "1.5px solid #e5e7eb", padding: "10px 14px", fontSize: 14.5, color: "#1e1b4b", resize: "none", boxSizing: "border-box", outline: "none", fontFamily: "inherit" }}
                                    />
                                </div>

                                <div>
                                    <label style={{ fontSize: 12, fontWeight: 700, color: "#6b7280", letterSpacing: "0.06em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Type</label>
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                                        {(Object.keys(TYPE_CONFIG) as NotificationType[]).map((key) => {
                                            const cfg = TYPE_CONFIG[key];
                                            return (
                                                <button key={key} onClick={() => setForm((f) => ({ ...f, type: key }))}
                                                    style={{ padding: "8px 6px", borderRadius: 12, border: "2px solid", borderColor: form.type === key ? cfg.text : "#e5e7eb", background: form.type === key ? cfg.bg : "white", color: cfg.text, fontWeight: 700, fontSize: 12, cursor: "pointer", textTransform: "capitalize" }}>
                                                    {cfg.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div style={{ marginTop: 4, display: "flex", gap: 10 }}>
                                    <button onClick={() => setShowModal(false)}
                                        style={{ flex: 1, height: 46, borderRadius: 14, border: "1.5px solid #e5e7eb", background: "white", color: "#6b7280", fontWeight: 700, fontSize: 14.5, cursor: "pointer" }}>
                                        Cancel
                                    </button>
                                    <button onClick={createNotification}
                                        disabled={!form.title.trim() || !form.description.trim()}
                                        style={{ flex: 2, height: 46, borderRadius: 14, border: "none", background: form.title.trim() && form.description.trim() ? "linear-gradient(135deg, #6366f1, #a855f7)" : "#e5e7eb", color: form.title.trim() && form.description.trim() ? "white" : "#9ca3af", fontWeight: 800, fontSize: 14.5, cursor: form.title.trim() && form.description.trim() ? "pointer" : "not-allowed", boxShadow: form.title.trim() && form.description.trim() ? "0 4px 14px rgba(99,102,241,0.4)" : "none" }}>
                                        + Create Notification
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}