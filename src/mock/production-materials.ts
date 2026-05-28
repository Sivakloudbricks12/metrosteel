export type JobMaterialLine = { name: string; quantity: number; unit: string };

type JobLike = {
  project: string;
  stage: string;
  progress: number;
  materialConsumption: number;
  requiredMaterials?: JobMaterialLine[];
  assignedMaterials?: JobMaterialLine[];
};

/** Dummy BOM lines per project type — used for cards and auto-assign on Material Issued. */
const PROJECT_BOM: Record<string, JobMaterialLine[]> = {
  default: [
    { name: "MS Pipe 2-inch (Class B)", quantity: 24, unit: "meters" },
    { name: "Steel Sheet 4mm (HR)", quantity: 6, unit: "sheets" },
    { name: "Welding Rods E6013 3.15mm", quantity: 2, unit: "boxes" },
  ],
  gantry: [
    { name: "MS Pipe 4-inch Heavy", quantity: 18, unit: "meters" },
    { name: "Steel Sheet 6mm", quantity: 8, unit: "sheets" },
    { name: "MS Angle 50x50x6", quantity: 12, unit: "meters" },
    { name: "Welding Rods E6013 3.15mm", quantity: 3, unit: "boxes" },
  ],
  pipe: [
    { name: "MS Pipe 2-inch (Class B)", quantity: 40, unit: "meters" },
    { name: "MS Square Tube 4x4", quantity: 16, unit: "meters" },
    { name: "Welding Rods E7018 4.0mm", quantity: 2, unit: "boxes" },
  ],
  roof: [
    { name: "Steel Sheet 2mm (HR)", quantity: 14, unit: "sheets" },
    { name: "MS Pipe 1-inch (Class A)", quantity: 30, unit: "meters" },
    { name: "Red Oxide Primer", quantity: 8, unit: "liters" },
  ],
  walkway: [
    { name: "MS Pipe 2-inch (Class B)", quantity: 22, unit: "meters" },
    { name: "Steel Sheet 4mm (HR)", quantity: 5, unit: "sheets" },
    { name: "PU Paint - Traffic Yellow", quantity: 4, unit: "liters" },
  ],
};

function matchBomKey(project: string): keyof typeof PROJECT_BOM {
  const p = project.toLowerCase();
  if (p.includes("gantry") || p.includes("girder")) return "gantry";
  if (p.includes("pipe") || p.includes("rack")) return "pipe";
  if (p.includes("roof") || p.includes("terminal")) return "roof";
  if (p.includes("walkway") || p.includes("bridge")) return "walkway";
  return "default";
}

export function getRequiredMaterialsForProject(project: string): JobMaterialLine[] {
  const key = matchBomKey(project);
  return PROJECT_BOM[key].map((m) => ({ ...m }));
}

export function isMaterialIssuedOrLater(stage: string): boolean {
  const order = [
    "Pending",
    "Material Issued",
    "In Progress",
    "Welding",
    "Painting",
    "Quality Check",
    "Completed",
    "Ready for Dispatch",
  ];
  return order.indexOf(stage) >= order.indexOf("Material Issued");
}

export function enrichJobWithMaterials<T extends JobLike>(job: T): T {
  const required = job.requiredMaterials?.length
    ? job.requiredMaterials
    : getRequiredMaterialsForProject(job.project);

  if (!isMaterialIssuedOrLater(job.stage)) {
    return { ...job, requiredMaterials: required };
  }

  const assigned =
    job.assignedMaterials?.length ? job.assignedMaterials : required.map((m) => ({ ...m }));

  return {
    ...job,
    requiredMaterials: required,
    assignedMaterials: assigned,
    materialConsumption: job.materialConsumption || (assigned.length ? 100 : 0),
    progress: job.progress || (job.stage === "Material Issued" ? 10 : job.progress),
  };
}
