/** Templates for delivery challan — select project to auto-fill fields. */
export type DeliveryProjectOption = {
  id: string;
  project: string;
  client: string;
  location: string;
  driver: string;
  vehicle: string;
  workOrderId?: string;
};

export const DELIVERY_PROJECT_OPTIONS: DeliveryProjectOption[] = [
  {
    id: "dp-1",
    project: "Gantry Girder 12m",
    client: "Tata Projects",
    location: "Pune Industrial Zone, Plot 14",
    driver: "Amit Singh",
    vehicle: "MH-12-PQ-4921",
    workOrderId: "WO-3001",
  },
  {
    id: "dp-2",
    project: "Pipe Rack Module B",
    client: "L&T Construction",
    location: "Mumbai Metro Site 3",
    driver: "Vikram R.",
    vehicle: "MH-01-AB-1234",
    workOrderId: "WO-3010",
  },
  {
    id: "dp-3",
    project: "Terminal Roof Nodes",
    client: "GMR Infra",
    location: "Hyderabad Airport Cargo",
    driver: "Suresh P.",
    vehicle: "TS-09-XY-7788",
    workOrderId: "WO-3015",
  },
  {
    id: "dp-4",
    project: "Rolling Shutter Batch — Phase 2",
    client: "Reliance Ind.",
    location: "Jamnagar Refinery Gate 2",
    driver: "Ramesh K.",
    vehicle: "GJ-01-XX-9021",
  },
  {
    id: "dp-5",
    project: "Solar Structure Frames",
    client: "Adani Green",
    location: "Kutch Solar Park, Block C",
    driver: "Deepak M.",
    vehicle: "GJ-12-SL-4410",
  },
  {
    id: "dp-6",
    project: "PEB Warehouse Extension",
    client: "JSW Steel",
    location: "Bellary Plant, Sector 7",
    driver: "Anil T.",
    vehicle: "KA-08-JW-2201",
  },
];
