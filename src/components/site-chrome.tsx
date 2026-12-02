import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import emblem from "../assets/trapstar-emblem-sm.png";
import { departments } from "@/lib/production";
import { Button } from "./ui/button";
import { SignOutButton, useAuthSession } from "./auth-session";

export function Logo() {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-3">
      <img
        src={emblem}
        alt=""
        width={40}
        height={40}
        className="h-10 w-10 shrink-0 rounded-full shadow-glow"
      />
      <span className="min-w-0 font-display text-[10px] font-extrabold leading-tight tracking-[0.16em] text-chrome sm:text-sm">
        TRAPSTAR STUDIO
        <br className="sm:hidden" /> COSMIC LABS
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user, ready } = useAuthSession();
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
        <Logo />
        <nav
          aria-label="Primary"
          className="hidden items-center gap-4 text-xs text-muted-foreground xl:flex"
        >
          {departments.map((d) => (
            <Link
              key={d.slug}
              to={`/${d.slug}`}
              className="hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              {d.title.replace("Digital Asset ", "")}
            </Link>
          ))}
          {ready && user ? (
            <>
              <Link
                to="/workspace"
                className="rounded-md border border-primary/60 px-3 py-2 text-foreground hover:bg-primary/15"
              >
                Owner workspace
              </Link>
              <SignOutButton />
            </>
          ) : (
            <Link
              to="/auth"
              className="rounded-md border border-primary/60 px-3 py-2 text-foreground hover:bg-primary/15"
            >
              Owner sign in
            </Link>
          )}
        </nav>
        <Button
          variant="outline"
          size="icon"
          className="shrink-0 xl:hidden"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav aria-label="Mobile" className="grid gap-1 border-t border-border px-5 py-4 xl:hidden">
          {departments.map((d) => (
            <Link key={d.slug} onClick={() => setOpen(false)} to={`/${d.slug}`} className="py-2">
              {d.title}
            </Link>
          ))}
          {ready && user ? (
            <>
              <Link onClick={() => setOpen(false)} to="/workspace" className="py-2 text-primary-glow">
                Private Midas Production Workspace
              </Link>
              <SignOutButton className="justify-start px-0" />
            </>
          ) : (
            <Link onClick={() => setOpen(false)} to="/auth" className="py-2 text-primary-glow">
              Owner sign in
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border px-5 py-10 text-center text-xs tracking-widest text-muted-foreground">
      © {new Date().getFullYear()} TRAPSTAR STUDIO COSMIC LABS · FILM · GAMES · ANIMATION · MEDIA
    </footer>
  );
}
