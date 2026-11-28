# Bahamas Search

The search engine for The Bahamas: restaurants, beaches, tours, plumbers, mechanics, clinics and public services across all sixteen island groups, built so that a search almost never comes back empty-handed.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # search-engine tests
npm run build && npm start
```

No database or API keys are needed to run it locally. Listings data lives in TypeScript files (`src/lib/data/`). Submissions, reviews, reports, owners and search logs go to **Supabase** when `SUPABASE_URL` and `SUPABASE_SECRET_KEY` are set (table `public.app_records`, migration in `supabase/migrations/`), otherwise to JSON files in `.data/`.

Live site: https://bahamas-search.netlify.app (Netlify project `bahamas-search`).

## What's here

| Route | What it does |
| --- | --- |
| `/` | Hero search with autocomplete and island selector, "I'm visiting / I live here" preference, and the eight homepage sections (popular now, islands, local businesses, experiences, events, featured, hidden gems, popular searches) |
| `/search` | Results with interpretation chips, spelling correction ("Showing results for… / Search instead for…"), filters (island, category, price, rating, open now, type, verified, amenities, sort, distance), separate labelled sponsored slot, fallback groups, guides, related searches, and a map synced to the list |
| `/islands`, `/islands/[id]` | Clickable map of all 16 island groups; per-island intro, map, restaurants, stays, things to do, beaches, transport, local services, events, guides and travel information |
| `/business/[slug]` | Profile with trust badge, call / website / directions (tracked), hours table, services, map, reviews and review form, report-a-problem, claim-this-business, `LocalBusiness` JSON-LD |
| `/ask` | Ask The Bahamas: one plain-language request split into several searches, answered only from indexed listings |
| `/list-your-business` | Plans (Free / Featured / Premium) and a validated free-listing form |
| `/dashboard` | Owner dashboard: search appearances, profile views, calls, website and directions clicks, the searches that showed you, edit listing (description, phone, website, services, hours, offer) with approval, subscription |
| `/admin` | Search quality (empty and weak searches, coverage gaps, listings-per-island matrix, stale listings), submissions queue (new / claim / edit), review moderation, reports, listing trust level and plan, taxonomy |
| `/businesses`, `/events`, `/deals`, `/guides/[slug]`, `/about` | Category directory, events, offers, guides, and how ranking / sponsorship / data / reviews work |
| `/api/search`, `/api/suggest` | Public JSON endpoints (rate limited) |

Sign in at `/signin` as a member, business owner or administrator. This is a demonstration sign-in: members and owners need only an email; admins need `ADMIN_PASSCODE` (not required in development, required in production).

## The search engine

`src/lib/search/` — pure TypeScript, no external service, tested in `tests/search.test.ts`.

1. **Exact**: BM25 over weighted fields (name, category, services, tags, place, description).
2. **Fuzzy**: every word not in the vocabulary is corrected against the lexicon and indexed text (Damerau–Levenshtein + a phonetic key): `resturant` → restaurant, `plummer` → plumber, `sallad` → salad.
3. **Semantic**: longest-phrase matching against 45 categories with ~900 synonyms and natural-language intents ("somewhere to eat", "get around", "with my children", "three hours"), Bahamian usage ("food store", "jitney", "mail boat", "Briland"), 16 islands with settlements and aliases, and 15 intent attributes (open late, family-friendly, affordable, quiet, near me…). Leftover words are matched against category vocabularies.
4. **Related**: when an island has fewer than three matches, related categories on the same island, then the same need on neighbouring islands, each with an honest explanation.
5. **Information**: guides, public services and events.
6. **Suggestions**: typo-tolerant autocomplete across categories, places, businesses and popular searches (popular searches learn from the log).

Every search is logged with the layer that answered it; `/admin` turns empty and weak searches into a to-do list of missing categories and islands.

**Trust rules, enforced in code and tests:** the ranking never reads a listing's paid tier; sponsored results are chosen only from relevant candidates and shown in a separate labelled slot; "open now" is computed only from hours marked verified, in America/Nassau time; nothing is invented to fill a page.

## Data honesty

- **Public places & services** (`src/lib/data/places.ts`): ~60 real beaches, parks, landmarks, airports, hospitals and government offices, described from general public information with **no** phone numbers, hours or ratings.
- **Sample listings** (`src/lib/data/sample-listings.ts`): ~70 invented businesses so the product can be seen at realistic density. Each is labelled "Sample listing" everywhere, uses the fictional 242-555-01xx number range and `example.com` websites, is `noindex`, and is excluded from the sitemap and structured data. Set `INCLUDE_SAMPLE_DATA=false` (or delete the file) before launch.
- **Island travel facts** are general and say to confirm schedules. **Events** show their usual timing, not invented dates.
- **Photographs** are openly licensed from Wikimedia Commons, credited in the footer and in `src/lib/data/photos.ts`. They show islands, never a listed business.
- **Plan prices** ($0 / $49 / $149 a month) are proposals in `src/lib/plans.ts` for you to confirm.

## Going to production

The code is structured so each stand-in can be swapped without touching the UI:

| Stand-in today | Replace with | Where |
| --- | --- | --- |
| Records in one Supabase table (`app_records`, JSON documents) | The normalized tables in `supabase/schema.sql` once the data model settles | `src/lib/repository.ts`, `src/lib/store.ts` |
| Signed-cookie demo sign-in | Supabase Auth or another OIDC provider | `src/lib/session.ts` (keep `requireRole`) |
| In-memory index | Typesense or Meilisearch once listings pass ~50k; keep `understand.ts` for query parsing | `src/lib/search/engine.ts` |
| Concept matching | Optional embeddings (`listings.embedding vector`) for long-tail phrasing | `src/lib/search/understand.ts` |
| In-memory rate limiter | Redis / Upstash for multiple instances | `src/lib/rate-limit.ts` |
| Schematic SVG map | Google **Maps Embed API** (free, unlimited) on business and island pages when `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` is set; Google Maps links (no key) everywhere | `src/components/GoogleMap.tsx`, `src/lib/maps.ts` |
| Manual plan upgrades | Stripe Checkout + webhook setting `listings.tier` | `/dashboard` |
| Photo upload message | Supabase Storage or S3 with moderation (`listing_photos.status`) | `/dashboard` |

With Supabase configured, every page, route and server action calls `loadStore()` first and writes are awaited with `flushStore()`, so serverless instances always see the same data. Without it, the JSON store needs a writable disk; on serverless hosts it falls back to the temp directory, which does not persist.

Environment variables are listed in `.env.example`.

## Data acquisition plan

Owner submissions alone grow too slowly. In order of trust:
1. Owner submissions and claims (verified by call-back or business licence).
2. Official tourism and government directories, where their terms allow reuse, with the source recorded on every record (`listings.source`).
3. Openly licensed data (e.g. OpenStreetMap, ODbL: attribute and share-alike).
4. Community suggestions, moderated before they become trusted listings.
5. Field recruitment on the Family Islands, guided by the admin coverage matrix and empty-search log.

Re-verify every listing yearly: `/admin` flags anything not updated in 12 months.
