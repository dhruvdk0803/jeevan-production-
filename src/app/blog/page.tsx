import Link from "next/link";
import Image from "next/image";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPublishedPosts } from "@/lib/cms/queries";
import { pageMetadata, absoluteUrl } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const revalidate = 300;

export async function generateMetadata() {
  return pageMetadata("/blog", {
    title: "Journal",
    description:
      "Notes on media, marketing, and events from the Jeevan Productions team: behind the scenes, industry perspective, and stories from San Diego, Los Angeles, and Kansas City.",
  });
}

function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag } = await searchParams;
  const posts = await getPublishedPosts(tag ? { tag } : {});

  const allTags = Array.from(new Set(posts.flatMap((p) => p.tags))).sort();
  const [featured, ...rest] = posts;

  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Jeevan Productions Journal",
    url: absoluteUrl("/blog"),
    blogPost: posts.slice(0, 20).map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: absoluteUrl(`/blog/${p.slug}`),
      datePublished: p.published_at,
    })),
  };

  return (
    <>
      <JsonLd data={blogJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Journal", path: "/blog" },
        ])}
      />
      <Nav />
      <main className="flex-1 bg-bone-white">
        <section className="mx-auto max-w-7xl px-6 pb-16 pt-36 lg:px-10 lg:pt-44">
          <SplitReveal
            as="h1"
            className="max-w-3xl font-serif text-5xl leading-[1.06] text-charcoal sm:text-7xl"
          >
            The Journal.
          </SplitReveal>
          <Reveal delay={0.2}>
            <p className="mt-8 max-w-lg text-[15px] leading-relaxed text-charcoal/70">
              Notes on media, marketing, and events, from behind the scenes
              of the work we love making.
            </p>
          </Reveal>

          {allTags.length > 0 && (
            <Reveal delay={0.25} className="mt-10 flex flex-wrap gap-2.5">
              <Link
                href="/blog"
                className={`rounded-full border px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.1em] transition-colors ${
                  !tag
                    ? "border-terracotta bg-terracotta text-bone-white"
                    : "border-charcoal/15 text-charcoal/60 hover:border-terracotta hover:text-terracotta"
                }`}
              >
                All
              </Link>
              {allTags.map((t) => (
                <Link
                  key={t}
                  href={`/blog?tag=${encodeURIComponent(t)}`}
                  className={`rounded-full border px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.1em] transition-colors ${
                    tag === t
                      ? "border-terracotta bg-terracotta text-bone-white"
                      : "border-charcoal/15 text-charcoal/60 hover:border-terracotta hover:text-terracotta"
                  }`}
                >
                  {t}
                </Link>
              ))}
            </Reveal>
          )}
        </section>

        {posts.length === 0 ? (
          <section className="border-t border-charcoal/10 py-28 lg:py-40">
            <div className="mx-auto max-w-2xl px-6 text-center lg:px-10">
              <Reveal>
                <p className="font-serif text-sm italic text-terracotta">
                  Coming soon
                </p>
                <h2 className="mt-3 font-serif text-4xl leading-tight text-charcoal sm:text-5xl">
                  Stories are on their way.
                </h2>
                <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-charcoal/65">
                  We&apos;re writing up what happens behind the scenes at
                  Jeevan Productions. Check back soon, or come say hello in
                  the meantime.
                </p>
                <Link
                  href="/contact"
                  className="group mt-10 inline-flex items-center gap-2 border-b border-terracotta pb-1 text-[13px] font-medium uppercase tracking-[0.14em] text-charcoal transition-colors hover:text-terracotta"
                >
                  Come say hello
                  <span className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </Reveal>
            </div>
          </section>
        ) : (
          <section className="border-t border-charcoal/10 py-16 lg:py-24">
            <div className="mx-auto max-w-7xl px-6 lg:px-10">
              {featured && (
                <Reveal>
                  <Link href={`/blog/${featured.slug}`} className="group grid gap-8 lg:grid-cols-2 lg:gap-14">
                    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-charcoal/5">
                      {featured.cover_image_url ? (
                        <Image
                          src={featured.cover_image_url}
                          alt={featured.cover_image_alt || featured.title}
                          fill
                          priority
                          sizes="(min-width: 1024px) 50vw, 100vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-serif text-2xl italic text-charcoal/20">
                          Jeevan Productions
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col justify-center">
                      {featured.tags.length > 0 && (
                        <span className="text-[12px] font-medium uppercase tracking-[0.14em] text-terracotta">
                          {featured.tags[0]}
                        </span>
                      )}
                      <h2 className="mt-4 font-serif text-3xl leading-tight text-charcoal transition-colors group-hover:text-terracotta sm:text-4xl lg:text-5xl">
                        {featured.title}
                      </h2>
                      <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-charcoal/65">
                        {featured.excerpt}
                      </p>
                      <div className="mt-6 flex items-center gap-3 text-[12.5px] uppercase tracking-[0.08em] text-charcoal/45">
                        <time dateTime={featured.published_at ?? undefined}>
                          {formatDate(featured.published_at)}
                        </time>
                        <span aria-hidden>&middot;</span>
                        <span>{featured.reading_minutes} min read</span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              )}

              {rest.length > 0 && (
                <Reveal
                  stagger={0.08}
                  className="mt-20 grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {rest.map((post) => (
                    <Link key={post.slug} href={`/blog/${post.slug}`} className="group flex flex-col">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-charcoal/5">
                        {post.cover_image_url ? (
                          <Image
                            src={post.cover_image_url}
                            alt={post.cover_image_alt || post.title}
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
                      {post.tags.length > 0 && (
                        <span className="mt-5 text-[11.5px] font-medium uppercase tracking-[0.14em] text-terracotta">
                          {post.tags[0]}
                        </span>
                      )}
                      <h3 className="mt-2 font-serif text-2xl leading-snug text-charcoal transition-colors group-hover:text-terracotta">
                        {post.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-charcoal/60">
                        {post.excerpt}
                      </p>
                      <div className="mt-4 flex items-center gap-3 text-[11.5px] uppercase tracking-[0.08em] text-charcoal/40">
                        <time dateTime={post.published_at ?? undefined}>
                          {formatDate(post.published_at)}
                        </time>
                        <span aria-hidden>&middot;</span>
                        <span>{post.reading_minutes} min read</span>
                      </div>
                    </Link>
                  ))}
                </Reveal>
              )}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
