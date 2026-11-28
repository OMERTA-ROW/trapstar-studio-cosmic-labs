// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createProject, nextMotion, motionSvg, shotsCsv } from "@/lib/production";
import { createVault, unlockVault, encryptState, validatePassword } from "@/lib/vault";

describe("Local production rules", () => {
  it("creates a durable project with the selected department and an empty private asset catalog", () => {
    const project = createProject("Orbit Film", "Film Production");
    expect(project.name).toBe("Orbit Film");
    expect(project.department).toBe("Film Production");
    expect(project.assets).toEqual([]);
    expect(() => createProject(" ", "Film Production")).toThrow();
  });
  it("preserves previous motion versions when saving a new design", () => {
    const first = nextMotion([], {
      title: "Orbit",
      concept: "Ring reveal",
      duration: 4,
      transition: "Rise",
      effect: "Dust",
      audio: "Impact",
    });
    const second = nextMotion([first], { ...first, title: "Orbit II" });
    expect(first.version).toBe(1);
    expect(first.title).toBe("Orbit");
    expect(second.version).toBe(2);
    expect(second.title).toBe("Orbit II");
  });
  it("exports a real animated SVG and a static still specification without executing title text", () => {
    const m = nextMotion([], {
      title: "<script>bad</script>",
      concept: "",
      duration: 4,
      transition: "Fade",
      effect: "",
      audio: "",
    });
    const palette = {
      background: "var(--background)",
      foreground: "var(--foreground)",
      primary: "var(--primary)",
    };
    const svg = motionSvg(m, palette);
    expect(svg).toContain('dur="4s"');
    expect(svg).toContain('width="1920" height="1080"');
    expect(svg).not.toContain("<script>");
    expect(motionSvg(m, palette, false)).not.toContain("<animate");
  });
  it("exports shot data with spreadsheet formula injection neutralized", () => {
    const csv = shotsCsv([
      { id: "1", scene: '=HYPERLINK("bad")', framing: "Wide", action: "Reveal", status: "Planned" },
    ]);
    expect(csv).toContain("\"'=HYPERLINK");
    expect(csv).toContain('"Reveal","Planned"');
  });
});
describe("Private vault security", () => {
  it("requires a twelve-character passphrase for new vaults", () => {
    expect(() => validatePassword("short")).toThrow();
    expect(() => validatePassword("123456789012")).not.toThrow();
  });
  it("persists owner context and footage only as ciphertext, recoverable with the correct passphrase", async () => {
    const { key, envelope } = await createVault("owner-only-phrase");
    const project = createProject("SECRET OWNER PROJECT", "Film Production");
    project.brief = "PRIVATE FILM BRIEF";
    project.assets.push({
      id: "1",
      name: "private-footage.mov",
      mime: "video/quicktime",
      bytes: 4,
      data: "data:video/quicktime;base64,c2VjcmV0",
      category: "Footage",
      tags: "",
      sampleRate: "",
      duration: "",
      license: "Draft only",
      rights: "Unverified",
      source: "",
    });
    const saved = await encryptState({ projects: [project] }, key, envelope.salt);
    expect(JSON.stringify(saved)).not.toContain("SECRET OWNER PROJECT");
    expect(JSON.stringify(saved)).not.toContain("private-footage.mov");
    expect(JSON.stringify(saved)).not.toContain("data:video");
    expect((await unlockVault(saved, "owner-only-phrase")).state.projects[0]?.assets[0]?.data).toBe(
      project.assets[0]?.data,
    );
    await expect(unlockVault(saved, "wrong-owner-phrase")).rejects.toThrow();
    const changed = {
      ...saved,
      ciphertext: (saved.ciphertext[0] === "A" ? "B" : "A") + saved.ciphertext.slice(1),
    };
    await expect(unlockVault(changed, "owner-only-phrase")).rejects.toThrow();
  });
});
