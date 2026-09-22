export type PostStatus = "draft" | "published";

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content_html: string;
  cover_image_url: string | null;
  cover_image_alt: string;
  author_name: string;
  tags: string[];
  reading_minutes: number;
  status: PostStatus;
  published_at: string | null;
  seo_title: string;
  seo_description: string;
  focus_keyword: string;
  og_image_url: string | null;
  canonical_url: string | null;
  noindex: boolean;
  created_at: string;
  updated_at: string;
};

/** Lightweight row for listings (no body). */
export type PostSummary = Pick<
  Post,
  | "id"
  | "slug"
  | "title"
  | "excerpt"
  | "cover_image_url"
  | "cover_image_alt"
  | "author_name"
  | "tags"
  | "reading_minutes"
  | "published_at"
  | "updated_at"
>;

export type PageSeo = {
  path: string;
  title: string;
  description: string;
  og_image_url: string | null;
  noindex: boolean;
  updated_at: string;
};

export type SiteSettings = {
  id: 1;
  site_name: string;
  default_title: string;
  default_description: string;
  default_og_image_url: string | null;
  keywords: string[];
  twitter_handle: string;
  instagram_url: string;
  linkedin_url: string;
  contact_email: string;
  contact_phone: string;
  google_site_verification: string;
  updated_at: string;
};
