import { z } from "zod";
import { Body, Plane, Sphere, Vec3, World } from "cannon-es";
import {
  emptyResearch,
  midasMission,
  simulationDomains,
  type Experiment,
  type Research,
  type ResearchPackage,
  type Result,
} from "./midas";
import type { Project } from "./production";

export function researchOf(project: Project): Research {
  return project.research ?? emptyResearch();
}
export async function sha256(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}
export function validateExperiment(
  input: Omit<Experiment, "id" | "version" | "created">,
  authorized: string[],
) {
  if (!input.name.trim() || !input.hypothesis.trim() || !input.protocol.trim())
    throw new Error("Name, hypothesis and protocol are required.");
  if (!simulationDomains.some((d) => d.id === input.domain))
    throw new Error("Unknown research domain.");
  if (!Number.isInteger(input.seed) || input.seed < 0 || input.seed > 4294967295)
    throw new Error("Seed must be an unsigned 32-bit integer.");
  if (
    !Number.isInteger(input.steps) ||
    input.steps < 1 ||
    input.steps > 2400 ||
    !Number.isFinite(input.timestep) ||
    input.timestep < 0.001 ||
    input.timestep > 0.05 ||
    input.steps * input.timestep > 20
  )
    throw new Error(
      "Use 1–2400 steps, timestep 0.001–0.05 seconds and at most 20 simulated seconds.",
    );
  if (
    !Number.isFinite(input.height) ||
    input.height < 0.5 ||
    input.height > 100 ||
    !Number.isFinite(input.gravity) ||
    input.gravity <= 0 ||
    input.gravity > 30
  )
    throw new Error(
      "Height must be 0.5–100 m; gravity must be greater than 0 and at most 30 m/s².",
    );
  if (
    !input.metric.trim() ||
    !input.unit.trim() ||
    !Number.isFinite(input.expected) ||
    !Number.isFinite(input.tolerance) ||
    input.tolerance < 0
  )
    throw new Error("Set a metric, unit, finite expectation and nonnegative tolerance.");
  if (input.assetIds.some((id) => !authorized.includes(id)))
    throw new Error("Experiment references an unauthorized asset.");
  if (input.domain === "rigid" && (input.metric !== "final-height" || input.unit !== "m"))
    throw new Error("Local sphere-drop uses final-height in m.");
}
export function newExperiment(
  research: Research,
  input: Omit<Experiment, "id" | "version" | "created">,
): Experiment {
  validateExperiment(input, research.authorizedAssetIds);
  return {
    ...input,
    name: input.name.trim(),
    id: crypto.randomUUID(),
    version:
      Math.max(
        0,
        ...research.experiments.filter((e) => e.series === input.series).map((e) => e.version),
      ) + 1,
    created: new Date().toISOString(),
  };
}
export async function runRigid(experiment: Experiment, authorized: string[]): Promise<Result> {
  validateExperiment(experiment, authorized);
  if (experiment.domain !== "rigid")
    throw new Error(
      "This domain has no connected runner. Export a specification for a real external tool.",
    );
  const start = performance.now();
  const world = new World({ gravity: new Vec3(0, -experiment.gravity, 0) });
  const floor = new Body({ mass: 0, shape: new Plane() });
  floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  world.addBody(floor);
  // Seed sets an explicit reproducible lateral position; no hidden random state.
  const sphere = new Body({
    mass: 1,
    shape: new Sphere(0.5),
    position: new Vec3((experiment.seed % 1000) / 1000, experiment.height, 0),
    linearDamping: 0,
    angularDamping: 0,
  });
  world.addBody(sphere);
  const trajectory = [{ time: 0, height: sphere.position.y }];
  const stride = Math.max(1, Math.ceil(experiment.steps / 120));
  for (let step = 1; step <= experiment.steps; step++) {
    world.step(experiment.timestep);
    if (step % stride === 0 || step === experiment.steps)
      trajectory.push({ time: step * experiment.timestep, height: sphere.position.y });
  }
  const value = sphere.position.y;
  return {
    id: crypto.randomUUID(),
    experimentId: experiment.id,
    specHash: await sha256(JSON.stringify(experiment)),
    source: "local",
    tool: "cannon-es",
    toolVersion: "0.20.0",
    environment: typeof navigator === "undefined" ? "Node test harness" : navigator.userAgent,
    metric: experiment.metric,
    unit: experiment.unit,
    value,
    passed: Math.abs(value - experiment.expected) <= experiment.tolerance,
    elapsedMs: performance.now() - start,
    evidence:
      "Executed: 1 kg sphere, radius 0.5 m; static plane, default contact material; zero damping, fixed steps. Registry assets are context only, not collision meshes. Seed selects lateral position. Runtime is device-dependent; no cross-platform determinism guarantee.",
    trajectory,
    created: new Date().toISOString(),
  };
}
const externalSchema = z
  .object({
    format: z.literal("cosmic-result-1"),
    specHash: z.string().regex(/^[a-f0-9]{64}$/),
    tool: z.string().min(1).max(200),
    toolVersion: z.string().min(1).max(200),
    environment: z.string().min(1).max(2000),
    metric: z.string().min(1).max(200),
    unit: z.string().min(1).max(100),
    value: z.number().finite(),
    elapsedMs: z.number().finite().nonnegative(),
    evidence: z.string().min(1).max(20000),
  })
  .strict();
export async function importResult(
  text: string,
  experiment: Experiment,
  authorized: string[],
): Promise<Result> {
  validateExperiment(experiment, authorized);
  if (text.length > 50000)
    throw new Error("Result summary exceeds 50 KB; register raw evidence separately.");
  const data = externalSchema.parse(JSON.parse(text));
  const specHash = await sha256(JSON.stringify(experiment));
  if (
    data.specHash !== specHash ||
    data.metric !== experiment.metric ||
    data.unit !== experiment.unit
  )
    throw new Error(
      "Result hash, metric and units must match the selected immutable specification.",
    );
  return {
    ...data,
    id: crypto.randomUUID(),
    experimentId: experiment.id,
    source: "external",
    passed: Math.abs(data.value - experiment.expected) <= experiment.tolerance,
    trajectory: [],
    created: new Date().toISOString(),
  };
}
export function regression(results: Result[], experiment: Experiment) {
  const runs = results.filter((r) => r.experimentId === experiment.id);
  const last = runs.at(-1);
  const previous = runs.at(-2);
  if (!last || !previous) return { state: "Needs two runs", passed: false, delta: null };
  const delta = Math.abs(last.value - previous.value);
  const comparable =
    last.specHash === previous.specHash &&
    last.tool === previous.tool &&
    last.toolVersion === previous.toolVersion &&
    last.source === previous.source &&
    last.metric === previous.metric &&
    last.unit === previous.unit;
  const passed = comparable && last.passed && previous.passed && delta <= experiment.tolerance;
  return {
    state: passed ? "Regression passed" : "Regression failed / incompatible runs",
    passed,
    delta,
  };
}
export function scopedContext(project: Project) {
  const research = researchOf(project);
  const allowed = new Set(research.authorizedAssetIds);
  return {
    mission: midasMission,
    project: {
      id: project.id,
      name: project.name,
      department: project.department,
      brief: project.brief,
    },
    context: research.context,
    assets: project.assets
      .filter((a) => allowed.has(a.id))
      .map(({ data: _data, ...metadata }) => metadata),
    experiments: research.experiments.filter((e) => e.assetIds.every((id) => allowed.has(id))),
    tasks: research.tasks,
    tools: ["Explicitly approved local rigid-drop + repeat regression"],
    blockedActions: midasMission.reviews,
    mode: "Human-directed context; no agent or AI service has access",
  };
}
export async function createResearchPackage(
  project: Project,
  experiment: Experiment,
  name: string,
  provenance: string,
  license: string,
): Promise<ResearchPackage> {
  const research = researchOf(project);
  validateExperiment(experiment, research.authorizedAssetIds);
  if (!name.trim() || !provenance.trim() || !license.trim())
    throw new Error("Package name, provenance and proposed license are required.");
  const assets = await Promise.all(
    experiment.assetIds.map(async (id) => {
      const asset = project.assets.find((a) => a.id === id);
      if (!asset) throw new Error("Referenced asset is missing.");
      return {
        id,
        name: asset.name,
        source: asset.source,
        license: asset.license,
        rights: asset.rights,
        sha256: await sha256(asset.data),
      };
    }),
  );
  return {
    id: crypto.randomUUID(),
    name: name.trim(),
    version:
      Math.max(
        0,
        ...research.packages.filter((p) => p.name === name.trim()).map((p) => p.version),
      ) + 1,
    experiment: structuredClone(experiment),
    results: structuredClone(research.results.filter((r) => r.experimentId === experiment.id)),
    assets,
    motionVersions: project.motions.map(({ id, version, title }) => ({ id, version, title })),
    targets: ["Games", "Film"],
    provenance: provenance.trim(),
    license: license.trim(),
    status: "Draft",
    reviewer: "",
    reviewedAt: "",
    created: new Date().toISOString(),
  };
}
export function reviewPackage(
  pkg: ResearchPackage,
  reviewer: string,
  authorized: string[],
): ResearchPackage {
  if (!reviewer.trim()) throw new Error("Name the human reviewer.");
  if (
    pkg.assets.some(
      (a) =>
        !authorized.includes(a.id) ||
        a.rights !== "Owner declared" ||
        !a.source.trim() ||
        !a.license.trim(),
    )
  )
    throw new Error(
      "All referenced assets require current authorization, provenance and declared rights/licensing terms.",
    );
  if (!regression(pkg.results, pkg.experiment).passed)
    throw new Error("Package review requires two compatible passing benchmark runs.");
  return {
    ...pkg,
    status: "Reviewed",
    reviewer: reviewer.trim(),
    reviewedAt: new Date().toISOString(),
  };
}
export function exportPackage(pkg: ResearchPackage, authorized: string[]) {
  if (pkg.assets.some((a) => !authorized.includes(a.id)))
    throw new Error("Package access revoked. Reauthorize its assets before export.");
  return {
    format: "cosmic-physics-package-1",
    ...pkg,
    rightsStatus: "Human declaration only; not independent verification or a license grant",
    contents:
      "Manifest and evidence summaries only. Referenced source files and motion payloads are not embedded. No engine-native package or publishing.",
  };
}
export async function executeTask(project: Project, taskId: string): Promise<Research> {
  const research = researchOf(project);
  const task = research.tasks.find((t) => t.id === taskId);
  if (!task || task.status !== "Approved local workflow")
    throw new Error("Approve this local workflow explicitly before execution.");
  const experiment = research.experiments.find((e) => e.id === task.experimentId);
  if (!experiment) throw new Error("Select an existing experiment version.");
  const first = await runRigid(experiment, research.authorizedAssetIds);
  const second = await runRigid(experiment, research.authorizedAssetIds);
  return {
    ...research,
    results: [...research.results, first, second],
    tasks: research.tasks.map((t) =>
      t.id === task.id ? { ...t, status: "Completed", resultIds: [first.id, second.id] } : t,
    ),
  };
}
