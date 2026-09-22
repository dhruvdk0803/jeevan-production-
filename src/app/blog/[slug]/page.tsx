import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getPostBySlug,
  getPublishedPosts,
  getPublishedSlugs,
  getSiteSettings,
} from "@/lib/cms/queries";
import { sanitizePostHtml } from "@/lib/cms/sanitize";
import { absoluteUrl } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await getPublishedSlugs();
  return slugs.map(({ slug }) => ({ slug }));
}

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};

  const title = post.seo_title || post.title;
  const description = post.seo_description || post.excerpt;
  const url = post.canonical_url || absoluteUrl(`/blog/${post.slug}`);
  const image = post.og_image_url || post.cover_image_url || absoluteUrl(`/blog/${post.slug}/opengraph-image`);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: post.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "article",
      url,
      title,
      description,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      authors: [post.author_name],
      tags: post.tags,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const [settings, related] = await Promise.all([
    getSiteSettings(),
    getPublishedPosts({ tag: post.tags[0], limit: 4 }),
  ]);

  const moreStories = (
    related.length > 1
      ? related.filter((p) => p.slug !== post.slug)
      : await getPublishedPosts({ limit: 4 })
  )
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  const html = sanitizePostHtml(post.content_html);
  const url = post.canonical_url || absoluteUrl(`/blog/${post.slug}`);
  const image = post.og_image_url || post.cover_image_url || absoluteUrl(`/blog/${post.slug}/opengraph-image`);

  const postJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seo_description || post.excerpt,
    image,
    datePublished: post.published_at,
    dateModified: post.updated_at,
    author: {
      "@type": "Person",
      name: post.author_name,
    },
    publisher: {
      "@type": "Organization",
      name: settings.site_name,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/icon.svg"),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    keywords: post.tags.join(", "),
  };

  return (
    <>
      <JsonLd data={postJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Journal", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />
      <Nav />
      <main className="flex-1 bg-bone-white">
        <article>
          <header className="mx-auto max-w-3xl px-6 pb-10 pt-36 lg:px-10 lg:pt-44">
            <Reveal>
              {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((t) => (
                    <Link
                      key={t}
                      href={`/blog?tag=${encodeURIComponent(t)}`}
                      className="rounded-full border border-charcoal/15 px-3.5 py-1 text-[11.5px] font-medium uppercase tracking-[0.1em] text-charcoal/60 transition-colors hover:border-terracotta hover:text-terracotta"
                    >
                      {t}
                    </Link>
                  ))}
                </div>
              )}
              <h1 className="mt-6 font-serif text-4xl leading-[1.1] text-charcoal sm:text-5xl lg:text-6xl">
                {post.title}
              </h1>
              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] uppercase tracking-[0.08em] text-charcoal/50">
                <span>{post.author_name}</span>
                <span aria-hidden>&middot;</span>
                <time dateTime={post.published_at ?? undefined}>
                  {formatDate(post.published_at)}
                </time>
                <span aria-hidden>&middot;</span>
                <span>{post.reading_minutes} min read</span>
              </div>
            </Reveal>
          </header>

          {post.cover_image_url && (
            <Reveal className="mx-auto max-w-5xl px-6 lg:px-10">
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-charcoal/5">
                <Image
                  src={post.cover_image_url}
                  alt={post.cover_image_alt || post.title}
                  fill
                  priority
                  sizes="(min-width: 1024px) 960px, 100vw"
                  className="object-cover"
                />
              </div>
            </Reveal>
          )}

          <Reveal className="mx-auto max-w-3xl px-6 py-14 lg:px-10">
            <div
              className="prose-jeevan"
              // Body HTML is sanitized server-side via sanitizePostHtml before render.
              dangerouslySetInnerHTML={{ __html: html }}
            />

            <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-charcoal/10 pt-8">
              <span className="text-[12px] font-medium uppercase tracking-[0.14em] text-charcoal/40">
                Share
              </span>
              <div className="flex items-center gap-4 text-[12.5px] font-medium uppercase tracking-[0.1em] text-charcoal/60">
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-terracotta"
                >
                  X
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-terracotta"
                >
                  LinkedIn
                </a>
                <a
                  href={`mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent(url)}`}
                  className="transition-colors hover:text-terracotta"
                >
                  Email
                </a>
              </div>
            </div>
          </Reveal>
        </article>

        {moreStories.length > 0 && (
          <section className="border-t border-charcoal/10 py-20 lg:py-28">
            <div className="mx-auto max-w-7xl px-6 lg:px-10">
              <Reveal>
                <h2 className="font-serif text-3xl leading-tight text-charcoal sm:text-4xl">
                  More <em className="text-terracotta">stories.</em>
                </h2>
              </Reveal>
              <Reveal
                stagger={0.08}
                className="mt-12 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
              >
                {moreStories.map((p) => (
                  <Link key={p.slug} href={`/blog/${p.slug}`} className="group flex flex-col">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-charcoal/5">
                      {p.cover_image_url ? (
                        <Image
                          src={p.cover_image_url}
                          alt={p.cover_image_alt || p.title}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-serif text-lg italic text-charcoal/20">
                          Jeevan Productions
                        </div>
                      )}
                    </div>
                    <h3 className="mt-5 font-serif text-xl leading-snug text-charcoal transition-colors group-hover:text-terracotta">
                      {p.title}
                    </h3>
                  </Link>
                ))}
              </Reveal>
            </div>
          </section>
        )}

        <section className="border-t border-charcoal/10 py-16">
          <div className="mx-auto max-w-7xl px-6 text-center lg:px-10">
            <Link
              href="/blog"
              className="group inline-flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.14em] text-charcoal transition-colors hover:text-terracotta"
            >
              <span className="inline-block transition-transform duration-300 ease-out group-hover:-translate-x-1">
                ←
              </span>
              Back to the Journal
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
