import { Link } from "@tanstack/react-router";
import { ArrowUpRight, LockKeyhole, Check } from "lucide-react";
import { Button } from "./ui/button";
import type { Department } from "@/lib/production";
import planet from "@/assets/purple-planet.jpg";

export function departmentHead(department: Department) {
  const title = `${department.title} | Trapstar Studio Cosmic Labs`;
  return {
    meta: [
      { title },
      { name: "description", content: department.description },
      { property: "og:title", content: title },
      { property: "og:description", content: department.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
export function DepartmentPage({ department }: { department: Department }) {
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-5 pt-32 pb-20">
      <Link to="/" className="text-sm text-muted-foreground hover:text-primary-glow">
        Cosmic Labs / Departments
      </Link>
      <section className="relative mt-8 overflow-hidden border-y border-border py-16 sm:py-24">
        <img
          src={planet}
          alt="Purple cosmic planet"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-linear-to-r from-background via-background/80 to-transparent" />
        <div className="relative max-w-2xl">
          <p className="eyebrow text-primary-glow">DEPARTMENT {department.number}</p>
          <h1 className="mt-4 font-display text-3xl leading-tight text-chrome sm:text-5xl">
            {department.title}
          </h1>
          <p className="mt-5 text-xl">{department.tagline}</p>
          <p className="mt-4 max-w-xl text-muted-foreground">{department.description}</p>
          <Button asChild className="mt-8 h-auto py-3">
            <Link to="/workspace">
              <LockKeyhole />
              {department.slug === "marketplace"
                ? "Manage private asset catalog"
                : "Start a production brief"}
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </section>
      <section className="grid gap-10 py-12 md:grid-cols-2">
        <div>
          <p className="eyebrow text-primary-glow">PRODUCTION FOCUS</p>
          <h2 className="mt-3 font-display text-xl">Built around the work.</h2>
        </div>
        <ul className="space-y-5">
          {department.deliverables.map((item) => (
            <li key={item} className="flex gap-3 border-b border-border pb-5">
              <Check className="h-5 w-5 shrink-0 text-primary-glow" />
              {item}
            </li>
          ))}
        </ul>
      </section>
      {department.slug === "marketplace" && (
        <section className="border-y border-border py-8">
          <h2 className="font-display text-xl">Storefront not connected</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            No public listings, checkout or license purchases are active. Catalog assets privately
            in your vault; public distribution requires verified ownership, approved license terms,
            secure delivery and a payment service.
          </p>
          <Button asChild variant="outline" className="mt-5">
            <Link to="/workspace">Open catalog & setup</Link>
          </Button>
        </section>
      )}
    </main>
  );
}
