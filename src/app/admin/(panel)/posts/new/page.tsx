import type { Metadata } from "next";
import { PostEditor } from "@/components/admin/PostEditor";
import { requireAdmin } from "@/lib/cms/admin/auth";
import { getSiteSettings } from "@/lib/cms/queries";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage() {
  await requireAdmin();
  const settings = await getSiteSettings();
  return <PostEditor post={null} siteUrl={SITE_URL} siteName={settings.site_name} />;
}
