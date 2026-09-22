import type { Metadata } from "next";
import Link from "next/link";
import { ArrowSquareOut, PencilSimple, Plus } from "@phosphor-icons/react/dist/ssr";
import { DeletePostButton } from "@/components/admin/DeletePostButton";
import { PostsToolbar } from "@/components/admin/PostsToolbar";
import { PageHeader, StatusBadge, buttonClass, formatDate } from "@/components/admin/ui";
import { listAdminPosts, type PostFilter } from "@/lib/cms/admin/queries";
import { displayStatus } from "@/lib/cms/admin/shared";

export const metadata: Metadata = { title: "Posts" };

const FILTERS: PostFilter[] = ["all", "published", "scheduled", "draft"];

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status = FILTERS.find((f) => f === params.status) ?? "all";
  const { posts, error, now } = await listAdminPosts({ q, status });
  const filtered = Boolean(q) || status !== "all";

  return (
    <>
      <PageHeader
        eyebrow="Journal"
        title="Posts"
        description="Every draft, scheduled and published post."
        actions={
          <Link href="/admin/posts/new" className={buttonClass.primary}>
            <Plus size={16} weight="bold" />
            New post
          </Link>
        }
      />

      <PostsToolbar key={`${q}|${status}`} q={q} status={status} />

      {error && (
        <p role="alert" className="mb-5 rounded-lg border border-red-800/20 bg-red-50 px-4 py-3 text-[13.5px] text-red-900">
          Couldn&apos;t load posts: {error}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-charcoal/10 bg-[#fbf9f5]">
        {posts.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-serif text-xl">{filtered ? "No matching posts" : "No posts yet"}</p>
            <p className="mt-2 text-[14px] text-charcoal/55">
              {filtered ? "Try a different search or filter." : "Start with a new post."}
            </p>
            {filtered ? (
              <Link href="/admin/posts" className={`${buttonClass.secondary} mt-5`}>
                Clear filters
              </Link>
            ) : (
              <Link href="/admin/posts/new" className={`${buttonClass.secondary} mt-5`}>
                New post
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[14px]">
              <caption className="sr-only">Posts</caption>
              <thead>
                <tr className="border-b border-charcoal/10 text-[11px] font-semibold uppercase tracking-[0.12em] text-charcoal/50">
                  <th scope="col" className="px-5 py-3.5 font-semibold">Title</th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">Publish date</th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">Updated</th>
                  <th scope="col" className="px-4 py-3.5 text-right font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/[0.08]">
                {posts.map((p) => {
                  const state = displayStatus(p.status, p.published_at, now);
                  return (
                    <tr key={p.id} className="transition-colors hover:bg-charcoal/[0.025]">
                      <td className="max-w-[22rem] px-5 py-4">
                        <Link
                          href={`/admin/posts/${p.id}`}
                          className="block truncate font-medium text-charcoal hover:text-terracotta focus-visible:outline-none focus-visible:underline"
                        >
                          {p.title || "Untitled"}
                        </Link>
                        <p className="mt-0.5 truncate text-[12.5px] text-charcoal/45">/blog/{p.slug}</p>
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={state} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-charcoal/65">
                        {p.status === "published" ? formatDate(p.published_at) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-charcoal/65">{formatDate(p.updated_at)}</td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {state === "published" && (
                            <a
                              href={`/blog/${p.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`View “${p.title}” live (opens in a new tab)`}
                              title="View live"
                              className="rounded-full p-2 text-charcoal/55 transition-colors hover:bg-charcoal/5 hover:text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                            >
                              <ArrowSquareOut size={17} />
                            </a>
                          )}
                          <Link
                            href={`/admin/posts/${p.id}`}
                            aria-label={`Edit “${p.title}”`}
                            title="Edit"
                            className="rounded-full p-2 text-charcoal/55 transition-colors hover:bg-charcoal/5 hover:text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                          >
                            <PencilSimple size={17} />
                          </Link>
                          <DeletePostButton id={p.id} title={p.title} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {posts.length > 0 && (
        <p className="mt-3 text-[12.5px] text-charcoal/45">
          {posts.length} post{posts.length === 1 ? "" : "s"}
        </p>
      )}
    </>
  );
}
