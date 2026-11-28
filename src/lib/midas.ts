export const midasMission = {
  version: 1,
  name: "Midas · Simulation R&D",
  purpose:
    "Cross-domain physics and simulation R&D intelligence for games, film and simulated economies.",
  mode: "Human-directed local tools · AI not configured",
  reviews: ["Publishing", "Spending", "Destructive changes", "Licensing"],
} as const;

export const simulationDomains = [
  {
    id: "rigid",
    name: "Rigid bodies & collisions",
    focus: "Mass, inertia, contacts, friction, restitution and stability",
    evidence: "SI units, fixed timestep, energy/contact tolerances",
    execution: "Local sphere-drop benchmark · cannon-es 0.20.0",
  },
  {
    id: "soft",
    name: "Soft bodies",
    focus: "Deformation, constraints, cloth and elasticity",
    evidence: "Mesh, constitutive law, strain, convergence and solver version",
    execution: "External solver required",
  },
  {
    id: "fluids",
    name: "Fluids",
    focus: "Flow, viscosity, free surfaces and coupling",
    evidence: "Resolution, boundary conditions, volume conservation",
    execution: "External solver required",
  },
  {
    id: "materials",
    name: "Materials",
    focus: "Physical response and game/film material transfer",
    evidence: "Measured parameters, units and calibration provenance",
    execution: "External solver required",
  },
  {
    id: "destruction",
    name: "Destruction",
    focus: "Fracture, damage, debris and structural response",
    evidence: "Failure law, mesh independence and energy budget",
    execution: "External solver required",
  },
  {
    id: "biomechanics",
    name: "Biomechanics & mocap",
    focus: "Skeletons, joint limits, contact and retargeting",
    evidence: "Skeleton mapping, scale, consent, root motion and foot-slide error",
    execution: "Rokoko / retargeting adapter not connected",
  },
  {
    id: "environment",
    name: "Environment & ecosystems",
    focus: "Weather, terrain, populations and resource dynamics",
    evidence: "Spatial scale, rates, seed, conservation and sensitivity",
    execution: "External solver required",
  },
  {
    id: "cinematic",
    name: "Camera, light & VFX",
    focus: "Lens, exposure, lighting, compositing and physical effects",
    evidence: "Camera calibration, color space, frame rate and render settings",
    execution: "Blender / engine adapter not connected",
  },
  {
    id: "economy",
    name: "Agent-based economies",
    focus: "Supply/demand, scarcity, production and trade; separate from physical solvers",
    evidence: "Agent rules, inventory/money conservation, seed and market sensitivity",
    execution: "Model specification only · no economy runner",
  },
] as const;
export type DomainId = (typeof simulationDomains)[number]["id"];
export const adapterPlans = [
  {
    name: "Game engines",
    formats: "glTF / USD + JSON manifest; engine-specific physics mapping",
    blocker:
      "Choose engine and exact version (Unreal, Unity or Godot), install a trusted local bridge, map SI scale/axes, collision shapes and materials, then validate identical fixtures.",
  },
  {
    name: "Blender",
    formats: "USD / Alembic / glTF + scene and solver manifest",
    blocker:
      "Supply Blender version, authorized scene and local Python bridge; validate units, modifiers, cache dependencies and output hashes. No Blender process runs here.",
  },
  {
    name: "Rokoko",
    formats: "Authorized FBX/BVH + skeleton mapping manifest",
    blocker:
      "Supply authorized mocap export, performer consent, source/target skeletons and retargeting tool version; validate joint limits, root motion and foot contact. No device or account connection exists.",
  },
  {
    name: "Scientific solvers & compute",
    formats: "cosmic-result-1 JSON summary; raw artifacts remain in asset registry",
    blocker:
      "Select solver/version and license, trusted execution host, resource budget and job isolation; implement an authenticated bridge with cancellation and output integrity checks. No remote compute is configured.",
  },
] as const;

export type Experiment = {
  id: string;
  series: string;
  version: number;
  name: string;
  domain: DomainId;
  hypothesis: string;
  protocol: string;
  assetIds: string[];
  seed: number;
  timestep: number;
  steps: number;
  height: number;
  gravity: number;
  metric: string;
  unit: string;
  expected: number;
  tolerance: number;
  created: string;
};
export type Result = {
  id: string;
  experimentId: string;
  specHash: string;
  source: "local" | "external";
  tool: string;
  toolVersion: string;
  environment: string;
  metric: string;
  unit: string;
  value: number;
  passed: boolean;
  elapsedMs: number;
  evidence: string;
  trajectory: { time: number; height: number }[];
  created: string;
};
export type ResearchTask = {
  id: string;
  objective: string;
  notes: string;
  experimentId: string;
  status: "Planned" | "Approved local workflow" | "Completed";
  resultIds: string[];
  created: string;
};
export type ResearchPackage = {
  id: string;
  name: string;
  version: number;
  experiment: Experiment;
  results: Result[];
  assets: {
    id: string;
    name: string;
    source: string;
    license: string;
    rights: string;
    sha256: string;
  }[];
  motionVersions: { id: string; version: number; title: string }[];
  targets: string[];
  provenance: string;
  license: string;
  status: "Draft" | "Reviewed";
  reviewer: string;
  reviewedAt: string;
  created: string;
};
export type Research = {
  authorizedAssetIds: string[];
  context: string;
  experiments: Experiment[];
  results: Result[];
  tasks: ResearchTask[];
  packages: ResearchPackage[];
};
export function emptyResearch(): Research {
  return {
    authorizedAssetIds: [],
    context: "",
    experiments: [],
    results: [],
    tasks: [],
    packages: [],
  };
}
