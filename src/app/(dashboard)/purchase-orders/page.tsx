"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Plus, X, ShoppingCart, Calendar,
  IndianRupee, Package, Layers, TrendingUp, ShieldCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useCRMStore } from "@/store/crmStore";
import { DataTable } from "@/components/common/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { VendorPurchase, InventoryItem } from "@/mock/inventory";

export default function PurchaseOrdersPage() {
  const {
    vendorPurchases,
    materials,
    vendors,
    addVendorPurchase,
    addMaterial
  } = useCRMStore();

  const [query, setQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [selectedItemId, setSelectedItemId] = useState("");
  const [customMaterialName, setCustomMaterialName] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("meters");
  const [quantity, setQuantity] = useState<number>(0);
  const [vendorName, setVendorName] = useState("");
  const [costPrice, setCostPrice] = useState<number>(0);
  const [sellingPrice, setSellingPrice] = useState<number>(0);
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split("T")[0]);
  const [poError, setPoError] = useState("");

  // Dynamic calculations based on selected item
  const selectedItem = useMemo(() => {
    return materials.find(m => m.id === selectedItemId);
  }, [selectedItemId, materials]);

  const handleItemChange = (itemId: string) => {
    setSelectedItemId(itemId);
    setPoError("");
    if (itemId === "custom") {
      setVendorName("");
      setCostPrice(0);
      setSellingPrice(0);
      setSelectedUnit("meters");
    } else {
      const item = materials.find(m => m.id === itemId);
      if (item) {
        setVendorName(item.vendor);
        // Pre-populate Cost Price as 80% of selling price if not explicitly set, ensuring CP < SP
        const defaultCost = item.costPrice ?? Math.round(item.price * 0.8);
        const defaultSell = item.sellingPrice ?? item.price;
        setCostPrice(defaultCost);
        setSellingPrice(defaultSell);
        setSelectedUnit(item.unit);
      } else {
        setVendorName("");
        setCostPrice(0);
        setSellingPrice(0);
        setSelectedUnit("meters");
      }
    }
  };

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    setPoError("");

    if (sellingPrice > 0 && costPrice >= sellingPrice) {
      setPoError("Cost Price (CP) must be strictly less than Selling Price (SP) to maintain positive margins.");
      return;
    }

    let materialName = "";
    const finalUnit = selectedUnit;

    if (selectedItemId === "custom") {
      if (!customMaterialName.trim() || quantity <= 0 || costPrice <= 0 || !vendorName) return;

      const finalItemName = customMaterialName.trim();
      materialName = finalItemName;

      // Check if material already exists in store
      const existingMaterial = materials.find(m => m.name.toLowerCase() === finalItemName.toLowerCase());
      if (!existingMaterial) {
        const newMaterialId = `INV-CUST-${Math.floor(1000 + Math.random() * 9000)}`;
        addMaterial({
          id: newMaterialId,
          name: finalItemName,
          category: "General",
          quantity: 0,
          unit: finalUnit,
          vendor: vendorName,
          price: sellingPrice || costPrice,
          costPrice: costPrice,
          sellingPrice: sellingPrice || costPrice,
          minStock: 10,
          status: "out-of-stock"
        });
      } else {
        materialName = existingMaterial.name;
      }
    } else {
      if (!selectedItem || quantity <= 0 || costPrice <= 0 || !vendorName) return;
      materialName = selectedItem.name;
    }

    const totalAmount = quantity * costPrice;
    const poNumber = `PO-2026-${String(100 + vendorPurchases.length + 1).padStart(3, "0")}`;

    const newPO: VendorPurchase = {
      id: poNumber,
      material: materialName,
      vendor: vendorName,
      amount: totalAmount,
      quantity: quantity,
      date: orderDate,
      unit: finalUnit,
      costPrice: costPrice,
      sellingPrice: sellingPrice
    };
    addVendorPurchase(newPO);

    // Reset and close
    setSelectedItemId("");
    setQuantity(0);
    setVendorName("");
    setCostPrice(0);
    setSellingPrice(0);
    setCustomMaterialName("");
    setSelectedUnit("meters");
    setIsModalOpen(false);
  };

  // Analytics Metrics
  const totalAmountValue = useMemo(() => {
    return vendorPurchases.reduce((acc, curr) => acc + curr.amount, 0);
  }, [vendorPurchases]);

  const totalOrdersCount = vendorPurchases.length;

  const uniqueSuppliersCount = useMemo(() => {
    const suppliers = new Set(vendorPurchases.map(p => p.vendor));
    return suppliers.size;
  }, [vendorPurchases]);

  const columns: ColumnDef<VendorPurchase>[] = [
    {
      accessorKey: "id",
      header: "PO Number",
      cell: ({ row }) => (
        <span className="font-mono font-extrabold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/40 border border-primary-100 dark:border-primary-900/30 px-2.5 py-1 rounded-lg whitespace-nowrap">
          {row.original.id}
        </span>
      )
    },
    {
      accessorKey: "material",
      header: "Material / Item Details",
      cell: ({ row }) => (
        <div className="whitespace-nowrap">
          <p className="font-bold text-slate-900 dark:text-slate-100">{row.original.material}</p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-0.5">PO Material</p>
        </div>
      )
    },
    {
      accessorKey: "vendor",
      header: "Supplier / Vendor",
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700 whitespace-nowrap">
          <ShoppingCart size={12} className="text-slate-400" />
          {row.original.vendor}
        </span>
      )
    },
    {
      accessorKey: "quantity",
      header: "Quantity ordered",
      cell: ({ row }) => {
        const mat = materials.find(m => m.name.toLowerCase() === row.original.material.toLowerCase());
        const unitLabel = row.original.unit || (mat ? mat.unit : "units");
        return (
          <span className="font-mono font-black text-slate-900 dark:text-slate-100 whitespace-nowrap">
            {row.original.quantity.toLocaleString("en-IN")} {unitLabel}
          </span>
        );
      }
    },
    {
      accessorKey: "unit",
      header: "Unit",
      cell: ({ row }) => {
        const mat = materials.find(m => m.name.toLowerCase() === row.original.material.toLowerCase());
        const unitLabel = row.original.unit || (mat ? mat.unit : "units");
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200/60 dark:border-slate-700 capitalize whitespace-nowrap">
            {unitLabel}
          </span>
        );
      }
    },
    {
      accessorKey: "costPrice",
      header: "Cost Price",
      cell: ({ row }) => {
        const costVal = row.original.costPrice ?? (row.original.quantity > 0 ? (row.original.amount / row.original.quantity) : 0);
        return (
          <span className="font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">
            ₹{costVal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        );
      }
    },
    {
      accessorKey: "sellingPrice",
      header: "Selling Price",
      cell: ({ row }) => {
        const mat = materials.find(m => m.name.toLowerCase() === row.original.material.toLowerCase());
        const costVal = row.original.costPrice ?? (row.original.quantity > 0 ? (row.original.amount / row.original.quantity) : 0);
        let sellVal = row.original.sellingPrice ?? (mat ? mat.sellingPrice ?? mat.price : 0);
        
        // Dynamic safeguard: Ensure Selling Price is always greater than Cost Price in display
        if (sellVal <= costVal && costVal > 0) {
          sellVal = Math.round(costVal * 1.25); // Apply a 25% profit margin markup
        }
        
        return (
          <span className="font-bold text-secondary-600 whitespace-nowrap">
            {sellVal > 0 ? `₹${sellVal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"}
          </span>
        );
      }
    },
    {
      accessorKey: "amount",
      header: "Total Cost",
      cell: ({ row }) => (
        <span className="font-black text-slate-900 dark:text-slate-100 whitespace-nowrap">
          ₹{row.original.amount.toLocaleString("en-IN")}
        </span>
      )
    },
    {
      accessorKey: "date",
      header: "Order Date",
      cell: ({ row }) => (
        <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5 whitespace-nowrap">
          <Calendar size={13} className="text-slate-400" />
          {new Date(row.original.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full relative min-h-screen pb-12">
      {/* Background styling */}
      <div className="absolute inset-0 bg-slate-50/50 -z-10 dark:bg-slate-950" />
      <div className="absolute top-0 inset-x-0 h-[400px] bg-gradient-to-b from-primary-50/50 via-slate-50/20 to-transparent -z-10 dark:from-primary-950/20 dark:via-slate-950/20" />
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Purchase Orders System</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Procure raw materials, track supplier cost sheets, and log stock intakes</p>
          </div>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="h-12 rounded-xl gap-2 font-bold bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white shadow-lg shadow-primary-600/20 transition-all duration-300"
        >
          <Plus size={18} />
          Procure New Material
        </Button>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-100 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.02)] relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary-500/10 rounded-full blur-2xl" />
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-50 dark:bg-primary-950/40 rounded-2xl text-primary-600 dark:text-primary-400">
              <IndianRupee size={24} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Purchase Expenses</p>
              <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">₹{totalAmountValue.toLocaleString("en-IN")}</h2>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-100 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.02)] relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-success-500/10 rounded-full blur-2xl" />
          <div className="flex items-center gap-4">
            <div className="p-3 bg-success-50 dark:bg-success-950/40 rounded-2xl text-success-600 dark:text-success-400">
              <Layers size={24} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Orders Released</p>
              <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">{totalOrdersCount} Orders</h2>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-100 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.02)] relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-secondary-500/10 rounded-full blur-2xl" />
          <div className="flex items-center gap-4">
            <div className="p-3 bg-secondary-50 dark:bg-secondary-950/40 rounded-2xl text-secondary-600 dark:text-secondary-400">
              <ShoppingCart size={24} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Unique Vendors / Suppliers</p>
              <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">{uniqueSuppliersCount} Suppliers</h2>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Main PO List */}
      <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200/80 dark:border-slate-850 shadow-[0_8px_30px_rgb(0,0,0,0.03)] overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-lg flex items-center gap-2">
            <ShieldCheck size={20} className="text-primary-600" />
            Supplier Purchase Registry
          </h3>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <Input
              placeholder="Search by material or supplier..."
              className="pl-10 h-10 w-full rounded-xl bg-white/80 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-sm focus:ring-primary-500"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="p-6">
          <DataTable
            columns={columns}
            data={vendorPurchases.filter(p =>
              p.material.toLowerCase().includes(query.toLowerCase()) ||
              p.vendor.toLowerCase().includes(query.toLowerCase())
            )}
          />
        </div>
      </div>

      {/* Procure Material Drawer Form */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex justify-end">
            {/* Backdrop Dismiss */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0"
            />

            {/* Form Container */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-full max-w-lg h-full bg-white dark:bg-slate-900 shadow-2xl flex flex-col border-l border-slate-100 dark:border-slate-800 z-10"
            >
              {/* Drawer Header */}
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Procure Raw Material</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Issue a new PO and update stock levels instantly</p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="h-10 w-10 rounded-full flex items-center justify-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Drawer Form Body */}
              <form onSubmit={handleCreatePO} className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="space-y-4">
                  {/* Select Material & Unit in 2-column Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-0.5">Select Raw Material</label>
                      <select
                        className="flex h-12 w-full rounded-xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40"
                        value={selectedItemId}
                        onChange={e => handleItemChange(e.target.value)}
                        required
                      >
                        <option value="">-- Choose raw material item --</option>
                        {materials.map(m => (
                          <option key={m.id} value={m.id}>
                            {m.name} (Current: {m.quantity} {m.unit})
                          </option>
                        ))}
                        <option value="custom">-- Custom Material (Write below) --</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-0.5">Unit of Measurement</label>
                      <select
                        className="flex h-12 w-full rounded-xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40"
                        value={selectedUnit}
                        onChange={e => setSelectedUnit(e.target.value)}
                        required
                      >
                        <option value="cm">cm</option>
                        <option value="mm">mm</option>
                        <option value="inch">inch</option>
                        <option value="meters">meters</option>
                        <option value="sheets">sheets</option>
                        <option value="kg">kg</option>
                        <option value="liters">liters</option>
                        <option value="boxes">boxes</option>
                        <option value="spools">spools</option>
                        <option value="pcs">pcs</option>
                        <option value="units">units</option>
                      </select>
                    </div>
                  </div>

                  {/* Custom Material Details (Full Width name field) */}
                  {selectedItemId === "custom" && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-1.5 pt-1"
                    >
                      <Input
                        type="text"
                        label="Custom Material Name"
                        placeholder="e.g. MS Pipe 3-inch"
                        value={customMaterialName}
                        onChange={e => setCustomMaterialName(e.target.value)}
                        required
                      />
                    </motion.div>
                  )}

                  {/* Quantity & Prices */}
                  <div className="grid grid-cols-3 gap-4">
                    <Input
                      type="number"
                      label={selectedItemId ? `Quantity (${selectedUnit})` : "Quantity"}
                      placeholder="e.g. 250"
                      value={quantity || ""}
                      onChange={e => setQuantity(Math.max(0, Number(e.target.value)))}
                      required
                      min={1}
                    />
                    <Input
                      type="number"
                      label="Cost Price (₹)"
                      placeholder="e.g. 150"
                      icon={<IndianRupee size={15} />}
                      value={costPrice || ""}
                      onChange={e => {
                        setCostPrice(Math.max(0, Number(e.target.value)));
                        setPoError("");
                      }}
                      required
                      min={1}
                    />
                    <Input
                      type="number"
                      label="Selling Price (₹)"
                      placeholder="e.g. 180"
                      icon={<IndianRupee size={15} />}
                      value={sellingPrice || ""}
                      onChange={e => {
                        setSellingPrice(Math.max(0, Number(e.target.value)));
                        setPoError("");
                      }}
                      required
                      min={1}
                    />
                  </div>

                  {/* Supplier & Order Date */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-0.5">Supplier / Vendor</label>
                      <select
                        className="flex h-12 w-full rounded-xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40"
                        value={vendorName}
                        onChange={e => setVendorName(e.target.value)}
                        required
                      >
                        <option value="">-- Choose vendor --</option>
                        {vendors.filter(v => v.status === "ACTIVE").map(v => (
                          <option key={v.id} value={v.name}>{v.name}</option>
                        ))}
                      </select>
                    </div>
                    <Input
                      type="date"
                      label="Procurement Date"
                      value={orderDate}
                      onChange={e => setOrderDate(e.target.value)}
                      required
                    />
                  </div>

                  {/* Calculated Totals Summary */}
                  {((selectedItem || (selectedItemId === "custom" && customMaterialName.trim())) && quantity > 0 && costPrice > 0) && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-850 space-y-3"
                    >
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Order Totals & Stock Projection</h4>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-500">Material name:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {selectedItem ? selectedItem.name : customMaterialName}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-500">Proposed Quantity:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {quantity} {selectedUnit}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-500">Rate per Unit (Cost):</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">₹{costPrice.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-500">Proposed Selling Price:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">₹{sellingPrice.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="border-t border-dashed border-slate-200 dark:border-slate-800 pt-2.5 flex justify-between items-center text-base">
                        <span className="font-bold text-slate-900 dark:text-slate-100">Total Procured Cost:</span>
                        <span className="font-black text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600">
                          ₹{(quantity * costPrice).toLocaleString("en-IN")}
                        </span>
                      </div>
                      {sellingPrice > 0 && costPrice >= sellingPrice && (
                        <div className="text-[10px] font-bold text-rose-500 bg-rose-50 dark:bg-rose-950/20 px-3 py-1.5 rounded-lg border border-rose-100 dark:border-rose-900/30 flex items-center gap-1.5 animate-fadeIn">
                          ⚠️ Warning: Cost Price (₹{costPrice}) exceeds or equals Selling Price (₹{sellingPrice}). Margins will be negative.
                        </div>
                      )}
                      <div className="border-t border-slate-200 dark:border-slate-800 pt-2.5 flex justify-between items-center text-xs text-slate-500">
                        <span>Projected Stock:</span>
                        <span className="font-extrabold text-success-600">
                          {selectedItem ? (
                            `${selectedItem.quantity} → ${selectedItem.quantity + quantity} ${selectedUnit}`
                          ) : (
                            `0 → ${quantity} ${selectedUnit}`
                          )}
                        </span>
                      </div>
                    </motion.div>
                  )}
                </div>

                {poError && (
                  <p className="text-[11px] font-bold text-rose-500 bg-rose-50 dark:bg-rose-950/20 px-3 py-2 rounded-xl border border-rose-100 dark:border-rose-900/30 flex items-center gap-1.5 animate-fadeIn">
                    <span>⚠️</span> {poError}
                  </p>
                )}

                {/* Footer Controls */}
                <div className="pt-6 flex items-center gap-3 border-t border-slate-100 dark:border-slate-800">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 h-12 text-sm font-bold"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 h-12 text-sm font-bold shadow-lg shadow-primary-600/25 bg-gradient-to-r from-primary-600 to-secondary-600 text-white"
                  >
                    Create PO &amp; Add Stock
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
