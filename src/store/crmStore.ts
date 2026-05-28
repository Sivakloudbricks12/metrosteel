import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Lead, MOCK_LEADS } from "@/mock/leads";
import { Client, MOCK_CLIENTS } from "@/mock/clients";
import { Quotation, MOCK_QUOTATIONS } from "@/mock/quotations";
import { Invoice, MOCK_INVOICES, calcInvoiceTotals, normalizeInvoiceItems } from "@/mock/invoices";
import { enrichJobWithMaterials, getRequiredMaterialsForProject } from "@/mock/production-materials";
import { FabricationJob, MOCK_FABRICATION_JOBS } from "@/mock/production";
import { InventoryItem, MOCK_INVENTORY, VendorPurchase, StockMovement, MOCK_VENDOR_PURCHASES, MOCK_STOCK_MOVEMENTS, Vendor, MOCK_VENDORS, MOCK_CATEGORIES } from "@/mock/inventory";
import { Delivery, MOCK_DELIVERIES } from "@/mock/deliveries";
import { User } from "@/types/auth";
import { MOCK_USERS } from "@/mock/users";
import { Payment, MOCK_PAYMENTS } from "@/mock/payments";

interface CRMState {
  leads: Lead[];
  clients: Client[];
  quotations: Quotation[];
  invoices: Invoice[];
  jobs: FabricationJob[];
  materials: InventoryItem[];
  users: User[];
  payments: Payment[];
  vendors: Vendor[];
  categories: string[];
  vendorPurchases: VendorPurchase[];
  stockMovements: StockMovement[];
  deliveries: Delivery[];

  setLeads: (leads: Lead[]) => void;
  addLead: (lead: Lead) => void;
  updateLead: (lead: Lead) => void;
  deleteLead: (id: string) => void;
  setClients: (clients: Client[]) => void;
  addClient: (client: Client) => void;
  updateClient: (client: Client) => void;
  deleteClient: (id: string) => void;
  convertLeadToClient: (leadId: string) => void;

  // Quotations mutations
  setQuotations: (quotations: Quotation[]) => void;
  addQuotation: (quotation: Quotation) => void;
  updateQuotation: (quotation: Quotation, bypassVersioning?: boolean) => void;
  deleteQuotation: (id: string) => void;

  // Invoices mutations
  setInvoices: (invoices: Invoice[]) => void;
  addInvoice: (invoice: Invoice) => void;
  updateInvoice: (invoice: Invoice) => void;
  deleteInvoice: (id: string) => void;

  // Production/Inventory mutations
  setJobs: (jobs: FabricationJob[]) => void;
  addJob: (job: FabricationJob) => void;
  updateJob: (job: FabricationJob) => void;
  deleteJob: (id: string) => void;

  setMaterials: (materials: InventoryItem[]) => void;
  addMaterial: (item: InventoryItem) => void;
  updateMaterial: (item: InventoryItem) => void;
  deleteMaterial: (id: string) => void;

  setUsers: (users: User[]) => void;
  addUser: (user: User) => void;
  updateUser: (user: User) => void;
  deleteUser: (id: string) => void;

  setPayments: (payments: Payment[]) => void;
  addPayment: (payment: Payment) => void;
  updatePayment: (payment: Payment) => void;
  deletePayment: (id: string) => void;

  setVendorPurchases: (purchases: VendorPurchase[]) => void;
  addVendorPurchase: (purchase: VendorPurchase) => void;
  setStockMovements: (movements: StockMovement[]) => void;
  addStockMovement: (movement: StockMovement) => void;
  issueMaterial: (materialName: string, quantity: number, workOrderId: string) => void;

  setDeliveries: (deliveries: Delivery[]) => void;
  addDelivery: (delivery: Delivery) => void;
  updateDelivery: (delivery: Delivery) => void;
  deleteDelivery: (id: string) => void;

  setVendors: (vendors: Vendor[]) => void;
  addVendor: (vendor: Vendor) => void;
  updateVendor: (vendor: Vendor) => void;
  deleteVendor: (id: string) => void;

  setCategories: (categories: string[]) => void;
  addCategory: (category: string) => void;
  updateCategory: (oldCategory: string, newCategory: string) => void;
  deleteCategory: (category: string) => void;
  logWaste: (materialName: string, quantity: number, workOrderId?: string, reason?: string) => void;
}

// Helper to auto-create production jobs on PAID or PARTIAL invoice status
const triggerProductionOnInvoiceStatus = (state: any, invoice: Invoice) => {
  if (invoice.status !== "PAID" && invoice.status !== "PARTIAL") return {};

  const suffix = invoice.id.split("-").pop();
  const jobId = `WO-${suffix}`;

  // Check if job already exists
  if (state.jobs.some((j: any) => j.id === jobId)) return {};

  const projectName = invoice.projectReference || "General Steel Fabrication";
  const requiredMaterials = getRequiredMaterialsForProject(projectName);

  const newJob: FabricationJob = {
    id: jobId,
    client: invoice.companyName,
    project: projectName,
    team: "Unassigned",
    startDate: invoice.date || new Date().toISOString().split("T")[0],
    deliveryDate: invoice.dueDate || new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
    stage: "Pending",
    progress: 0,
    priority: "Medium",
    materialConsumption: 0,
    delayDays: 0,
    requiredMaterials,
  };

  return {
    jobs: [newJob, ...state.jobs]
  };
};

// Helper to automatically generate a PENDING invoice when a quotation is APPROVED
const autoGenerateInvoiceOnApproval = (state: any, quotation: Quotation) => {
  if (quotation.status !== "APPROVED") return {};

  // Check if invoice already exists
  if (state.invoices.some((i: any) => i.quotationId === quotation.id)) return {};

  const invoiceId = `INV-2026-${100 + state.invoices.length + 1}`;
  const items = normalizeInvoiceItems(
    quotation.items.map((item: any) => ({
      description: item.description,
      sac: "995439",
      qty: item.qty,
      unit: item.unit,
      unitPrice: item.rate,
      amount: item.amount,
      gstRate: item.taxRate ?? quotation.gstRate ?? 18,
    })),
  );
  const gstRate = quotation.gstRate ?? quotation.items[0]?.taxRate ?? 18;
  const totals = calcInvoiceTotals(items);
  // Extra cost fields from quotation
  const labour = quotation.labourCost ?? 0;
  const labourGstRate = quotation.labourGstRate ?? gstRate;
  const labourGstAmount = Math.round((labour * labourGstRate) / 100);

  const transport = quotation.transportCost ?? 0;
  const transportGstRate = quotation.transportGstRate ?? gstRate;
  const transportGstAmount = Math.round((transport * transportGstRate) / 100);

  const misc = quotation.miscCost ?? 0;
  const globalDiscount = quotation.globalDiscount ?? 0;

  const taxTotal = totals.taxAmount + labourGstAmount + transportGstAmount;
  const taxableAmount = totals.taxableAmount;
  const amount = Math.round(taxableAmount + taxTotal + labour + transport + misc - globalDiscount);

  const newInvoice: Invoice = {
    id: invoiceId,
    quotationId: quotation.id,
    companyName: quotation.companyName,
    projectReference: quotation.projectReference || quotation.id,
    billToAddress: "As per client records",
    contactPerson: quotation.contactPerson || "",
    contactPhone: "",
    clientGstin: "N/A",
    placeOfSupply: "Telangana, India",
    paymentTerms: quotation.paymentTerms || "Net 15 Days",
    billingPeriod: quotation.date?.slice(0, 7) ?? "",
    date: quotation.date || new Date().toISOString().split("T")[0],
    dueDate: quotation.expiryDate || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
    items,
    gstRate,
    taxableAmount,
    taxAmount: taxTotal,
    amount,
    paidAmount: 0,
    status: "PENDING",
    // Copy extra cost fields from quotation
    labourCost: labour,
    labourGstRate,
    labourGstAmount,
    transportCost: transport,
    transportGstRate,
    transportGstAmount,
    materialGstAmount: totals.taxAmount,
    miscCost: misc,
    globalDiscount: globalDiscount,
    remark: quotation.remark ?? "",
  };
  // Automatically trigger a production order if the new invoice status changes to PAID/PARTIAL (not applicable since it's PENDING here)
  return {
    invoices: [newInvoice, ...state.invoices]
  };
};

export const useCRMStore = create<CRMState>()(
  persist(
    (set) => ({
      leads: MOCK_LEADS,
      clients: MOCK_CLIENTS,
      quotations: MOCK_QUOTATIONS,
      invoices: MOCK_INVOICES,
      jobs: MOCK_FABRICATION_JOBS,
      materials: MOCK_INVENTORY,
      users: MOCK_USERS,
      payments: MOCK_PAYMENTS,
      vendors: MOCK_VENDORS,
      categories: MOCK_CATEGORIES,
      vendorPurchases: MOCK_VENDOR_PURCHASES,
      stockMovements: MOCK_STOCK_MOVEMENTS,
      deliveries: MOCK_DELIVERIES,

      setLeads: (leads) => set({ leads }),
      addLead: (lead) => set((state) => ({ leads: [lead, ...state.leads] })),
      updateLead: (lead) => set((state) => ({
        leads: state.leads.map((l) => (l.id === lead.id ? lead : l)),
      })),
      deleteLead: (id) => set((state) => ({
        leads: state.leads.filter((l) => l.id !== id),
      })),

      setClients: (clients) => set({ clients }),
      addClient: (client) => set((state) => ({ clients: [client, ...state.clients] })),
      updateClient: (client) => set((state) => ({
        clients: state.clients.map((c) => (c.id === client.id ? client : c)),
      })),
      deleteClient: (id) => set((state) => ({
        clients: state.clients.filter((c) => c.id !== id),
      })),

      convertLeadToClient: (leadId) => set((state) => {
        const lead = state.leads.find((l) => l.id === leadId);
        if (!lead) return state;

        const quote = state.quotations.find(q =>
          q.leadId === leadId ||
          (lead.type === "ORGANISATION" && q.companyName.toLowerCase() === (lead.companyName || "").toLowerCase()) ||
          (lead.type === "INDIVIDUAL" && q.companyName.toLowerCase() === (lead.individualName || "").toLowerCase())
        );

        const clientValue = quote ? quote.grandTotal : lead.value;

        const newClient: Client = {
          id: `CL-${1000 + state.clients.length + 1}`,
          name: lead.type === "ORGANISATION" ? (lead.companyName || lead.contactPerson) : (lead.individualName || lead.contactPerson),
          email: lead.email,
          phone: lead.phone,
          gstin: lead.gstNumber || "N/A",
          address: lead.address,
          totalOrders: 0,
          outstanding: clientValue,
          budget: clientValue,
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
        };

        return {
          leads: state.leads.filter((l) => l.id !== leadId),
          clients: [newClient, ...state.clients],
        };
      }),

      // Quotations
      setQuotations: (quotations) => set({ quotations }),
      addQuotation: (quotation) => set((state) => {
        const nextState = { quotations: [quotation, ...state.quotations] };
        const invState = autoGenerateInvoiceOnApproval({ ...state, ...nextState }, quotation);
        return { ...nextState, ...invState };
      }),
      updateQuotation: (quotation, bypassVersioning) => set((state) => {
        const existingIndex = state.quotations.findIndex(q => q.id === quotation.id && q.version === quotation.version);
        let updatedQuotations;
        let targetQuotation;
        if (bypassVersioning && existingIndex !== -1) {
          updatedQuotations = state.quotations.map((q, idx) => idx === existingIndex ? quotation : q);
          targetQuotation = quotation;
        } else if (existingIndex === -1) {
          updatedQuotations = state.quotations.map((q) => (q.id === quotation.id ? quotation : q));
          targetQuotation = quotation;
        } else {
          const newVersion = { ...quotation, version: quotation.version + 1 };
          updatedQuotations = [newVersion, ...state.quotations];
          targetQuotation = newVersion;
        }
        const nextState = { quotations: updatedQuotations };
        const invState = autoGenerateInvoiceOnApproval({ ...state, ...nextState }, targetQuotation);
        return { ...nextState, ...invState };
      }),
      deleteQuotation: (id) => set((state) => ({
        quotations: state.quotations.filter((q) => q.id !== id),
      })),

      // Invoices
      setInvoices: (invoices) => set({ invoices }),
      addInvoice: (invoice) => set((state) => {
        const nextState = { invoices: [invoice, ...state.invoices] };
        const prodState = triggerProductionOnInvoiceStatus({ ...state, ...nextState }, invoice);
        return { ...nextState, ...prodState };
      }),
      updateInvoice: (invoice) => set((state) => {
        const nextState = { invoices: state.invoices.map((i) => (i.id === invoice.id ? invoice : i)) };
        const prodState = triggerProductionOnInvoiceStatus({ ...state, ...nextState }, invoice);
        return { ...nextState, ...prodState };
      }),
      deleteInvoice: (id) => set((state) => ({
        invoices: state.invoices.filter((i) => i.id !== id),
      })),

      // Production & Inventory
      setJobs: (jobs) => set({ jobs }),
      addJob: (job) => set((state) => ({ jobs: [job, ...state.jobs] })),
      updateJob: (job) => set((state) => {
        const oldJob = state.jobs.find(j => j.id === job.id);
        const becameMaterialIssued = oldJob && oldJob.stage !== "Material Issued" && job.stage === "Material Issued";
        const becameReadyForDispatch = oldJob && oldJob.stage !== "Ready for Dispatch" && job.stage === "Ready for Dispatch";

        let jobToSave = job;
        if (becameMaterialIssued && !job.assignedMaterials?.length) {
          const required =
            job.requiredMaterials?.length
              ? job.requiredMaterials
              : getRequiredMaterialsForProject(job.project);
          jobToSave = enrichJobWithMaterials({
            ...job,
            requiredMaterials: required,
            assignedMaterials: required.map((m) => ({ ...m })),
            progress: Math.max(job.progress, 10),
            materialConsumption: 100,
          });
        } else if (!job.requiredMaterials?.length) {
          jobToSave = enrichJobWithMaterials(job);
        }

        let updatedMaterials = [...state.materials];
        let updatedDeliveries = [...state.deliveries];
        let updatedStockMovements = [...state.stockMovements];

        if (becameReadyForDispatch) {
          const exists = state.deliveries.find(d => d.jobId === job.id);
          if (!exists) {
            const maxId = Math.max(100, ...state.deliveries.map(d => parseInt(d.id.replace('DC-', '')) || 0));
            const newDelivery: Delivery = {
              id: `DC-${maxId + 1}`,
              jobId: job.id,
              project: job.project,
              client: job.client,
              location: "Client Site (Auto-generated)",
              driver: "Unassigned",
              vehicle: "Unassigned",
              status: "READY_FOR_DISPATCH",
              time: "Just now",
            };
            updatedDeliveries = [newDelivery, ...updatedDeliveries];
          }
        }

        if (becameMaterialIssued && jobToSave.assignedMaterials?.length) {
          for (const line of jobToSave.assignedMaterials) {
            const mat = state.materials.find(
              (m) => m.name.toLowerCase() === line.name.toLowerCase(),
            );
            if (!mat) continue;
            const already = updatedStockMovements.some(
              (s) => s.workOrder === job.id && s.material === mat.name && s.type === "issue",
            );
            if (already) continue;
            const qty = Math.min(line.quantity, mat.quantity);
            if (qty <= 0) continue;
            const newQty = Math.max(0, mat.quantity - qty);
            const newStatus =
              newQty <= 0 ? "out-of-stock" : newQty < mat.minStock ? "low-stock" : "in-stock";
            updatedMaterials = updatedMaterials.map((m) =>
              m.id === mat.id ? { ...m, quantity: newQty, status: newStatus as typeof m.status } : m,
            );
            updatedStockMovements = [
              {
                id: `MV-${String(100 + updatedStockMovements.length + 1).padStart(3, "0")}`,
                type: "issue" as const,
                material: mat.name,
                quantity: qty,
                date: new Date().toISOString(),
                workOrder: job.id,
              },
              ...updatedStockMovements,
            ];
          }
        }

        if (becameMaterialIssued) {
          const suffix = job.id.split('-').pop();
          const invoice = state.invoices.find(i => i.id.split('-').pop() === suffix);
          const quotation = state.quotations.find(q => q.id === invoice?.quotationId);

          if (quotation && quotation.items) {
            updatedMaterials = state.materials.map(m => {
              const matchedItem = quotation.items.find(item => {
                const normalizedDesc = item.description.toLowerCase();
                const normalizedName = m.name.toLowerCase();
                return normalizedName.includes(normalizedDesc) ||
                  normalizedDesc.includes(normalizedName) ||
                  normalizedName.split(' ').filter(word => word.length > 2 && normalizedDesc.includes(word)).length >= 2;
              });

              if (matchedItem) {
                const newQty = Math.max(0, m.quantity - matchedItem.qty);
                const newStatus = newQty <= 0 ? "out-of-stock" : newQty <= m.minStock ? "low-stock" : "in-stock";
                return {
                  ...m,
                  quantity: newQty,
                  status: newStatus as any
                };
              }
              return m;
            });
          }
        }

        return {
          jobs: state.jobs.map((j) => (j.id === job.id ? jobToSave : j)),
          materials: updatedMaterials,
          deliveries: updatedDeliveries,
          stockMovements: updatedStockMovements,
        };
      }),
      deleteJob: (id) => set((state) => ({ jobs: state.jobs.filter((j) => j.id !== id) })),

      setMaterials: (materials) => set({ materials }),
      addMaterial: (material) => set((state) => ({ materials: [material, ...state.materials] })),
      updateMaterial: (material) => set((state) => ({
        materials: state.materials.map((m) => (m.id === material.id ? material : m)),
      })),
      deleteMaterial: (id) => set((state) => ({ materials: state.materials.filter((m) => m.id !== id) })),

      setUsers: (users) => set({ users }),
      addUser: (user) => set((state) => ({ users: [user, ...state.users] })),
      updateUser: (user) => set((state) => ({ users: state.users.map((u) => (u.id === user.id ? user : u)) })),
      deleteUser: (id) => set((state) => ({ users: state.users.filter((u) => u.id !== id) })),

      setPayments: (payments) => set({ payments }),
      addPayment: (payment) => set((state) => {
        // Add payment to payments list
        const newPayments = [payment, ...state.payments];
        // Update corresponding invoice
        const updatedInvoices = state.invoices.map((inv) => {
          if (inv.id === payment.invoiceId) {
            const newPaid = (inv.paidAmount ?? 0) + payment.amount;
            const newStatus = (newPaid >= inv.amount ? "PAID" : "PARTIAL") as "PAID" | "PARTIAL" | "OVERDUE" | "CANCELLED" | "PENDING";
            return { ...inv, paidAmount: newPaid, status: newStatus };
          }
          return inv;
        });
        return { payments: newPayments, invoices: updatedInvoices };
      }),
      updatePayment: (payment) => set((state) => ({ payments: state.payments.map((p) => (p.id === payment.id ? payment : p)) })),
      deletePayment: (id) => set((state) => ({ payments: state.payments.filter((p) => p.id !== id) })),

      setVendors: (vendors) => set({ vendors }),
      addVendor: (vendor) => set((state) => ({ vendors: [vendor, ...state.vendors] })),
      updateVendor: (vendor) => set((state) => ({ vendors: state.vendors.map((v) => (v.id === vendor.id ? vendor : v)) })),
      deleteVendor: (id) => set((state) => ({ vendors: state.vendors.filter((v) => v.id !== id) })),

      setCategories: (categories) => set({ categories }),
      addCategory: (category) => set((state) => {
        if (!state.categories.includes(category)) {
          return { categories: [...state.categories, category] };
        }
        return state;
      }),
      updateCategory: (oldCategory, newCategory) => set((state) => {
        const updatedCategories = state.categories.map(c => c === oldCategory ? newCategory : c);
        // Also update materials that belong to this category
        const updatedMaterials = state.materials.map(m => m.category === oldCategory ? { ...m, category: newCategory } : m);
        return { categories: updatedCategories, materials: updatedMaterials };
      }),
      deleteCategory: (category) => set((state) => ({ categories: state.categories.filter((c) => c !== category) })),

      setVendorPurchases: (vendorPurchases) => set({ vendorPurchases }),
      addVendorPurchase: (purchase) => set((state) => {
        const material = state.materials.find(m => m.name.toLowerCase() === purchase.material.toLowerCase());
        let updatedMaterials = [...state.materials];
        let updatedStockMovements = [...state.stockMovements];

        if (material) {
          const newQty = material.quantity + purchase.quantity;
          const newStatus = newQty <= 0 ? "out-of-stock" : newQty < material.minStock ? "low-stock" : "in-stock";

          updatedMaterials = state.materials.map(m =>
            m.id === material.id
              ? {
                  ...m,
                  quantity: newQty,
                  status: newStatus as any,
                  costPrice: purchase.costPrice ?? m.costPrice ?? (purchase.quantity > 0 ? purchase.amount / purchase.quantity : 0),
                  sellingPrice: purchase.sellingPrice ?? m.sellingPrice ?? m.price,
                  price: purchase.sellingPrice ?? m.sellingPrice ?? m.price
                }
              : m
          );

          const movementId = `MV-${String(100 + state.stockMovements.length + 1).padStart(3, "0")}`;
          const newMovement = {
            id: movementId,
            type: "purchase" as const,
            material: material.name,
            quantity: purchase.quantity,
            date: new Date(`${purchase.date}T10:00:00`).toISOString()
          };
          updatedStockMovements = [newMovement, ...state.stockMovements];
        }

        return {
          vendorPurchases: [purchase, ...state.vendorPurchases],
          materials: updatedMaterials,
          stockMovements: updatedStockMovements
        };
      }),
      setStockMovements: (stockMovements) => set({ stockMovements }),
      addStockMovement: (movement) => set((state) => ({ stockMovements: [movement, ...state.stockMovements] })),
      issueMaterial: (materialName, quantity, workOrderId) => set((state) => {
        const material = state.materials.find(m => m.name.toLowerCase() === materialName.toLowerCase());
        let updatedMaterials = [...state.materials];
        let updatedStockMovements = [...state.stockMovements];
        let updatedJobs = [...state.jobs];

        if (material) {
          const newQty = Math.max(0, material.quantity - quantity);
          const newStatus = newQty <= 0 ? "out-of-stock" : newQty < material.minStock ? "low-stock" : "in-stock";

          updatedMaterials = state.materials.map(m =>
            m.id === material.id ? { ...m, quantity: newQty, status: newStatus as any } : m
          );

          const movementId = `MV-${String(100 + state.stockMovements.length + 1).padStart(3, "0")}`;
          const newMovement = {
            id: movementId,
            type: "issue" as const,
            material: material.name,
            quantity: quantity,
            date: new Date().toISOString(),
            workOrder: workOrderId
          };
          updatedStockMovements = [newMovement, ...state.stockMovements];

          // Update job material consumption percentage
          updatedJobs = state.jobs.map(j => {
            if (j.id === workOrderId) {
              return {
                ...j,
                materialConsumption: Math.min(100, (j.materialConsumption || 0) + 10)
              };
            }
            return j;
          });
        }

        return {
          materials: updatedMaterials,
          stockMovements: updatedStockMovements,
          jobs: updatedJobs
        };
      }),

      setDeliveries: (deliveries) => set({ deliveries }),
      addDelivery: (delivery) => set((state) => ({ deliveries: [delivery, ...state.deliveries] })),
      updateDelivery: (delivery) => set((state) => {
        let updatedJobs = [...state.jobs];
        if (delivery.status === "DELIVERED" && delivery.jobId) {
          updatedJobs = state.jobs.map(j =>
            j.id === delivery.jobId ? { ...j, stage: "Completed" as any } : j
          );
        }
        return {
          deliveries: state.deliveries.map((d) => (d.id === delivery.id ? delivery : d)),
          jobs: updatedJobs
        };
      }),
      deleteDelivery: (id) => set((state) => ({ deliveries: state.deliveries.filter((d) => d.id !== id) })),
      logWaste: (materialName, quantity, workOrderId, reason) => set((state) => {
        const material = state.materials.find(m => m.name.toLowerCase() === materialName.toLowerCase());
        let updatedMaterials = [...state.materials];
        let updatedStockMovements = [...state.stockMovements];

        // Deduct from inventory ONLY if there is no workOrderId (General Warehouse Scrap)
        if (material && !workOrderId) {
          const newQty = Math.max(0, material.quantity - quantity);
          const newStatus = newQty <= 0 ? "out-of-stock" : newQty < material.minStock ? "low-stock" : "in-stock";
          updatedMaterials = state.materials.map(m =>
            m.id === material.id ? { ...m, quantity: newQty, status: newStatus as any } : m
          );
        }

        const movementId = `MV-${String(100 + state.stockMovements.length + 1).padStart(3, "0")}`;
        const newMovement = {
          id: movementId,
          type: "scrap" as const,
          material: material ? material.name : materialName,
          quantity: quantity,
          date: new Date().toISOString(),
          workOrder: workOrderId,
          reason: reason || "Cutting Loss"
        };
        updatedStockMovements = [newMovement, ...state.stockMovements];

        return {
          materials: updatedMaterials,
          stockMovements: updatedStockMovements
        };
      }),
    }),
    {
      name: "metro-crm-state",
    }
  )
);
