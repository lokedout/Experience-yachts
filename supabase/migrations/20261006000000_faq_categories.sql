-- FAQ entries get a category (groups questions on the FAQ page) and a
-- featured flag (the highlighted "Top questions" block).
alter table public.faq_entries
  add column if not exists category text not null default 'general',
  add column if not exists featured boolean not null default false;
