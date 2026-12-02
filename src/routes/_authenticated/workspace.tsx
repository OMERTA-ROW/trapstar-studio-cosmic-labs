import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { LockKeyhole, UnlockKeyhole, Download, Upload, Plus, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AssetsPanel,
  BriefPanel,
  ConnectionsPanel,
  Field,
  inputClass,
  MidasPanel,
  MotionPanel,
  Notice,
  ProjectCreator,
  ShotsPanel,
} from "@/components/production-panels";
import {
  createVault,
  encryptState,
  readVault,
  unlockVault,
  writeVault,
  type Envelope,
} from "@/lib/vault";
import { downloadFile, type ProductionState, type Project } from "@/lib/production";
import emblem from "@/assets/trapstar-emblem-sm.png";
import { SimulationWorkspace } from "@/components/simulation-workspace";
import { SignOutButton } from "@/components/auth-session";
import { getOwnerWorkspaceAccess } from "@/lib/owner-auth.functions";

export const Route = createFileRoute("/_authenticated/workspace")({
  head: () => ({
    meta: [
      { title: "Private Midas Production & Simulation Workspace | Trapstar Studio Cosmic Labs" },
      {
        name: "description",
        content:
          "Encrypted local production and simulation R&D: projects, physics experiments, benchmarks, reviewed packages and scoped Midas research context.",
      },
      { property: "og:title", content: "Midas Production Workspace — Trapstar Studio Cosmic Labs" },
      {
        property: "og:description",
        content:
          "Private production, cross-domain simulation research, benchmarks and reviewed reusable packages.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: WorkspaceAccessGate,
});

function WorkspaceAccessGate() {
  const checkAccess = useServerFn(getOwnerWorkspaceAccess);
  const access = useQuery({
    queryKey: ["owner-workspace-access"],
    queryFn: () => checkAccess(),
    retry: false,
    gcTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
  });

  if (access.isPending) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 pt-28 pb-16">
        <LockKeyhole className="h-9 w-9 text-primary-glow" />
        <h1 className="mt-5 font-display text-2xl">Verifying owner authorization</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The encrypted local vault remains closed during this server check.
        </p>
      </main>
    );
  }

  if (access.isError) {
    const denied = access.error instanceof Response && access.error.status === 403;
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 pt-28 pb-16">
        <LockKeyhole className="h-9 w-9 text-primary-glow" />
        <h1 className="mt-5 font-display text-2xl">
          {denied ? "Owner authorization required" : "Authorization could not be verified"}
        </h1>
        <p role="alert" className="mt-4 text-sm leading-6 text-muted-foreground">
          {denied
            ? "This signed-in account does not have the owner role. No vault data was read or changed."
            : "The server could not confirm owner access. No vault data was read or changed. Check your connection and try again."}
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <SignOutButton />
          <Button asChild variant="outline">
            <Link to="/">Return to public studio</Link>
          </Button>
        </div>
      </main>
    );
  }

  return <Workspace />;
}

type Session = { key: CryptoKey; salt: string; state: ProductionState };
function Workspace() {
  const [envelope, setEnvelope] = useState<Envelope>();
  const [session, setSession] = useState<Session>();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [setup, setSetup] = useState(false);
  useEffect(() => {
    readVault()
      .then(setEnvelope)
      .catch((e) => setError(e instanceof Error ? e.message : "Cannot open local vault."))
      .finally(() => setReady(true));
  }, []);
  async function open(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (envelope) {
        const { key, state } = await unlockVault(envelope, password);
        setSession({ key, state, salt: envelope.salt });
      } else {
        if (password !== confirm) throw new Error("Passphrases do not match.");
        const { key, envelope: created } = await createVault(password);
        await writeVault(created);
        setEnvelope(created);
        setSession({ key, salt: created.salt, state: { projects: [] } });
      }
      setPassword("");
      setConfirm("");
    } catch (e) {
      setError(
        envelope
          ? "Unable to unlock. Check your passphrase and that the backup is intact."
          : e instanceof Error
            ? e.message
            : "Could not create vault.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function restore(file: File | undefined) {
    if (!file || envelope) return;
    setBusy(true);
    setError("");
    try {
      const candidate: Envelope = JSON.parse(await file.text());
      const { key, state } = await unlockVault(candidate, password);
      await writeVault(candidate);
      setEnvelope(candidate);
      setSession({ key, state, salt: candidate.salt });
      setPassword("");
      setConfirm("");
    } catch {
      setError(
        "Backup could not be opened. Enter its original passphrase and select a valid encrypted vault backup.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-5 pt-28 pb-16">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow text-primary-glow">OWNER VAULT · LOCAL ONLY</p>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl">Midas Production Workspace</h1>
        </div>
        <img src={emblem} alt="Cosmic Labs emblem" className="h-14 w-14 rounded-full shadow-glow" />
      </div>
      {session ? (
        <Unlocked
          initial={session}
          updateEnvelope={setEnvelope}
          lock={() => {
            setSession(undefined);
            setPassword("");
            setConfirm("");
          }}
        />
      ) : (
        <div className="mx-auto max-w-xl space-y-6 py-6">
          <LockKeyhole className="h-9 w-9 text-primary-glow" />
          <h2 className="font-display text-xl">
            {envelope ? "Unlock your production vault" : "Create an encrypted local vault"}
          </h2>
          <Notice>
            This is a browser-local vault, not a company login. Files never upload to the site.
            Anyone with your passphrase and this browser profile can unlock them. Use a private,
            trusted device. Clearing browser data removes the vault; keep an encrypted backup. Lost
            passphrases cannot be recovered.
          </Notice>
          {ready ? (
            <form onSubmit={open} className="space-y-4">
              <Field label="Vault passphrase">
                <input
                  required
                  type="password"
                  minLength={envelope ? undefined : 12}
                  autoComplete={envelope ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                />
              </Field>
              {!envelope && (
                <Field label="Confirm passphrase">
                  <input
                    required
                    type="password"
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    className={inputClass}
                  />
                </Field>
              )}
              <Button type="submit" disabled={busy}>
                <UnlockKeyhole />
                {busy ? "Opening…" : envelope ? "Unlock vault" : "Create vault"}
              </Button>
              {!envelope && (
                <div className="border-t border-border pt-4">
                  <p className="mb-3 text-sm text-muted-foreground">
                    To restore, enter your backup’s passphrase above, then choose the encrypted
                    file. Existing vaults are never overwritten.
                  </p>
                  <Button asChild variant="outline" disabled={busy}>
                    <label className="cursor-pointer">
                      <Upload />
                      Restore encrypted backup
                      <input
                        type="file"
                        accept=".json"
                        className="sr-only"
                        disabled={busy}
                        onChange={(e) => {
                          void restore(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </Button>
                </div>
              )}
            </form>
          ) : (
            <p>Checking local vault…</p>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button variant="outline" onClick={() => setSetup(!setup)}>
            Connection & privacy requirements
          </Button>
          {setup && <ConnectionsPanel />}
        </div>
      )}
    </main>
  );
}
const tabs = [
  "Brief",
  "Shots",
  "Assets",
  "Motion",
  "Sound",
  "Simulation Lab",
  "Midas",
  "Connections",
] as const;
type Tab = (typeof tabs)[number];
function Unlocked({
  initial,
  updateEnvelope,
  lock,
}: {
  initial: Session;
  updateEnvelope: (envelope: Envelope) => void;
  lock: () => void;
}) {
  const [state, setState] = useState(initial.state);
  const [selected, setSelected] = useState(initial.state.projects[0]?.id ?? "");
  const [tab, setTab] = useState<Tab>("Brief");
  const [creating, setCreating] = useState(!initial.state.projects.length);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const saving = useRef(false);
  const current = state.projects.find((p) => p.id === selected);
  async function persist(next: ProductionState) {
    if (saving.current) throw new Error("Wait for the current save to finish.");
    saving.current = true;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const encrypted = await encryptState(next, initial.key, initial.salt);
      await writeVault(encrypted);
      setState(next);
      updateEnvelope(encrypted);
      setFeedback("Saved to encrypted local vault.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed.");
      throw e;
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }
  async function save(project: Project) {
    try {
      await persist({ projects: state.projects.map((p) => (p.id === project.id ? project : p)) });
    } catch (e) {
      throw e;
    }
  }
  // Rejections are shown centrally; panels never imply that failed writes succeeded.
  const safeSave = async (project: Project) => {
    await save(project);
  };
  async function backup() {
    try {
      const encrypted = await encryptState(state, initial.key, initial.salt);
      downloadFile("cosmic-labs-encrypted-vault.json", JSON.stringify(encrypted));
      setFeedback("Encrypted backup downloaded. Keep it with your passphrase stored separately.");
    } catch {
      setError("Backup export failed. Try again before leaving this device.");
    }
  }
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-y border-border py-4">
        <p className="flex items-center gap-2 text-sm text-success">
          <ShieldCheck className="h-4 w-4" />
          Encrypted local vault · unlocked
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={busy} onClick={() => void backup()}>
            <Download />
            Encrypted backup
          </Button>
          <Button variant="outline" disabled={busy} onClick={lock}>
            <LockKeyhole />
            Lock vault
          </Button>
        </div>
      </div>
      <Notice>
        Local device storage only. Reloading or leaving this page locks the vault. Explicitly save
        your changes before switching projects or tabs. Exports leave the vault as downloaded files.
        Native owner sign-in is connected. No remote storage or AI is connected.
      </Notice>
      {error && (
        <p role="alert" className="my-4 text-sm text-destructive">
          {error}
        </p>
      )}
      {feedback && (
        <p role="status" className="my-4 text-sm text-success">
          {feedback}
        </p>
      )}
      <fieldset
        disabled={busy}
        className="mt-8 grid min-w-0 gap-8 lg:grid-cols-[240px_minmax(0,1fr)]"
      >
        <aside className="min-w-0">
          <div className="flex items-center justify-between gap-3">
            <h2 className="eyebrow text-muted-foreground">PROJECTS</h2>
            <Button
              variant="ghost"
              size="icon"
              title="New project"
              aria-label="New project"
              onClick={() => setCreating(!creating)}
            >
              <Plus />
            </Button>
          </div>
          <div className="mt-4 grid gap-2">
            {state.projects.map((p) => (
              <Button
                key={p.id}
                variant={p.id === selected ? "secondary" : "ghost"}
                className="h-auto justify-start py-3 text-left"
                onClick={() => {
                  setSelected(p.id);
                  setFeedback("");
                  setError("");
                  setCreating(false);
                }}
              >
                <span className="min-w-0 whitespace-normal break-words">
                  {p.name}
                  <span className="mt-1 block text-xs text-muted-foreground">{p.department}</span>
                </span>
              </Button>
            ))}
          </div>
          {creating && (
            <ProjectCreator
              save={async (project) => {
                await persist({ projects: [...state.projects, project] });
                setSelected(project.id);
                setCreating(false);
                setTab("Brief");
              }}
            />
          )}
        </aside>
        <section className="min-w-0">
          {current ? (
            <>
              <div className="mb-5">
                <p className="text-xs text-primary-glow">{current.department}</p>
                <h2 className="mt-2 break-words font-display text-xl">{current.name}</h2>
              </div>
              <div
                role="tablist"
                aria-label="Production tools"
                className="mb-7 flex flex-wrap gap-1 border-b border-border pb-3"
              >
                {tabs.map((t) => (
                  <Button
                    key={t}
                    role="tab"
                    aria-selected={tab === t}
                    variant={t === tab ? "secondary" : "ghost"}
                    onClick={() => {
                      setTab(t);
                      setFeedback("");
                      setError("");
                    }}
                  >
                    {t}
                  </Button>
                ))}
              </div>
              <div key={`${current.id}-${tab}`} role="tabpanel">
                {tab === "Brief" && <BriefPanel project={current} save={safeSave} />}
                {tab === "Shots" && <ShotsPanel project={current} save={save} />}
                {tab === "Assets" && <AssetsPanel project={current} save={save} />}
                {tab === "Motion" && <MotionPanel project={current} save={save} />}
                {tab === "Sound" && <AssetsPanel project={current} save={save} soundOnly />}
                {tab === "Simulation Lab" && (
                  <SimulationWorkspace project={current} save={safeSave} />
                )}
                {tab === "Midas" && (
                  <MidasPanel
                    project={current}
                    save={safeSave}
                    openLab={() => setTab("Simulation Lab")}
                  />
                )}
                {tab === "Connections" && <ConnectionsPanel />}
              </div>
            </>
          ) : (
            <div className="py-12">
              <h2 className="font-display text-xl">Your next production starts here.</h2>
              <p className="mt-4 text-muted-foreground">No projects in this vault.</p>
              <div className="mt-8">
                <ConnectionsPanel />
              </div>
            </div>
          )}
        </section>
      </fieldset>
    </>
  );
}
