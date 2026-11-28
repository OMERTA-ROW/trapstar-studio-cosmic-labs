import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import planet from "../assets/purple-planet.jpg";
import { departments } from "@/lib/production";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Trapstar Studio Cosmic Labs — Film, Games, Animation & Media" },
      {
        name: "description",
        content:
          "Digital film, game development, animation, VFX, motion graphics and original sound design from Trapstar Studio Cosmic Labs.",
      },
      { property: "og:title", content: "Trapstar Studio Cosmic Labs" },
      {
        property: "og:description",
        content: "Digital film, games, animation and media production.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main>
      <section className="relative flex min-h-[88svh] items-center overflow-hidden pb-12">
        <img
          src={planet}
          alt="A glowing purple planet in deep space"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[70%_center]"
        />
        <div className="absolute inset-0 bg-linear-to-r from-background via-background/75 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-background to-transparent" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pt-24">
          <p className="eyebrow mb-5 text-primary-glow">FILM · GAMES · ANIMATION · MEDIA</p>
          <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-wide text-chrome sm:text-6xl lg:text-7xl">
            TRAPSTAR
            <br />
            STUDIO
            <br />
            COSMIC LABS
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted-foreground">
            Original digital productions engineered for screens, worlds and stories beyond the
            ordinary.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button asChild className="h-auto whitespace-normal px-6 py-3 shadow-glow">
              <a href="#departments">Explore departments</a>
            </Button>
            <Button asChild variant="outline" className="h-auto whitespace-normal px-6 py-3">
              <Link to="/workspace">
                <LockKeyhole className="h-4 w-4" />
                Midas Production Workspace
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section id="departments" className="mx-auto max-w-7xl px-5 pt-10 pb-24">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-primary-glow">DEPARTMENTS</p>
            <h2 className="mt-3 font-display text-2xl tracking-widest sm:text-3xl">
              CHOOSE YOUR PRODUCTION PATH
            </h2>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            Music recording, mixing and mastering are handled by a separate music company.
          </p>
        </div>
        <div className="mt-12 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((d) => (
            <Link
              key={d.slug}
              to={`/${d.slug}`}
              className="group bg-background p-7 transition hover:bg-card"
            >
              <div className="flex justify-between text-sm text-primary-glow">
                <span>{d.number}</span>
                <ArrowUpRight className="h-5 w-5 transition group-hover:-translate-y-1 group-hover:translate-x-1" />
              </div>
              <h3 className="mt-12 font-display text-lg">{d.title}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{d.tagline}</p>
            </Link>
          ))}
          <Link
            to="/workspace"
            className="group bg-primary p-7 text-primary-foreground sm:col-span-2 lg:col-span-3"
          >
            <div className="flex justify-between">
              <span>PRIVATE</span>
              <LockKeyhole />
            </div>
            <h3 className="mt-10 font-display text-xl">Midas Production Workspace</h3>
            <p className="mt-2">
              Projects, briefs, shots, footage, motion packages and sound licensing in an encrypted
              owner vault.
            </p>
          </Link>
        </div>
      </section>
    </main>
  );
}
