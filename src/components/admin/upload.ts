"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/svg+xml"];

export const IMAGE_ACCEPT = ACCEPTED.join(",");

/**
 * Uploads an image to the public `media` bucket as the signed-in admin
 * (storage RLS only allows admins to write) and returns its public URL.
 */
export async function uploadImage(file: File, folder: "posts" | "site" = "posts") {
  if (!ACCEPTED.includes(file.type)) {
    throw new Error("Use a JPG, PNG, WebP, AVIF, GIF or SVG image.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Images must be 10 MB or smaller.");
  }

  const dot = file.name.lastIndexOf(".");
  const base = (dot > 0 ? file.name.slice(0, dot) : file.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "image";
  const ext = (dot > 0 ? file.name.slice(dot + 1) : file.type.split("/")[1] ?? "img")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const path = `${folder}/${crypto.randomUUID()}-${base}.${ext}`;

  const supabase = createSupabaseBrowserClient();
  const { error } = await supabase.storage.from("media").upload(path, file, {
    cacheControl: "31536000",
    contentType: file.type,
    upsert: false,
  });
  if (error) {
    throw new Error(
      /row-level security|unauthorized|403/i.test(error.message)
        ? "Upload refused. Your session may have expired; sign in again."
        : error.message
    );
  }
  return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
}

/** "summer-gala_2024.jpg" -> "Summer gala 2024" (a starting point for alt text). */
export function altFromFilename(name: string) {
  const base = name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : "";
}
