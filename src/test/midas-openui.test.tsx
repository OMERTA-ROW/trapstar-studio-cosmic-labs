import { render, screen } from "@testing-library/react";
import { MidasMessage, isOpenUIResponse, midasOpenUIPrompt } from "@/components/midas-openui";

const fixture = `root = Section("Shot plan", [t, l, m])
t = Text("Open on the planet.")
l = BulletList(["Dolly in", "Hold"])
m = Metric("Duration", "8s")`;

describe("Midas OpenUI renderer", () => {
  it("renders allowlisted components from a fixture", () => {
    render(<MidasMessage text={fixture} />);
    expect(screen.getByText("Shot plan")).toBeInTheDocument();
    expect(screen.getByText("Open on the planet.")).toBeInTheDocument();
    expect(screen.getByText("Dolly in")).toBeInTheDocument();
    expect(screen.getByText("8s")).toBeInTheDocument();
  });
  it("falls back to plain text and never parses HTML", () => {
    const { container } = render(<MidasMessage text={"<img src=x onerror=alert(1)> hi"} />);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText(/onerror/)).toBeInTheDocument();
    expect(isOpenUIResponse("hello")).toBe(false);
  });
  it("does not render non-allowlisted components", () => {
    const { container } = render(<MidasMessage text={`root = Script("x")`} />);
    expect(container.querySelector("script")).toBeNull();
  });
  it("builds a prompt naming only the allowlist", () => {
    const p = midasOpenUIPrompt();
    expect(p).toContain("Section");
    expect(p).toContain("Metric");
  });
});
