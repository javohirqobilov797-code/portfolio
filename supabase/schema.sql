-- =============================================================================
-- JAVOHIR QOBILOV PORTFOLIO — SUPABASE POSTGRESQL SCHEMA & RLS POLICIES
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Admin Users Allowlist (RBAC Truth Source)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'admin' check (role in ('admin', 'super_admin')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

create policy "Admins can view admin roster"
  on public.admin_users for select
  to authenticated
  using (public.is_admin());

-- 2. Portfolio CMS Document (profile, hero, theme, sections, animations, texts, seo, site_settings)
create table if not exists public.portfolio_cms (
  id text primary key default 'main',
  profile jsonb not null default '{}'::jsonb,
  hero jsonb not null default '{}'::jsonb,
  contact_info jsonb not null default '{}'::jsonb,
  theme jsonb not null default '{}'::jsonb,
  sections jsonb not null default '[]'::jsonb,
  animations jsonb not null default '{}'::jsonb,
  texts jsonb not null default '{}'::jsonb,
  seo jsonb not null default '{}'::jsonb,
  site_settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

alter table public.portfolio_cms enable row level security;

create policy "Public can read portfolio CMS"
  on public.portfolio_cms for select
  to anon, authenticated
  using (true);

create policy "Only admins can insert or update portfolio CMS"
  on public.portfolio_cms for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Skills & Technologies
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  level integer not null check (level >= 0 and level <= 100),
  icon text not null default 'Code2',
  description_uz text not null default '',
  description_en text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.skills enable row level security;

create policy "Public can read skills"
  on public.skills for select
  to anon, authenticated
  using (true);

create policy "Only admins can mutate skills"
  on public.skills for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 4. Projects & Portfolio Gallery
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title_uz text not null,
  title_en text not null,
  description_uz text not null,
  description_en text not null,
  category text not null,
  tech_stack text[] not null default '{}',
  image_url text not null,
  gallery_images text[] not null default '{}',
  live_url text not null default '',
  github_url text not null default '',
  featured boolean not null default false,
  year text not null default '2026',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;

create policy "Public can read projects"
  on public.projects for select
  to anon, authenticated
  using (true);

create policy "Only admins can mutate projects"
  on public.projects for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 5. Experience, Education & Achievements
create table if not exists public.experience_items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('experience', 'education')),
  role_uz text not null,
  role_en text not null,
  organization text not null,
  period text not null,
  location text not null default '',
  description_uz text not null default '',
  description_en text not null default '',
  sort_order integer not null default 0
);

alter table public.experience_items enable row level security;

create policy "Public can read experience items"
  on public.experience_items for select
  to anon, authenticated
  using (true);

create policy "Only admins can mutate experience items"
  on public.experience_items for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title_uz text not null,
  title_en text not null,
  issuer text not null,
  year text not null,
  description_uz text not null default '',
  description_en text not null default '',
  sort_order integer not null default 0
);

alter table public.achievements enable row level security;

create policy "Public can read achievements"
  on public.achievements for select
  to anon, authenticated
  using (true);

create policy "Only admins can mutate achievements"
  on public.achievements for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 6. Contact Form Submissions (Private — Admins Only Read/Update/Delete)
create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 160),
  phone text not null default '',
  subject text not null default '',
  message text not null check (char_length(message) between 5 and 4000),
  status text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  telegram_sent boolean not null default false,
  telegram_error text,
  ip_hash text,
  created_at timestamptz not null default now()
);

alter table public.contact_submissions enable row level security;

-- Public contact submissions go through the Netlify Function using Service Role + rate limiting,
-- OR allow controlled anon inserts with strict field limits:
create policy "Anyone can submit contact inquiry"
  on public.contact_submissions for insert
  to anon, authenticated
  with check (
    status = 'unread'
    and telegram_sent = false
    and char_length(name) between 2 and 120
    and char_length(message) between 5 and 4000
  );

create policy "Only admins can read contact submissions"
  on public.contact_submissions for select
  to authenticated
  using (public.is_admin());

create policy "Only admins can update contact submissions"
  on public.contact_submissions for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Only admins can delete contact submissions"
  on public.contact_submissions for delete
  to authenticated
  using (public.is_admin());

-- 7. Telegram Bot Settings (Strictly Admin-Only, Never Exposed Publicly)
create table if not exists public.telegram_settings (
  id text primary key default 'main',
  chat_id text not null default '',
  connected boolean not null default false,
  notify_on_contact boolean not null default true,
  notify_on_booking boolean not null default true,
  last_tested_at timestamptz,
  last_test_success boolean
);

alter table public.telegram_settings enable row level security;

create policy "Only admins can read or manage telegram settings"
  on public.telegram_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 8. Storage Bucket for Profile & Project Images
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

create policy "Public read access to portfolio media"
  on storage.objects for select
  to public
  using (bucket_id = 'portfolio-media');

create policy "Only admins can upload portfolio media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio-media' and public.is_admin());

create policy "Only admins can update or delete portfolio media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_admin());
