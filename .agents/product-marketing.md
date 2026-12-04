# Product Marketing Context

**Document version:** v1
**Last updated:** 2026-12-04

> Drafted from the repo (README, `docs/brand/README.md`, `docs/potcake-summary.pdf`, site copy). Items marked **TBD** need the owner's input; items marked *(assumed)* are inferences to confirm.

## Product Overview
**One-liner:** Potcake is the search engine for The Bahamas: one search box for every business, place and public service across all sixteen island groups.
**What it does:** Finds restaurants, hotels, beaches, tours, plumbers, mechanics, clinics and government services on any island, and understands typos, everyday phrases and Bahamian words ("jitney", "food store", "Briland"). When an island has no exact match it says so and shows the closest real options instead of an empty page. Businesses list for free and can pay for labelled placements and analytics.
**Product category:** Local search / business directory for The Bahamas (how people search: "Bahamas business directory", "[service] in [island]", "things to do in Exuma").
**Product type:** Two-sided local search platform (consumer search + business listings), web app.
**Business model:** Free to search. Businesses: Free listing ($0), Featured ($49/mo), Premium ($149/mo). Prices are proposed, not yet confirmed. Payments not yet live (manual upgrades; Stripe planned).
**Live at:** potcake.potcake.workers.dev (custom domain such as potcake.bs is under consideration).
**Status (Dec 2026):** 530 researched businesses, 55 public places and services, 16 island groups, 46 categories. Most listings are community listings not yet claimed by their owners.

## Target Audience
Two sides. Searchers create the traffic; businesses pay.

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
| Visitor | Good, real places; not wasting vacation time | Generic travel sites skew to Nassau and big resorts | Every island, local first, honest about what's open |
| Resident | Getting a job done (repair, appointment, paperwork) | Services are found by word of mouth, Facebook or calling around | One search for every service and public office |
| Business owner | Customers and calls, low cost, little effort | No website; invisible online; no time for marketing | Free listing in five minutes, no website needed; Premium shows calls and clicks |

## Problems & Pain Points
**Core problem:** Finding local businesses and services in The Bahamas, especially outside Nassau, is hard. Information is scattered across Facebook pages, word of mouth, outdated directories and global sites that cover the islands thinly.
**Why alternatives fall short:**
- Google Maps and global review sites have thin or stale coverage of Family Island businesses, and many businesses have no website. *(assumed; confirm with examples)*
- Travel sites focus on hotels and tours and ignore everyday services like plumbers and clinics.
- Facebook groups and word of mouth are slow and unsearchable.
**What it costs them:** Searchers lose time and miss local options. Businesses lose customers who couldn't find them.
**Emotional tension:** Searchers: "Is this place even still open?" Businesses: "People don't know we exist." **TBD:** owner quotes.

## Competitive Landscape
**Direct:** Bahamas directories (e.g. Yellow Pages Bahamas, Bahamas tourism directory) *(assumed; TBD: name the ones customers actually use)* — falls short because listings are stale, search is literal, and coverage of small islands is thin.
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
| (Business) "Why pay when Google and Facebook are free?" | The listing on Potcake is free too. Paid plans add labelled placement in front of people searching your category on your island, plus numbers showing calls and clicks. |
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
**How they describe the problem:** **TBD** (collect verbatim from owners and users).
**How they describe us:** **TBD.**
**Words to use:** local first, every island, fetch, find, Family Islands, Bahamian place names (Briland, Eleuthera, Exuma), free listing, no website needed, labelled, honest.
**Words to avoid:** "platform" or "solution" in public copy *(assumed)*, "Bahamas Search" (old name), claims of completeness the data can't back ("every business" needs care while coverage is partial).
**Glossary:**
| Term | Meaning |
|------|---------|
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
- Social: **TBD** (which platforms?).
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
**Business goal:** **TBD.** *(assumed:* grow searches and get businesses to claim listings, then convert some to paid plans.)
**Conversion action:** Searchers: run a search and call / visit / get directions. Businesses: claim or add a free listing; later upgrade.
**Current metrics:** **TBD** (search volume, claims, signups). Search logs and `/admin` track empty and weak searches.

## Learnings
*Decisions and tested lessons. Newest first. Keep it to about 20 active entries.*
| Date | Learning | Evidence | Applies to | Status |
|------|----------|----------|------------|--------|
| 2026-12 | Deals section removed from the site | Owner decision (summary PDF) | site, copy | active |

## Changelog
*Newest first. One line per revision: what changed and why.*
- v1 (2026-12-04) — Initial context, auto-drafted from the repo; gaps marked TBD.
