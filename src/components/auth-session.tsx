import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouter } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { LogOut } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import { performOwnerSignOut } from "@/lib/owner-sign-out";
import { Button } from "./ui/button";

type AuthSessionValue = { user: User | null; ready: boolean };
const AuthSessionContext = createContext<AuthSessionValue>({ user: null, ready: false });

export function useAuthSession() {
  return useContext(AuthSessionContext);
}

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [value, setValue] = useState<AuthSessionValue>({ user: null, ready: false });

  useEffect(() => {
    let active = true;
    void supabase.auth
      .getUser()
      .then(({ data }) => {
        if (active) setValue({ user: data.user, ready: true });
      })
      .catch(() => {
        if (active) setValue({ user: null, ready: true });
      });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      if (active) setValue({ user: session?.user ?? null, ready: true });
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [queryClient, router]);

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

export function SignOutButton({ className }: { className?: string }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signOut() {
    setBusy(true);
    setError("");
    try {
      await performOwnerSignOut({
        cancelQueries: () => queryClient.cancelQueries(),
        clearQueries: () => queryClient.clear(),
        signOut: () => supabase.auth.signOut(),
        navigateToSignIn: () => navigate({ to: "/auth", replace: true }),
      });
    } catch {
      setError("Sign-out failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={className}
        disabled={busy}
        onClick={() => void signOut()}
      >
        <LogOut />
        {busy ? "Signing out…" : "Sign out"}
      </Button>
      {error && (
        <span role="alert" className="text-xs text-destructive">
          {error}
        </span>
      )}
    </>
  );
}
