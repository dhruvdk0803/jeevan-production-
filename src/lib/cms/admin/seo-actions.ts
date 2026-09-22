"use server";

import { revalidatePath } from "next/cache";
import { getAdminForAction, NOT_ALLOWED } from "./auth";
import { isHttpUrl, type ActionResult, type PageSeoInput } from "./shared";
import { STATIC_ROUTES } from "@/lib/seo";
import type { PageSeo } from "@/lib/cms/types";

export async function savePageSeo(input: PageSeoInput): Promise<ActionResult<PageSeo>> {
  const admin = await getAdminForAction();
  if (!admin) return NOT_ALLOWED;

  if (!STATIC_ROUTES.some((r) => r.path === input.path)) {
    return { ok: false, error: "Unknown page." };
  }
  const og = (input.og_image_url ?? "").trim() || null;
  if (og && !isHttpUrl(og)) {
    return {
      ok: false,
      error: "Fix the highlighted fields and try again.",
      fieldErrors: { og_image_url: "Enter a full image URL (https://…)." },
    };
  }

  const { data, error } = await admin.supabase
    .from("page_seo")
    .upsert(
      {
        path: input.path,
        title: (input.title ?? "").trim().slice(0, 200),
        description: (input.description ?? "").trim().slice(0, 400),
        og_image_url: og,
        noindex: Boolean(input.noindex),
      },
      { onConflict: "path" }
    )
    .select("*")
    .single();

  if (error) {
    console.error("[admin] savePageSeo", error);
    return { ok: false, error: error.message || "Couldn't save." };
  }

  revalidatePath(input.path);
  revalidatePath("/sitemap.xml");
  return { ok: true, data: data as PageSeo };
}
