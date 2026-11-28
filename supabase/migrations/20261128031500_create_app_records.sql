-- Bahamas Search: durable store for submissions, reviews, reports, approved
-- listings, overrides, owners, search logs and click events.
-- Server-only: accessed with the project's secret key from Netlify functions.
create table public.app_records (
  collection text not null check (collection in ('submissions','reviews','reports','searches','listings','overrides','users','events')),
  id text not null,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);

comment on table public.app_records is 'Bahamas Search app data. Server-only (secret key); not exposed to anon/authenticated.';

create index app_records_collection_created_idx on public.app_records (collection, created_at);

alter table public.app_records enable row level security;
-- No policies on purpose: the public roles get no rows. The secret key bypasses RLS.
revoke all on table public.app_records from anon, authenticated;
grant select, insert, update, delete on table public.app_records to service_role;
