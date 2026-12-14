-- Run once in Supabase: SQL Editor > New query > Run
insert into storage.buckets (id, name, public) values ('thumbnails', 'thumbnails', true)
on conflict (id) do nothing;

create table public.videos (
  id bigint generated always as identity primary key,
  title text not null,
  link text not null check (link like 'https://%'),
  is_short boolean not null default false,  -- true = 9:16 row (YouTube /shorts/ links go there anyway)
  thumbnail text,  -- file name in the "thumbnails" bucket; empty = use the YouTube thumbnail
  created_at timestamptz not null default now()
);
alter table public.videos enable row level security;
create policy "anyone can read videos" on public.videos for select to anon using (true);
grant select on public.videos to anon;
