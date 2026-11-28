import type { Research } from "./midas";

export const departments = [
  {
    slug: "film-production",
    title: "Film Production",
    number: "01",
    tagline: "From first frame to final cut.",
    description:
      "Narrative films, branded stories and digital productions. Shape the brief, plan each shot and bring your footage into one production catalog.",
    deliverables: [
      "Production briefs",
      "Shot lists & storyboards",
      "Footage ingest & editorial handoff",
    ],
  },
  {
    slug: "game-development",
    title: "Game Development",
    number: "02",
    tagline: "Worlds worth getting lost in.",
    description:
      "Interactive worlds, game concepts and production-ready asset planning. Organize mechanics, visual direction and the sounds that give a world life.",
    deliverables: ["Game design briefs", "World & asset planning", "Cinematic and audio direction"],
  },
  {
    slug: "animation-vfx",
    title: "Animation & VFX",
    number: "03",
    tagline: "Make the impossible tangible.",
    description:
      "Character animation, compositing and visual effects direction. Build scene breakdowns, storyboard beats and clear asset requirements.",
    deliverables: ["Animation storyboards", "VFX shot breakdowns", "Compositing briefs"],
  },
  {
    slug: "motion-graphics",
    title: "Motion Graphics",
    number: "04",
    tagline: "Identity, set in motion.",
    description:
      "Original title systems, transitions and graphic packages. Design a vector motion study, preserve versions and export real supported formats.",
    deliverables: [
      "Title & identity packages",
      "Transitions & effects concepts",
      "Animated SVG, PNG stills & JSON specs",
    ],
  },
  {
    slug: "sound-design",
    title: "Sound Design",
    number: "05",
    tagline: "Build the sound of another world.",
    description:
      "Original cinematic and game effects, environmental ambience and audio packs. Catalog sound metadata and document intended licensing terms.",
    deliverables: [
      "Cinematic & game sound effects",
      "Ambience & audio packs",
      "Rights and licensing records",
    ],
  },
  {
    slug: "marketplace",
    title: "Digital Asset Marketplace",
    number: "06",
    tagline: "Production assets. Clear provenance.",
    description:
      "A future storefront for original motion, visual and sound assets. Private production files never become public listings automatically.",
    deliverables: ["Visual & motion assets", "Original sound packs", "License terms & provenance"],
  },
] as const;
export type Department = (typeof departments)[number];
export type Shot = {
  id: string;
  scene: string;
  framing: string;
  action: string;
  status: "Planned" | "Captured";
};
export type Asset = {
  id: string;
  name: string;
  mime: string;
  bytes: number;
  data: string;
  category: string;
  tags: string;
  sampleRate: string;
  duration: string;
  license: string;
  rights: "Unverified" | "Owner declared";
  source: string;
};
export type Motion = {
  id: string;
  version: number;
  title: string;
  concept: string;
  duration: number;
  transition: "Fade" | "Rise" | "Cut";
  effect: string;
  audio: string;
  created: string;
};
export type Planning = {
  id: string;
  direction: string;
  concept: string;
  storyboard: string;
  transitions: string;
  effects: string;
  audio: string;
  created: string;
};
export type Project = {
  id: string;
  name: string;
  department: string;
  brief: string;
  audience: string;
  delivery: string;
  shots: Shot[];
  assets: Asset[];
  motions: Motion[];
  plans: Planning[];
  research?: Research;
};
export type ProductionState = { projects: Project[] };
export function createProject(name: string, department: string): Project {
  if (!name.trim()) throw new Error("Enter a project name.");
  if (!departments.some((d) => d.title === department)) throw new Error("Choose a department.");
  return {
    id: crypto.randomUUID(),
    name: name.trim(),
    department,
    brief: "",
    audience: "",
    delivery: "",
    shots: [],
    assets: [],
    motions: [],
    plans: [],
  };
}
export function nextMotion(
  versions: Motion[],
  input: Omit<Motion, "id" | "version" | "created">,
): Motion {
  if (!input.title.trim()) throw new Error("Enter a motion title.");
  if (!Number.isFinite(input.duration) || input.duration <= 0)
    throw new Error("Duration must be greater than zero.");
  return {
    ...input,
    id: crypto.randomUUID(),
    version: Math.max(0, ...versions.map((v) => v.version)) + 1,
    created: new Date().toISOString(),
  };
}
export function escapeXml(text: string) {
  return text.replace(
    /[<>&"']/g,
    (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c] ?? c,
  );
}
export function motionSvg(
  motion: Motion,
  colors: { background: string; primary: string; foreground: string },
  animated = true,
): string {
  const animation =
    !animated || motion.transition === "Cut"
      ? ""
      : motion.transition === "Fade"
        ? `<animate attributeName="opacity" values="0;1;1" keyTimes="0;0.3;1" dur="${motion.duration}s" fill="freeze"/>`
        : `<animateTransform attributeName="transform" type="translate" values="0 80;0 0;0 0" keyTimes="0;0.3;1" dur="${motion.duration}s" fill="freeze"/>`;
  const titleSize = Math.min(96, 2400 / Math.max(1, motion.title.length));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><rect width="1920" height="1080" fill="${escapeXml(colors.background)}"/><g>${animation}<path d="M160 400H400" stroke="${escapeXml(colors.primary)}" stroke-width="8"/><text x="160" y="570" font-family="sans-serif" font-size="${titleSize}" fill="${escapeXml(colors.foreground)}">${escapeXml(motion.title)}</text><text x="160" y="680" font-family="sans-serif" font-size="28" fill="${escapeXml(colors.primary)}">${escapeXml(motion.concept.slice(0, 80))}</text></g></svg>`;
}
export function shotsCsv(shots: Shot[]): string {
  const cell = (value: string) =>
    `"${(/^[=+@\-\t\r]/.test(value) ? "'" + value : value).replace(/"/g, '""')}"`;
  return [
    "Scene,Framing,Action,Status",
    ...shots.map((s) => [s.scene, s.framing, s.action, s.status].map(cell).join(",")),
  ].join("\r\n");
}
export function downloadFile(name: string, content: Blob | string, mime = "application/json") {
  const url = URL.createObjectURL(
    content instanceof Blob ? content : new Blob([content], { type: mime }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
