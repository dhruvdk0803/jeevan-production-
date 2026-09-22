import type { Metadata } from "next";
import { PageSeoEditor } from "@/components/admin/PageSeoEditor";
import { PageHeader } from "@/components/admin/ui";
import { getAdminSettings, getAllPageSeo } from "@/lib/cms/admin/queries";
import { SITE_URL, STATIC_ROUTES } from "@/lib/seo";

export const metadata: Metadata = { title: "Page SEO" };

export default async function PageSeoPage() {
  const [rows, settings] = await Promise.all([getAllPageSeo(), getAdminSettings()]);

  return (
    <>
      <PageHeader
        eyebrow="Search"
        title="Page SEO"
        description="Fine-tune how each main page appears in Google and when shared. Blog posts have their own SEO panel in the editor."
      />
      <PageSeoEditor
        routes={STATIC_ROUTES}
        rows={rows}
        siteUrl={SITE_URL}
        siteName={settings.site_name}
        defaultOgImage={settings.default_og_image_url}
      />
    </>
  );
}
