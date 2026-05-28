import {
  LayoutDashboard,
  Users,
  UserCircle,
  FileText,
  Receipt,
  Package,
  Hammer,
  Truck,
  CreditCard,
  BarChart3,
  Settings,
  ClipboardList,
  Shield,
  Warehouse,
  Component,
  ShoppingCart
} from "lucide-react";
import { UserRole } from "@/types/auth";

export interface NavItem {
  title: string;
  href: string;
  icon: any;
  roles: UserRole[];
  section?: string;
}

export const NAVIGATION_ITEMS: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "SALES_EXECUTIVE", "ACCOUNTANT", "PRODUCTION_MANAGER", "VIEWER"],
    section: "Overview",
  },
  {
    title: "Leads",
    href: "/leads",
    icon: Users,
    roles: ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "SALES_EXECUTIVE"],
    section: "Sales & CRM",
  },
  {
    title: "Clients",
    href: "/clients",
    icon: UserCircle,
    roles: ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "SALES_EXECUTIVE", "ACCOUNTANT"],
    section: "Sales & CRM",
  },
  {
    title: "Quotations",
    href: "/quotations",
    icon: FileText,
    roles: ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "SALES_EXECUTIVE"],
    section: "Sales & CRM",
  },
  {
    title: "Invoices",
    href: "/invoices",
    icon: Receipt,
    roles: ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"],
    section: "Sales & CRM",
  },
  {
    title: "Purchase Order",
    href: "/purchase-orders",
    icon: ShoppingCart,
    roles: ["SUPER_ADMIN", "ADMIN", "STORE_MANAGER", "PRODUCTION_MANAGER"],
    section: "Operations",
  },
  {
    title: "Material Management",
    href: "/raw-material-management",
    icon: Component,
    roles: ["SUPER_ADMIN", "ADMIN", "STORE_MANAGER", "PRODUCTION_MANAGER"],
    section: "Operations",
  },
  {
    title: "Inventory",
    href: "/inventory",
    icon: Warehouse,
    roles: ["SUPER_ADMIN", "ADMIN", "STORE_MANAGER", "PRODUCTION_MANAGER"],
    section: "Operations",
  },
  {
    title: "Production",
    href: "/production",
    icon: Hammer,
    roles: ["SUPER_ADMIN", "ADMIN", "PRODUCTION_MANAGER"],
    section: "Operations",
  },
  {
    title: "Deliveries",
    href: "/deliveries",
    icon: Truck,
    roles: ["SUPER_ADMIN", "ADMIN", "DELIVERY_MANAGER", "PRODUCTION_MANAGER"],
    section: "Operations",
  },
  {
    title: "Payments",
    href: "/payments",
    icon: CreditCard,
    roles: ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"],
    section: "Finance",
  },
  {
    title: "Reports",
    href: "/reports",
    icon: BarChart3,
    roles: ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT", "SALES_MANAGER", "PRODUCTION_MANAGER"],
    section: "Finance",
  },
  // {
  //   title: "Audit Logs",
  //   href: "/audit-logs",
  //   icon: ClipboardList,
  //   roles: ["SUPER_ADMIN", "ADMIN"],
  //   section: "System",
  // },
  {
    title: "Teams",
    href: "/team",
    icon: Users,
    roles: ["SUPER_ADMIN", "ADMIN"],
    section: "System",
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    roles: ["SUPER_ADMIN", "ADMIN"],
    section: "System",
  },
];
