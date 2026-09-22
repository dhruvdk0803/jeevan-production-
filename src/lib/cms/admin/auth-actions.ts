"use server";

import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/env";

export type LoginState = { error: string | null; email: string };

/** Only allow redirects back into the admin area. */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/admin") && !next.startsWith("//") && !next.startsWith("/admin/login")
    ? next
    : "/admin";
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!isSupabaseConfigured) return { error: "Supabase isn't configured yet.", email };
  if (!email || !password) return { error: "Enter your email and password.", email };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.session) {
    const invalid = error?.code === "invalid_credentials" || error?.status === 400;
    return {
      error: invalid
        ? "That email and password don't match an account."
        : (error?.message ?? "Couldn't sign in. Try again."),
      email,
    };
  }

  // Check admin membership with the fresh access token (the cookie jar for
  // this request doesn't reflect the new session yet).
  const asUser = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${data.session.access_token}` } },
  });
  const { data: isAdmin, error: adminError } = await asUser.rpc("is_admin");
  if (adminError) console.error("[admin] is_admin on login", adminError.message);

  if (!isAdmin) {
    await supabase.auth.signOut();
    return {
      error:
        "This account isn't authorized to use the admin. Ask an existing admin to add you to public.admins.",
      email,
    };
  }

  redirect(safeNext(formData.get("next")));
}

export async function logoutAction() {
  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
