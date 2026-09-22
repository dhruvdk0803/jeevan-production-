// Always per-request: auth depends on cookies and content must never be prerendered.
export const dynamic = "force-dynamic";

import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/cms/admin/auth";

/** Authenticated admin chrome. requireAdmin() redirects to /admin/login otherwise. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return <AdminShell email={user.email ?? ""}>{children}</AdminShell>;
}
