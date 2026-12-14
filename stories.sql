-- Run once in Supabase: SQL Editor > New query > Run
-- Everything in this table is public. Never put the paid video link here.
insert into storage.buckets (id, name, public) values ('covers', 'covers', true)
on conflict (id) do nothing;

create table public.stories (
  id bigint generated always as identity primary key,
  title text not null,
  about text not null,
  payment_link text,   -- this story's Razorpay link
  cover text,          -- optional file name in the "covers" bucket
  created_at timestamptz not null default now()
);
alter table public.stories enable row level security;
create policy "anyone can read stories" on public.stories for select to anon using (true);
grant select on public.stories to anon;
