"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  UserCircle,
  Bell,
  Building2,
  Palette,
  MapPin,
  Receipt,
  Ruler,
  FileText,
  Settings2,
  AlertTriangle,
  Plus,
  Trash2,
  Percent,
  Check,
  Upload,
  X,
  Eye,
  EyeOff,
  ChevronRight,
  Save,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

type SectionId =
  | "profile"
  | "notifications"
  | "company"
  | "branding"
  | "address"
  | "gst"
  | "units"
  | "invoice"
  | "production"


interface Unit {
  name: string;
  abbr: string;
  category: string;
  type: "Base" | "Derived";
}

interface GSTRate {
  value: number;
}

// ─── Nav Config ──────────────────────────────────────────────────────────────

const NAV_SECTIONS = [
  {
    label: "Account",
    items: [
      { id: "profile" as SectionId, label: "My profile", icon: UserCircle },
      { id: "notifications" as SectionId, label: "Notifications", icon: Bell },
    ],
  },
  {
    label: "Company",
    items: [
      { id: "company" as SectionId, label: "Company details", icon: Building2 },
      { id: "branding" as SectionId, label: "Logo & branding", icon: Palette },
      { id: "address" as SectionId, label: "Address & location", icon: MapPin },
    ],
  },
  {
    label: "Configuration",
    items: [
      { id: "gst" as SectionId, label: "GST & tax", icon: Receipt },
      { id: "units" as SectionId, label: "Units & measures", icon: Ruler },
      { id: "invoice" as SectionId, label: "Invoice defaults", icon: FileText },
      { id: "production" as SectionId, label: "Production config", icon: Settings2 },
    ],
  },
];

// ─── Reusable UI Primitives ───────────────────────────────────────────────────

const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden", className)}>
    {children}
  </div>
);

const CardHeader = ({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30">
    <div className="min-w-0">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0 [&_button]:w-full sm:[&_button]:w-auto">{action}</div>}
  </div>
);

const CardBody = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("p-4 sm:p-6", className)}>{children}</div>
);

const CardFooter = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3 px-4 py-3.5 sm:px-6 sm:py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 [&_button]:w-full sm:[&_button]:w-auto">
    {children}
  </div>
);

const Field = ({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={cn("flex flex-col gap-1.5", className)}>
    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 tracking-wide">{label}</label>
    {children}
    {hint && <p className="text-[11px] text-slate-400 dark:text-slate-500">{hint}</p>}
  </div>
);

const Input = ({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    className={cn(
      "h-10 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-3 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all",
      className
    )}
    {...props}
  />
);

const Textarea = ({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea
    className={cn(
      "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-3 py-2.5 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all resize-none",
      className
    )}
    {...props}
  />
);

const Select = ({
  children,
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select
    className={cn(
      "h-10 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all",
      className
    )}
    {...props}
  >
    {children}
  </select>
);

const Btn = ({
  children,
  variant = "default",
  size = "md",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "primary" | "danger";
  size?: "sm" | "md";
}) => (
  <button
    className={cn(
      "inline-flex items-center gap-2 font-semibold rounded-xl transition-all",
      size === "sm" ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm",
      variant === "primary" && "bg-primary-600 hover:bg-primary-700 text-white shadow-sm",
      variant === "danger" && "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30",
      variant === "default" && "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700",
      className
    )}
    {...props}
  >
    {children}
  </button>
);

const Toggle = ({ defaultChecked = false }: { defaultChecked?: boolean }) => {
  const [on, setOn] = useState(defaultChecked);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setOn(!on)}
      className={cn(
        "relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0",
        on ? "bg-primary-600" : "bg-slate-200 dark:bg-slate-700"
      )}
    >
      <span
        className={cn(
          "inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
          on ? "translate-x-6" : "translate-x-1"
        )}
      />
    </button>
  );
};

const ToggleRow = ({
  title,
  subtitle,
  defaultChecked = false,
}: {
  title: string;
  subtitle: string;
  defaultChecked?: boolean;
}) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 py-3.5 border-b border-slate-100 dark:border-slate-800 last:border-none first:pt-0 last:pb-0">
    <div className="min-w-0 flex-1">
      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{title}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
    </div>
    <Toggle defaultChecked={defaultChecked} />
  </div>
);

const SaveButton = ({ label = "Save changes", onClick }: { label?: string; onClick?: () => void }) => {
  const [saved, setSaved] = useState(false);
  return (
    <Btn
      variant="primary"
      onClick={() => {
        if (onClick) onClick();
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }}
    >
      {saved ? <Check size={15} /> : <Save size={15} />}
      {saved ? "Saved!" : label}
    </Btn>
  );
};

// ─── Modal ────────────────────────────────────────────────────────────────────

const Modal = ({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) => (
  <AnimatePresence>
    {open && (
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.18 }}
          className="bg-white dark:bg-slate-900 rounded-t-2xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md max-h-[90vh] sm:max-h-[85vh] overflow-hidden flex flex-col"
        >
          <div className="flex items-start justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 shrink-0">
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{title}</h3>
              {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
            </div>
            <button
              onClick={onClose}
              className="h-8 w-8 shrink-0 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
            >
              <X size={16} />
            </button>
          </div>
          <div className="p-4 sm:p-6 overflow-y-auto">{children}</div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

// ─── Sections ─────────────────────────────────────────────────────────────────

// Profile
const ProfileSection = () => {
  const [showPw, setShowPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const [firstName, setFirstName] = useState("Arun");
  const [lastName, setLastName] = useState("Sharma");
  const [email, setEmail] = useState("arun@metrofab.in");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [role, setRole] = useState("super_admin");
  const [avatar, setAvatar] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load from localstorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("metro_crm_profile");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.firstName) setFirstName(parsed.firstName);
          if (parsed.lastName) setLastName(parsed.lastName);
          if (parsed.email) setEmail(parsed.email);
          if (parsed.phone) setPhone(parsed.phone);
          if (parsed.role) setRole(parsed.role);
          if (parsed.avatar) setAvatar(parsed.avatar);
        } catch (e) {
          console.error("Failed to parse saved profile:", e);
        }
      }
    }
  }, []);

  const handleSave = () => {
    if (typeof window !== "undefined") {
      const data = { firstName, lastName, email, phone, role, avatar };
      localStorage.setItem("metro_crm_profile", JSON.stringify(data));
    }
  };

  const handleDiscard = () => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("metro_crm_profile");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setFirstName(parsed.firstName || "Arun");
          setLastName(parsed.lastName || "Sharma");
          setEmail(parsed.email || "arun@metrofab.in");
          setPhone(parsed.phone || "+91 98765 43210");
          setRole(parsed.role || "super_admin");
          setAvatar(parsed.avatar || "");
        } catch (e) {
          console.error(e);
        }
      } else {
        setFirstName("Arun");
        setLastName("Sharma");
        setEmail("arun@metrofab.in");
        setPhone("+91 98765 43210");
        setRole("super_admin");
        setAvatar("");
      }
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Image must be less than 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setAvatar(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveAvatar = () => {
    setAvatar("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader title="My profile" subtitle="Personal account information" />
        <CardBody>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 mb-6">
            <div className="relative group h-20 w-20 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0 mx-auto sm:mx-0 overflow-hidden">
              {avatar ? (
                <img src={avatar} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <UserCircle size={36} className="text-slate-300 dark:text-slate-600" />
              )}
            </div>
            <div className="text-center sm:text-left flex flex-col sm:flex-row items-center gap-2">
              <Btn type="button" variant="primary" size="sm" onClick={handleUploadClick} className="w-full sm:w-auto justify-center">
                <Upload size={13} />
                Upload photo
              </Btn>
              {avatar && (
                <Btn type="button" variant="danger" size="sm" onClick={handleRemoveAvatar} className="w-full sm:w-auto justify-center">
                  <Trash2 size={13} />
                  Remove
                </Btn>
              )}
              <p className="text-[11px] text-slate-400 mt-1.5 sm:mt-0 sm:ml-2">JPG or PNG, max 2 MB</p>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarChange}
              accept="image/*"
              className="hidden"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <Field label="First name">
              <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </Field>
            <Field label="Last name">
              <Input value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </Field>
          </div>
          <Field label="Email address" className="mb-4">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Phone">
              <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <Field label="Role">
              <Select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="super_admin">Super admin</option>
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
              </Select>
            </Field>
          </div>
        </CardBody>
        <CardFooter>
          <Btn type="button" variant="default" onClick={handleDiscard}>Discard</Btn>
          <SaveButton label="Save profile" onClick={handleSave} />
        </CardFooter>
      </Card>

      <Card>
        <CardHeader title="Change password" subtitle="Update your login credentials" />
        <CardBody>
          <Field label="Current password" className="mb-4">
            <div className="relative">
              <Input type={showPw ? "text" : "password"} placeholder="••••••••" className="pr-10" />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPw ? <Eye size={15} /> : <EyeOff size={15} />}
              </button>
            </div>
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="New password">
              <div className="relative">
                <Input type={showNewPw ? "text" : "password"} placeholder="Min 8 characters" className="pr-10" />
                <button
                  type="button"
                  onClick={() => setShowNewPw(!showNewPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showNewPw ? <Eye size={15} /> : <EyeOff size={15} />}
                </button>
              </div>
            </Field>
            <Field label="Confirm password">
              <div className="relative">
                <Input type={showConfirmPw ? "text" : "password"} placeholder="Repeat password" className="pr-10" />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw(!showConfirmPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showConfirmPw ? <Eye size={15} /> : <EyeOff size={15} />}
                </button>
              </div>
            </Field>
          </div>
        </CardBody>
        <CardFooter>
          <SaveButton label="Update password" />
        </CardFooter>
      </Card>
    </div>
  );
};

// Notifications
const NotificationsSection = () => (
  <div className="space-y-5">
    <Card>
      <CardHeader title="Email notifications" subtitle="Alerts sent to your registered email" />
      <CardBody>
        <ToggleRow title="New lead assigned" subtitle="When a lead is assigned to you or your team" defaultChecked />
        <ToggleRow title="Quotation approved / rejected" subtitle="Client action on any sent quotation" defaultChecked />
        <ToggleRow title="Invoice overdue" subtitle="Payment not received past due date" defaultChecked />
        <ToggleRow title="Production job started" subtitle="When a work order enters production" />
        <ToggleRow title="Low stock alert" subtitle="Inventory drops below minimum threshold" defaultChecked />
        <ToggleRow title="Delivery dispatched" subtitle="When a shipment is marked dispatched" />
        <ToggleRow title="New member joined" subtitle="Admin alert when a new user registers" />
      </CardBody>
      <CardFooter>
        <SaveButton label="Save preferences" />
      </CardFooter>
    </Card>

    <Card>
      <CardHeader title="In-app notifications" subtitle="Alerts inside the Metro Fabrication dashboard" />
      <CardBody>
        <ToggleRow title="Task reminders" subtitle="Popup reminders for pending tasks" defaultChecked />
        <ToggleRow title="Chat & comments" subtitle="When someone tags you in a note" defaultChecked />
        <ToggleRow title="System announcements" subtitle="Updates and maintenance alerts" />
      </CardBody>
      <CardFooter>
        <SaveButton />
      </CardFooter>
    </Card>
  </div>
);

// Company
const CompanySection = () => (
  <div className="space-y-5">
    <Card>
      <CardHeader title="Company details" subtitle="Legal and operational information" />
      <CardBody>
        <Field label="Company name" className="mb-4">
          <Input defaultValue="Metro Fabrication Pvt. Ltd." />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <Field label="Industry">
            <Select>
              <option>Fabrication & Manufacturing</option>
              <option>Construction</option>
              <option>Engineering</option>
            </Select>
          </Field>
          <Field label="Founded year">
            <Input defaultValue="2011" />
          </Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <Field label="Phone">
            <Input type="tel" defaultValue="+91 40 2345 6789" />
          </Field>
          <Field label="Email">
            <Input type="email" defaultValue="info@metrofab.in" />
          </Field>
        </div>
        <Field label="Website" className="mb-4">
          <Input type="url" defaultValue="https://www.metrofab.in" />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="PAN number">
            <Input defaultValue="AABCM1234D" />
          </Field>
          <Field label="CIN">
            <Input defaultValue="U28910TG2011PTC073456" />
          </Field>
        </div>
      </CardBody>
      <CardFooter>
        <Btn variant="default">Discard</Btn>
        <SaveButton label="Save details" />
      </CardFooter>
    </Card>

    <Card>
      <CardHeader title="Bank account" subtitle="Used on invoices and payment receipts" />
      <CardBody>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <Field label="Bank name">
            <Input defaultValue="State Bank of India" />
          </Field>
          <Field label="Branch">
            <Input defaultValue="Secunderabad Main" />
          </Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <Field label="Account number">
            <Input defaultValue="•••• •••• 4512" />
          </Field>
          <Field label="IFSC code">
            <Input defaultValue="SBIN0004321" />
          </Field>
        </div>
        <Field label="Account holder name">
          <Input defaultValue="Metro Fabrication Pvt. Ltd." />
        </Field>
      </CardBody>
      <CardFooter>
        <SaveButton label="Save bank details" />
      </CardFooter>
    </Card>
  </div>
);

// Branding
const BrandingSection = () => (
  <div className="space-y-5">
    <Card>
      <CardHeader title="Logo & branding" subtitle="Appears on invoices, quotations, and client portals" />
      <CardBody>
        <Field label="Company logo" className="mb-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="h-20 w-20 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center flex-shrink-0 mx-auto sm:mx-0">
              <Building2 size={28} className="text-slate-300 dark:text-slate-600" />
            </div>
            <div className="text-center sm:text-left">
              <Btn variant="primary" size="sm" className="w-full sm:w-auto justify-center">
                <Upload size={13} />
                Upload logo
              </Btn>
              <p className="text-[11px] text-slate-400 mt-1.5">PNG or SVG, min 200×200px, max 1 MB</p>
            </div>
          </div>
        </Field>
        <Field label="Favicon / app icon" className="mb-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="h-12 w-12 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center flex-shrink-0 mx-auto sm:mx-0">
              <Building2 size={18} className="text-slate-300 dark:text-slate-600" />
            </div>
            <Btn variant="default" size="sm" className="w-full sm:w-auto justify-center">
              <Upload size={13} />
              Upload icon
            </Btn>
          </div>
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Brand colour">
            <div className="flex gap-2 items-center">
              <input type="color" defaultValue="#4F46E5" className="h-10 w-10 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer p-1 flex-shrink-0" />
              <Input defaultValue="#4F46E5" className="flex-1" />
            </div>
          </Field>
          <Field label="Accent colour">
            <div className="flex gap-2 items-center">
              <input type="color" defaultValue="#0F6E56" className="h-10 w-10 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer p-1 flex-shrink-0" />
              <Input defaultValue="#0F6E56" className="flex-1" />
            </div>
          </Field>
        </div>
      </CardBody>
      <CardFooter>
        <SaveButton label="Save branding" />
      </CardFooter>
    </Card>

    <Card>
      <CardHeader title="Document appearance" subtitle="Template style for PDF exports" />
      <CardBody>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <Field label="Invoice template">
            <Select>
              <option>Classic</option>
              <option>Modern</option>
              <option>Minimal</option>
            </Select>
          </Field>
          <Field label="Quotation template">
            <Select>
              <option>Modern</option>
              <option>Classic</option>
              <option>Minimal</option>
            </Select>
          </Field>
        </div>
        <Field label="Document footer text">
          <Textarea
            rows={2}
            defaultValue="Metro Fabrication Pvt. Ltd. | GST Reg. No. 36AABCM1234D1ZK | www.metrofab.in"
          />
        </Field>
      </CardBody>
      <CardFooter>
        <SaveButton label="Save appearance" />
      </CardFooter>
    </Card>
  </div>
);

// Address
const AddressSection = () => {
  const [sameAsReg, setSameAsReg] = useState(false);
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader title="Registered address" subtitle="Legal address as per company registration" />
        <CardBody>
          <Field label="Address line 1" className="mb-4">
            <Input defaultValue="Plot No. 24, IDA Nacharam" />
          </Field>
          <Field label="Address line 2" className="mb-4">
            <Input defaultValue="Phase II, Industrial Area" />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            <Field label="City">
              <Input defaultValue="Hyderabad" />
            </Field>
            <Field label="State">
              <Select>
                <option>Telangana</option>
                <option>Maharashtra</option>
                <option>Karnataka</option>
                <option>Tamil Nadu</option>
              </Select>
            </Field>
            <Field label="PIN code">
              <Input defaultValue="500076" />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Country">
              <Select>
                <option>India</option>
              </Select>
            </Field>
            <Field label="Google Maps link">
              <Input type="url" placeholder="https://maps.google.com/..." />
            </Field>
          </div>
        </CardBody>
        <CardFooter>
          <Btn variant="default">Discard</Btn>
          <SaveButton label="Save address" />
        </CardFooter>
      </Card>

      <Card>
        <CardHeader title="Factory / plant address" subtitle="Operations location if different from registered address" />
        <CardBody>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Same as registered address</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Use identical address for factory location</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={sameAsReg}
              onClick={() => setSameAsReg(!sameAsReg)}
              className={cn(
                "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                sameAsReg ? "bg-primary-600" : "bg-slate-200 dark:bg-slate-700"
              )}
            >
              <span className={cn("inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform", sameAsReg ? "translate-x-6" : "translate-x-1")} />
            </button>
          </div>
          <div className={cn("space-y-4 transition-opacity", sameAsReg && "opacity-40 pointer-events-none")}>
            <Field label="Address line 1">
              <Input defaultValue="Survey No. 145, Patancheru" />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="City">
                <Input defaultValue="Sangareddy" />
              </Field>
              <Field label="State">
                <Select>
                  <option>Telangana</option>
                </Select>
              </Field>
              <Field label="PIN">
                <Input defaultValue="502319" />
              </Field>
            </div>
          </div>
        </CardBody>
        <CardFooter>
          <SaveButton label="Save factory address" />
        </CardFooter>
      </Card>
    </div>
  );
};

// GST
const GSTSection = () => {
  const [rates, setRates] = useState<number[]>([5, 12, 18, 28]);
  const [modalOpen, setModalOpen] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const [hsnTags, setHsnTags] = useState<string[]>([
    "7308 – Structural steel",
    "7610 – Aluminium structures",
    "8431 – Parts for machinery",
    "998314 – Engineering services",
  ]);
  const [hsnInput, setHsnInput] = useState("");

  const addRate = () => {
    const v = Number(inputVal);
    if (!v || rates.includes(v)) return;
    setRates([...rates, v].sort((a, b) => a - b));
    setInputVal("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader title="GST registration" subtitle="Tax identity details for invoicing" />
        <CardBody>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <Field label="GSTIN">
              <Input defaultValue="36AABCM1234D1ZK" placeholder="15-digit GSTIN" />
            </Field>
            <Field label="Legal entity name">
              <Input defaultValue="Metro Fabrication Pvt. Ltd." />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="State code">
              <Select>
                <option>36 – Telangana</option>
                <option>27 – Maharashtra</option>
                <option>29 – Karnataka</option>
                <option>07 – Delhi</option>
              </Select>
            </Field>
            <Field label="Registration type">
              <Select>
                <option>Regular</option>
                <option>Composition</option>
                <option>Unregistered</option>
              </Select>
            </Field>
          </div>
        </CardBody>
        <CardFooter>
          <SaveButton label="Save GST details" />
        </CardFooter>
      </Card>

      <Card>
        <CardHeader
          title="GST rate slabs"
          subtitle="Manage all GST % used in quotations & invoices"
          action={
            <Btn variant="primary" size="sm" onClick={() => setModalOpen(true)}>
              <Plus size={13} />
              Add rate
            </Btn>
          }
        />
        <CardBody>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            <AnimatePresence>
              {rates.map((r) => (
                <motion.div
                  key={r}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="relative group bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4"
                >
                  <button
                    onClick={() => setRates(rates.filter((x) => x !== r))}
                    className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 rounded-lg flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-900/20"
                    aria-label={`Remove ${r}%`}
                  >
                    <Trash2 size={12} className="text-red-500" />
                  </button>
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-lg bg-primary-100 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 flex items-center justify-center flex-shrink-0">
                      <Percent size={16} />
                    </div>
                    <div>
                      <p className="text-xl font-black text-slate-900 dark:text-slate-100">{r}%</p>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">GST rate</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="HSN / SAC codes" subtitle="Product and service classification codes" />
        <CardBody>
          <div className="flex flex-wrap gap-2 mb-3">
            {hsnTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
              >
                {tag}
                <button
                  onClick={() => setHsnTags(hsnTags.filter((t) => t !== tag))}
                  className="text-slate-400 hover:text-red-500 transition-colors"
                  aria-label={`Remove ${tag}`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              value={hsnInput}
              onChange={(e) => setHsnInput(e.target.value)}
              placeholder="HSN / SAC code and description"
              className="flex-1 w-full min-w-0"
              onKeyDown={(e) => {
                if (e.key === "Enter" && hsnInput.trim()) {
                  setHsnTags([...hsnTags, hsnInput.trim()]);
                  setHsnInput("");
                }
              }}
            />
            <Btn
              variant="default"
              className="w-full sm:w-auto justify-center shrink-0"
              onClick={() => {
                if (hsnInput.trim()) {
                  setHsnTags([...hsnTags, hsnInput.trim()]);
                  setHsnInput("");
                }
              }}
            >
              <Plus size={14} />
              Add
            </Btn>
          </div>
        </CardBody>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setInputVal(""); }}
        title="Add GST rate"
        subtitle="Enter percentage value"
      >
        <Field label="GST percentage" className="mb-4">
          <div className="relative">
            <Input
              type="number"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="e.g. 18"
              min={0}
              max={100}
              className="pr-10"
              onKeyDown={(e) => e.key === "Enter" && addRate()}
            />
            <Percent size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>
        </Field>
        {inputVal && (
          <div className="mb-5 bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-900/30 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1">Preview</p>
            <p className="text-3xl font-black text-primary-700 dark:text-primary-300">{inputVal}%</p>
          </div>
        )}
        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3">
          <Btn variant="default" className="flex-1 justify-center w-full" onClick={() => { setModalOpen(false); setInputVal(""); }}>Cancel</Btn>
          <Btn variant="primary" className="flex-1 justify-center w-full" onClick={addRate}>Add rate</Btn>
        </div>
      </Modal>
    </div>
  );
};

// Units
const INITIAL_UNITS: Unit[] = [
  { name: "Kilogram", abbr: "kg", category: "Weight", type: "Base" },
  { name: "Gram", abbr: "g", category: "Weight", type: "Derived" },
  { name: "Metre", abbr: "m", category: "Length", type: "Base" },
  { name: "Millimetre", abbr: "mm", category: "Length", type: "Derived" },
  { name: "Square metre", abbr: "sqm", category: "Area", type: "Derived" },
  { name: "Piece", abbr: "pcs", category: "Quantity", type: "Base" },
  { name: "Set", abbr: "set", category: "Quantity", type: "Base" },
  { name: "Litre", abbr: "L", category: "Volume", type: "Base" },
  { name: "Foot", abbr: "ft", category: "Length", type: "Derived" },
  { name: "Tonne", abbr: "T", category: "Weight", type: "Derived" },
];

const UnitsSection = () => {
  const [units, setUnits] = useState<Unit[]>(INITIAL_UNITS);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<Omit<Unit, "type"> & { type: string }>({ name: "", abbr: "", category: "Weight", type: "Base" });

  const addUnit = () => {
    if (!form.name.trim() || !form.abbr.trim()) return;
    setUnits([...units, { ...form, type: form.type as "Base" | "Derived" }]);
    setForm({ name: "", abbr: "", category: "Weight", type: "Base" });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader
          title="Units of measurement"
          subtitle="Used in inventory, production, and quotations"
          action={
            <Btn variant="primary" size="sm" onClick={() => setModalOpen(true)}>
              <Plus size={13} />
              Add unit
            </Btn>
          }
        />
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full min-w-[32rem] text-left" style={{ tableLayout: "fixed" }}>
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Unit name</th>
                <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest w-24">Abbr.</th>
                <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</th>
                <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest w-28">Type</th>
                <th className="px-4 py-3 w-14"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {units.map((u, i) => (
                <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-3 text-sm font-medium text-slate-900 dark:text-slate-100">{u.name}</td>
                  <td className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400 font-mono">{u.abbr}</td>
                  <td className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">{u.category}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-widest",
                        u.type === "Base"
                          ? "bg-primary-50 text-primary-700 border-primary-100 dark:bg-primary-900/20 dark:text-primary-300 dark:border-primary-900/30"
                          : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
                      )}
                    >
                      {u.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setUnits(units.filter((_, idx) => idx !== i))}
                      className="h-7 w-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                      aria-label={`Remove ${u.name}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add unit"
        subtitle="Define a new unit of measure"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Unit name">
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Kilogram" />
            </Field>
            <Field label="Abbreviation">
              <Input value={form.abbr} onChange={(e) => setForm({ ...form, abbr: e.target.value })} placeholder="e.g. kg" />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Category">
              <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option>Weight</option>
                <option>Length</option>
                <option>Volume</option>
                <option>Area</option>
                <option>Quantity</option>
                <option>Time</option>
              </Select>
            </Field>
            <Field label="Type">
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option>Base</option>
                <option>Derived</option>
              </Select>
            </Field>
          </div>
          <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 pt-1">
            <Btn variant="default" className="flex-1 justify-center w-full" onClick={() => setModalOpen(false)}>Cancel</Btn>
            <Btn variant="primary" className="flex-1 justify-center w-full" onClick={addUnit}>Add unit</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// Invoice Defaults
const InvoiceSection = () => (
  <Card>
    <CardHeader title="Invoice defaults" subtitle="Pre-filled values for every new invoice" />
    <CardBody>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <Field label="Payment terms (days)">
          <Input type="number" defaultValue="30" />
        </Field>
        <Field label="Currency">
          <Select>
            <option>INR – Indian Rupee</option>
            <option>USD – US Dollar</option>
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <Field label="Invoice prefix">
          <Input defaultValue="MF-INV-" />
        </Field>
        <Field label="Starting number">
          <Input type="number" defaultValue="1001" />
        </Field>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <Field label="Quotation prefix">
          <Input defaultValue="MF-QT-" />
        </Field>
        <Field label="Default discount (%)">
          <Input type="number" defaultValue="0" />
        </Field>
      </div>
      <Field label="Terms & conditions" className="mb-4">
        <Textarea
          rows={3}
          defaultValue="Goods once sold will not be taken back. Payment within 30 days. Disputes subject to Hyderabad jurisdiction."
        />
      </Field>
      <Field label="Payment instructions">
        <Textarea
          rows={2}
          defaultValue="Please transfer to SBI A/C 4512, IFSC SBIN0004321. Mention invoice number in the remarks."
        />
      </Field>
    </CardBody>
    <CardFooter>
      <Btn variant="default">Discard</Btn>
      <SaveButton label="Save defaults" />
    </CardFooter>
  </Card>
);

// Production Config
const ProductionSection = () => (
  <div className="space-y-5">
    <Card>
      <CardHeader title="Production settings" subtitle="Work order and job management preferences" />
      <CardBody>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <Field label="Default lead time (days)">
            <Input type="number" defaultValue="7" />
          </Field>
          <Field label="Production shift hours">
            <Input defaultValue="8:00 AM – 5:00 PM" />
          </Field>
        </div>
        <Field label="Work order prefix" className="mb-5">
          <Input defaultValue="MF-WO-" />
        </Field>
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
          <ToggleRow title="Auto-create work order on quotation approval" subtitle="Automatically generate a WO when a quote is accepted" defaultChecked />
          <ToggleRow title="Send production alert on job start" subtitle="Notify production manager when a job begins" defaultChecked />
          <ToggleRow title="Quality check before dispatch" subtitle="Require QC sign-off before marking job complete" defaultChecked />
          <ToggleRow title="Track material wastage" subtitle="Record material usage vs estimated in each work order" />
          <ToggleRow title="Enable job costing" subtitle="Calculate actual cost vs estimated cost per work order" defaultChecked />
        </div>
      </CardBody>
      <CardFooter>
        <SaveButton label="Save config" />
      </CardFooter>
    </Card>

    <Card>
      <CardHeader title="Inventory thresholds" subtitle="Trigger alerts when stock falls below these levels" />
      <CardBody>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <Field label="Low stock warning (%)">
            <Input type="number" defaultValue="20" />
          </Field>
          <Field label="Critical stock alert (%)">
            <Input type="number" defaultValue="10" />
          </Field>
        </div>
        <Field
          label="Reorder notification recipients"
          hint="Comma-separated email addresses"
        >
          <Input defaultValue="store@metrofab.in, manager@metrofab.in" />
        </Field>
      </CardBody>
      <CardFooter>
        <SaveButton label="Save thresholds" />
      </CardFooter>
    </Card>
  </div>
);

// Danger Zone
const DangerSection = () => (
  <div className="border border-red-200 dark:border-red-900/40 rounded-2xl overflow-hidden">
    <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-900/40">
      <div className="flex items-center gap-2">
        <AlertTriangle size={16} className="text-red-600 dark:text-red-400" />
        <h3 className="text-sm font-bold text-red-700 dark:text-red-400">Danger zone</h3>
      </div>
    </div>
    {[
      {
        title: "Archive workspace",
        desc: "Make the workspace read-only. All data is preserved but no new changes are allowed.",
        btn: "Archive",
      },
      {
        title: "Export all data",
        desc: "Download a full export of all your data including leads, clients, invoices, and production records.",
        btn: "Export data",
      },
      {
        title: "Transfer ownership",
        desc: "Hand over super admin rights to another member of this workspace.",
        btn: "Transfer",
      },
      {
        title: "Delete workspace",
        desc: "Permanently delete Metro Fabrication and all associated data. This action is irreversible.",
        btn: "Delete workspace",
      },
    ].map((item, i, arr) => (
      <div
        key={item.title}
        className={cn(
          "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 px-4 py-4 sm:px-6 sm:py-5",
          i < arr.length - 1 && "border-b border-red-100 dark:border-red-900/20"
        )}
      >
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.title}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-md">{item.desc}</p>
        </div>
        <Btn variant="danger" className="w-full sm:w-auto shrink-0 justify-center">
          {item.btn}
        </Btn>
      </div>
    ))}
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────

const SECTION_COMPONENTS: Record<SectionId, React.ReactNode> = {
  profile: <ProfileSection />,
  notifications: <NotificationsSection />,
  company: <CompanySection />,
  branding: <BrandingSection />,
  address: <AddressSection />,
  gst: <GSTSection />,
  units: <UnitsSection />,
  invoice: <InvoiceSection />,
  production: <ProductionSection />,

};

export default function SettingsPage() {
  const router = useRouter();
  const [active, setActive] = useState<SectionId>("profile");

  const activeItem = NAV_SECTIONS.flatMap((s) => s.items).find((i) => i.id === active);

  const navButtonClass = (id: SectionId, compact?: boolean) =>
    cn(
      "flex items-center gap-2 rounded-xl font-semibold transition-all shrink-0 snap-start",
      compact ? "px-3 py-2 text-xs" : "w-full gap-2.5 px-3 py-2.5 text-xs mb-0.5",
      active === id
        ? "bg-primary-600 text-white shadow-sm shadow-primary-600/20"
        : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 border border-slate-200 dark:border-slate-700 lg:border-transparent",
    );

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full relative min-h-screen pb-12 overflow-x-hidden">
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
            <Palette size={14} className="text-secondary-600 dark:text-secondary-400" />
            <span className="text-[11px] font-bold text-secondary-700 dark:text-secondary-300 uppercase tracking-wider">Workspace Settings</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-slate-900 via-slate-800 to-slate-600 dark:from-white dark:via-slate-200 dark:to-slate-400 tracking-tight">
            Workspace & Profile
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-base">
            Metro Fabrication — manage your workspace, tax slabs, units, and preferences.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3.5 w-full sm:w-auto shrink-0">
          <Btn 
            onClick={() => router.push("/settings")} 
            variant="default" 
            className="h-12 rounded-xl gap-2 font-bold bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:hover:bg-slate-700 hover:-translate-y-0.5"
          >
            <Shield size={15} className="text-slate-500" />
            Access Control Center
          </Btn>
        </div>
      </motion.div>

      {/* Mobile & tablet: horizontal section tabs */}
      <div className="lg:hidden mb-4 sm:mb-5 -mx-4 sm:-mx-6 px-4 sm:px-6">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Sections</p>
        <div className="flex gap-2 overflow-x-auto pb-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {NAV_SECTIONS.map((section) =>
            section.items.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActive(id)}
                className={navButtonClass(id, true)}
              >
                <Icon size={14} className="shrink-0" />
                <span className="whitespace-nowrap">{label}</span>
              </button>
            )),
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-start w-full">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block w-52 xl:w-56 flex-shrink-0 sticky top-4 self-start">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            {NAV_SECTIONS.map((section, si) => (
              <div key={section.label}>
                {si > 0 && <div className="h-px bg-slate-100 dark:bg-slate-800 mx-3" />}
                <div className="p-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 py-2">
                    {section.label}
                  </p>
                  {section.items.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActive(id)}
                      className={navButtonClass(id)}
                    >
                      <Icon size={14} className="shrink-0" />
                      <span className="truncate">{label}</span>
                      {active === id && <ChevronRight size={12} className="ml-auto shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Content */}
        <div className="flex-1 min-w-0 w-full">
          {activeItem && (
            <p className="lg:hidden text-xs font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider mb-3">
              {activeItem.label}
            </p>
          )}
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="w-full"
            >
              {SECTION_COMPONENTS[active]}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}