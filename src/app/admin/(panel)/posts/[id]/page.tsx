import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostEditor } from "@/components/admin/PostEditor";
import { getAdminPost } from "@/lib/cms/admin/queries";
import { getSiteSettings } from "@/lib/cms/queries";
import { SITE_URL } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const post = await getAdminPost(id);
  return { title: post ? `Edit: ${post.title || "Untitled"}` : "Post not found" };
}

export default async function EditPostPage({ params }: Props) {
  const { id } = await params;
  const [post, settings] = await Promise.all([getAdminPost(id), getSiteSettings()]);
  if (!post) notFound();
  // key: remount the editor if a different post is loaded into the same route.
  return <PostEditor key={post.id} post={post} siteUrl={SITE_URL} siteName={settings.site_name} />;
}
