# Business Requirement Document (BRD) & Page Specifications
## Project: Metro Steel CRM — Enterprise Manufacturing & Operations Management System

---

## 1. Executive Summary & Project Overview

### 1.1 Objective
**Metro Steel CRM** is a state-of-the-art Enterprise Resource Planning (ERP) and Customer Relationship Management (CRM) platform custom-built for steel fabrication and industrial manufacturing businesses. The platform manages the entire lifecycle of manufacturing operations—ranging from sales pipeline tracking and automated quotation generation to tax invoice release, raw material inventory logging, shop-floor production management, and supplier procurement.

### 1.2 Core Business Value
- **Taxation Integrity**: Supports auditable multi-tier GST calculations (e.g., separate rates for raw materials, workforce assembly, and logistics transport), aligning fully with regional taxation policies.
- **Operational Precision**: Ensures real-time tracking of fabrication stages (Kanban visual boards) linked directly with automated raw material consumption logs.
- **Financial Clarity**: High-level financial reporting utilizing scaled currency conventions (Lakhs/Crores) alongside 100% precise, un-abbreviated numeric tracking to prevent truncation overflows.
- **Responsive Portability**: Overhauled pagination and tables optimized for rugged field-device tablets and desktop computers alike.

---

## 2. Technology Stack & System Architecture

```mermaid
graph TD
    User([CRM User / Shop Floor Manager])
    
    subgraph Frontend [Next.js App Router Workspace]
        UI[React Components / Tailwind CSS]
        State[Zustand Store - crmStore.ts]
        Calculations[Calculation Pipeline - calcTotals / calcInvoiceTotals]
    end
    
    subgraph Data [Client-Side Database Storage]
        LS[(Local Storage persistence)]
    end

    User <--> UI
    UI <--> State
    State <--> Calculations
    State <--> LS
```

### 2.1 Technologies Utilized
- **Framework**: Next.js App Router (React 19, TypeScript).
- **Styling**: Tailwind CSS for modern aesthetics (glassmorphism, vibrant palettes, tabular numerical elements).
- **State Management**: Zustand with persistent middleware to store mock records locally.
- **Data Grid Routing**: TanStack Table for highly responsive, sortable tables.
- **Document Exporting**: jsPDF and jsPDF-AutoTable for professional, offline-compliant client PDFs.

---

## 3. System Page Specifications

### 3.1 Page 1: Executive Dashboard & Reports Center
- **Path**: `src/app/(dashboard)/dashboard/page.tsx`
- **Purpose**: Serves as the central control room, presenting immediate visual summaries of monthly performance indices and active collection cycles.
- **Functional Requirements**:
  - **Dynamic Weekly Filter Selector**: Allows users to filter all sales, collection lists, and KPIs by specific active calendar weeks (`May 21 - May 27`, `May 14 - May 20`, `All Weeks`).
  - **KPI Metrics Widgets**: 
    - *Receivables / Overdue / MTD Sales / GST Collected*.
    - Features **Dual-Value Displays**: The main label displays scaled values (e.g., `₹52.3k`, `₹5.52L`, `₹12.30Cr`), while a monospace sub-row shows the un-abbreviated exact value (e.g., `₹5,52,340`).
    - Dynamic sizing scales down the font if character counts grow, preventing overlaps.
  - **Interactive Performance Charts**: Renders active collection schedules and weekly sales graphs using polished grid designs.
  - **PDF Export Compilation**: Trigger button to compile inventory ledger, invoice logs, and payment stats into a formal Multi-page PDF.

---

### 3.2 Page 2: Leads Pipeline Dashboard
- **Path**: `src/app/(dashboard)/leads/page.tsx` & `src/components/leads/Leadsstats.tsx`
- **Purpose**: Manages prospective clients, contact sheets, and contract valuation cycles.
- **Functional Requirements**:
  - **Lead Conversion Flow**: Instantly converts qualified leads into clients and triggers automated quotation options.
  - **Pipeline Asset Mappings**: Groups leads dynamically by stages (*New*, *Contacted*, *Negotiation*, *Won*, *Lost*).
  - **KPI Metric Overflows**: Tracks cumulative pipeline values. Utilizes `getFontSizeClass` and `truncate` classes to maintain visual consistency under extremely heavy load.

---

### 3.3 Page 3: Interactive Quotation Builder & Drawer
- **Path**: `src/app/(dashboard)/quotations/page.tsx` & `src/components/quotations/Quotationdrawer.tsx`
- **Purpose**: Compiles structural estimates, handles itemized pricing, and prints/emails quotes.
- **Functional Requirements**:
  - **Multi-Tiered GST Pricing Pipeline**: Calculates individual taxes for materials, Labour Cost, and Transport Cost using separate, distinct rate dropdowns (supporting 0%, 5%, 12%, 18%, 28%).
  - **Compact Inputs Configuration**: Groups related fields side-by-side inside compact, 2-column grids (`h-10` heights, `text-xs font-semibold`) for streamlined entry:
    - *Labour Cost* & *Transport Cost* Row.
    - *Labour GST* & *Transport GST* Row.
    - *Misc. Cost* & *Global Discount* Row.
  - **Live Breakdown Panel**: Shows nested hierarchical items (indented rows for base values, deeply nested rows for taxes) alongside dynamic tax matrix summaries.
  - **PDF Compiler**: Prepares professional print forms incorporating standard ASCII tags (replacing unreadable rupee Unicode characters with `"Rs."` to resolve default jsPDF fonts issues).

---

### 3.4 Page 4: Tax Invoicing & Segmented Audit Dashboard
- **Path**: `src/app/(dashboard)/invoices/page.tsx`
- **Purpose**: Generates and issues legally auditable tax invoices with segregated GST breakdowns.
- **Functional Requirements**:
  - **Segmented Audit Card**: Presents itemized breakdown boxes:
    - *1. Materials GST* (calculated directly from invoice items).
    - *2. Labour GST* (calculated using separate labour rates).
    - *3. Transport GST* (calculated using logistics rates).
    - *Total Combined GST Sum* and *Grand Valuation Balance*.
  - **On-the-fly Edit Normalization**: Automatically runs a full mathematical recalculation of all invoice tax and total parameters whenever an existing invoice is loaded for editing, preventing stale database entries from presenting mismatches.
  - **Bulk Release & Registry Table**: Displays invoices sorted by payment status (*PAID*, *PARTIAL*, *PENDING*, *OVERDUE*) with click-to-preview HTML and PDF templates.

---

### 3.5 Page 5: Production & Shop Floor Management
- **Path**: `src/app/(dashboard)/production/page.tsx`
- **Purpose**: Controls shop floor processing, maps engineering work orders, and logs scrap.
- **Functional Requirements**:
  - **Kanban Board Switcher**: Allows sorting work orders dynamically across *Pending*, *Material Issued*, *In Progress*, *Ready for Dispatch*, and *Delivered*.
  - **Responsive Actions**: Buttons wrap dynamically to avoid truncation. Contains full-width configurations for narrow viewports.
  - **Automatic Inventory Consumption Hook**: When a job's stage transitions to `"Material Issued"`, it calculates raw materials required and automatically deducts the necessary quantities from inventory.

---

### 3.6 Page 6: Raw Material Catalog & Inventory
- **Path**: `src/app/(dashboard)/raw-material-management/page.tsx`
- **Purpose**: Direct catalog indexing of SKUs, safety thresholds, and approved vendors.
- **Functional Requirements**:
  - **SKU Catalog Entry Dropdown**: Unit fields utilize a dropdown select menu (`meters`, `sheets`, `pcs`, `nos`, `kg`, `units`, `boxes`, `spools`, `liters`, `cm`, `mm`, `inch`) to prevent typos and ensure clean logs.
  - **Supplier Mappings**: Connects raw materials with their primary active vendors.
  - **Min-Stock Safety Alerts**: Highlights rows in soft red indicators if active levels slip below standard threshold values.

---

### 3.7 Page 7: Purchase Orders & Supplier Registry
- **Path**: `src/app/(dashboard)/purchase-orders/page.tsx`
- **Purpose**: Issues new POs to vendors and logs incoming stock intakes.
- **Functional Requirements**:
  - **Margin Check Validations**: Enforces the business rule that *Cost Price (CP) must be strictly less than Selling Price (SP)* to protect operational profit margins, returning active warnings upon input error.
  - **Stock Intake Integration**: Automatically increases material levels inside raw inventory on confirmation of PO release.
  - **Streamlined Sidebar Layout**: Clean header banner optimized to remove unnecessary nested back-buttons for rapid data entry.

---

## 4. Key Calculation Rules

### 4.1 Grand Quotation & Invoice Totals Summation
The grand total calculation compiles five parameters:

$$\text{Grand Total} = \text{Material Base} + \text{Labour Cost} + \text{Transport Cost} + \text{Misc Cost} + \text{Total GST} - \text{Global Discount}$$

Where the **Total GST** represents the sum of the three segmented components:

$$\text{Total GST} = \text{Materials GST} + \text{Labour GST} + \text{Transport GST}$$

### 4.2 Segmented Cost & Tax Rules
1. **Material GST**: Calculated line-by-line using each item's individual HSN/SAC code rate.
2. **Labour GST**: Computed separately using custom labour rates (e.g., `Labour Cost * (Labour GST Rate / 100)`).
3. **Transport GST**: Computed separately using freight logistics rates (e.g., `Transport Cost * (Transport GST Rate / 100)`).
4. **Misc. Cost**: Incidental standard fees. **Strictly exempt** from any system GST calculation.
5. **Global Discount**: Flat value deduction subtracted directly from the grand total.

---

## 5. Visual System & Formatting Rules

| Feature | Standard Class / Parameter | Visual Effect / Purpose |
| :--- | :--- | :--- |
| **Grid Layout** | `grid grid-cols-2 gap-4` | Side-by-side elements on desktop & mobile drawer panels. |
| **Input Sizing** | `h-10 rounded-xl text-xs` | High-density information display. |
| **Monospace Numbers** | `font-mono tabular-nums` | Keeps columns aligned in pricing lists. |
| **Text Overflow** | `truncate` & `title="..."` | Keeps interfaces clean on narrow viewports; full text on hover. |
| **Z-Indexing** | `relative z-30` | Ensures weekly dropdowns overlap KPI cards cleanly. |
| **PDF Formatting** | Prepend `"Rs. "` | Replaces `₹` Unicode symbol to prevent jsPDF font rendering bugs. |
