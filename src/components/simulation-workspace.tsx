import { useState, type ReactNode } from "react";
import {
  Activity,
  BookOpen,
  Box,
  Download,
  Play,
  Plus,
  Save,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { Button } from "./ui/button";
import { Field, inputClass, Notice } from "./production-panels";
import {
  adapterPlans,
  midasMission,
  simulationDomains,
  type DomainId,
  type Experiment,
  type Research,
} from "@/lib/midas";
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
import { downloadFile, type Project } from "@/lib/production";

type Props = { project: Project; save: (project: Project) => Promise<void> };
const views = ["Experiments", "Tasks & access", "Packages", "Knowledge & adapters"] as const;
type View = (typeof views)[number];

export function SimulationWorkspace({ project, save }: Props) {
  const research = researchOf(project);
  const [view, setView] = useState<View>("Experiments");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(research.experiments.at(-1)?.id ?? "");
  const experiment = research.experiments.find((e) => e.id === selected);
  async function action(work: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed; no success recorded.");
    } finally {
      setBusy(false);
    }
  }
  const persist = (next: Research) => save({ ...project, research: next });
  return (
    <section className="min-w-0 space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-primary-glow">
            R&D INTELLIGENCE · MISSION v{midasMission.version}
          </p>
          <h2 className="mt-3 panel-title">Midas Simulation Lab</h2>
        </div>
        <span className="text-sm text-warning">AI & remote compute not configured</span>
      </header>
      <p className="max-w-3xl text-muted-foreground">{midasMission.purpose}</p>
      <Notice>
        Live local execution: a bounded sphere-drop using cannon-es. Other domains are
        specifications and imported external evidence, not active solvers. No unattended agent runs.
      </Notice>
      <div className="grid grid-cols-2 gap-4 border-y border-border py-5 sm:grid-cols-4">
        <Stat label="Spec versions" value={research.experiments.length} />
        <Stat label="Real run records" value={research.results.length} />
        <Stat label="Authorized assets" value={research.authorizedAssetIds.length} />
        <Stat label="Package versions" value={research.packages.length} />
      </div>
      <div
        role="tablist"
        aria-label="Simulation views"
        className="flex flex-wrap gap-1 border-b border-border pb-3"
      >
        {views.map((v) => (
          <Button
            key={v}
            role="tab"
            aria-selected={v === view}
            variant={v === view ? "secondary" : "ghost"}
            onClick={() => {
              setView(v);
              setError("");
            }}
          >
            {v}
          </Button>
        ))}
      </div>
      {error && (
        <p role="alert" className="whitespace-pre-wrap break-words text-sm text-destructive">
          {error}
        </p>
      )}
      {busy && (
        <p role="status" className="text-sm text-primary-glow">
          Working locally…
        </p>
      )}
      <fieldset disabled={busy} className="min-w-0 space-y-6">
        {(view === "Experiments" || view === "Packages") && (
          <Field label="Immutable experiment version">
            <select
              className={inputClass}
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              <option value="">Choose a specification</option>
              {research.experiments.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} · v{e.version} · {e.domain}
                </option>
              ))}
            </select>
          </Field>
        )}
        {view === "Experiments" && (
          <>
            {experiment && (
              <Button variant="outline" onClick={() => setSelected("")}>
                <Plus />
                New experiment
              </Button>
            )}
            <ExperimentEditor
              key={experiment?.id ?? "new"}
              research={research}
              previous={experiment}
              save={async (input) => {
                const next = newExperiment(research, input);
                await persist({ ...research, experiments: [...research.experiments, next] });
                setSelected(next.id);
              }}
              action={action}
              project={project}
            />
            {experiment && (
              <>
                <div className="flex flex-wrap gap-3">
                  <Button
                    disabled={experiment.domain !== "rigid"}
                    onClick={() =>
                      void action(async () => {
                        const result = await runRigid(experiment, research.authorizedAssetIds);
                        await persist({ ...research, results: [...research.results, result] });
                      })
                    }
                  >
                    <Play />
                    Run local sphere-drop
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      void action(async () => {
                        const specHash = await sha256(JSON.stringify(experiment));
                        downloadFile(
                          `experiment-v${experiment.version}.json`,
                          JSON.stringify(
                            {
                              format: "cosmic-experiment-1",
                              specHash,
                              experiment,
                              localFixture:
                                experiment.domain === "rigid"
                                  ? "1 kg sphere, 0.5 m radius, static plane, default material, zero damping"
                                  : null,
                              assetRole: "Context references only; not loaded into a solver",
                              resultContract: {
                                format: "cosmic-result-1",
                                specHash,
                                tool: "REQUIRED actual tool",
                                toolVersion: "REQUIRED actual version",
                                environment: "REQUIRED actual environment",
                                metric: experiment.metric,
                                unit: experiment.unit,
                                value: null,
                                elapsedMs: null,
                                evidence:
                                  "REQUIRED real source/log reference; replace nulls with measurements",
                              },
                            },
                            null,
                            2,
                          ),
                        );
                      })
                    }
                  >
                    <Download />
                    Export specification
                  </Button>
                  <Button asChild variant="outline">
                    <label className="cursor-pointer">
                      <Upload />
                      Import external result
                      <input
                        aria-label="Import external result"
                        type="file"
                        accept=".json"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (file)
                            void action(async () => {
                              if (file.size > 50000)
                                throw new Error("Result summary exceeds 50 KB.");
                              const result = await importResult(
                                await file.text(),
                                experiment,
                                research.authorizedAssetIds,
                              );
                              await persist({
                                ...research,
                                results: [...research.results, result],
                              });
                            });
                        }}
                      />
                    </label>
                  </Button>
                </div>
                <ResultHistory research={research} experiment={experiment} />
              </>
            )}
          </>
        )}
        {view === "Tasks & access" && (
          <TaskAccess project={project} research={research} persist={persist} action={action} />
        )}
        {view === "Packages" && (
          <Packages
            project={project}
            experiment={experiment}
            research={research}
            persist={persist}
            action={action}
          />
        )}
        {view === "Knowledge & adapters" && <Knowledge />}
      </fieldset>
    </section>
  );
}
function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="font-display text-2xl text-primary-glow">{value}</p>
      <p className="mt-2 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
type Action = (work: () => Promise<void>) => Promise<void>;
function ExperimentEditor({
  research,
  previous,
  project,
  save,
  action,
}: {
  research: Research;
  previous: Experiment | undefined;
  project: Project;
  save: (e: Omit<Experiment, "id" | "created" | "version">) => Promise<void>;
  action: Action;
}) {
  const [name, setName] = useState(previous?.name ?? "Sphere-drop baseline");
  const [domain, setDomain] = useState<DomainId>(previous?.domain ?? "rigid");
  const [hypothesis, setHypothesis] = useState(
    previous?.hypothesis ??
      "Fixed-step free fall agrees with analytical height within 0.03 m before impact.",
  );
  const [protocol, setProtocol] = useState(
    previous?.protocol ??
      "Run twice from rest. Compare final center height to h − ½gt². Default fixture: 1 kg sphere of radius 0.5 m above a static plane; zero damping. For impact tests, supply a measured target instead.",
  );
  const [seed, setSeed] = useState(previous?.seed ?? 42);
  const [timestep, setTimestep] = useState(previous?.timestep ?? 1 / 120);
  const [steps, setSteps] = useState(previous?.steps ?? 60);
  const [height, setHeight] = useState(previous?.height ?? 10);
  const [gravity, setGravity] = useState(previous?.gravity ?? 9.81);
  const [metric, setMetric] = useState(previous?.metric ?? "final-height");
  const [unit, setUnit] = useState(previous?.unit ?? "m");
  const [expected, setExpected] = useState(previous?.expected ?? 8.77375);
  const [tolerance, setTolerance] = useState(previous?.tolerance ?? 0.03);
  const [assetIds, setAssetIds] = useState(previous?.assetIds ?? []);
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        void action(() =>
          save({
            series: previous?.series ?? crypto.randomUUID(),
            name,
            domain,
            hypothesis,
            protocol,
            seed,
            timestep,
            steps,
            height,
            gravity,
            metric,
            unit,
            expected,
            tolerance,
            assetIds,
          }),
        );
      }}
    >
      <h3 className="flex items-center gap-2 font-display text-lg">
        <Activity className="h-5 w-5 text-primary-glow" />
        {previous ? "Save a new spec version" : "New experiment"}
      </h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Experiment name">
          <input
            required
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field label="Research domain">
          <select
            className={inputClass}
            value={domain}
            onChange={(e) => {
              const next = simulationDomains.find((d) => d.id === e.target.value);
              if (next) {
                setDomain(next.id);
                if (next.id === "rigid") {
                  setMetric("final-height");
                  setUnit("m");
                }
              }
            }}
          >
            {simulationDomains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Hypothesis">
        <textarea
          required
          rows={2}
          className={inputClass}
          value={hypothesis}
          onChange={(e) => setHypothesis(e.target.value)}
        />
      </Field>
      <Field label="Reproduction protocol / solver settings / agent rules">
        <textarea
          required
          rows={4}
          className={inputClass}
          value={protocol}
          onChange={(e) => setProtocol(e.target.value)}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField label="Seed" value={seed} set={setSeed} />
        <NumberField label="Fixed timestep (s)" value={timestep} set={setTimestep} />
        <NumberField label="Step count" value={steps} set={setSteps} />
        {domain === "rigid" && (
          <>
            <NumberField label="Initial height (m)" value={height} set={setHeight} />
            <NumberField label="Gravity (m/s²)" value={gravity} set={setGravity} />
          </>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Benchmark metric">
          <input
            required
            readOnly={domain === "rigid"}
            className={inputClass}
            value={metric}
            onChange={(e) => setMetric(e.target.value)}
          />
        </Field>
        <Field label="Metric unit">
          <input
            required
            readOnly={domain === "rigid"}
            className={inputClass}
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          />
        </Field>
        <NumberField label="Expected measurement" value={expected} set={setExpected} />
        <NumberField label="Absolute tolerance" value={tolerance} set={setTolerance} />
      </div>
      {domain === "rigid" && (
        <Button
          type="button"
          variant="outline"
          onClick={() => setExpected(height - 0.5 * gravity * (steps * timestep) ** 2)}
        >
          Set analytical free-fall target
        </Button>
      )}
      <div>
        <p className="mb-3 text-sm text-muted-foreground">
          Authorized context references (not loaded as physics geometry)
        </p>
        {project.assets
          .filter((a) => research.authorizedAssetIds.includes(a.id))
          .map((a) => (
            <CheckRow
              key={a.id}
              checked={assetIds.includes(a.id)}
              onChange={(checked) =>
                setAssetIds(checked ? [...assetIds, a.id] : assetIds.filter((id) => id !== a.id))
              }
            >
              {a.name}
            </CheckRow>
          ))}
        {!research.authorizedAssetIds.length && (
          <p className="text-sm text-muted-foreground">
            No assets authorized. Access is managed in Tasks & access.
          </p>
        )}
      </div>
      <Button type="submit">
        <Save />
        {previous ? "Save new spec version" : "Save experiment"}
      </Button>
    </form>
  );
}
function NumberField({
  label,
  value,
  set,
}: {
  label: string;
  value: number;
  set: (n: number) => void;
}) {
  return (
    <Field label={label}>
      <input
        required
        type="number"
        step="any"
        className={inputClass}
        value={Number.isNaN(value) ? "" : value}
        onChange={(e) => set(e.target.valueAsNumber)}
      />
    </Field>
  );
}
function CheckRow({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex min-w-0 items-start gap-3 py-2 text-sm">
      <input
        type="checkbox"
        className="mt-1 shrink-0 accent-primary"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="min-w-0 break-words">{children}</span>
    </label>
  );
}

function ResultHistory({ research, experiment }: { research: Research; experiment: Experiment }) {
  const runs = research.results.filter((r) => r.experimentId === experiment.id);
  const check = regression(research.results, experiment);
  const last = runs.at(-1);
  const points = last?.trajectory ?? [];
  const maxTime = Math.max(0.001, ...points.map((p) => p.time));
  const maxHeight = Math.max(1, ...points.map((p) => p.height));
  return (
    <section className="space-y-4 border-t border-border pt-6">
      <div className="flex flex-wrap justify-between gap-3">
        <h3 className="font-display text-lg">Benchmark evidence</h3>
        <span className={check.passed ? "text-sm text-success" : "text-sm text-warning"}>
          {check.state}
          {check.delta !== null ? ` · Δ ${check.delta.toPrecision(4)} ${experiment.unit}` : ""}
        </span>
      </div>
      {points.length > 0 && (
        <figure className="border-y border-border py-4">
          <svg
            role="img"
            aria-label="Measured sphere center height over simulated time"
            viewBox="0 0 600 200"
            className="h-48 w-full text-primary-glow"
          >
            <path d="M20 10V180H590" fill="none" stroke="currentColor" className="text-border" />
            <polyline
              points={points
                .map(
                  (p) => `${20 + (p.time / maxTime) * 570},${180 - (p.height / maxHeight) * 165}`,
                )
                .join(" ")}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
          <figcaption className="text-xs text-muted-foreground">
            Measured center height · 0–{maxTime.toFixed(3)} s · metres · cannon-es
          </figcaption>
        </figure>
      )}
      {!runs.length && (
        <p className="text-sm text-muted-foreground">
          No results. No simulation has run for this version.
        </p>
      )}
      {runs.map((r, i) => (
        <article key={r.id} className="space-y-3 border-b border-border py-4">
          <div className="flex flex-wrap justify-between gap-2">
            <h4>
              Run {i + 1} ·{" "}
              {r.source === "local"
                ? "Executed locally"
                : "Imported evidence · not independently verified"}
            </h4>
            <span className={r.passed ? "text-success" : "text-destructive"}>
              {r.passed ? "Benchmark passed" : "Benchmark failed"}
            </span>
          </div>
          <p className="break-words text-sm">
            {r.metric}: {r.value.toPrecision(8)} {r.unit} · target {experiment.expected} ±{" "}
            {experiment.tolerance} · {r.elapsedMs.toFixed(2)} ms
          </p>
          <p className="text-xs text-muted-foreground">
            {r.tool} {r.toolVersion} · {r.created}
          </p>
          <details className="text-sm">
            <summary className="cursor-pointer text-primary-glow">Evidence & environment</summary>
            <p className="mt-3 break-words text-muted-foreground">{r.evidence}</p>
            <p className="mt-2 break-words text-xs text-muted-foreground">
              {r.environment} · SHA-256 {r.specHash}
            </p>
          </details>
          <Button
            variant="outline"
            onClick={() => downloadFile(`run-${r.id}.json`, JSON.stringify(r, null, 2))}
          >
            <Download />
            Export result
          </Button>
        </article>
      ))}
    </section>
  );
}

function TaskAccess({
  project,
  research,
  persist,
  action,
}: {
  project: Project;
  research: Research;
  persist: (r: Research) => Promise<void>;
  action: Action;
}) {
  const [authorized, setAuthorized] = useState(research.authorizedAssetIds);
  const [context, setContext] = useState(research.context);
  const [objective, setObjective] = useState("");
  const [notes, setNotes] = useState("");
  const [experimentId, setExperimentId] = useState(research.experiments.at(-1)?.id ?? "");
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h3 className="flex items-center gap-2 font-display text-lg">
          <ShieldCheck className="h-5 w-5 text-primary-glow" />
          Explicit project scope
        </h3>
        <Notice>
          No AI has access. Saved authorization limits local experiment references and Midas context
          exports to this project’s selected asset metadata. Files are never sent to a service.
          Revocation blocks new runs, packages and package exports using those assets.
        </Notice>
        <Field label="Persistent research context / decisions / open questions">
          <textarea
            rows={5}
            className={inputClass}
            value={context}
            onChange={(e) => setContext(e.target.value)}
          />
        </Field>
        {project.assets.map((a) => (
          <CheckRow
            key={a.id}
            checked={authorized.includes(a.id)}
            onChange={(checked) =>
              setAuthorized(
                checked ? [...authorized, a.id] : authorized.filter((id) => id !== a.id),
              )
            }
          >
            {a.name} · {a.rights}
          </CheckRow>
        ))}
        {!project.assets.length && (
          <p className="text-sm text-muted-foreground">
            Import ecosystem files in Assets before granting access.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() =>
              void action(() => persist({ ...research, context, authorizedAssetIds: authorized }))
            }
          >
            <Save />
            Save scope & context
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              downloadFile(
                "midas-scoped-context.json",
                JSON.stringify(scopedContext(project), null, 2),
              )
            }
          >
            <Download />
            Export saved scoped context
          </Button>
        </div>
      </section>
      <form
        className="space-y-4 border-t border-border pt-6"
        onSubmit={(e) => {
          e.preventDefault();
          void action(async () => {
            if (!objective.trim() || !research.experiments.some((x) => x.id === experimentId))
              throw new Error("Provide an objective and an existing spec version.");
            await persist({
              ...research,
              tasks: [
                ...research.tasks,
                {
                  id: crypto.randomUUID(),
                  objective: objective.trim(),
                  notes,
                  experimentId,
                  status: "Planned",
                  resultIds: [],
                  created: new Date().toISOString(),
                },
              ],
            });
            setObjective("");
            setNotes("");
          });
        }}
      >
        <h3 className="font-display text-lg">Durable task queue</h3>
        <Field label="Task objective">
          <input
            required
            className={inputClass}
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
          />
        </Field>
        <Field label="Task context / handoff notes">
          <textarea
            className={inputClass}
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Field>
        <Field label="Task experiment version">
          <select
            required
            className={inputClass}
            value={experimentId}
            onChange={(e) => setExperimentId(e.target.value)}
          >
            <option value="">Select a version</option>
            {research.experiments.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name} v{x.version} · {x.domain}
              </option>
            ))}
          </select>
        </Field>
        <Button type="submit">
          <Plus />
          Save planned task
        </Button>
      </form>
      <Notice>
        Approved local workflow = run the selected sphere-drop twice and save its regression
        evidence. Nothing continues after leaving or locking this page. Approval never authorizes
        publishing, spending, deletion or licensing.
      </Notice>
      {research.tasks.map((t) => {
        const exp = research.experiments.find((e) => e.id === t.experimentId);
        return (
          <article key={t.id} className="space-y-3 border-b border-border pb-5">
            <h4 className="break-words font-medium">{t.objective}</h4>
            <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
              {t.notes}
            </p>
            <p className="text-xs text-primary-glow">
              {t.status} · {exp?.name} v{exp?.version} · {t.resultIds.length} run records
            </p>
            {t.status === "Planned" && (
              <Button
                variant="outline"
                disabled={exp?.domain !== "rigid"}
                onClick={() =>
                  void action(() =>
                    persist({
                      ...research,
                      tasks: research.tasks.map((x) =>
                        x.id === t.id ? { ...x, status: "Approved local workflow" } : x,
                      ),
                    }),
                  )
                }
              >
                <ShieldCheck />
                Approve two-run local workflow
              </Button>
            )}
            {t.status === "Approved local workflow" && (
              <Button
                onClick={() =>
                  void action(async () => {
                    await persist(await executeTask(project, t.id));
                  })
                }
              >
                <Play />
                Execute approved workflow
              </Button>
            )}
            {exp?.domain !== "rigid" && (
              <p className="text-sm text-warning">
                External runner not connected; task remains a plan.
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}
function Packages({
  project,
  experiment,
  research,
  persist,
  action,
}: {
  project: Project;
  experiment: Experiment | undefined;
  research: Research;
  persist: (r: Research) => Promise<void>;
  action: Action;
}) {
  const [name, setName] = useState("Cross-domain physics study");
  const [provenance, setProvenance] = useState("");
  const [license, setLicense] = useState("");
  const [reviewer, setReviewer] = useState("");
  return (
    <div className="space-y-6">
      <Notice>
        Versioned packages are portable JSON manifests, evidence summaries, asset fingerprints and
        motion references for games and film. No engine adapter, rendered output, bundled source
        file, public release or license grant.
      </Notice>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          void action(async () => {
            if (!experiment) throw new Error("Select an experiment first.");
            const pkg = await createResearchPackage(project, experiment, name, provenance, license);
            await persist({ ...research, packages: [...research.packages, pkg] });
          });
        }}
      >
        <h3 className="flex items-center gap-2 font-display text-lg">
          <Box className="h-5 w-5 text-primary-glow" />
          Reusable physics / motion package
        </h3>
        <Field label="Package name (same name creates next version)">
          <input
            required
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field label="Provenance / authors / source evidence">
          <textarea
            required
            className={inputClass}
            value={provenance}
            onChange={(e) => setProvenance(e.target.value)}
          />
        </Field>
        <Field label="Proposed rights / licensing terms (not issued)">
          <textarea
            required
            className={inputClass}
            value={license}
            onChange={(e) => setLicense(e.target.value)}
          />
        </Field>
        <Button type="submit" disabled={!experiment}>
          <Save />
          Snapshot draft package
        </Button>
      </form>
      <Field label="Human reviewer name">
        <input
          className={inputClass}
          value={reviewer}
          onChange={(e) => setReviewer(e.target.value)}
        />
      </Field>
      {research.packages.map((pkg) => (
        <article key={pkg.id} className="space-y-3 border-t border-border pt-5">
          <div className="flex flex-wrap justify-between gap-2">
            <h4 className="break-words font-medium">
              {pkg.name} · v{pkg.version}
            </h4>
            <span
              className={
                pkg.status === "Reviewed" ? "text-sm text-success" : "text-sm text-warning"
              }
            >
              {pkg.status}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            Games + Film · {pkg.assets.length} asset references · {pkg.motionVersions.length} motion
            references · {pkg.results.length} results
          </p>
          <p className="break-words text-sm">{pkg.provenance}</p>
          <p className="break-words text-sm text-muted-foreground">Proposed terms: {pkg.license}</p>
          {pkg.reviewer && (
            <p className="text-xs text-success">
              Reviewed by {pkg.reviewer} · {pkg.reviewedAt}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            {pkg.status === "Draft" && (
              <Button
                variant="outline"
                onClick={() =>
                  void action(async () => {
                    const reviewed = reviewPackage(pkg, reviewer, research.authorizedAssetIds);
                    await persist({
                      ...research,
                      packages: research.packages.map((p) => (p.id === pkg.id ? reviewed : p)),
                    });
                  })
                }
              >
                <ShieldCheck />
                Review validation & rights
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() =>
                void action(async () => {
                  downloadFile(
                    `physics-package-v${pkg.version}-${pkg.status.toLowerCase()}.json`,
                    JSON.stringify(exportPackage(pkg, research.authorizedAssetIds), null, 2),
                  );
                })
              }
            >
              <Download />
              Export {pkg.status.toLowerCase()} manifest
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}
function Knowledge() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap justify-between gap-3">
        <h3 className="flex items-center gap-2 font-display text-lg">
          <BookOpen className="h-5 w-5 text-primary-glow" />
          Knowledge index · v1
        </h3>
        <Button
          variant="outline"
          onClick={() =>
            downloadFile(
              "midas-mission-knowledge-v1.json",
              JSON.stringify(
                { mission: midasMission, domains: simulationDomains, adapters: adapterPlans },
                null,
                2,
              ),
            )
          }
        >
          <Download />
          Export mission & index
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Research taxonomy and required evidence, not a validated scientific literature library. Each
        experiment must supply its assumptions and source references.
      </p>
      <div className="grid gap-x-6 sm:grid-cols-2">
        {simulationDomains.map((d) => (
          <article key={d.id} className="space-y-3 border-t border-border py-5">
            <h4 className="font-medium">{d.name}</h4>
            <p className="text-sm text-muted-foreground">{d.focus}</p>
            <p className="text-sm">Validation: {d.evidence}</p>
            <p className={d.id === "rigid" ? "text-xs text-success" : "text-xs text-warning"}>
              {d.execution}
            </p>
          </article>
        ))}
      </div>
      <h3 className="font-display text-lg">Adapter contracts · not connected</h3>
      {adapterPlans.map((a) => (
        <details key={a.name} className="border-t border-border py-4">
          <summary className="cursor-pointer font-medium">{a.name}</summary>
          <p className="mt-4 text-sm text-primary-glow">{a.formats}</p>
          <p className="mt-3 text-sm text-muted-foreground">{a.blocker}</p>
        </details>
      ))}
    </div>
  );
}
