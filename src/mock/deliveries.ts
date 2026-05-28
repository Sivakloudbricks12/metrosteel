export type DeliveryStatus = "READY_FOR_DISPATCH" | "IN_TRANSIT" | "DELIVERED" | "DELAYED";

export interface Delivery {
  id: string;
  jobId?: string;
  project?: string;
  client: string;
  location: string;
  driver: string;
  vehicle: string;
  status: DeliveryStatus;
  time: string;
}

export const MOCK_DELIVERIES: Delivery[] = [
  {
    id: "DC-102",
    jobId: "WO-3001",
    project: "Gantry Girder 12m",
    client: "Tata Projects",
    location: "Pune Industrial Zone, Plot 14",
    driver: "Amit Singh",
    vehicle: "MH-12-PQ-4921",
    status: "IN_TRANSIT",
    time: "2 hours ago",
  },
  {
    id: "DC-103",
    project: "Rolling Shutter Batch — Phase 2",
    client: "Reliance Ind.",
    location: "Jamnagar Refinery Gate 2",
    driver: "Ramesh K.",
    vehicle: "GJ-01-XX-9021",
    status: "DELIVERED",
    time: "5 hours ago",
  },
  {
    id: "DC-104",
    jobId: "WO-3010",
    project: "Pipe Rack Module B",
    client: "L&T Construction",
    location: "Mumbai Metro Site 3",
    driver: "Vikram R.",
    vehicle: "MH-01-AB-1234",
    status: "READY_FOR_DISPATCH",
    time: "Pending",
  },
  {
    id: "DC-105",
    project: "Terminal Roof Nodes",
    client: "GMR Infra",
    location: "Hyderabad Airport Cargo",
    driver: "Suresh P.",
    vehicle: "TS-09-XY-7788",
    status: "DELAYED",
    time: "1 day late",
  },
];
