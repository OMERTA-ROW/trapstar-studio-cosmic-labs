import { useEffect, useState, type ReactNode, type FormEvent } from "react";
import { Download, Plus, Save, Upload, ArrowUpRight } from "lucide-react";
import { Button } from "./ui/button";
import { midasMission } from "@/lib/midas";
import {
  createProject,
  departments,
  downloadFile,
  motionSvg,
  nextMotion,
  shotsCsv,
  type Asset,
  type Motion,
  type Planning,
  type Project,
} from "@/lib/production";

export const inputClass =
  "w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary outline-hidden";
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid min-w-0 gap-2 text-sm text-muted-foreground">
      {label}
      {children}
    </label>
  );
}
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="border-l-2 border-warning bg-warning/5 px-4 py-3 text-sm text-warning"
    >
      {children}
    </div>
  );
}
export function ProjectCreator({ save }: { save: (project: Project) => Promise<void> }) {
  const [name, setName] = useState("");
  const [department, setDepartment] = useState<string>(departments[0].title);
  const [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await save(createProject(name, department));
      setName("");
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create project.");
    }
  }
  return (
    <form onSubmit={submit} className="grid gap-4 border-y border-border py-6">
      <h2 className="font-display text-lg">New production</h2>
      <Field label="Project name">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="Department">
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className={inputClass}
        >
          {departments.map((d) => (
            <option key={d.slug}>{d.title}</option>
          ))}
        </select>
      </Field>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit">
        <Plus />
        Create project
      </Button>
    </form>
  );
}
export function BriefPanel({
  project,
  save,
}: {
  project: Project;
  save: (project: Project) => Promise<void>;
}) {
  const [brief, setBrief] = useState(project.brief);
  const [audience, setAudience] = useState(project.audience);
  const [delivery, setDelivery] = useState(project.delivery);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save({ ...project, brief, audience, delivery }).catch(() => {});
      }}
      className="space-y-5"
    >
      <h2 className="panel-title">Production brief</h2>
      <Field label="Creative direction & objectives">
        <textarea
          rows={6}
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          className={inputClass}
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Audience">
          <input
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Deliverables & deadline">
          <input
            value={delivery}
            onChange={(e) => setDelivery(e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit">
          <Save />
          Save brief
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            downloadFile(
              "production-brief.json",
              JSON.stringify(
                {
                  project: project.name,
                  department: project.department,
                  brief,
                  audience,
                  delivery,
                },
                null,
                2,
              ),
            )
          }
        >
          <Download />
          Export brief
        </Button>
      </div>
    </form>
  );
}
export function ShotsPanel({
  project,
  save,
}: {
  project: Project;
  save: (project: Project) => Promise<void>;
}) {
  const [scene, setScene] = useState("");
  const [framing, setFraming] = useState("Wide");
  const [action, setAction] = useState("");
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap justify-between gap-3">
        <h2 className="panel-title">Shot list & storyboard beats</h2>
        <Button
          variant="outline"
          disabled={!project.shots.length}
          onClick={() => downloadFile("shot-list.csv", shotsCsv(project.shots), "text/csv")}
        >
          <Download />
          Export CSV
        </Button>
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await save({
              ...project,
              shots: [
                ...project.shots,
                {
                  id: crypto.randomUUID(),
                  scene: scene.trim(),
                  framing,
                  action: action.trim(),
                  status: "Planned",
                },
              ],
            });
            setScene("");
            setAction("");
          } catch {
            /* central save error remains visible */
          }
        }}
        className="grid gap-4 sm:grid-cols-2"
      >
        <Field label="Scene / shot">
          <input
            required
            value={scene}
            onChange={(e) => setScene(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Framing">
          <select
            value={framing}
            onChange={(e) => setFraming(e.target.value)}
            className={inputClass}
          >
            {["Wide", "Medium", "Close-up", "Tracking", "Aerial", "Insert"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Action / storyboard description">
            <textarea
              required
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
        <Button type="submit">
          <Plus />
          Add shot
        </Button>
      </form>
      <div className="divide-y divide-border">
        {project.shots.length === 0 && (
          <p className="text-sm text-muted-foreground">No shots planned yet.</p>
        )}
        {project.shots.map((shot, i) => (
          <article key={shot.id} className="grid gap-3 py-5 sm:grid-cols-[40px_1fr_auto]">
            <span className="font-display text-primary-glow">{String(i + 1).padStart(2, "0")}</span>
            <div className="min-w-0">
              <h3 className="break-words font-medium">
                {shot.scene} · {shot.framing}
              </h3>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                {shot.action}
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() =>
                void save({
                  ...project,
                  shots: project.shots.map((s) =>
                    s.id === shot.id
                      ? { ...s, status: s.status === "Planned" ? "Captured" : "Planned" }
                      : s,
                  ),
                }).catch(() => {})
              }
            >
              {shot.status}
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}
async function fileData(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Could not read file."));
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}
function AssetPreview({ asset }: { asset: Asset }) {
  if (asset.mime.startsWith("video/"))
    return (
      <video
        controls
        preload="metadata"
        src={asset.data}
        className="max-h-72 w-full bg-background"
      />
    );
  if (asset.mime.startsWith("audio/"))
    return <audio controls preload="metadata" src={asset.data} className="w-full" />;
  if (asset.mime.startsWith("image/"))
    return <img src={asset.data} alt={asset.name} className="max-h-72 w-full object-contain" />;
  return (
    <p className="text-sm text-muted-foreground">
      No in-browser preview for {asset.mime || "this format"}. Download the original to inspect it.
    </p>
  );
}
function AssetEditor({ asset, save }: { asset: Asset; save: (asset: Asset) => Promise<void> }) {
  const [draft, setDraft] = useState(asset);
  function field(
    key: "category" | "tags" | "sampleRate" | "duration" | "license" | "source",
    value: string,
  ) {
    setDraft({ ...draft, [key]: value });
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save(draft).catch(() => {});
      }}
      className="space-y-4 border-t border-border pt-5"
    >
      <AssetPreview asset={asset} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category">
          <select
            value={draft.category}
            onChange={(e) => field("category", e.target.value)}
            className={inputClass}
          >
            {["Footage", "Image", "Motion", "Sound effect", "Ambience", "Audio pack", "Other"].map(
              (x) => (
                <option key={x}>{x}</option>
              ),
            )}
          </select>
        </Field>
        <Field label="Tags">
          <input
            value={draft.tags}
            onChange={(e) => field("tags", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Duration (seconds, manually verified)">
          <input
            type="number"
            min="0"
            step="any"
            value={draft.duration}
            onChange={(e) => field("duration", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Sample rate (Hz, manually verified)">
          <input
            type="number"
            min="0"
            value={draft.sampleRate}
            onChange={(e) => field("sampleRate", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Creator / source / provenance">
          <input
            value={draft.source}
            onChange={(e) => field("source", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Rights declaration">
          <select
            value={draft.rights}
            onChange={(e) =>
              setDraft({
                ...draft,
                rights: e.target.value === "Owner declared" ? "Owner declared" : "Unverified",
              })
            }
            className={inputClass}
          >
            <option>Unverified</option>
            <option>Owner declared</option>
          </select>
        </Field>
      </div>
      <Field label="Intended licensing terms (not a license sale)">
        <textarea
          rows={3}
          value={draft.license}
          onChange={(e) => field("license", e.target.value)}
          className={inputClass}
        />
      </Field>
      <Button type="submit">
        <Save />
        Save asset metadata
      </Button>
      <Button
        type="button"
        variant="outline"
        className="ml-2"
        onClick={() => {
          const a = document.createElement("a");
          a.href = asset.data;
          a.download = asset.name;
          a.click();
        }}
      >
        <Download />
        Original file
      </Button>
    </form>
  );
}
export function AssetsPanel({
  project,
  save,
  soundOnly = false,
}: {
  project: Project;
  save: (project: Project) => Promise<void>;
  soundOnly?: boolean;
}) {
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");
  const assets = project.assets.filter(
    (a) =>
      (!soundOnly ||
        a.mime.startsWith("audio/") ||
        ["Sound effect", "Ambience", "Audio pack"].includes(a.category)) &&
      `${a.name} ${a.tags}`.toLowerCase().includes(filter.toLowerCase()),
  );
  const active = assets.find((a) => a.id === selected);
  async function ingest(files: FileList | null) {
    if (!files?.length) return;
    setLoading(true);
    setError("");
    try {
      const added: Asset[] = [];
      for (const file of Array.from(files))
        added.push({
          id: crypto.randomUUID(),
          name: file.name,
          mime: file.type,
          bytes: file.size,
          data: await fileData(file),
          category: file.type.startsWith("audio/")
            ? "Sound effect"
            : file.type.startsWith("video/")
              ? "Footage"
              : file.type.startsWith("image/")
                ? "Image"
                : "Other",
          tags: "",
          sampleRate: "",
          duration: "",
          license: "",
          source: "",
          rights: "Unverified",
        });
      await save({ ...project, assets: [...project.assets, ...added] });
      setSelected(added[0]?.id ?? "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Import failed.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className="space-y-5">
      <h2 className="panel-title">
        {soundOnly ? "Sound & licensing catalog" : "Footage ingest & asset catalog"}
      </h2>
      <Notice>
        {soundOnly
          ? "Licensing records are private drafts. Rights are self-declared, not independently verified. No licenses are sold or issued."
          : "Local file import only — encrypted on this browser. No camera connection, cloud upload, transcoding or backup service is active. Large footage is limited by available browser memory and storage."}
      </Notice>
      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline" disabled={loading}>
          <label className="cursor-pointer">
            <Upload />
            {loading ? "Importing…" : soundOnly ? "Import sound files" : "Import files"}
            <input
              type="file"
              multiple
              accept={soundOnly ? "audio/*" : undefined}
              disabled={loading}
              className="sr-only"
              onChange={(e) => {
                void ingest(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </Button>
        <Button
          variant="outline"
          disabled={!assets.length}
          onClick={() =>
            downloadFile(
              "asset-catalog.json",
              JSON.stringify(
                assets.map(({ data: _data, ...metadata }) => metadata),
                null,
                2,
              ),
            )
          }
        >
          <Download />
          Export metadata
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <Field label="Search name or tags">
        <input value={filter} onChange={(e) => setFilter(e.target.value)} className={inputClass} />
      </Field>
      <div className="divide-y divide-border">
        {!assets.length && (
          <p className="py-6 text-sm text-muted-foreground">
            No matching assets. Import your originals to begin.
          </p>
        )}
        {assets.map((a) => (
          <Button
            key={a.id}
            variant="ghost"
            className="h-auto w-full justify-between gap-3 rounded-none py-4 text-left"
            onClick={() => setSelected(a.id)}
          >
            <span className="min-w-0 whitespace-normal break-all">
              {a.name}
              <span className="mt-1 block text-xs text-muted-foreground">
                {a.category} · {(a.bytes / 1024 / 1024).toFixed(2)} MB · {a.rights}
              </span>
            </span>
            <ArrowUpRight />
          </Button>
        ))}
      </div>
      {active && (
        <AssetEditor
          key={active.id}
          asset={active}
          save={(asset) =>
            save({ ...project, assets: project.assets.map((a) => (a.id === asset.id ? asset : a)) })
          }
        />
      )}
    </section>
  );
}
function colors() {
  const css = getComputedStyle(document.documentElement);
  return {
    background: css.getPropertyValue("--background").trim(),
    primary: css.getPropertyValue("--primary").trim(),
    foreground: css.getPropertyValue("--foreground").trim(),
  };
}
function MotionPreview({ motion }: { motion: Motion }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(
      new Blob(
        [motionSvg(motion, colors(), !matchMedia("(prefers-reduced-motion: reduce)").matches)],
        { type: "image/svg+xml" },
      ),
    );
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [motion]);
  return url ? (
    <img
      src={url}
      alt={`Vector title study: ${motion.title}`}
      className="aspect-video w-full border border-border"
    />
  ) : null;
}
async function exportPng(motion: Motion) {
  const url = URL.createObjectURL(
    new Blob([motionSvg(motion, colors(), false)], { type: "image/svg+xml" }),
  );
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas export unavailable in this browser.");
    ctx.drawImage(image, 0, 0);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed."))), "image/png"),
    );
    downloadFile(`motion-v${motion.version}.png`, blob);
  } finally {
    URL.revokeObjectURL(url);
  }
}
export function MotionPanel({
  project,
  save,
}: {
  project: Project;
  save: (project: Project) => Promise<void>;
}) {
  const latest = project.motions.at(-1);
  const [title, setTitle] = useState(latest?.title ?? "");
  const [concept, setConcept] = useState(latest?.concept ?? "");
  const [duration, setDuration] = useState(latest?.duration ?? 4);
  const [transition, setTransition] = useState<Motion["transition"]>(latest?.transition ?? "Fade");
  const [effect, setEffect] = useState(latest?.effect ?? "");
  const [audio, setAudio] = useState(latest?.audio ?? "");
  const [version, setVersion] = useState(latest?.id ?? "");
  const [error, setError] = useState("");
  const chosen = project.motions.find((m) => m.id === version) ?? latest;
  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      const m = nextMotion(project.motions, {
        title,
        concept,
        duration,
        transition,
        effect,
        audio,
      });
      await save({ ...project, motions: [...project.motions, m] });
      setVersion(m.id);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save motion.");
    }
  }
  return (
    <section className="space-y-6">
      <h2 className="panel-title">Motion package design</h2>
      <Notice>
        Real exports: animated vector title SVG, a 1920 × 1080 PNG still, and JSON design
        specification. Effects and audio are planning notes, not rendered. No video or 3D renderer
        is connected.
      </Notice>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Title text">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Duration (seconds)">
          <input
            required
            type="number"
            min="0.1"
            step="0.1"
            value={duration}
            onChange={(e) => setDuration(e.target.valueAsNumber)}
            className={inputClass}
          />
        </Field>
        <Field label="Original visual concept">
          <textarea
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Title animation">
          <select
            value={transition}
            onChange={(e) => setTransition(e.target.value as Motion["transition"])}
            className={inputClass}
          >
            <option>Fade</option>
            <option>Rise</option>
            <option>Cut</option>
          </select>
        </Field>
        <Field label="Effect direction (planning only)">
          <textarea
            value={effect}
            onChange={(e) => setEffect(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Original audio concept (planning only)">
          <textarea
            value={audio}
            onChange={(e) => setAudio(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Button type="submit">
          <Save />
          Save new version
        </Button>
      </form>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {chosen && (
        <>
          <Field label="Saved version">
            <select
              value={chosen.id}
              onChange={(e) => {
                const m = project.motions.find((x) => x.id === e.target.value);
                if (m) {
                  setVersion(m.id);
                  setTitle(m.title);
                  setConcept(m.concept);
                  setDuration(m.duration);
                  setTransition(m.transition);
                  setEffect(m.effect);
                  setAudio(m.audio);
                }
              }}
              className={inputClass}
            >
              {project.motions.map((m) => (
                <option key={m.id} value={m.id}>
                  v{m.version} — {m.title}
                </option>
              ))}
            </select>
          </Field>
          <MotionPreview key={chosen.id} motion={chosen} />
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={() =>
                downloadFile(
                  `motion-v${chosen.version}.svg`,
                  motionSvg(chosen, colors()),
                  "image/svg+xml",
                )
              }
            >
              <Download />
              Animated SVG
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                void exportPng(chosen).catch((e) =>
                  setError(e instanceof Error ? e.message : "Export failed."),
                )
              }
            >
              <Download />
              PNG still
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                downloadFile(`motion-v${chosen.version}.json`, JSON.stringify(chosen, null, 2))
              }
            >
              <Download />
              JSON spec
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
export function MidasPanel({
  project,
  save,
  openLab,
}: {
  project: Project;
  save: (project: Project) => Promise<void>;
  openLab: () => void;
}) {
  const [direction, setDirection] = useState("");
  const [concept, setConcept] = useState("");
  const [storyboard, setStoryboard] = useState("");
  const [transitions, setTransitions] = useState("");
  const [effects, setEffects] = useState("");
  const [audio, setAudio] = useState("");
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap justify-between gap-3">
        <h2 className="panel-title">Midas · R&D & creative direction</h2>
        <span className="text-sm text-warning" data-testid="ai-status">
          AI not configured
        </span>
      </div>
      <p className="text-muted-foreground">{midasMission.purpose}</p>
      <Button variant="outline" onClick={openLab}>
        Open Simulation Lab <ArrowUpRight />
      </Button>
      <Notice>
        Planning only. No AI requests or generated media. Your direction, motion concepts,
        storyboard, transitions, effects and audio concepts are saved with this project.
      </Notice>
      <details className="border-y border-border py-4">
        <summary className="cursor-pointer text-sm">Project context · {project.name}</summary>
        <p className="mt-3 whitespace-pre-wrap break-words text-sm text-muted-foreground">
          {project.department}\n{project.brief || "No brief saved."}\nAudience:{" "}
          {project.audience || "Not set"}\nDeliverables: {project.delivery || "Not set"}\n
          {project.shots.length} shots · {project.assets.length} assets · {project.motions.length}{" "}
          motion versions
        </p>
      </details>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const plan: Planning = {
            id: crypto.randomUUID(),
            direction,
            concept,
            storyboard,
            transitions,
            effects,
            audio,
            created: new Date().toISOString(),
          };
          try {
            await save({ ...project, plans: [...project.plans, plan] });
          } catch {
            /* central save error remains visible */
          }
        }}
        className="grid gap-4"
      >
        <Field label="Director’s instruction">
          <textarea
            required
            rows={3}
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Original motion package concept">
          <textarea
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Storyboard beats">
          <textarea
            rows={4}
            value={storyboard}
            onChange={(e) => setStoryboard(e.target.value)}
            className={inputClass}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Transitions">
            <textarea
              value={transitions}
              onChange={(e) => setTransitions(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Effects">
            <textarea
              value={effects}
              onChange={(e) => setEffects(e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
        <Field label="Original audio concepts">
          <textarea
            value={audio}
            onChange={(e) => setAudio(e.target.value)}
            className={inputClass}
          />
        </Field>
        <div className="flex flex-wrap gap-3">
          <Button type="submit">
            <Save />
            Save direction
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setStoryboard(
                "01 — Establish world and atmosphere\n02 — Reveal subject / title\n03 — Resolve into end frame",
              );
              setTransitions("Choose continuity, cut or graphic match per beat.");
              setEffects("Define visual motif, lighting and compositing requirements.");
              setAudio("Describe original impact, tonal movement and ambience.");
            }}
          >
            Insert planning worksheet
          </Button>
        </div>
      </form>
      <div className="divide-y divide-border">
        {project.plans.map((plan, i) => (
          <article key={plan.id} className="py-5">
            <h3 className="font-medium">Direction {i + 1} · Human-authored plan</h3>
            <p className="mt-3 whitespace-pre-wrap break-words text-sm text-muted-foreground">
              {[
                plan.direction,
                plan.concept,
                plan.storyboard,
                plan.transitions,
                plan.effects,
                plan.audio,
              ]
                .filter(Boolean)
                .join("\n\n")}
            </p>
            <Button
              className="mt-3"
              variant="outline"
              onClick={() =>
                downloadFile(
                  `midas-direction-${i + 1}.json`,
                  JSON.stringify(
                    {
                      project: project.name,
                      brief: project.brief,
                      audience: project.audience,
                      delivery: project.delivery,
                      shots: project.shots,
                      plan,
                      mode: "human-authored-planning-no-ai",
                    },
                    null,
                    2,
                  ),
                )
              }
            >
              <Download />
              Export direction & context
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}
export function ConnectionsPanel() {
  return (
    <section className="space-y-6">
      <h2 className="panel-title">Connections & capability status</h2>
      <Notice>
        No paid services have been provisioned. No camera, cloud storage, AI, renderer, checkout or
        license issuing service is connected.
      </Notice>
      {[
        {
          name: "Camera ingest",
          local: "Import files from a mounted camera card or disk in the Assets tab.",
          next: "Direct camera control requires your camera model, supported SDK/protocol and a trusted local ingest bridge. Do not enter camera credentials here.",
        },
        {
          name: "Owner sign-in & secure footage storage",
          local:
            "Native owner sign-in and server-verified owner authorization are connected. The encrypted vault remains local with manual encrypted backups; no remote footage storage or cross-device sync.",
          next: "Remote footage storage requires a separately approved private bucket, per-owner storage rules and short-lived download links. No local files are uploaded by owner sign-in.",
        },
        {
          name: "Midas AI",
          local: "Human-directed planning worksheets and durable encrypted project context.",
          next: "After approving Cloud, connect a supported AI service using private server-side credentials. Text planning and media generation must be enabled and labelled separately.",
        },
        {
          name: "Simulation adapters & compute",
          local:
            "Simulation Lab runs a bounded cannon-es sphere-drop, records external evidence and exports reviewed game/film package manifests. Agent-based economies and advanced physical domains remain specifications.",
          next: "Open Simulation Lab → Knowledge & adapters for exact game-engine, Blender, Rokoko and scientific-solver requirements. Choose versions, authorized fixtures and a trusted execution bridge before connecting tools; no remote jobs or paid compute are active.",
        },
        {
          name: "Rendering & motion",
          local: "Animated SVG, PNG still and JSON specification exports.",
          next: "Video, 3D and compositing need a compatible renderer and an approved processing service. No render jobs are currently submitted.",
        },
        {
          name: "Marketplace & licensing",
          local: "Private asset metadata and intended license terms. No public files.",
          next: "Verify rights, approve actual license documents and connect payments plus secure asset delivery before enabling listings or checkout.",
        },
      ].map((item) => (
        <article key={item.name} className="border-b border-border pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-medium">{item.name}</h3>
            <span className="text-xs text-warning">External service not configured</span>
          </div>
          <p className="mt-3 text-sm">{item.local}</p>
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-primary-glow">Connection requirements</summary>
            <p className="mt-3 max-w-2xl text-muted-foreground">{item.next}</p>
          </details>
        </article>
      ))}
    </section>
  );
}
