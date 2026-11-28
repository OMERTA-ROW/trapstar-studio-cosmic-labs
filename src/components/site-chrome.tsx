import { Link } from "@tanstack/react-router";
import emblem from "../assets/trapstar-emblem-sm.png";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3">
      <img src={emblem} alt="" width={40} height={40} className="h-10 w-10 rounded-full shadow-glow" />
      <span className="font-display text-sm font-extrabold tracking-[0.25em] text-chrome sm:text-base">
        TRAPSTAR STUDIOS
      </span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/70 backdrop-blur-md">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3 sm:flex sm:justify-between">
        <Logo />
        <nav className="flex shrink-0 items-center gap-5 text-sm text-muted-foreground">
          <Link to="/" className="hidden hover:text-foreground sm:inline" activeOptions={{ exact: true }} activeProps={{ className: "text-foreground" }}>
            Studio
          </Link>
          <Link
            to="/workspace"
            className="rounded-md border border-primary/50 px-3 py-1.5 text-foreground hover:bg-primary/15"
          >
            Workspace
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border px-5 py-10 text-center text-xs tracking-widest text-muted-foreground">
      © {new Date().getFullYear()} TRAPSTAR STUDIOS · RECORD · MIX · MASTER
    </footer>
  );
}
