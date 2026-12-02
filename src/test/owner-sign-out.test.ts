import { describe, expect, it, vi } from "vitest";
import { performOwnerSignOut } from "@/lib/owner-sign-out";

describe("owner sign-out", () => {
  it("clears protected queries, signs out, then replaces history with sign-in", async () => {
    const calls: string[] = [];
    await performOwnerSignOut({
      cancelQueries: async () => {
        calls.push("cancel");
      },
      clearQueries: () => calls.push("clear"),
      signOut: async () => {
        calls.push("signOut");
        return { error: null };
      },
      navigateToSignIn: () => {
        calls.push("navigate");
      },
    });
    expect(calls).toEqual(["cancel", "clear", "signOut", "navigate"]);
  });

  it("does not navigate away when the session could not be signed out", async () => {
    const navigateToSignIn = vi.fn();
    await expect(
      performOwnerSignOut({
        cancelQueries: async () => undefined,
        clearQueries: () => undefined,
        signOut: async () => ({ error: new Error("offline") }),
        navigateToSignIn,
      }),
    ).rejects.toThrow("offline");
    expect(navigateToSignIn).not.toHaveBeenCalled();
  });
});
