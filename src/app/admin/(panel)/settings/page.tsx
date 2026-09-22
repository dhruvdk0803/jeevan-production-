import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { PageHeader } from "@/components/admin/ui";
import { getAdminSettings } from "@/lib/cms/admin/queries";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const settings = await getAdminSettings();
  return (
    <>
      <PageHeader
        eyebrow="Site"
        title="Settings"
        description="Site-wide details used in search results, social previews, structured data and contact links."
      />
      <SettingsForm settings={settings} siteUrl={SITE_URL} />
    </>
  );
}
