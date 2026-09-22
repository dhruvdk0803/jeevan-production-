import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Plus } from "@phosphor-icons/react/dist/ssr";
import { Card, PageHeader, StatusBadge, buttonClass, formatDate } from "@/components/admin/ui";
import { getDashboardData } from "@/lib/cms/admin/queries";
import { displayStatus } from "@/lib/cms/admin/shared";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { published, scheduled, drafts, recent, error, now } = await getDashboardData();

  const stats = [
    { label: "Published", value: published, href: "/admin/posts?status=published" },
    { label: "Scheduled", value: scheduled, href: "/admin/posts?status=scheduled" },
    { label: "Drafts", value: drafts, href: "/admin/posts?status=draft" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Dashboard"
        title="Good to see you."
        description="An overview of the Journal. Draft, schedule and publish posts, and keep search listings sharp."
        actions={
          <Link href="/admin/posts/new" className={buttonClass.primary}>
            <Plus size={16} weight="bold" />
            New post
          </Link>
        }
      />

      {error && (
        <p role="alert" className="mb-6 rounded-lg border border-red-800/20 bg-red-50 px-4 py-3 text-[13.5px] text-red-900">
          Couldn&apos;t load posts: {error}. Check that the migration has been run.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="group rounded-2xl border border-charcoal/10 bg-[#fbf9f5] p-6 transition-colors hover:border-terracotta/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
          >
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-charcoal/55">{s.label}</p>
            <p className="mt-3 font-serif text-5xl tabular-nums text-charcoal">{s.value}</p>
            <p className="mt-4 flex items-center gap-1.5 text-[12.5px] text-charcoal/50 group-hover:text-terracotta">
              View <ArrowRight size={13} />
            </p>
          </Link>
        ))}
      </div>

      <Card
        className="mt-8"
        title="Recently edited"
        actions={
          <Link href="/admin/posts" className="text-[13px] font-medium text-terracotta hover:underline">
            All posts
          </Link>
        }
      >
        {recent.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-serif text-xl">No posts yet</p>
            <p className="mt-2 text-[14px] text-charcoal/55">Your first Journal entry is a click away.</p>
            <Link href="/admin/posts/new" className={`${buttonClass.secondary} mt-5`}>
              Write the first post
            </Link>
          </div>
        ) : (
          <ul className="-mx-2 divide-y divide-charcoal/10">
            {recent.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/admin/posts/${p.id}`}
                  className="flex items-center gap-4 rounded-lg px-2 py-3.5 transition-colors hover:bg-charcoal/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-charcoal">{p.title || "Untitled"}</p>
                    <p className="mt-0.5 truncate text-[12.5px] text-charcoal/50">
                      /blog/{p.slug} · edited {formatDate(p.updated_at)}
                    </p>
                  </div>
                  <StatusBadge status={displayStatus(p.status, p.published_at, now)} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
