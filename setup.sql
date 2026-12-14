-- Run once in Supabase: SQL Editor > New query > Run
insert into storage.buckets (id, name, public) values ('facts', 'facts', true)
on conflict (id) do nothing;

create policy "anyone can list facts" on storage.objects
  for select to anon using (bucket_id = 'facts');

create table public.fact_likes (image text primary key, likes int not null default 0);
alter table public.fact_likes enable row level security;
create policy "anyone can read likes" on public.fact_likes for select to anon using (true);
grant select on public.fact_likes to anon;

-- The only way visitors can change a count: +1 for an image that exists
create function public.like_fact(img text) returns int
language sql security definer set search_path = '' as $$
  insert into public.fact_likes (image, likes)
  select name, 1 from storage.objects where bucket_id = 'facts' and name = img
  on conflict (image) do update set likes = public.fact_likes.likes + 1
  returning likes;
$$;
grant execute on function public.like_fact(text) to anon;
