import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type AdminSession =
  | { status: "unconfigured" }
  | { status: "anonymous" }
  | { status: "forbidden"; user: User }
  | { status: "ok"; user: User; supabase: SupabaseClient };

/**
 * The single source of truth for admin access. Verifies the user with the
 * Supabase Auth server (`getUser`, not the unverified cookie session) and
 * checks membership of `public.admins` via the `is_admin()` RPC.
 * Memoised per request during rendering.
 */
export const getAdminSession = cache(async (): Promise<AdminSession> => {
  if (!isSupabaseConfigured) return { status: "unconfigured" };
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "anonymous" };

  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error) console.error("[admin] is_admin", error.message);
  if (!isAdmin) return { status: "forbidden", user };
  return { status: "ok", user, supabase };
});

/** For admin pages/layouts: returns the admin context or redirects to login. */
export async function requireAdmin() {
  const session = await getAdminSession();
  if (session.status === "ok") return session;
  if (session.status === "forbidden") redirect("/admin/login?error=unauthorized");
  redirect("/admin/login");
}

/** For Server Actions: returns the admin context, or null when not allowed. */
export async function getAdminForAction() {
  const session = await getAdminSession();
  return session.status === "ok" ? session : null;
}

export const NOT_ALLOWED = {
  ok: false as const,
  error: "Your session has expired or you don't have access. Sign in again.",
};
