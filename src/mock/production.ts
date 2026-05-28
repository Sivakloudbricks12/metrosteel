import { enrichJobWithMaterials, getRequiredMaterialsForProject } from "@/mock/production-materials";

export type JobStage = "Pending" | "Material Issued" | "In Progress" | "Welding" | "Painting" | "Quality Check" | "Completed" | "Ready for Dispatch";
export type JobPriority = "Low" | "Medium" | "High" | "Critical";

export interface JobMaterialLine {
  name: string;
  quantity: number;
  unit: string;
}

export interface FabricationJob {
  id: string;
  client: string;
  project: string;
  team: string;
  startDate: string;
  deliveryDate: string;
  stage: JobStage;
  progress: number;
  priority: JobPriority;
  materialConsumption: number; // percentage
  delayDays: number;
  requiredMaterials?: JobMaterialLine[];
  assignedMaterials?: JobMaterialLine[];
}

const RAW_MOCK_JOBS: FabricationJob[] = [
  {
    id: "WO-3001",
    client: "Tata Projects",
    project: "Gantry Girder 12m",
    team: "Team Alpha",
    startDate: "2026-05-18",
    deliveryDate: "2026-06-15",
    stage: "Pending",
    progress: 0,
    priority: "High",
    materialConsumption: 0,
    delayDays: 0,
    requiredMaterials: getRequiredMaterialsForProject("Gantry Girder 12m"),
  },
  {
    id: "WO-3006",
    client: "Tata Projects",
    project: "Gantry Girder 16m",
    team: "Team Delta",
    startDate: "2026-05-10",
    deliveryDate: "2026-06-10",
    stage: "Material Issued",
    progress: 10,
    priority: "Medium",
    materialConsumption: 100,
    delayDays: 0,
    assignedMaterials: getRequiredMaterialsForProject("Gantry Girder 16m"),
  },
  {
    id: "WO-3010",
    client: "L&T Construction",
    project: "Pipe Rack Module B",
    team: "Team Delta",
    startDate: "2026-05-01",
    deliveryDate: "2026-06-05",
    stage: "In Progress",
    progress: 35,
    priority: "Medium",
    materialConsumption: 100,
    delayDays: 0,
    assignedMaterials: getRequiredMaterialsForProject("Pipe Rack Module B"),
  },
  {
    id: "WO-3015",
    client: "GMR Infra",
    project: "Terminal Roof Nodes",
    team: "Team Weld-1",
    startDate: "2026-04-15",
    deliveryDate: "2026-05-22",
    stage: "Welding",
    progress: 65,
    priority: "High",
    materialConsumption: 100,
    delayDays: 0,
    assignedMaterials: getRequiredMaterialsForProject("Terminal Roof Nodes"),
  },
  {
    id: "WO-3023",
    client: "GMR Infra",
    project: "Walkway Bridges",
    team: "QC Team 1",
    startDate: "2026-03-20",
    deliveryDate: "2026-05-12",
    stage: "Quality Check",
    progress: 95,
    priority: "High",
    materialConsumption: 100,
    delayDays: 4,
    assignedMaterials: getRequiredMaterialsForProject("Walkway Bridges"),
  },
  {
    id: "WO-3028",
    client: "Adani Ports",
    project: "Loading Bay Frame",
    team: "Team Beta",
    startDate: "2026-05-20",
    deliveryDate: "2026-06-28",
    stage: "Pending",
    progress: 0,
    priority: "Medium",
    materialConsumption: 0,
    delayDays: 0,
    requiredMaterials: getRequiredMaterialsForProject("Loading Bay Frame"),
  },
];

export const MOCK_FABRICATION_JOBS: FabricationJob[] = RAW_MOCK_JOBS.map(enrichJobWithMaterials);

// Production Analytics Data for Charts
export const PRODUCTION_MONTHLY_DATA = [
  { month: "Jan", completed: 18, delayed: 2, ongoing: 10 },
  { month: "Feb", completed: 22, delayed: 3, ongoing: 12 },
  { month: "Mar", completed: 25, delayed: 1, ongoing: 15 },
  { month: "Apr", completed: 28, delayed: 4, ongoing: 18 },
  { month: "May", completed: 12, delayed: 2, ongoing: 24 }, // Current month partial
];

export const MATERIAL_USAGE_TRENDS = [
  { week: "Week 1", steel: 1200, weld: 400, paint: 150 },
  { week: "Week 2", steel: 1400, weld: 450, paint: 180 },
  { week: "Week 3", steel: 1100, weld: 350, paint: 120 },
  { week: "Week 4", steel: 1800, weld: 600, paint: 250 },
];
