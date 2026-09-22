"use server";

import { revalidatePath } from "next/cache";
import { getAdminForAction, NOT_ALLOWED } from "./auth";
import { isHttpUrl, type ActionResult, type SettingsInput } from "./shared";

const clean = (value: unknown, max: number) =>
  (typeof value === "string" ? value : "").trim().slice(0, max);

export async function saveSettings(input: SettingsInput): Promise<ActionResult> {
  const admin = await getAdminForAction();
  if (!admin) return NOT_ALLOWED;

  const fieldErrors: Record<string, string> = {};
  const og = clean(input.default_og_image_url, 2048) || null;
  const instagram = clean(input.instagram_url, 300);
  const linkedin = clean(input.linkedin_url, 300);
  const email = clean(input.contact_email, 200);
  let twitter = clean(input.twitter_handle, 50);
  if (twitter && !twitter.startsWith("@")) twitter = `@${twitter}`;

  if (!clean(input.site_name, 120)) fieldErrors.site_name = "Add a site name.";
  if (!clean(input.default_title, 200)) fieldErrors.default_title = "Add a default title.";
  if (og && !isHttpUrl(og)) fieldErrors.default_og_image_url = "Enter a full image URL (https://…).";
  if (instagram && !isHttpUrl(instagram)) fieldErrors.instagram_url = "Enter a full URL (https://…).";
  if (linkedin && !isHttpUrl(linkedin)) fieldErrors.linkedin_url = "Enter a full URL (https://…).";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors.contact_email = "Enter a valid email.";
  if (twitter && !/^@\w{1,15}$/.test(twitter)) fieldErrors.twitter_handle = "Use a handle like @jeevanproductions.";

  if (Object.keys(fieldErrors).length) {
    return { ok: false, error: "Fix the highlighted fields and try again.", fieldErrors };
  }

  const keywords = Array.from(
    new Set((Array.isArray(input.keywords) ? input.keywords : []).map((k) => clean(k, 60)).filter(Boolean))
  ).slice(0, 40);

  // Accept either a bare token or the full <meta> tag pasted from Search Console.
  const verification = clean(input.google_site_verification, 300).replace(
    /^.*content=["']([^"']+)["'].*$/i,
    "$1"
  );

  const { error } = await admin.supabase.from("site_settings").upsert(
    {
      id: 1,
      site_name: clean(input.site_name, 120),
      default_title: clean(input.default_title, 200),
      default_description: clean(input.default_description, 400),
      default_og_image_url: og,
      keywords,
      twitter_handle: twitter,
      instagram_url: instagram,
      linkedin_url: linkedin,
      contact_email: email,
      contact_phone: clean(input.contact_phone, 40),
      google_site_verification: verification,
    },
    { onConflict: "id" }
  );

  if (error) {
    console.error("[admin] saveSettings", error);
    return { ok: false, error: error.message || "Couldn't save settings." };
  }

  revalidatePath("/", "layout");
  return { ok: true, data: null };
}
