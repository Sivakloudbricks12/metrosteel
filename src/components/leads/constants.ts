import { LeadStatus } from "@/mock/leads";

export const STAGES: { id: LeadStatus; title: string; color: string }[] = [
  { id: "NEW", title: "New", color: "bg-primary-500" },
  { id: "CONTACTED", title: "Contacted", color: "bg-warning-500" },
  { id: "QUOTATION_SENT", title: "Quoted", color: "bg-secondary-500" },
  { id: "NEGOTIATION", title: "Negotiating", color: "bg-purple-500" },
  { id: "WON", title: "Won", color: "bg-success-500" },
  { id: "LOST", title: "Lost", color: "bg-danger-500" },
];

export const VALIDATION_PATTERNS = {
  pan: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
  gst: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
  ifsc: /^[A-Z]{4}0[A-Z0-9]{6}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^[6-9]\d{9}$/,
  accountNumber: /^\d{9,18}$/,
};