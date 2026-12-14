-- Run once in Supabase: SQL Editor > New query > Run
-- The "books" bucket is public: upload FREE PDFs only.
insert into storage.buckets (id, name, public) values ('books', 'books', true), ('covers', 'covers', true)
on conflict (id) do nothing;

create table public.books (
  id bigint generated always as identity primary key,
  title text not null,
  about text not null,
  cover text,          -- image file name in the "covers" bucket
  pdf text,            -- free book: PDF file name in the "books" bucket
  payment_link text,   -- paid book: its Razorpay link (leave pdf empty)
  created_at timestamptz not null default now()
);
alter table public.books enable row level security;
create policy "anyone can read books" on public.books for select to anon using (true);
grant select on public.books to anon;
