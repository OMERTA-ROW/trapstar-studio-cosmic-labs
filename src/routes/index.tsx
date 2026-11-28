import { createFileRoute, Link } from "@tanstack/react-router";
import { AudioWaveform, Disc3, Mic2, SlidersHorizontal } from "lucide-react";
import planet from "../assets/purple-planet.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Trapstar Studios — Record, Mix & Master" },
      { name: "description", content: "A premium space-themed music studio for recording, mixing and mastering, with the Midas AI workspace." },
      { property: "og:title", content: "Trapstar Studios" },
      { property: "og:description", content: "Premium recording, mixing and mastering studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const services = [
  { icon: Mic2, title: "Recording", text: "Treated vocal booth, premium mic chain and an engineer who knows the sound." },
  { icon: SlidersHorizontal, title: "Mixing", text: "Hybrid analog and digital mixing built for weight, clarity and loudness." },
  { icon: Disc3, title: "Mastering", text: "Release-ready masters tuned for streaming, club and car systems." },
  { icon: AudioWaveform, title: "Production", text: "Custom beats and full-song production from first idea to final bounce." },
];

const rooms = [
  { name: "Room A — Nebula", spec: "Main control room · 7.1 monitoring · iso booth" },
  { name: "Room B — Orbit", spec: "Vocal suite · tracking and topline sessions" },
  { name: "Room C — Eclipse", spec: "Production lab · synths, drum machines, MPCs" },
];

function Index() {
  return (
    <main>
      <section className="relative flex min-h-screen items-center overflow-hidden">
        <img
          src={planet}
          alt="A glowing purple planet in deep space"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[70%_center]"
        />
        <div className="absolute inset-0 bg-linear-to-r from-background via-background/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-background to-transparent" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pt-24">
          <p className="mb-5 text-xs tracking-[0.4em] text-primary-glow">RECORD · MIX · MASTER</p>
          <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-wide text-chrome sm:text-7xl lg:text-8xl">
            TRAPSTAR
            <br />
            STUDIOS
          </h1>
          <p className="mt-6 max-w-md text-lg text-muted-foreground">
            A studio out of this world. World-class rooms, engineers and an AI co-pilot built for artists who move different.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <a href="#book" className="rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground shadow-glow hover:bg-primary-glow">
              Book a session
            </a>
            <Link to="/workspace" className="rounded-md border border-border px-6 py-3 font-medium hover:border-primary">
              Open Midas AI workspace
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24">
        <h2 className="font-display text-2xl tracking-widest">SERVICES</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-lg border border-border bg-card p-6 transition hover:border-primary/60 hover:shadow-glow">
              <Icon className="h-7 w-7 text-primary-glow" />
              <h3 className="mt-5 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24">
        <h2 className="font-display text-2xl tracking-widest">THE ROOMS</h2>
        <div className="mt-10 divide-y divide-border border-y border-border">
          {rooms.map((r) => (
            <div key={r.name} className="flex flex-col gap-1 py-6 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-display text-lg">{r.name}</span>
              <span className="text-sm text-muted-foreground">{r.spec}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="book" className="mx-auto max-w-4xl px-5 pb-28 text-center">
        <div className="rounded-2xl border border-primary/40 bg-card p-10 shadow-glow sm:p-14">
          <h2 className="font-display text-3xl tracking-wide text-chrome sm:text-4xl">READY FOR LIFTOFF?</h2>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Online booking is coming soon. Reach out to lock in your session.
          </p>
          <a href="mailto:bookings@trapstarstudios.com" className="mt-8 inline-block rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary-glow">
            Email bookings
          </a>
        </div>
      </section>
    </main>
  );
}
