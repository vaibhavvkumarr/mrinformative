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

-- ---------- explore: community posts (same as explore.sql) ----------

create table if not exists public.posts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  username text not null default '',
  body text not null check (char_length(btrim(body)) between 1 and 280),
  likes int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists posts_created_at_idx on public.posts (created_at desc);
alter table public.posts enable row level security;

drop policy if exists "anyone can read posts" on public.posts;
drop policy if exists "signed-in users post as themselves" on public.posts;
drop policy if exists "authors delete their own posts" on public.posts;
create policy "anyone can read posts" on public.posts for select to anon, authenticated using (true);
create policy "signed-in users post as themselves" on public.posts for insert to authenticated with check (user_id = auth.uid());
create policy "authors delete their own posts" on public.posts for delete to authenticated using (user_id = auth.uid());

revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon, authenticated;
grant insert (body) on public.posts to authenticated;   -- visitors can only send the text; everything else is set below
grant delete on public.posts to authenticated;

-- Fill in the author from the signed-in account (so names can't be faked) and slow down spam
create or replace function public.set_post_author() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in to post'; end if;
  if exists (select 1 from public.posts where user_id = auth.uid() and created_at > now() - interval '20 seconds') then
    raise exception 'Please wait a few seconds before posting again';
  end if;
  new.user_id := auth.uid();
  new.body := btrim(new.body);
  new.likes := 0;
  new.created_at := now();
  select coalesce(nullif(u.raw_user_meta_data->>'username', ''), split_part(u.email, '@', 1))
    into new.username from auth.users u where u.id = auth.uid();
  return new;
end $$;
drop trigger if exists posts_set_author on public.posts;
create trigger posts_set_author before insert on public.posts
  for each row execute function public.set_post_author();

-- Likes: one per user per post; the count on posts updates by itself
create table if not exists public.post_likes (
  post_id bigint not null references public.posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
alter table public.post_likes enable row level security;
drop policy if exists "users see their own likes" on public.post_likes;
drop policy if exists "users like as themselves" on public.post_likes;
drop policy if exists "users remove their own likes" on public.post_likes;
create policy "users see their own likes" on public.post_likes for select to authenticated using (user_id = auth.uid());
create policy "users like as themselves" on public.post_likes for insert to authenticated with check (user_id = auth.uid());
create policy "users remove their own likes" on public.post_likes for delete to authenticated using (user_id = auth.uid());
revoke all on public.post_likes from anon, authenticated;
grant select, delete on public.post_likes to authenticated;
grant insert (post_id) on public.post_likes to authenticated;

create or replace function public.count_post_likes() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set likes = likes + 1 where id = new.post_id;
  else
    update public.posts set likes = greatest(likes - 1, 0) where id = old.post_id;
  end if;
  return null;
end $$;
drop trigger if exists post_likes_count on public.post_likes;
create trigger post_likes_count after insert or delete on public.post_likes
  for each row execute function public.count_post_likes();
