"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCRMStore } from "@/store/crmStore";
import { Package, Truck, Search, Plus, Edit2, Trash2, X, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Vendor, InventoryItem } from "@/mock/inventory";
import { cn } from "@/lib/utils";
import { DataTable } from "@/components/common/DataTable";
import { ColumnDef } from "@tanstack/react-table";

type TabType = | "MATERIALS" | "VENDORS";

export default function RawMaterialInventoryPage() {
  const { materials, vendors, addMaterial, updateMaterial, deleteMaterial, addVendor, updateVendor, deleteVendor } = useCRMStore();
  const [activeTab, setActiveTab] = useState<TabType>("VENDORS");
  const [searchQuery, setSearchQuery] = useState("");

  // Material Drawer State
  const [showMaterialDrawer, setShowMaterialDrawer] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<InventoryItem | null>(null);

  // Vendor Drawer State
  const [showVendorDrawer, setShowVendorDrawer] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);


  // Form states
  const [materialForm, setMaterialForm] = useState<Partial<InventoryItem>>({});
  const [vendorForm, setVendorForm] = useState<Partial<Vendor>>({});
  const [materialError, setMaterialError] = useState("");


  const filteredMaterials = materials.filter(m =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase())

  );

  const filteredVendors = vendors.filter(v =>
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.contactPerson.toLowerCase().includes(searchQuery.toLowerCase())
  );





  const materialColumns: ColumnDef<InventoryItem>[] = [

    {
      accessorKey: "name",
      header: "Material Name",
      cell: ({ row }) => <span className="font-bold text-slate-900 dark:text-slate-100">{row.original.name}</span>
    },
    {
      accessorKey: "vendor",
      header: "Primary Vendor",
      cell: ({ row }) => <span className="text-slate-500 font-medium">{row.original.vendor}</span>
    },
    {
      accessorKey: "costPrice",
      header: "Cost Price",
      cell: ({ row }) => {
        const costVal = row.original.costPrice ?? Math.round(row.original.price * 0.8);
        return (
          <span className="font-medium text-slate-700 dark:text-slate-300">
            ₹{costVal.toLocaleString("en-IN")}
            <span className="text-xs text-slate-400 font-medium">/{row.original.unit}</span>
          </span>
        );
      }
    },
    {
      accessorKey: "sellingPrice",
      header: "Selling Price",
      cell: ({ row }) => {
        const costVal = row.original.costPrice ?? Math.round(row.original.price * 0.8);
        let sellVal = row.original.sellingPrice ?? row.original.price;
        
        // Safeguard: Ensure Selling Price is strictly greater than Cost Price
        if (sellVal <= costVal && costVal > 0) {
          sellVal = Math.round(costVal * 1.25);
        }
        
        return (
          <span className="font-black text-secondary-600">
            ₹{sellVal.toLocaleString("en-IN")}
            <span className="text-xs text-slate-400 font-medium">/{row.original.unit}</span>
          </span>
        );
      }
    },
    {
      accessorKey: "minStock",
      header: "Min Stock",
      cell: ({ row }) => <span className="font-bold text-slate-700 dark:text-slate-300">{row.original.minStock}</span>
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <button onClick={() => openMaterialDrawer(row.original)} className="p-1.5 text-slate-400 hover:text-secondary-600 bg-slate-50 dark:bg-slate-800 rounded-lg"><Edit2 size={14} /></button>
          <button onClick={() => deleteMaterial(row.original.id)} className="p-1.5 text-slate-400 hover:text-danger-600 bg-slate-50 dark:bg-slate-800 rounded-lg"><Trash2 size={14} /></button>
        </div>
      )
    }
  ];

  const vendorColumns: ColumnDef<Vendor>[] = [
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <span className={cn(
          "text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded",
          row.original.status === "ACTIVE" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"
        )}>
          {row.original.status}
        </span>
      )
    },
    {
      accessorKey: "name",
      header: "Vendor Name",
      cell: ({ row }) => <span className="font-bold text-slate-900 dark:text-slate-100">{row.original.name}</span>
    },
    {
      accessorKey: "rating",
      header: "Rating",
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-amber-500">
          <Star size={14} className="fill-current" />
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{row.original.rating}</span>
        </div>
      )
    },
    {
      accessorKey: "contactPerson",
      header: "Contact",
      cell: ({ row }) => <span className="text-slate-700 dark:text-slate-300 font-medium">{row.original.contactPerson}</span>
    },
    {
      accessorKey: "phone",
      header: "Phone",
      cell: ({ row }) => <span className="text-slate-700 dark:text-slate-300 font-medium">{row.original.phone}</span>
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => <span className="text-slate-700 dark:text-slate-300 font-medium">{row.original.email}</span>
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <button onClick={() => openVendorDrawer(row.original)} className="p-1.5 text-slate-400 hover:text-secondary-600 bg-slate-50 dark:bg-slate-800 rounded-lg"><Edit2 size={14} /></button>
          <button onClick={() => deleteVendor(row.original.id)} className="p-1.5 text-slate-400 hover:text-danger-600 bg-slate-50 dark:bg-slate-800 rounded-lg"><Trash2 size={14} /></button>
        </div>
      )
    }
  ];

  const openMaterialDrawer = (material?: InventoryItem) => {
    setMaterialError("");
    if (material) {
      setEditingMaterial(material);
      setMaterialForm({ ...material });
    } else {
      setEditingMaterial(null);
      setMaterialForm({
        id: `INV-M${Math.floor(Math.random() * 1000)}`,
        name: "",

        quantity: 0,
        unit: "nos",
        vendor: vendors[0]?.name || "",
        price: 0,
        costPrice: 0,
        sellingPrice: 0,
        minStock: 10,
        status: "out-of-stock"
      });
    }
    setShowMaterialDrawer(true);
  };

  const openVendorDrawer = (vendor?: Vendor) => {
    if (vendor) {
      setEditingVendor(vendor);
      setVendorForm({ ...vendor });
    } else {
      setEditingVendor(null);
      setVendorForm({
        id: `VND-${Math.floor(Math.random() * 1000)}`,
        name: "",
        contactPerson: "",
        email: "",
        phone: "",
        status: "ACTIVE",
        rating: 5
      });
    }
    setShowVendorDrawer(true);
  };



  const saveMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    setMaterialError("");

    const cp = materialForm.costPrice !== undefined ? materialForm.costPrice : (materialForm.price || 0);
    const sp = materialForm.sellingPrice !== undefined ? materialForm.sellingPrice : (materialForm.price || 0);

    if (sp > 0 && cp >= sp) {
      setMaterialError("Cost Price (CP) must be strictly less than Selling Price (SP) to maintain positive margins.");
      return;
    }

    const finalMaterial = {
      ...materialForm,
      price: sp,
      costPrice: cp,
      sellingPrice: sp,
    } as InventoryItem;
    if (editingMaterial) {
      updateMaterial(finalMaterial);
    } else {
      addMaterial(finalMaterial);
    }
    setShowMaterialDrawer(false);
  };

  const saveVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVendor) {
      updateVendor(vendorForm as Vendor);
    } else {
      addVendor(vendorForm as Vendor);
    }
    setShowVendorDrawer(false);
  };



  return (
    <div className="flex flex-col h-[calc(100vh-theme(spacing.20))]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-3">
            <Package className="text-secondary-500" size={32} />
            Raw Material Management
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Manage SKUs, categories, and approved vendors.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-slate-100/50 dark:bg-slate-800/50 p-1 rounded-xl flex shadow-sm border border-slate-200/50 dark:border-slate-700/50">

            <button
              onClick={() => setActiveTab("MATERIALS")}
              className={cn(
                "px-4 py-2 text-sm font-bold rounded-lg transition-all flex items-center gap-2",
                activeTab === "MATERIALS" ? "bg-white dark:bg-slate-900 text-secondary-600 shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              )}
            >
              <Package size={16} /> Catalog
            </button>
            <button
              onClick={() => setActiveTab("VENDORS")}
              className={cn(
                "px-4 py-2 text-sm font-bold rounded-lg transition-all flex items-center gap-2",
                activeTab === "VENDORS" ? "bg-white dark:bg-slate-900 text-secondary-600 shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              )}
            >
              <Truck size={16} /> Vendors
            </button>
          </div>
          <Button
            onClick={() => {
              if (activeTab === "VENDORS") openVendorDrawer();
              else if (activeTab === "MATERIALS") openMaterialDrawer();

            }}
            className="h-10 px-4 bg-gradient-to-r from-secondary-600 to-secondary-700 hover:from-secondary-700 hover:to-secondary-800 text-white font-bold rounded-xl shadow-lg shadow-secondary-500/20 border-0 flex items-center gap-2"
          >
            <Plus size={18} />
            New {activeTab === "VENDORS" ? "Vendor" : "Material"}
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-6 bg-white/50 dark:bg-slate-900/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 backdrop-blur-md">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder={`Search ${activeTab.toLowerCase()}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 h-11 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:ring-2 focus:ring-secondary-500/20 outline-none transition-all shadow-sm"
          />
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto -mx-2 px-2 pb-20">
        <AnimatePresence mode="wait">
          {activeTab === "MATERIALS" ? (
            <motion.div
              key="materials"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.03)] overflow-hidden p-6"
            >
              <DataTable columns={materialColumns} data={filteredMaterials} />
            </motion.div>
          ) : (
            <motion.div
              key="vendors"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.03)] overflow-hidden p-6"
            >
              <DataTable columns={vendorColumns} data={filteredVendors} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Material Drawer */}
      <AnimatePresence>
        {showMaterialDrawer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMaterialDrawer(false)}
              className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl z-50 border-l border-slate-100 dark:border-slate-800 flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight">
                    {editingMaterial ? "Edit Material" : "Add Material SKU"}
                  </h3>
                  <p className="text-sm font-medium text-slate-500 mt-1">Configure catalog entry</p>
                </div>
                <button onClick={() => setShowMaterialDrawer(false)} className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={saveMaterial} className="flex-1 overflow-y-auto p-6 space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Material Name</label>
                  <input
                    required
                    type="text"
                    value={materialForm.name || ""}
                    onChange={(e) => setMaterialForm({ ...materialForm, name: e.target.value })}
                    className="w-full h-12 px-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-secondary-500/20 outline-none"
                    placeholder="e.g. MS Pipe 2-inch"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Unit</label>
                    <select
                      required
                      value={materialForm.unit || "meters"}
                      onChange={(e) => setMaterialForm({ ...materialForm, unit: e.target.value })}
                      className="w-full h-12 px-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 outline-none cursor-pointer"
                    >
                      <option value="meters">meters</option>
                      <option value="sheets">sheets</option>
                      <option value="pcs">pcs</option>
                      <option value="nos">nos</option>
                      <option value="kg">kg</option>
                      <option value="units">units</option>
                      <option value="boxes">boxes</option>
                      <option value="spools">spools</option>
                      <option value="liters">liters</option>
                      <option value="cm">cm</option>
                      <option value="mm">mm</option>
                      <option value="inch">inch</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Primary Vendor</label>
                  <select
                    required
                    value={materialForm.vendor || ""}
                    onChange={(e) => setMaterialForm({ ...materialForm, vendor: e.target.value })}
                    className="w-full h-12 px-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 outline-none"
                  >
                    <option value="">Select a vendor...</option>
                    {vendors.filter(v => v.status === "ACTIVE").map(v => (
                      <option key={v.id} value={v.name}>{v.name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Cost Price (₹)</label>
                    <input
                      required
                      type="number"
                      min={0}
                      value={materialForm.costPrice !== undefined ? materialForm.costPrice : (materialForm.price || "")}
                      onChange={(e) => setMaterialForm({ ...materialForm, costPrice: Number(e.target.value) })}
                      className="w-full h-12 px-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Selling Price (₹)</label>
                    <input
                      required
                      type="number"
                      min={0}
                      value={materialForm.sellingPrice !== undefined ? materialForm.sellingPrice : (materialForm.price || "")}
                      onChange={(e) => setMaterialForm({ ...materialForm, sellingPrice: Number(e.target.value) })}
                      className="w-full h-12 px-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Min Stock Alert</label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={materialForm.minStock || ""}
                    onChange={(e) => setMaterialForm({ ...materialForm, minStock: Number(e.target.value) })}
                    className="w-full h-12 px-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 outline-none"
                  />
                </div>
              </form>
              <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30">
                {materialError && (
                  <p className="text-[11px] font-bold text-rose-500 bg-rose-50 dark:bg-rose-950/20 px-3 py-2 rounded-xl border border-rose-100 dark:border-rose-900/30 flex items-center gap-1.5 mb-4 animate-fadeIn">
                    <span>⚠️</span> {materialError}
                  </p>
                )}
                <Button onClick={saveMaterial} className="w-full h-12 rounded-xl font-bold bg-secondary-600 hover:bg-secondary-700 text-white">
                  {editingMaterial ? "Update Material" : "Save Material"}
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Vendor Drawer */}
      <AnimatePresence>
        {showVendorDrawer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowVendorDrawer(false)}
              className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl z-50 border-l border-slate-100 dark:border-slate-800 flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight">
                    {editingVendor ? "Edit Vendor" : "Add Vendor"}
                  </h3>
                  <p className="text-sm font-medium text-slate-500 mt-1">Configure supplier details</p>
                </div>
                <button onClick={() => setShowVendorDrawer(false)} className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={saveVendor} className="flex-1 overflow-y-auto p-6 space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Company Name</label>
                  <input
                    required
                    type="text"
                    value={vendorForm.name || ""}
                    onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })}
                    className="w-full h-12 px-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 outline-none"
                    placeholder="e.g. Tata Steel"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Contact Person</label>
                  <input
                    required
                    type="text"
                    value={vendorForm.contactPerson || ""}
                    onChange={(e) => setVendorForm({ ...vendorForm, contactPerson: e.target.value })}
                    className="w-full h-12 px-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 outline-none"
                    placeholder="e.g. Rajesh Kumar"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Phone</label>
                    <input
                      required
                      type="text"
                      value={vendorForm.phone || ""}
                      onChange={(e) => setVendorForm({ ...vendorForm, phone: e.target.value })}
                      className="w-full h-12 px-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Status</label>
                    <select
                      value={vendorForm.status || "ACTIVE"}
                      onChange={(e) => setVendorForm({ ...vendorForm, status: e.target.value as "ACTIVE" | "INACTIVE" })}
                      className="w-full h-12 px-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 outline-none"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Email Address</label>
                  <input
                    required
                    type="email"
                    value={vendorForm.email || ""}
                    onChange={(e) => setVendorForm({ ...vendorForm, email: e.target.value })}
                    className="w-full h-12 px-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-slate-100 outline-none"
                    placeholder="sales@company.com"
                  />
                </div>
              </form>
              <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30">
                <Button onClick={saveVendor} className="w-full h-12 rounded-xl font-bold bg-secondary-600 hover:bg-secondary-700 text-white">
                  {editingVendor ? "Update Vendor" : "Save Vendor"}
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>


    </div>
  );
}
