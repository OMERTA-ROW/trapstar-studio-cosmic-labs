// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createProject, type Project } from "@/lib/production";
import { emptyResearch, type Experiment } from "@/lib/midas";
import {
  createResearchPackage,
  executeTask,
  exportPackage,
  importResult,
  newExperiment,
  regression,
  researchOf,
  reviewPackage,
  runRigid,
  scopedContext,
  sha256,
} from "@/lib/simulation";
import { createVault, encryptState, unlockVault } from "@/lib/vault";

function fixture(project: Project): Experiment {
  return newExperiment(researchOf(project), {
    series: "sphere",
    name: "Fall",
    domain: "rigid",
    hypothesis: "Free fall agrees within 0.03 m",
    protocol: "SI; sphere from rest, fixed steps",
    assetIds: [],
    seed: 42,
    timestep: 1 / 120,
    steps: 60,
    height: 10,
    gravity: 9.81,
    metric: "final-height",
    unit: "m",
    expected: 8.77375,
    tolerance: 0.03,
  });
}
function projectFixture() {
  const p = createProject("Physics", "Game Development");
  p.research = emptyResearch();
  return p;
}

describe("Midas simulation foundation", () => {
  it("preserves old vault projects and creates immutable new spec versions", () => {
    const p = createProject("Old vault", "Film Production");
    expect(researchOf(p).experiments).toEqual([]);
    const first = fixture(p);
    const research = { ...researchOf(p), experiments: [first] };
    const next = newExperiment(research, { ...first, height: 20 });
    expect(first.height).toBe(10);
    expect(next.height).toBe(20);
    expect(next.version).toBe(2);
  });
  it("executes actual rigid-body free fall and records deterministic benchmark regression", async () => {
    const e = fixture(projectFixture());
    const a = await runRigid(e, []);
    const b = await runRigid(e, []);
    expect(a.source).toBe("local");
    expect(a.tool).toBe("cannon-es");
    expect(a.value).toBeCloseTo(8.7533125, 6); // actual semi-implicit fixed-step integration, not analytical target
    expect(a.passed).toBe(true);
    expect(a.trajectory.at(-1)?.time).toBe(0.5);
    expect(regression([a, b], e).passed).toBe(true);
    expect(regression([a, { ...b, value: 100, passed: false }], e).passed).toBe(false);
  });
  it("executes real ground collisions rather than letting the body fall through the floor", async () => {
    const e = { ...fixture(projectFixture()), steps: 360, expected: 0.5, tolerance: 0.02 };
    const result = await runRigid(e, []);
    expect(result.value).toBeGreaterThan(0.48);
    expect(result.value).toBeLessThan(0.52);
    expect(result.passed).toBe(true);
  });
  it("never executes unsupported economy or advanced physics specifications", async () => {
    const base = fixture(projectFixture());
    for (const domain of [
      "economy",
      "soft",
      "fluids",
      "materials",
      "destruction",
      "biomechanics",
      "environment",
      "cinematic",
    ] as const) {
      await expect(runRigid({ ...base, domain }, [])).rejects.toThrow("no connected runner");
    }
  });
  it("enforces bounded execution", async () => {
    const e = fixture(projectFixture());
    await expect(runRigid({ ...e, steps: 2401 }, [])).rejects.toThrow();
    await expect(runRigid({ ...e, timestep: 0.1 }, [])).rejects.toThrow();
    await expect(runRigid({ ...e, gravity: -9.81 }, [])).rejects.toThrow();
  });
  it("exposes only authorized current-project asset metadata and blocks revoked experiment execution", async () => {
    const p = projectFixture();
    p.assets = ["allowed", "private"].map((id) => ({
      id,
      name: id,
      mime: "text/plain",
      bytes: 1,
      data: `SECRET-${id}`,
      category: "Other",
      tags: "",
      duration: "",
      sampleRate: "",
      license: "Internal",
      rights: "Owner declared",
      source: "Owner",
    }));
    const e = { ...fixture(p), assetIds: ["allowed"] };
    p.research = { ...researchOf(p), authorizedAssetIds: ["allowed"], experiments: [e] };
    const context = scopedContext(p);
    expect(context.assets.map((a) => a.id)).toEqual(["allowed"]);
    expect(JSON.stringify(context)).not.toContain("SECRET");
    await expect(runRigid(e, [])).rejects.toThrow("unauthorized");
  });
  it("requires exact hash and metric units for imported real external summaries", async () => {
    const e = fixture(projectFixture());
    const input = {
      format: "cosmic-result-1",
      specHash: await sha256(JSON.stringify(e)),
      tool: "External solver",
      toolVersion: "1",
      environment: "local authorized workstation",
      metric: e.metric,
      unit: e.unit,
      value: 8.77375,
      elapsedMs: 20,
      evidence: "raw log asset reference",
    };
    expect((await importResult(JSON.stringify(input), e, [])).source).toBe("external");
    await expect(
      importResult(JSON.stringify({ ...input, specHash: "0".repeat(64) }), e, []),
    ).rejects.toThrow("hash");
    await expect(importResult(JSON.stringify({ ...input, unit: "cm" }), e, [])).rejects.toThrow(
      "units",
    );
    await expect(importResult(JSON.stringify({ ...input, value: null }), e, [])).rejects.toThrow();
  });
  it("runs approved local workflows only and persists result-linked task completion", async () => {
    const p = projectFixture();
    const e = fixture(p);
    p.research = {
      ...researchOf(p),
      experiments: [e],
      tasks: [
        {
          id: "task",
          objective: "Repeat fall",
          notes: "No publish",
          experimentId: e.id,
          status: "Planned",
          resultIds: [],
          created: "now",
        },
      ],
    };
    await expect(executeTask(p, "task")).rejects.toThrow("Approve");
    p.research.tasks = p.research.tasks.map((t) => ({ ...t, status: "Approved local workflow" }));
    const completed = await executeTask(p, "task");
    expect(completed.results).toHaveLength(2);
    expect(completed.tasks[0]?.status).toBe("Completed");
    expect(completed.tasks[0]?.resultIds).toEqual(completed.results.map((r) => r.id));
    p.research = completed;
    await expect(executeTask(p, "task")).rejects.toThrow("Approve");
  });
  it("requires human review, rights/provenance and passing regression before reviewed package status", async () => {
    const p = projectFixture();
    const e = fixture(p);
    let draft = await createResearchPackage(p, e, "Reusable", "Original study", "Internal use");
    expect(() => reviewPackage(draft, "Reviewer", [])).toThrow("two compatible");
    const runs = [await runRigid(e, []), await runRigid(e, [])];
    p.research = { ...researchOf(p), results: runs };
    draft = await createResearchPackage(p, e, "Reusable", "Original study", "Internal use");
    expect(() => reviewPackage(draft, "", [])).toThrow("human");
    const reviewed = reviewPackage(draft, "Owner", []);
    expect(reviewed.status).toBe("Reviewed");
    expect(draft.status).toBe("Draft");
    expect(reviewed.targets).toEqual(["Games", "Film"]);
    const asset = {
      id: "asset",
      name: "model",
      source: "",
      license: "",
      rights: "Unverified",
      sha256: "hash",
    };
    expect(() => reviewPackage({ ...draft, assets: [asset] }, "Owner", ["asset"])).toThrow(
      "declared rights",
    );
    expect(() => exportPackage({ ...reviewed, assets: [asset] }, [])).toThrow("revoked");
  });
  it("encrypts durable research context, experiment results and tasks without changing vault format", async () => {
    const p = projectFixture();
    const e = fixture(p);
    p.research = {
      ...researchOf(p),
      context: "PRIVATE R&D MISSION",
      experiments: [e],
      results: [await runRigid(e, [])],
    };
    const { key, envelope } = await createVault("research-private-passphrase");
    const encrypted = await encryptState({ projects: [p] }, key, envelope.salt);
    expect(JSON.stringify(encrypted)).not.toContain("PRIVATE R&D MISSION");
    const restored = (await unlockVault(encrypted, "research-private-passphrase")).state
      .projects[0];
    expect(restored?.research?.context).toBe("PRIVATE R&D MISSION");
    expect(restored?.research?.results[0]?.value).toBe(p.research.results[0]?.value);
  });
});
