-- Bahamas Search: PostgreSQL schema (Supabase-compatible).
-- Mirrors src/lib/types.ts. Run with: supabase db push, or psql -f supabase/schema.sql
-- The app runs without this (JSON-file store). Point src/lib/repository.ts and
-- src/lib/store.ts at these tables to go to production.

create extension if not exists pg_trgm;      -- fuzzy matching fallback
create extension if not exists unaccent;
create extension if not exists vector;       -- optional: semantic search embeddings

-- ── Reference data ──────────────────────────────────────────────────────────
create table islands (
  id text primary key,
  name text not null,
  short_name text not null,
  aliases text[] not null default '{}',
  intro text, character text, getting_there text, getting_around text,
  airports text[] not null default '{}',
  neighbours text[] not null default '{}',
  lat double precision not null, lng double precision not null
);

create table settlements (
  id bigserial primary key,
  island_id text not null references islands(id),
  name text not null,
  aliases text[] not null default '{}',
  lat double precision not null, lng double precision not null,
  unique (island_id, name)
);

create table categories (
  id text primary key,
  name text not null,
  plural text not null,
  grp text not null,
  synonyms text[] not null default '{}',
  intents text[] not null default '{}',
  related text[] not null default '{}',
  audience_visitor real not null default 0.5,
  audience_local real not null default 0.5
);

-- ── Listings ────────────────────────────────────────────────────────────────
create type listing_kind as enum ('business', 'place', 'service');
create type verification as enum ('verified', 'public', 'community', 'sample');
create type listing_tier as enum ('free', 'featured', 'premium');

create table listings (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  kind listing_kind not null default 'business',
  name text not null,
  alt_names text[] not null default '{}',
  category_id text not null references categories(id),
  subcategories text[] not null default '{}',
  description text not null,
  long_description text,
  services text[] not null default '{}',
  tags text[] not null default '{}',
  amenities text[] not null default '{}',
  serves_islands text[] not null default '{}',     -- for businesses with no storefront
  mobile boolean not null default false,
  phone text, email text, website text,
  social jsonb not null default '{}',
  hours jsonb,                                      -- {"1":{"open":"08:00","close":"17:00"},…}
  hours_verified boolean not null default false,    -- only verified hours power "open now"
  price_level smallint check (price_level between 1 and 4),
  verification verification not null default 'community',
  rating real, review_count int not null default 0,
  tier listing_tier not null default 'free',        -- NEVER read by organic ranking
  offer text,
  source text,                                      -- provenance of the record
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  search_doc tsvector,
  embedding vector(1024)                            -- optional semantic search
);

create table listing_locations (                    -- branches / multiple locations
  id bigserial primary key,
  listing_id text not null references listings(id) on delete cascade,
  label text,
  island_id text not null references islands(id),
  settlement text not null,
  address text,
  lat double precision not null, lng double precision not null
);
create index on listing_locations (island_id);
create index on listing_locations (listing_id);

create table listing_photos (
  id bigserial primary key,
  listing_id text not null references listings(id) on delete cascade,
  url text not null, alt text, credit text, position int not null default 0,
  status text not null default 'pending'            -- moderated
);

create table listing_owners (
  listing_id text references listings(id) on delete cascade,
  user_id uuid not null,                            -- auth.users(id) on Supabase
  role text not null default 'owner',
  primary key (listing_id, user_id)
);

-- Full-text search fallback (Postgres-only deployments).
create or replace function listings_search_doc() returns trigger language plpgsql as $$
begin
  new.search_doc :=
    setweight(to_tsvector('simple', unaccent(coalesce(new.name,'') || ' ' || array_to_string(new.alt_names,' '))), 'A') ||
    setweight(to_tsvector('english', unaccent(array_to_string(new.services,' ') || ' ' || array_to_string(new.tags,' '))), 'B') ||
    setweight(to_tsvector('english', unaccent(coalesce(new.description,''))), 'C');
  return new;
end $$;
create trigger listings_search_doc before insert or update on listings for each row execute function listings_search_doc();
create index listings_search_idx on listings using gin (search_doc);
create index listings_name_trgm on listings using gin (name gin_trgm_ops);
create index listings_category on listings (category_id);
create index listings_updated on listings (updated_at);

-- ── Community & moderation ─────────────────────────────────────────────────
create table submissions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('new','claim','edit')),
  listing_id text references listings(id),
  payload jsonb not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  note text,
  reviewed_by uuid, reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  listing_id text not null references listings(id) on delete cascade,
  user_id uuid not null,
  author text not null,
  rating smallint not null check (rating between 1 and 5),
  title text, body text not null,
  visited_on date,
  verified_visit boolean not null default false,
  flagged boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  unique (listing_id, user_id)                      -- one review per member per business
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  listing_id text not null references listings(id) on delete cascade,
  reason text not null check (reason in ('closed','contact','hours','location','duplicate','other')),
  details text,
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  created_at timestamptz not null default now()
);

-- ── Analytics ───────────────────────────────────────────────────────────────
create table search_log (
  id bigserial primary key,
  q text not null, normalized text not null, corrected text,
  island_id text, category_id text, categories text[] not null default '{}',
  layer text not null,                              -- exact | fuzzy | semantic | related | info | none
  total int not null,
  audience text,
  shown_ids text[] not null default '{}',           -- impressions
  sponsored_ids text[] not null default '{}',
  at timestamptz not null default now()
);
create index on search_log (at);
create index on search_log (total) where total < 3;  -- weak & empty searches

create table listing_events (
  id bigserial primary key,
  listing_id text not null references listings(id) on delete cascade,
  kind text not null check (kind in ('view','call','website','directions')),
  at timestamptz not null default now()
);
create index on listing_events (listing_id, at);

-- ── Row-level security (Supabase) ───────────────────────────────────────────
alter table listings enable row level security;
create policy "listings are public" on listings for select using (true);
alter table reviews enable row level security;
create policy "approved reviews are public" on reviews for select using (status = 'approved');
create policy "members insert own reviews" on reviews for insert with check (auth.uid() = user_id and status = 'pending');
alter table submissions enable row level security;
create policy "anyone can submit" on submissions for insert with check (status = 'pending');
alter table reports enable row level security;
create policy "anyone can report" on reports for insert with check (status = 'open');
-- Admin access goes through the service role key on the server only.
