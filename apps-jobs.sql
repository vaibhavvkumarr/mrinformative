-- Run once in Supabase: SQL Editor > New query > Run
insert into storage.buckets (id, name, public) values ('covers', 'covers', true)
on conflict (id) do nothing;

create table public.apps (
  id bigint generated always as identity primary key,
  title text not null,
  about text not null,
  image text,   -- file name in the "covers" bucket
  link text,    -- where "Get app" goes (https://...)
  created_at timestamptz not null default now()
);
create table public.jobs (
  id bigint generated always as identity primary key,
  title text not null,
  about text not null,   -- job description
  image text,            -- file name in the "covers" bucket
  form_link text,        -- Google Form link
  created_at timestamptz not null default now()
);
alter table public.apps enable row level security;
alter table public.jobs enable row level security;
create policy "anyone can read apps" on public.apps for select to anon using (true);
create policy "anyone can read jobs" on public.jobs for select to anon using (true);
grant select on public.apps, public.jobs to anon;
