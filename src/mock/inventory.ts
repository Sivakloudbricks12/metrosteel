export type Category = string;

export const MOCK_CATEGORIES: Category[] = [
  "MS Pipes", "Steel Sheets", "Angles", "Rods", "Paint", "Welding Materials", "Hardware"
];

export interface Vendor {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  status: "ACTIVE" | "INACTIVE";
  rating: number; // out of 5
}

export const MOCK_VENDORS: Vendor[] = [
  { id: "VND-101", name: "Tata Steel", contactPerson: "Rajesh Kumar", email: "sales@tatasteel.com", phone: "+91 9876543210", status: "ACTIVE", rating: 4.8 },
  { id: "VND-102", name: "Jindal", contactPerson: "Amit Sharma", email: "contact@jindal.com", phone: "+91 9876543211", status: "ACTIVE", rating: 4.5 },
  { id: "VND-103", name: "APL Apollo", contactPerson: "Suresh Gupta", email: "sales@aplapollo.com", phone: "+91 9876543212", status: "ACTIVE", rating: 4.2 },
  { id: "VND-104", name: "JSW Steel", contactPerson: "Priya Desai", email: "info@jsw.in", phone: "+91 9876543213", status: "ACTIVE", rating: 4.7 },
  { id: "VND-105", name: "Essar Steel", contactPerson: "Vikram Singh", email: "support@essar.com", phone: "+91 9876543214", status: "INACTIVE", rating: 3.5 },
  { id: "VND-106", name: "RINL", contactPerson: "Anita Reddy", email: "orders@rinl.gov.in", phone: "+91 9876543215", status: "ACTIVE", rating: 4.0 },
  { id: "VND-107", name: "SAIL", contactPerson: "Mohan Das", email: "sales@sail.in", phone: "+91 9876543216", status: "ACTIVE", rating: 4.1 },
  { id: "VND-108", name: "Asian Paints", contactPerson: "Sneha Patil", email: "b2b@asianpaints.com", phone: "+91 9876543217", status: "ACTIVE", rating: 4.9 },
  { id: "VND-109", name: "Berger Paints", contactPerson: "Rohan Bose", email: "sales@berger.com", phone: "+91 9876543218", status: "ACTIVE", rating: 4.6 },
  { id: "VND-110", name: "Esab", contactPerson: "Arjun Nair", email: "contact@esab.in", phone: "+91 9876543219", status: "ACTIVE", rating: 4.8 },
  { id: "VND-111", name: "Lincoln Electric", contactPerson: "Pooja Verma", email: "sales@lincoln.com", phone: "+91 9876543220", status: "ACTIVE", rating: 4.7 },
  { id: "VND-112", name: "Hardware Mart", contactPerson: "Kunal Jain", email: "info@hardwaremart.in", phone: "+91 9876543221", status: "ACTIVE", rating: 4.3 },
];

export interface InventoryItem {
  id: string;
  name: string;
  category: Category;
  quantity: number;
  unit: string;
  vendor: string;
  price: number;
  minStock: number;
  status: "in-stock" | "low-stock" | "out-of-stock";
  gstRate?: number;
  costPrice?: number;
  sellingPrice?: number;
}

export interface VendorPurchase {
  id: string;
  material: string;
  vendor: string;
  amount: number;
  quantity: number;
  date: string;
  unit?: string;
  costPrice?: number;
  sellingPrice?: number;
}

export interface StockMovement {
  id: string;
  type: "purchase" | "issue" | "scrap";
  material: string;
  quantity: number;
  date: string;
  workOrder?: string;
  reason?: string;
}

export const MOCK_INVENTORY: InventoryItem[] = [
  // MS Pipes
  { id: "INV-P01", name: "MS Pipe 1-inch (Class A)", category: "MS Pipes", quantity: 450, unit: "meters", vendor: "Tata Steel", price: 150, minStock: 100, status: "in-stock", costPrice: 120, sellingPrice: 150 },
  { id: "INV-P02", name: "MS Pipe 2-inch (Class B)", category: "MS Pipes", quantity: 300, unit: "meters", vendor: "Jindal", price: 250, minStock: 100, status: "in-stock" },
  { id: "INV-P03", name: "MS Pipe 4-inch Heavy", category: "MS Pipes", quantity: 80, unit: "meters", vendor: "Tata Steel", price: 500, minStock: 50, status: "in-stock" },
  { id: "INV-P04", name: "MS Pipe 6-inch Heavy", category: "MS Pipes", quantity: 20, unit: "meters", vendor: "Jindal", price: 850, minStock: 30, status: "low-stock" },
  { id: "INV-P05", name: "MS Pipe 8-inch Seamless", category: "MS Pipes", quantity: 0, unit: "meters", vendor: "APL Apollo", price: 1200, minStock: 20, status: "out-of-stock" },
  { id: "INV-P06", name: "MS Square Tube 2x2", category: "MS Pipes", quantity: 150, unit: "meters", vendor: "Tata Steel", price: 300, minStock: 50, status: "in-stock" },
  { id: "INV-P07", name: "MS Square Tube 4x4", category: "MS Pipes", quantity: 40, unit: "meters", vendor: "APL Apollo", price: 600, minStock: 50, status: "low-stock" },
  { id: "INV-P08", name: "MS Rectangular 4x2", category: "MS Pipes", quantity: 200, unit: "meters", vendor: "Jindal", price: 450, minStock: 100, status: "in-stock" },

  // Steel Sheets
  { id: "INV-S01", name: "Steel Sheet 1mm (CRCA)", category: "Steel Sheets", quantity: 50, unit: "sheets", vendor: "JSW Steel", price: 1200, minStock: 20, status: "in-stock" },
  { id: "INV-S02", name: "Steel Sheet 2mm (HR)", category: "Steel Sheets", quantity: 120, unit: "sheets", vendor: "Tata Steel", price: 2400, minStock: 50, status: "in-stock" },
  { id: "INV-S03", name: "Steel Sheet 4mm (HR)", category: "Steel Sheets", quantity: 80, unit: "sheets", vendor: "JSW Steel", price: 4800, minStock: 30, status: "in-stock" },
  { id: "INV-S04", name: "Steel Sheet 6mm", category: "Steel Sheets", quantity: 15, unit: "sheets", vendor: "Essar Steel", price: 7200, minStock: 20, status: "low-stock", costPrice: 6000, sellingPrice: 7200 },
  { id: "INV-S05", name: "Steel Sheet 8mm", category: "Steel Sheets", quantity: 40, unit: "sheets", vendor: "Tata Steel", price: 9600, minStock: 15, status: "in-stock" },
  { id: "INV-S06", name: "Steel Sheet 10mm", category: "Steel Sheets", quantity: 25, unit: "sheets", vendor: "JSW Steel", price: 12000, minStock: 10, status: "in-stock" },
  { id: "INV-S07", name: "Steel Sheet 12mm", category: "Steel Sheets", quantity: 8, unit: "sheets", vendor: "Essar Steel", price: 14400, minStock: 10, status: "low-stock" },
  { id: "INV-S08", name: "Steel Sheet 20mm Plate", category: "Steel Sheets", quantity: 5, unit: "sheets", vendor: "Tata Steel", price: 24000, minStock: 5, status: "in-stock" },
  { id: "INV-S09", name: "Chequered Plate 5mm", category: "Steel Sheets", quantity: 60, unit: "sheets", vendor: "JSW Steel", price: 6500, minStock: 20, status: "in-stock" },
  { id: "INV-S10", name: "Galvanized Sheet 1mm", category: "Steel Sheets", quantity: 0, unit: "sheets", vendor: "Jindal", price: 1800, minStock: 30, status: "out-of-stock" },

  // Angles
  { id: "INV-A01", name: "MS Angle 25x25x3", category: "Angles", quantity: 500, unit: "meters", vendor: "RINL", price: 80, minStock: 200, status: "in-stock" },
  { id: "INV-A02", name: "MS Angle 35x35x5", category: "Angles", quantity: 300, unit: "meters", vendor: "RINL", price: 120, minStock: 150, status: "in-stock" },
  { id: "INV-A03", name: "MS Angle 50x50x6", category: "Angles", quantity: 120, unit: "meters", vendor: "SAIL", price: 220, minStock: 100, status: "in-stock" },
  { id: "INV-A04", name: "MS Angle 65x65x6", category: "Angles", quantity: 45, unit: "meters", vendor: "SAIL", price: 350, minStock: 50, status: "low-stock" },
  { id: "INV-A05", name: "MS Angle 75x75x8", category: "Angles", quantity: 80, unit: "meters", vendor: "JSW", price: 480, minStock: 40, status: "in-stock" },
  { id: "INV-A06", name: "MS Angle 100x100x10", category: "Angles", quantity: 20, unit: "meters", vendor: "SAIL", price: 850, minStock: 30, status: "low-stock" },
  { id: "INV-A07", name: "Channel 75x40", category: "Angles", quantity: 150, unit: "meters", vendor: "RINL", price: 420, minStock: 50, status: "in-stock" },
  { id: "INV-A08", name: "Channel 100x50", category: "Angles", quantity: 90, unit: "meters", vendor: "SAIL", price: 650, minStock: 40, status: "in-stock" },
  { id: "INV-A09", name: "I-Beam 150x75", category: "Angles", quantity: 10, unit: "meters", vendor: "JSW", price: 1200, minStock: 15, status: "low-stock" },
  { id: "INV-A10", name: "I-Beam 200x100", category: "Angles", quantity: 25, unit: "meters", vendor: "SAIL", price: 2100, minStock: 10, status: "in-stock" },

  // Rods
  { id: "INV-R01", name: "TMT Bar 8mm", category: "Rods", quantity: 2000, unit: "kg", vendor: "Tata Tiscon", price: 60, minStock: 1000, status: "in-stock" },
  { id: "INV-R02", name: "TMT Bar 10mm", category: "Rods", quantity: 1500, unit: "kg", vendor: "Tata Tiscon", price: 60, minStock: 1000, status: "in-stock" },
  { id: "INV-R03", name: "TMT Bar 12mm", category: "Rods", quantity: 3000, unit: "kg", vendor: "JSW Neo", price: 58, minStock: 1000, status: "in-stock", costPrice: 45, sellingPrice: 58 },
  { id: "INV-R04", name: "TMT Bar 16mm", category: "Rods", quantity: 800, unit: "kg", vendor: "JSW Neo", price: 58, minStock: 1000, status: "low-stock" },
  { id: "INV-R05", name: "TMT Bar 20mm", category: "Rods", quantity: 1200, unit: "kg", vendor: "Tata Tiscon", price: 60, minStock: 500, status: "in-stock" },
  { id: "INV-R06", name: "MS Round Bar 10mm", category: "Rods", quantity: 400, unit: "kg", vendor: "Local", price: 55, minStock: 200, status: "in-stock" },
  { id: "INV-R07", name: "MS Round Bar 16mm", category: "Rods", quantity: 50, unit: "kg", vendor: "Local", price: 55, minStock: 100, status: "low-stock" },
  { id: "INV-R08", name: "SS Round Bar 12mm", category: "Rods", quantity: 0, unit: "kg", vendor: "Jindal SS", price: 180, minStock: 50, status: "out-of-stock" },

  // Paint
  { id: "INV-PT1", name: "Red Oxide Primer", category: "Paint", quantity: 45, unit: "liters", vendor: "Asian Paints", price: 180, minStock: 20, status: "in-stock" },
  { id: "INV-PT2", name: "Yellow Primer", category: "Paint", quantity: 15, unit: "liters", vendor: "Berger", price: 190, minStock: 20, status: "low-stock" },
  { id: "INV-PT3", name: "Epoxy Primer (Part A)", category: "Paint", quantity: 30, unit: "liters", vendor: "Kansai Nerolac", price: 350, minStock: 10, status: "in-stock", costPrice: 280, sellingPrice: 350 },
  { id: "INV-PT4", name: "Epoxy Hardener (Part B)", category: "Paint", quantity: 10, unit: "liters", vendor: "Kansai Nerolac", price: 400, minStock: 10, status: "in-stock" },
  { id: "INV-PT5", name: "PU Paint - Traffic Yellow", category: "Paint", quantity: 5, unit: "liters", vendor: "Asian Paints", price: 450, minStock: 10, status: "low-stock" },
  { id: "INV-PT6", name: "PU Paint - Signal Red", category: "Paint", quantity: 20, unit: "liters", vendor: "Berger", price: 450, minStock: 10, status: "in-stock" },
  { id: "INV-PT7", name: "Enamel - Jet Black", category: "Paint", quantity: 40, unit: "liters", vendor: "Asian Paints", price: 220, minStock: 15, status: "in-stock" },
  { id: "INV-PT8", name: "Paint Thinner", category: "Paint", quantity: 100, unit: "liters", vendor: "Local", price: 80, minStock: 40, status: "in-stock" },

  // Welding Materials
  { id: "INV-W01", name: "Welding Rods E6013 3.15mm", category: "Welding Materials", quantity: 150, unit: "boxes", vendor: "Esab", price: 850, minStock: 50, status: "in-stock", costPrice: 700, sellingPrice: 850 },
  { id: "INV-W02", name: "Welding Rods E7018 4.0mm", category: "Welding Materials", quantity: 40, unit: "boxes", vendor: "Ador", price: 1100, minStock: 30, status: "in-stock" },
  { id: "INV-W03", name: "MIG Wire 1.2mm (15kg)", category: "Welding Materials", quantity: 12, unit: "spools", vendor: "Esab", price: 1800, minStock: 10, status: "in-stock" },
  { id: "INV-W04", name: "MIG Wire 0.8mm (15kg)", category: "Welding Materials", quantity: 3, unit: "spools", vendor: "Ador", price: 1600, minStock: 5, status: "low-stock" },
  { id: "INV-W05", name: "Argon Gas Cylinder", category: "Welding Materials", quantity: 8, unit: "cylinders", vendor: "BOC", price: 1200, minStock: 5, status: "in-stock" },
  { id: "INV-W06", name: "CO2 Gas Cylinder", category: "Welding Materials", quantity: 15, unit: "cylinders", vendor: "BOC", price: 800, minStock: 10, status: "in-stock" },
  { id: "INV-W07", name: "Oxygen Gas Cylinder", category: "Welding Materials", quantity: 4, unit: "cylinders", vendor: "Local", price: 600, minStock: 5, status: "low-stock" },

  // Hardware
  { id: "INV-H01", name: "Hex Bolt M12x50 HT", category: "Hardware", quantity: 500, unit: "pcs", vendor: "Unbrako", price: 15, minStock: 200, status: "in-stock" },
  { id: "INV-H02", name: "Hex Bolt M16x75 HT", category: "Hardware", quantity: 300, unit: "pcs", vendor: "Unbrako", price: 35, minStock: 100, status: "in-stock" },
  { id: "INV-H03", name: "Nut M12 HT", category: "Hardware", quantity: 600, unit: "pcs", vendor: "Unbrako", price: 5, minStock: 200, status: "in-stock" },
  { id: "INV-H04", name: "Nut M16 HT", category: "Hardware", quantity: 150, unit: "pcs", vendor: "Unbrako", price: 12, minStock: 200, status: "low-stock" },
  { id: "INV-H05", name: "Spring Washer M16", category: "Hardware", quantity: 1000, unit: "pcs", vendor: "Local", price: 2, minStock: 500, status: "in-stock" },
  { id: "INV-H06", name: "Cutting Wheel 4-inch", category: "Hardware", quantity: 120, unit: "pcs", vendor: "Bosch", price: 45, minStock: 50, status: "in-stock" },
  { id: "INV-H07", name: "Grinding Wheel 4-inch", category: "Hardware", quantity: 85, unit: "pcs", vendor: "Bosch", price: 65, minStock: 50, status: "in-stock" },
  { id: "INV-H08", name: "Grinding Wheel 7-inch", category: "Hardware", quantity: 15, unit: "pcs", vendor: "Makita", price: 120, minStock: 20, status: "low-stock" }
];

export const MOCK_VENDOR_PURCHASES: VendorPurchase[] = [
  { id: "PO-2026-001", material: "MS Pipe 1-inch (Class A)", vendor: "Tata Steel", amount: 54000, quantity: 450, date: "2026-05-15", unit: "meters", costPrice: 120, sellingPrice: 150 },
  { id: "PO-2026-002", material: "TMT Bar 12mm", vendor: "JSW Neo", amount: 135000, quantity: 3000, date: "2026-05-14", unit: "kg", costPrice: 45, sellingPrice: 58 },
  { id: "PO-2026-003", material: "Steel Sheet 6mm", vendor: "Essar Steel", amount: 90000, quantity: 15, date: "2026-05-12", unit: "sheets", costPrice: 6000, sellingPrice: 7200 },
  { id: "PO-2026-004", material: "Welding Rods E6013 3.15mm", vendor: "Ador", amount: 105000, quantity: 150, date: "2026-05-10", unit: "boxes", costPrice: 700, sellingPrice: 850 },
  { id: "PO-2026-005", material: "Epoxy Primer (Part A)", vendor: "Kansai Nerolac", amount: 8400, quantity: 30, date: "2026-05-09", unit: "liters", costPrice: 280, sellingPrice: 350 }
];

export const MOCK_STOCK_MOVEMENTS: StockMovement[] = [
  { id: "MV-001", type: "purchase", material: "MS Pipe 1-inch (Class A)", quantity: 450, date: "2026-05-15T10:30:00" },
  { id: "MV-002", type: "issue", material: "Steel Sheet 6mm", quantity: 5, date: "2026-05-15T14:20:00", workOrder: "WO-3001" },
  { id: "MV-003", type: "issue", material: "Welding Rods E6013", quantity: 10, date: "2026-05-16T09:15:00", workOrder: "WO-3002" },
  { id: "MV-004", type: "scrap", material: "TMT Bar 12mm", quantity: 20, date: "2026-05-16T11:00:00" },
  { id: "MV-005", type: "issue", material: "MS Angle 50x50x6", quantity: 30, date: "2026-05-16T15:45:00", workOrder: "WO-3005" }
];
