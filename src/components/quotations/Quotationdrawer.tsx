"use client";

import { type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  X,
  Building2,
  IndianRupee,
  Briefcase,
  Send,
  Download,
  Plus,
  Trash2,
  ChevronDown,
  User2,
  Mail,
  Hash,
  Percent,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  type Quotation,
  type LineItem,
  type QuotationStatus,
} from "@/mock/quotations";
import { type Client } from "@/mock/clients";
import { type FormState } from "@/components/quotations/Formstate";
import { Section, Field, Row } from "@/components/quotations/Formlayout";
import {
  PROJECT_TYPES,
  METRO_STEEL_CATALOG,
} from "@/components/quotations/Quotation constants";
import { fmtINR } from "@/components/quotations/Formatters";
import { calcTotals } from "../../lib/quotations/calcTotals";

interface QuotationDrawerProps {
  open: boolean;
  editing: Quotation | null;
  form: FormState;
  totals: ReturnType<typeof calcTotals>;
  leads: any[];
  clients: Client[];
  materials: any[];
  onClose: () => void;
  onFormChange: (patch: Partial<FormState>) => void;
  onUpdateItem: (id: string, patch: Partial<LineItem>) => void;
  onAddItem: () => void;
  onRemoveItem: (id: string) => void;
  onSave: (e: FormEvent, forceStatus?: QuotationStatus) => void;
  onPreview: () => void;
}

export function QuotationDrawer({
  open,
  editing,
  form,
  totals,
  leads,
  clients,
  materials,
  onClose,
  onFormChange,
  onUpdateItem,
  onAddItem,
  onRemoveItem,
  onSave,
  onPreview,
}: QuotationDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.form
            onSubmit={onSave}
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="relative flex h-full w-full max-w-[800px] flex-col bg-slate-50 shadow-[0_0_80px_rgb(0,0,0,0.2)] overflow-hidden"
          >
            {/* Header */}
            <DrawerHeader editing={editing} form={form} onClose={onClose} />

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8 scrollbar-hide">
              {/* Client Details */}
              <Section title="Client Details" icon={Building2}>
                <ClientDetailsSection
                  form={form}
                  leads={leads}
                  clients={clients}
                  onFormChange={onFormChange}
                />
              </Section>

              {/* Send Options */}
              <Section title="Send Options" icon={Mail}>
                <SendOptionsSection form={form} onFormChange={onFormChange} />
              </Section>

              {/* Project Info */}
              <Section title="Project Information" icon={Briefcase}>
                <ProjectInfoSection form={form} onFormChange={onFormChange} />
              </Section>

              {/* Line Items */}
              <Section title="Line Items" icon={FileText}>
                <LineItemsSection
                  form={form}
                  totals={totals}
                  materials={materials}
                  onFormChange={onFormChange}
                  onUpdateItem={onUpdateItem}
                  onAddItem={onAddItem}
                  onRemoveItem={onRemoveItem}
                />
              </Section>

              {/* Terms */}
              <Section title="Terms & Conditions" icon={FileText}>
                <TermsSection form={form} onFormChange={onFormChange} />
              </Section>

              <div className="h-8" />
            </div>

            {/* Footer */}
            <DrawerFooter
              editing={editing}
              form={form}
              totals={totals}
              onClose={onClose}
              onSave={onSave}
              onPreview={onPreview}
            />
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ─── Sub-components ─────────────────────────────────────────────────────── */

function DrawerHeader({
  editing,
  form,
  onClose,
}: {
  editing: Quotation | null;
  form: FormState;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center justify-between border-b border-white bg-white px-8 py-6 z-10 shadow-sm relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
      <div className="relative flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-900 border border-slate-100 shadow-sm shrink-0">
          <FileText size={28} strokeWidth={1.5} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {editing ? "Edit Quotation" : "New Quotation"}
          </h2>
          <p className="mt-1 text-sm font-medium text-slate-500 flex items-center gap-2">
            <span className="font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-md">
              {editing ? editing.id : form.id}
            </span>
            {editing
              ? `Version ${editing.version}`
              : "Compose proposal details"}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="rounded-full h-10 w-10 flex items-center justify-center bg-white border border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm z-10"
      >
        <X size={20} />
      </button>
    </div>
  );
}

function ClientDetailsSection({
  form,
  leads,
  clients,
  onFormChange,
}: {
  form: FormState;
  leads: any[];
  clients: Client[];
  onFormChange: (patch: Partial<FormState>) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
      <div className="md:col-span-2">
        <Field
          label="Select from Available CRM Leads or Clients (Autofills details)"
          icon={Briefcase}
        >
          <div className="relative">
            <select
              value={form.leadId || ""}
              onChange={(e) => {
                const selectedId = e.target.value;
                if (!selectedId) {
                  onFormChange({
                    leadId: "",
                    companyName: "",
                    contactPerson: "",
                    contactEmail: "",
                  });
                  return;
                }
                const selectedClient = clients.find((c) => c.id === selectedId);
                if (selectedClient) {
                  onFormChange({
                    leadId: selectedClient.id,
                    companyName: selectedClient.name,
                    contactPerson: selectedClient.name,
                    contactEmail: selectedClient.email,
                  });
                  return;
                }
                const selectedLead = leads.find((l) => l.id === selectedId);
                if (selectedLead) {
                  onFormChange({
                    leadId: selectedLead.id,
                    companyName:
                      selectedLead.type === "ORGANISATION"
                        ? selectedLead.companyName || ""
                        : selectedLead.individualName || "",
                    contactPerson: selectedLead.contactPerson || "",
                    contactEmail: selectedLead.email || "",
                  });
                }
              }}
              className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-11 pr-10 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-primary-500/20 shadow-sm transition-all cursor-pointer"
            >
              <option value="">-- Choose Lead or Client --</option>
              {clients.length > 0 && (
                <optgroup label="💼 Converted CRM Clients">
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} - {c.name}
                    </option>
                  ))}
                </optgroup>
              )}
              {leads.length > 0 && (
                <optgroup label="⚡ Active CRM Leads">
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.id} -{" "}
                      {l.type === "ORGANISATION"
                        ? l.companyName
                        : l.individualName}{" "}
                      ({l.contactPerson})
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>
        </Field>
      </div>

      <Field label="Company / Client Name" icon={Building2}>
        <Input
          required
          placeholder="e.g. Nimbus Logistics"
          value={form.companyName}
          onChange={(e) => onFormChange({ companyName: e.target.value })}
          className="h-12 bg-white border-slate-200 rounded-xl hover:border-primary-300 focus:border-primary-500 transition-colors shadow-sm font-semibold"
        />
      </Field>
      <Field label="Lead / Opportunity ID" icon={Hash}>
        <Input
          placeholder="LD-2049"
          value={form.leadId}
          onChange={(e) => onFormChange({ leadId: e.target.value })}
          className="h-12 bg-white border-slate-200 rounded-xl hover:border-primary-300 focus:border-primary-500 transition-colors shadow-sm font-semibold"
        />
      </Field>
      <Field label="Contact Person" icon={User2}>
        <Input
          placeholder="Full name"
          value={form.contactPerson}
          onChange={(e) => onFormChange({ contactPerson: e.target.value })}
          className="h-12 bg-white border-slate-200 rounded-xl hover:border-primary-300 focus:border-primary-500 transition-colors shadow-sm font-semibold"
        />
      </Field>
      <Field label="Contact Email" icon={Mail}>
        <Input
          type="email"
          placeholder="name@company.com"
          value={form.contactEmail}
          onChange={(e) => onFormChange({ contactEmail: e.target.value })}
          className="h-12 bg-white border-slate-200 rounded-xl hover:border-primary-300 focus:border-primary-500 transition-colors shadow-sm"
        />
      </Field>
    </div>
  );
}

function SendOptionsSection({
  form,
  onFormChange,
}: {
  form: FormState;
  onFormChange: (patch: Partial<FormState>) => void;
}) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">
        Select how the quotation should be sent when it is ready.
      </p>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <label className="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm font-medium shadow-sm transition-colors cursor-pointer hover:border-primary-300">
          <input
            type="checkbox"
            checked={form.sendViaEmail}
            onChange={() => onFormChange({ sendViaEmail: !form.sendViaEmail })}
            className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
          />
          <span>
            Email
            <span className="block text-xs font-normal text-slate-400">
              {form.contactEmail || "Client email not set"}
            </span>
          </span>
        </label>
        <label className="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm font-medium shadow-sm transition-colors cursor-pointer hover:border-primary-300">
          <input
            type="checkbox"
            checked={form.sendViaWhatsApp}
            onChange={() =>
              onFormChange({ sendViaWhatsApp: !form.sendViaWhatsApp })
            }
            className="h-4 w-4 rounded border-slate-300 text-green-600 focus:ring-green-500 cursor-pointer"
          />
          <span>
            WhatsApp
            <span className="block text-xs font-normal text-slate-400">
              Send quote link to client chat
            </span>
          </span>
        </label>
      </div>
    </div>
  );
}

function ProjectInfoSection({
  form,
  onFormChange,
}: {
  form: FormState;
  onFormChange: (patch: Partial<FormState>) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
      <div className="md:col-span-2">
        <Field label="Project Type / Preference" icon={Briefcase}>
          <div className="relative">
            <select
              value={
                PROJECT_TYPES.includes(form.projectReference ?? "")
                  ? (form.projectReference ?? "")
                  : ""
              }
              onChange={(e) =>
                onFormChange({ projectReference: e.target.value })
              }
              className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-primary-500/20 shadow-sm transition-all cursor-pointer"
            >
              <option value="">-- Select Project Type --</option>
              {PROJECT_TYPES.map((pt) => (
                <option key={pt} value={pt}>
                  {pt}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>
        </Field>
      </div>

      <Field label="Custom Project Reference" icon={Briefcase}>
        <Input
          placeholder="e.g. TMS Rollout — Phase 2"
          value={form.projectReference ?? ""}
          onChange={(e) => onFormChange({ projectReference: e.target.value })}
          className="h-12 bg-white border-slate-200 rounded-xl hover:border-primary-300 focus:border-primary-500 transition-colors shadow-sm"
        />
      </Field>

      <div className="md:col-span-2">
        <Field label="Scope Summary" icon={FileText}>
          <textarea
            rows={3}
            placeholder="Brief scope of work the client will see at the top of the quote."
            value={form.description}
            onChange={(e) => onFormChange({ description: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary-500/20 shadow-sm transition-all resize-none min-h-[100px]"
          />
        </Field>
      </div>
    </div>
  );
}

function LineItemsSection({
  form,
  totals,
  materials,
  onFormChange,
  onUpdateItem,
  onAddItem,
  onRemoveItem,
}: {
  form: FormState;
  totals: ReturnType<typeof calcTotals>;
  materials: any[];
  onFormChange: (patch: Partial<FormState>) => void;
  onUpdateItem: (id: string, patch: Partial<LineItem>) => void;
  onAddItem: () => void;
  onRemoveItem: (id: string) => void;
}) {
  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-100">
              <tr>
                <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-widest text-slate-500 whitespace-nowrap min-w-[200px]">
                  Description
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-widest text-slate-500 whitespace-nowrap w-24">
                  Qty
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-widest text-slate-500 whitespace-nowrap w-32">
                  Rate
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-widest text-slate-500 whitespace-nowrap w-24">
                  Disc%
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-widest text-slate-500 whitespace-nowrap w-24">
                  GST%
                </th>
                <th className="px-4 py-3 text-right text-[11px] font-black uppercase tracking-widest text-slate-500 whitespace-nowrap w-32">
                  Amount
                </th>
                <th className="px-4 py-3 w-12" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {form.items.map((it) => (
                <tr
                  key={it.id}
                  className="group hover:bg-slate-50/50 transition-colors"
                >
                  <td className="px-4 py-3 align-top min-w-[240px]">
                    <div className="flex flex-col gap-2">
                      <select
                        onChange={(e) => {
                          const val = e.target.value;
                          if (!val) return;
                          if (val === "CUSTOM") {
                            onUpdateItem(it.id, {
                              description: "",
                              unit: "Nos",
                            });
                            return;
                          }
                          const mat = materials.find((m) => m.name === val);
                          if (mat) {
                            onUpdateItem(it.id, {
                              description: mat.name,
                              unit: mat.unit,
                              rate: mat.price,
                            });
                            return;
                          }
                          const wrk = METRO_STEEL_CATALOG.WORK.find(
                            (w) => w.name === val,
                          );
                          if (wrk) {
                            onUpdateItem(it.id, {
                              description: wrk.name,
                              unit: wrk.unit,
                              rate: wrk.rate,
                            });
                          }
                        }}
                        className="text-xs bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold text-slate-700 focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 outline-none w-full"
                        value={
                          materials.some((m) => m.name === it.description)
                            ? it.description
                            : METRO_STEEL_CATALOG.WORK.some(
                                  (w) => w.name === it.description,
                                )
                              ? it.description
                              : it.description
                                ? "CUSTOM"
                                : ""
                        }
                      >
                        <option value="">-- Choose Item Catalog --</option>
                        <option value="CUSTOM">✍️ Custom Material/Work</option>
                        <optgroup label="📦 Inventory Materials">
                          {materials.map((m) => (
                            <option key={m.id} value={m.name}>
                              {m.name} (₹{m.price}/{m.unit})
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="⚙️ Fabrication & Assembly Work">
                          {METRO_STEEL_CATALOG.WORK.map((w) => (
                            <option key={w.name} value={w.name}>
                              {w.name} (₹{w.rate}/{w.unit})
                            </option>
                          ))}
                        </optgroup>
                      </select>
                      <input
                        placeholder="Service or product description..."
                        value={it.description}
                        onChange={(e) =>
                          onUpdateItem(it.id, { description: e.target.value })
                        }
                        className="w-full bg-transparent text-xs font-semibold text-slate-800 outline-none placeholder:text-slate-300 py-1.5 border-b border-transparent focus:border-primary-500 transition-colors"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <input
                      type="number"
                      min={0}
                      value={it.qty}
                      onChange={(e) =>
                        onUpdateItem(it.id, { qty: Number(e.target.value) })
                      }
                      className="w-full bg-transparent text-sm font-bold tabular-nums outline-none py-2 border-b-2 border-transparent focus:border-primary-500 transition-colors"
                    />
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mt-1 bg-slate-100 px-1.5 py-0.5 rounded w-max">
                      {it.unit}
                    </span>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <div className="relative">
                      <span className="absolute left-0 top-2 text-slate-400 text-sm">
                        ₹
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={it.rate}
                        onChange={(e) =>
                          onUpdateItem(it.id, { rate: Number(e.target.value) })
                        }
                        className="w-full bg-transparent text-sm font-bold tabular-nums outline-none pl-4 py-2 border-b-2 border-transparent focus:border-primary-500 transition-colors"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={it.discount}
                      onChange={(e) =>
                        onUpdateItem(it.id, {
                          discount: Number(e.target.value),
                        })
                      }
                      className="w-full bg-transparent text-sm tabular-nums outline-none py-2 border-b-2 border-transparent focus:border-primary-500 transition-colors"
                    />
                  </td>
                  <td className="px-4 py-3 align-top">
                    <select
                      value={it.taxRate}
                      onChange={(e) =>
                        onUpdateItem(it.id, { taxRate: Number(e.target.value) })
                      }
                      className="w-full bg-transparent text-sm font-bold tabular-nums outline-none py-2 border-b-2 border-transparent focus:border-primary-500 transition-colors cursor-pointer appearance-none"
                    >
                      {[0, 5, 12, 18, 28].map((g) => (
                        <option key={g} value={g}>
                          {g}%
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right align-top pt-4 text-sm font-bold tabular-nums text-slate-900">
                    {fmtINR(it.amount)}
                  </td>
                  <td className="px-2 py-3 align-top pt-3">
                    <button
                      type="button"
                      onClick={() => onRemoveItem(it.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-danger-100 hover:text-danger-600 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onAddItem}
            className="rounded-xl font-bold text-slate-600 border-slate-200 hover:bg-white hover:text-slate-900 gap-2 h-10 shadow-sm"
          >
            <Plus size={16} /> Add Line Item
          </Button>
        </div>
      </div>

      {/* Cost Breakdown Panel */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <ExtraCostInputs form={form} totals={totals} onFormChange={onFormChange} />
        <TotalBreakdown form={form} totals={totals} />
      </div>
    </>
  );
}

function ExtraCostInputs({
  form,
  totals,
  onFormChange,
}: {
  form: FormState;
  totals: ReturnType<typeof calcTotals>;
  onFormChange: (patch: Partial<FormState>) => void;
}) {
  const numField = (
    key: keyof Pick<
      FormState,
      "labourCost" | "transportCost" | "miscCost" | "globalDiscount"
    >,
    label: string,
    colorClass = "",
  ) => (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1">
        {label} (₹)
      </label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
          ₹
        </span>
        <input
          type="number"
          min={0}
          value={form[key] as number}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const val = e.target.value;
            const num = Number(val);
            if (val.startsWith("0") && val.length > 1)
              e.target.value = num.toString();
            onFormChange({ [key]: num } as Partial<FormState>);
          }}
          className={cn(
            "h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-7 pr-3 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 shadow-sm transition-colors tabular-nums",
            colorClass,
          )}
        />
      </div>
    </div>
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3.5">
      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2">
        Extra Cost Inputs
      </h4>

      <div className="grid grid-cols-2 gap-4">
        {numField("labourCost", "Labour Cost")}
        {numField("transportCost", "Transport Cost")}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Labour GST (%)
          </label>
          <div className="relative">
            <select
              value={form.labourGstRate ?? form.gstRate ?? 18}
              onChange={(e) => onFormChange({ labourGstRate: Number(e.target.value) })}
              className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-8 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 shadow-sm transition-colors cursor-pointer"
            >
              {[0, 5, 12, 18, 28].map((rate) => (
                <option key={rate} value={rate}>
                  {rate}% GST
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Transport GST (%)
          </label>
          <div className="relative">
            <select
              value={form.transportGstRate ?? form.gstRate ?? 18}
              onChange={(e) => onFormChange({ transportGstRate: Number(e.target.value) })}
              className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-8 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 shadow-sm transition-colors cursor-pointer"
            >
              {[0, 5, 12, 18, 28].map((rate) => (
                <option key={rate} value={rate}>
                  {rate}% GST
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>
        </div>
      </div>

      {(totals.labourCost > 0 || totals.transportCost > 0) && (
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5 text-[11px]">
          <div className="flex justify-between items-center text-slate-500 font-semibold">
            <span>Labour GST ({form.labourGstRate ?? form.gstRate ?? 18}%):</span>
            <span className="font-bold font-mono text-slate-700">{fmtINR(totals.labourGst)}</span>
          </div>
          <div className="flex justify-between items-center text-slate-500 font-semibold">
            <span>Transport GST ({form.transportGstRate ?? form.gstRate ?? 18}%):</span>
            <span className="font-bold font-mono text-slate-700">{fmtINR(totals.transportGst)}</span>
          </div>
          <div className="flex justify-between items-center pt-1.5 border-t border-slate-200/60 font-bold text-slate-700">
            <span>Labour & Transport GST Total:</span>
            <span className="font-mono text-primary-600">{fmtINR(totals.labourGst + totals.transportGst)}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {numField("miscCost", "Misc. Cost")}
        {numField("globalDiscount", "Global Discount", "text-danger-600")}
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">
          Remark
        </label>
        <input
          type="text"
          placeholder="Enter remark..."
          value={form.remark}
          onChange={(e) => onFormChange({ remark: e.target.value })}
          className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-3 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 shadow-sm transition-colors"
        />
      </div>
    </div>
  );
}

function TotalBreakdown({
  form,
  totals,
}: {
  form: FormState;
  totals: ReturnType<typeof calcTotals>;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">
        Grand Total Breakdown
      </h4>
      <Row
        label="Material Cost"
        value={fmtINR(totals.subTotal)}
      />
      {totals.materialsGst > 0 && (
        <Row
          label="GST from Materials"
          value={fmtINR(totals.materialsGst)}
          className="text-xs text-slate-500 font-medium pl-3"
        />
      )}
      {totals.labourCost > 0 && (
        <>
          <Row 
            label="Labour Cost" 
            value={fmtINR(totals.labourCost)} 
            className="text-xs text-slate-500 font-medium pl-3"
          />
          <Row
            label={`GST from Labour Cost (${form.labourGstRate ?? form.gstRate ?? 18}%)`}
            value={fmtINR(totals.labourGst)}
            className="text-[11px] text-slate-400 font-medium pl-6"
          />
        </>
      )}
      {totals.transportCost > 0 && (
        <>
          <Row 
            label="Transportation Cost" 
            value={fmtINR(totals.transportCost)} 
            className="text-xs text-slate-500 font-medium pl-3"
          />
          <Row
            label={`GST from Transportation Cost (${form.transportGstRate ?? form.gstRate ?? 18}%)`}
            value={fmtINR(totals.transportGst)}
            className="text-[11px] text-slate-400 font-medium pl-6"
          />
        </>
      )}
      {totals.miscCost > 0 && (
        <Row label="Miscellaneous Cost" value={fmtINR(totals.miscCost)} />
      )}
      {totals.globalDiscount > 0 && (
        <Row
          label="Misc / Global Discount"
          value={`− ${fmtINR(totals.globalDiscount)}`}
          className="text-danger-600 font-bold"
        />
      )}
      {Math.abs(totals.rounded) > 0 && (
        <Row
          label="Rounding"
          value={`${totals.rounded > 0 ? "+" : ""}${fmtINR(totals.rounded)}`}
        />
      )}
      <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-4">
        <span className="text-base font-bold text-slate-900">Grand Total</span>
        <span className="text-2xl font-black tabular-nums text-primary-600 tracking-tight">
          {fmtINR(totals.grandTotal)}
        </span>
      </div>
    </div>
  );
}

function TermsSection({
  form,
  onFormChange,
}: {
  form: FormState;
  onFormChange: (patch: Partial<FormState>) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-6">
      <Field label="Payment Terms" icon={IndianRupee}>
        <textarea
          rows={2}
          value={form.paymentTerms}
          onChange={(e) => onFormChange({ paymentTerms: e.target.value })}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary-500/20 shadow-sm transition-all resize-none"
        />
      </Field>
      <Field label="Internal Notes" icon={FileText}>
        <textarea
          rows={2}
          placeholder="Not visible to the client."
          value={form.notes ?? ""}
          onChange={(e) => onFormChange({ notes: e.target.value })}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary-500/20 shadow-sm transition-all resize-none"
        />
      </Field>
    </div>
  );
}

function DrawerFooter({
  editing,
  form,
  totals,
  onClose,
  onSave,
  onPreview,
}: {
  editing: Quotation | null;
  form: FormState;
  totals: ReturnType<typeof calcTotals>;
  onClose: () => void;
  onSave: (e: FormEvent, forceStatus?: QuotationStatus) => void;
  onPreview: () => void;
}) {
  const canSend = form.sendViaEmail || form.sendViaWhatsApp;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-200 bg-white px-8 py-5 shadow-[0_-10px_20px_rgb(0,0,0,0.02)] z-10 gap-4">
      <div className="text-sm font-medium text-slate-500 flex items-center gap-2">
        Grand Total
        <span className="font-black text-lg text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">
          {fmtINR(totals.grandTotal)}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
        <Button
          type="button"
          variant="ghost"
          onClick={onClose}
          className="h-12 font-bold rounded-xl hover:bg-slate-100 hidden sm:flex"
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-12 flex-1 sm:flex-none gap-2 font-bold rounded-xl border-slate-200 shadow-sm hover:bg-slate-50"
          onClick={onPreview}
        >
          <Download size={16} /> Preview PDF
        </Button>
        {!editing ? (
          <>
            <Button
              type="button"
              variant="outline"
              className="h-12 flex-1 sm:flex-none gap-2 font-bold rounded-xl border-slate-200 shadow-sm hover:bg-slate-50"
              onClick={(e) => onSave(e as unknown as FormEvent, "DRAFT")}
            >
              Save Draft
            </Button>
            <Button
              type="button"
              disabled={!canSend}
              className={cn(
                "h-12 w-full sm:w-auto gap-2 font-bold rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white shadow-[0_8px_20px_rgb(79,70,229,0.25)] hover:-translate-y-0.5 transition-all border-0",
                !canSend &&
                  "opacity-50 cursor-not-allowed hover:from-primary-600 hover:to-secondary-600",
              )}
              onClick={(e) => onSave(e as unknown as FormEvent, "SENT")}
            >
              <Send size={16} /> Send
            </Button>
          </>
        ) : (
          <Button
            type="button"
            className="h-12 w-full sm:w-auto gap-2 font-bold rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white shadow-[0_8px_20px_rgb(79,70,229,0.25)] hover:-translate-y-0.5 transition-all border-0"
            onClick={(e) => onSave(e as unknown as FormEvent)}
          >
            <Send size={16} /> Save Changes
          </Button>
        )}
      </div>
    </div>
  );
}
