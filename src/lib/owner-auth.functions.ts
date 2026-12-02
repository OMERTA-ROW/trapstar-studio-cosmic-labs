import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertOwnerRole } from "./owner-access";

export const getOwnerWorkspaceAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: ownerRole, error } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "owner")
      .maybeSingle();
    if (error) {
      console.error("Owner role verification failed", { code: error.code });
      throw new Error("Owner authorization could not be verified.");
    }
    assertOwnerRole(ownerRole?.role === "owner");
    return { authorized: true as const };
  });
