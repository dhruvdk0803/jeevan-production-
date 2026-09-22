-- Jeevan Productions CMS schema
-- Run this in the Supabase SQL editor (or `supabase db push`).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Admins: only users listed here can write to the CMS.
-- After creating a user in Supabase Auth, run:
--   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Posts
-- ---------------------------------------------------------------------------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null,
  excerpt text not null default '',
  content_html text not null default '',
  cover_image_url text,
  cover_image_alt text not null default '',
  author_name text not null default 'Jeevan Productions',
  tags text[] not null default '{}',
  reading_minutes integer not null default 1,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  -- SEO
  seo_title text not null default '',
  seo_description text not null default '',
  focus_keyword text not null default '',
  og_image_url text,
  canonical_url text,
  noindex boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_published_idx
  on public.posts (status, published_at desc);

-- ---------------------------------------------------------------------------
-- Per-page SEO overrides for static routes ("/", "/about", "/blog", ...)
-- ---------------------------------------------------------------------------
create table if not exists public.page_seo (
  path text primary key check (path ~ '^/'),
  title text not null default '',
  description text not null default '',
  og_image_url text,
  noindex boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Site-wide settings (single row, id = 1)
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  site_name text not null default 'Jeevan Productions',
  default_title text not null default 'Jeevan Productions | Media, Marketing & Events | San Diego, LA, Kansas City',
  default_description text not null default 'Jeevan Productions is a creative house for media, marketing, and events in San Diego, Los Angeles, and Kansas City.',
  default_og_image_url text,
  keywords text[] not null default '{}',
  twitter_handle text not null default '',
  instagram_url text not null default '',
  linkedin_url text not null default '',
  contact_email text not null default '',
  contact_phone text not null default '',
  google_site_verification text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before update on public.posts
  for each row execute function public.touch_updated_at();

drop trigger if exists page_seo_touch on public.page_seo;
create trigger page_seo_touch before update on public.page_seo
  for each row execute function public.touch_updated_at();

drop trigger if exists site_settings_touch on public.site_settings;
create trigger site_settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.admins enable row level security;
alter table public.posts enable row level security;
alter table public.page_seo enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins
  for select using (user_id = auth.uid());

drop policy if exists "public reads published posts" on public.posts;
create policy "public reads published posts" on public.posts
  for select using (status = 'published' and published_at <= now());

drop policy if exists "admins manage posts" on public.posts;
create policy "admins manage posts" on public.posts
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public reads page seo" on public.page_seo;
create policy "public reads page seo" on public.page_seo
  for select using (true);

drop policy if exists "admins manage page seo" on public.page_seo;
create policy "admins manage page seo" on public.page_seo
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public reads settings" on public.site_settings;
create policy "public reads settings" on public.site_settings
  for select using (true);

drop policy if exists "admins manage settings" on public.site_settings;
create policy "admins manage settings" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage bucket for blog media (public read, admin write)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "public reads media" on storage.objects;
create policy "public reads media" on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists "admins write media" on storage.objects;
create policy "admins write media" on storage.objects
  for insert with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "admins update media" on storage.objects;
create policy "admins update media" on storage.objects
  for update using (bucket_id = 'media' and public.is_admin());

drop policy if exists "admins delete media" on storage.objects;
create policy "admins delete media" on storage.objects
  for delete using (bucket_id = 'media' and public.is_admin());
