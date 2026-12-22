-- Mr Informative: everything in one go (setup, videos, stories, books, apps-jobs).
-- Supabase > SQL Editor > New query > paste all of this > Run. Safe to run more than once.

-- ---------- storage buckets (all public) ----------
insert into storage.buckets (id, name, public) values
  ('facts', 'facts', true),
  ('thumbnails', 'thumbnails', true),
  ('covers', 'covers', true),
  ('books', 'books', true)   -- FREE PDFs only
on conflict (id) do nothing;

drop policy if exists "anyone can list facts" on storage.objects;
create policy "anyone can list facts" on storage.objects
  for select to anon using (bucket_id = 'facts');

-- ---------- facts: like counts ----------
create table if not exists public.fact_likes (image text primary key, likes int not null default 0);
alter table public.fact_likes enable row level security;
drop policy if exists "anyone can read likes" on public.fact_likes;
create policy "anyone can read likes" on public.fact_likes for select to anon using (true);
grant select on public.fact_likes to anon;

-- The only way visitors can change a count: +1 for an image that exists
create or replace function public.like_fact(img text) returns int
language sql security definer set search_path = '' as $$
  insert into public.fact_likes (image, likes)
  select name, 1 from storage.objects where bucket_id = 'facts' and name = img
  on conflict (image) do update set likes = public.fact_likes.likes + 1
  returning likes;
$$;
grant execute on function public.like_fact(text) to anon;

-- ---------- videos ----------
create table if not exists public.videos (
  id bigint generated always as identity primary key,
  title text not null,
  link text not null check (link like 'https://%'),
  is_short boolean not null default false,  -- true = 9:16 row (YouTube /shorts/ links go there anyway)
  thumbnail text,  -- file name in the "thumbnails" bucket; empty = use the YouTube thumbnail
  created_at timestamptz not null default now()
);
alter table public.videos enable row level security;
drop policy if exists "anyone can read videos" on public.videos;
create policy "anyone can read videos" on public.videos for select to anon using (true);
grant select on public.videos to anon;

-- ---------- exclusive stories (public table: never put the paid video link here) ----------
create table if not exists public.stories (
  id bigint generated always as identity primary key,
  title text not null,
  about text not null,
  payment_link text,   -- this story's Razorpay link
  cover text,          -- optional file name in the "covers" bucket
  created_at timestamptz not null default now()
);
alter table public.stories enable row level security;
drop policy if exists "anyone can read stories" on public.stories;
create policy "anyone can read stories" on public.stories for select to anon using (true);
grant select on public.stories to anon;

-- ---------- books ----------
create table if not exists public.books (
  id bigint generated always as identity primary key,
  title text not null,
  about text not null,
  cover text,          -- image file name in the "covers" bucket
  pdf text,            -- free book: PDF file name in the "books" bucket
  payment_link text,   -- paid book: its Razorpay link (leave pdf empty)
  created_at timestamptz not null default now()
);
alter table public.books enable row level security;
drop policy if exists "anyone can read books" on public.books;
create policy "anyone can read books" on public.books for select to anon using (true);
grant select on public.books to anon;

-- ---------- apps and jobs ----------
create table if not exists public.apps (
  id bigint generated always as identity primary key,
  title text not null,
  about text not null,
  image text,   -- file name in the "covers" bucket
  link text,    -- where "Get app" goes (https://...)
  created_at timestamptz not null default now()
);
create table if not exists public.jobs (
  id bigint generated always as identity primary key,
  title text not null,
  about text not null,   -- job description
  image text,            -- file name in the "covers" bucket
  form_link text,        -- Google Form link
  created_at timestamptz not null default now()
);
alter table public.apps enable row level security;
alter table public.jobs enable row level security;
drop policy if exists "anyone can read apps" on public.apps;
drop policy if exists "anyone can read jobs" on public.jobs;
create policy "anyone can read apps" on public.apps for select to anon using (true);
create policy "anyone can read jobs" on public.jobs for select to anon using (true);
grant select on public.apps, public.jobs to anon;
