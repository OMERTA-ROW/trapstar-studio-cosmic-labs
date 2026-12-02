import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LockKeyhole, LogIn } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useAuthSession } from "@/components/auth-session";
import { Field, inputClass, Notice } from "@/components/production-panels";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Owner Sign In | Trapstar Studio Cosmic Labs" },
      {
        name: "description",
        content: "Authorized owner sign-in for the private Trapstar Studio Cosmic Labs workspace.",
      },
      { property: "og:title", content: "Owner Sign In — Trapstar Studio Cosmic Labs" },
      {
        property: "og:description",
        content: "Private owner access. Public registration and guest access are closed.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: OwnerSignIn,
});

function OwnerSignIn() {
  const navigate = useNavigate();
  const { user, ready } = useAuthSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && user) void navigate({ to: "/workspace", replace: true });
  }, [navigate, ready, user]);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      setError("Sign-in failed. Check the enrolled owner credentials and try again.");
      setBusy(false);
      return;
    }
    setPassword("");
    await navigate({ to: "/workspace", replace: true });
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 pt-28 pb-16">
      <LockKeyhole className="h-10 w-10 text-primary-glow" />
      <p className="eyebrow mt-6 text-primary-glow">PRIVATE STUDIO ACCESS</p>
      <h1 className="mt-3 font-display text-3xl">Owner sign in</h1>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        Sign in with the owner account enrolled in Lovable Cloud. Workspace authorization is
        verified on the server before the separate encrypted vault can be unlocked.
      </p>
      <div className="mt-6">
        <Notice>
          Public registration, guest access and demo accounts are closed. Signing in does not
          unlock, upload, move or modify any local studio files.
        </Notice>
      </div>
      <form onSubmit={signIn} className="mt-8 grid gap-5">
        <Field label="Owner email">
          <input
            required
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Password">
          <input
            required
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClass}
          />
        </Field>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy || !ready}>
          <LogIn />
          {busy ? "Signing in…" : "Sign in to workspace"}
        </Button>
      </form>
      <Button asChild variant="link" className="mt-6 self-start px-0">
        <Link to="/">Return to public studio</Link>
      </Button>
    </main>
  );
}
