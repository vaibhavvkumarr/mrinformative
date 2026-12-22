-- Explore: community posts. Run once in Supabase: SQL Editor > New query > Run. Safe to run more than once.
-- Anyone can read posts. Only signed-in users can post, always as themselves, and can delete only their own posts.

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
