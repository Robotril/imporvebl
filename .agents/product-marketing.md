# Product Marketing Context

**Document version:** v4
**Last updated:** 2026-12-04

> Drafted from the repo (README, `docs/brand/README.md`, `docs/potcake-summary.pdf`, site copy), then updated with the owner's answers (v2). Items marked **TBD** still need input; *(assumed)* marks inferences to confirm.

## Product Overview
**One-liner:** Potcake is the search engine for The Bahamas: one search box for every business, place and public service across all sixteen island groups.
**What it does:** Finds restaurants, hotels, beaches, tours, plumbers, mechanics, clinics and government services on any island, and understands typos, everyday phrases and Bahamian words ("jitney", "food store", "Briland"). When an island has no exact match it says so and shows the closest real options instead of an empty page. Businesses list for free and can pay for labelled placements and analytics.
**Product category:** Local search / business directory for The Bahamas (how people search: "Bahamas business directory", "[service] in [island]", "things to do in Exuma").
**Product type:** Two-sided local search platform (consumer search + business listings), web app.
**Brand architecture (decided Dec 4):** two brands, one system.
- **Deal's Aid**: youth-led Bahamian non-profit that **builds free websites** for Bahamian businesses (robot mascot, retro/illustrated style, WhatsApp-first contact). Campaign: requests open Dec 21 – Jan 11, three weeks only.
- **Potcake**: the search engine where people **find** those businesses (and everything else).
- The link between them: **every Deal's Aid site is listed on Potcake**, and every Deal's Aid video ends by pointing to Potcake. Deal's Aid earns trust; Potcake collects the searches.
- Money stays on the Potcake side (sponsored placements, domains). Deal's Aid stays non-profit and free.

**Business model:** Free to search. Free listings for businesses.
- **Free websites** built by Deal's Aid for Bahamian businesses at `name.potcake.bs` (wildcard subdomain), plus help setting up their Google Business Profile. See `docs/marketing/free-websites-campaign.md`.
- **Revenue (later):** labelled Sponsored placements at the top of a category/island (never a higher organic rank), custom domains and extras for the free sites.
- No ads on the businesses' sites (AdSense split rejected Dec 4).
- Plan prices in the code ($49 / $149) are **placeholders: pricing is undecided. Don't quote prices in any marketing.**
**Live at:** potcake.potcake.workers.dev (custom domain such as potcake.bs is under consideration).
**Status (Dec 2026):** 530 researched businesses, 55 public places and services, 16 island groups, 46 categories, growing every week. Most listings are community listings not yet claimed by their owners.
**Launch:** Monday, Dec 21, 2026 (new site, new social accounts). Plan: `docs/marketing/launch-plan.md`.
**Founder:** a student in Nassau (New Providence). On camera during Christmas break (Dec 21 – Jan 11) only; faceless content during school term. Can't travel to other islands. Small budget: some for ads, none for paid media.
**Mission framing (owner's words):** "bringing a new technological revolution in Bahamas."

## Target Audience
Two sides. Searchers create the traffic; businesses pay. **Priority order: 1. residents, 2. visitors, 3. business owners.**

**Searchers**
- **Residents** ("I live here"): need everyday services such as a plumber, mechanic, doctor, pharmacy or government office, often on their own island.
- **Visitors** ("I'm visiting"): need restaurants, stays, tours, beaches, car or golf-cart rentals and transport between islands.

**Businesses**
- **Target companies:** Bahamian small businesses on every island, many without a website. Largest categories so far are healthcare, restaurants, hotels, professional and beauty services, shopping and car rentals.
- **Decision-makers:** Owner-operators *(assumed)*.

**Primary use case:** "I need [thing] on [island]": find it, call it, get directions.
**Jobs to be done:**
- Searchers: find a trustworthy local option fast, even with a vague or misspelled query.
- Searchers on the Family Islands: learn what exists nearby when their island has little online.
- Businesses: get found by people searching for what they do, on their island, without building a website.
**Use cases:**
- A visitor in Exuma searching "somewhere to eat open late".
- A Nassau resident searching "plummer" (gets plumbers).
- Someone searching "dentist Bimini" and being shown the nearest real options.
- An owner claiming their community listing to add hours, photos and an offer.

## Personas
| Persona | Cares about | Challenge | Value we promise |
|---------|-------------|-----------|------------------|
| Resident (priority 1) | Getting a job done (repair, appointment, paperwork) | Services are found by word of mouth, Facebook or calling around | One search for every service and public office |
| Visitor (priority 2) | Good, real places; not wasting vacation time | Generic travel sites skew to Nassau and big resorts | Every island, local first, honest about what's open |
| Business owner (priority 3) | Customers and calls, low cost, little effort | No website; invisible online; no time for marketing | Free listing in five minutes, no website needed; Premium shows calls and clicks |

## Problems & Pain Points
**Core problem:** Finding local businesses and services in The Bahamas, especially outside Nassau, is hard. Information is scattered across Facebook pages, word of mouth, outdated directories and global sites that cover the islands thinly.
**Why alternatives fall short:**
- Google Maps and global review sites have thin or stale coverage of Family Island businesses, and many businesses have no website. *(assumed; confirm with examples)*
- Travel sites focus on hotels and tours and ignore everyday services like plumbers and clinics.
- Facebook groups and word of mouth are slow and unsearchable.
**What it costs them:** Searchers lose time and miss local options. Businesses lose customers who couldn't find them.
**Emotional tension:** Searchers: "Is this place even still open?" Businesses: "People don't know we exist." **TBD:** owner quotes.

## Competitive Landscape
**Direct:**
- **Bahamas Local** (bahamaslocal.com): the established local business directory. *Falls short because (to verify with a teardown): literal keyword search, ad-heavy pages, listings that go stale.*
- **Bahamas.com** (Ministry of Tourism): the official visitor site. *Falls short because it's built for tourists and tourism partners, not for a resident who needs a plumber, clinic or government office.*
**Secondary:** Google Maps / Google Search, TripAdvisor — falls short because they're built for the world, not The Bahamas: weak on Bahamian vocabulary, small-island coverage and public services.
**Indirect:** Facebook groups, asking friends, calling around — falls short because it's slow, unsearchable and depends on who you know.

## Differentiation
**Key differentiators:**
- Covers all sixteen island groups, from Nassau to Ragged Island, including public services.
- Understands typos, plain language and Bahamian words.
- Never comes back empty: shows related options on the same island, then the same need on nearby islands, and says so honestly.
- Fair ranking: paying never changes organic results; sponsored placements are separate and always labelled (enforced in code and tests).
- Honest data: every listing shows its dated source; nothing invented; "open now" only uses verified hours.
- Free for businesses, no website needed.
**How we do it differently:** Built only for The Bahamas, with local vocabulary, island geography and data sources recorded per listing.
**Why that's better:** You find real, local options faster and can trust what you see.
**Why customers choose us:** **TBD** (no customer feedback yet).

## Objections
| Objection | Response |
|-----------|----------|
| (Business) "Why use this when Google and Facebook are free?" | Potcake is free too, and it's built only for The Bahamas. It shows you to people searching for what you do on your island. |
| (Searcher) "Why not just use Bahamas Local or Google?" | Potcake understands how Bahamians actually search (typos, "jitney", "food store") and covers every island, including public services. |
| (Business) "Does paying push competitors down?" | No. Paying never changes organic ranking; sponsored slots are separate and labelled. |
| (Searcher) "Is this information current?" | Every listing shows where its details came from and when; listings unconfirmed for 12 months are flagged; anyone can report a problem. |
| **TBD** | Add objections heard from real owners. |

**Anti-persona:** Businesses wanting to buy rank or reviews; large chains wanting national ad campaigns *(assumed)*.

## Switching Dynamics
**Push:** Google and Facebook searches return outdated or missing info for island businesses.
**Pull:** One search box for everything, local words understood, honest "nearest option" answers.
**Habit:** People default to Google, Facebook groups and asking around.
**Anxiety:** "Is a new site complete and up to date?" (Businesses: "Is it worth my time?")

## Customer Language
**How they describe the problem:** **TBD.** Collect word-for-word from the first business owners in the free-website campaign and from comments on social posts.
**How they describe us:** **TBD.**
**Words to use:** local first, every island, fetch, find, Family Islands, Bahamian place names (Briland, Eleuthera, Exuma), free listing, no website needed, labelled, honest.
**Words to avoid:** "platform" or "solution" in public copy *(assumed)*, "Bahamas Search" (old name), any price figures (undecided), and flat claims of completeness. Say "growing every week" or "more added every week", never "every business in The Bahamas" as a fact.
**Glossary:**
| Term | Meaning |
|------|---------|
| Deal's Aid | The non-profit that builds the free websites; sister brand to Potcake |
| Potcake | The Bahamas' own street dog: "scrappy, quick and good at tracking things down" |
| Family Islands | The islands outside Nassau and Grand Bahama |
| Community listing | A listing researched from public sources, not yet confirmed by the business |
| Claim | An owner verifying a listing to manage it |
| Sponsored | A labelled paid placement, separate from organic results |
| Jitney | Bahamian minibus |

## Brand Voice
| Attribute | Means | Doesn't mean | Example line |
|-----------|-------|--------------|--------------|
| Local | Bahamian places, words and references first | Tourist-brochure clichés | "Potcake finds what is local first." |
| Plain and honest | Say what we know and what we don't | Hype or hedged legalese | "When we can't find an exact match, we say so plainly." |
| Quick and scrappy | Short, energetic, useful | Cute for its own sake | "Fetch the islands." |
| Fair | Explain how ranking and money work | Defensive | "Paying never buys rank." |

**Tone by context:**
- Support: plain, practical, step by step.
- Launch: proud and local, light dog/fetch play, never overclaiming coverage.
- Errors / empty results: honest, then helpful ("Nothing in Bimini yet; here's the nearest").
- Sales (to businesses): direct, free first, numbers for paid.
- Social: playful, proud, very Bahamian; show real places and real people; short. See `docs/marketing/social-plan.md`.
**Terms we own:** "Fetch the islands", Potcake, "local first".
**Never use (and why):** "Bahamas Search" (old name); invented stats or reviews (contradicts the trust promise).

Visual identity (from brand guide): black, white and one flash of Junkanoo Gold (#FFC20E); Bricolage Grotesque ExtraBold display, DM Sans text.

## Proof Points
**Metrics:** 530 businesses, 55 public places, 16 island groups, 46 categories; results in milliseconds.
**Customers:** **TBD** (no named businesses or users yet).
**Testimonials:** **TBD.**
**Value themes:**
| Theme | Proof |
|-------|-------|
| Every island | 16 island groups covered, Nassau to Ragged Island |
| Finds what you mean | Typo, phrase and Bahamian-word matching (e.g. "resturant" → restaurants) |
| Fair and honest | Ranking ignores paid tier (tested); dated source on every listing |
| Free for business | $0 listing, no website needed, five minutes |

## Goals
**Business goal (next 3-6 months, from Dec 2026):**
1. **Grow searches and visitors (top priority)**, residents first, then visitors.
2. Get more businesses on the platform (claims and new listings).
3. Get big on social media as the main growth channel.
Revenue is not a goal for this period.
**Conversion action:** Searchers: run a search and call / visit / get directions. Businesses: claim or add a free listing; later upgrade.
**Current metrics:** **TBD.** Record a baseline now: weekly searches, unique visitors, claims and new listings per week. Search logs and `/admin` already track searches, including empty and weak ones.

## Learnings
*Decisions and tested lessons. Newest first. Keep it to about 20 active entries.*
| Date | Learning | Evidence | Applies to | Status |
|------|----------|----------|------------|--------|
| 2026-12-04 | Deal's Aid builds sites, Potcake is where they're found; every Deal's Aid video ends pointing to Potcake | Owner decision (option A) | social, video, copy, free-websites | active |
| 2026-12-04 | Short-form videos: hook text on frame one; key text out of bottom 20% and right edge; end card 2-3s, no dead air | Review of first 3 Deal's Aid videos | video, social, ad-creative | active |
| 2026-12-04 | No ads on businesses' sites; revenue from labelled Sponsored slots and paid extras (domains) | Owner decision after review | pricing, copy, free-websites | active |
| 2026-12-04 | Founder on camera only Dec 21 – Jan 11; faceless content after | Owner constraint | social, video | active |
| 2026-12-04 | Priorities: searches and visitors first, then businesses; residents before visitors | Owner decision | all skills | active |
| 2026-12-04 | Don't publish prices; plan prices are placeholders | Owner decision | copy, pricing, ads | active |
| 2026-12 | Deals section removed from the site | Owner decision (summary PDF) | site, copy | active |

## Changelog
*Newest first. One line per revision: what changed and why.*
- v4 (2026-12-04) — Added brand architecture: Deal's Aid (non-profit, builds free sites) + Potcake (search, where they're found); video production learnings.
- v3 (2026-12-04) — Added launch date (Dec 21), founder constraints (Nassau only, on camera only over Christmas break, small budget), business model (free sites on wildcard subdomains, labelled sponsorship, paid domains; AdSense dropped); linked launch plan.
- v2 (2026-12-04) — Added owner's goals (searches first), audience priority (residents, visitors, businesses), named competitors (Bahamas Local, Bahamas.com), marked prices as placeholders, softened coverage claims to "growing every week", linked social plan and free-websites campaign.
- v1 (2026-12-04) — Initial context, auto-drafted from the repo; gaps marked TBD.
