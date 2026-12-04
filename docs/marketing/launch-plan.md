# Potcake launch plan: Dec 4, 2026 – Mar 2027

Reads with `.agents/product-marketing.md` and `social-plan.md`. Built around the founder's real limits:

- **Launch: Monday, Dec 21.**
- **Christmas break, Dec 21 – Jan 11:** lots of time, happy to be on camera. This is the only window for on-camera content, so **film for the next three months now**.
- **From Jan 12 (school):** little time and no on-camera work. Posts must be faceless and scheduled in advance.
- **Nassau only.** Other islands are reached remotely.
- **Small budget.** Some money for ads; none for paid media.

## 1. Before launch: Dec 4–20

### Decide this week

| Decision | Recommendation | Why |
|---|---|---|
| **Domain** | Buy one **before launch** (e.g. potcake.bs, or potcake242.com / getpotcake.com if .bs is slow) and put it on Cloudflare. | Launching on `potcake.potcake.workers.dev` and switching later wastes every link shared at launch. Free business sites at `yourname.potcake.bs` need a domain you own (wildcard subdomains). workers.dev can't do this. |
| **Sponsorship** | Businesses can pay to appear in the **labelled "Sponsored" slot** at the top of their category and island. The site already does this. They never pay to move up the normal results. | Keeps "paying never buys rank", the thing that makes Potcake trustworthy compared with Bahamas Local. Pricing stays undecided; don't sell it until there is traffic to sell. |
| **Brands** | **Deal's Aid** (non-profit) builds the free sites; **Potcake** is where people find them. Every Deal's Aid video ends pointing to Potcake. | Decided Dec 4 (option A). |
| **Free website offer** | Free: a site at `name.potcake.bs` + Google Business Profile set up with them. Paid later: their own domain (name.com), extras. | Agreed Dec 4. |

### Checklist

- [ ] Re-cut the three existing Deal's Aid videos: hook text on frame one, key text out of the bottom 20% and right edge, end card 2-3 s with the Potcake line, no dead air (see `free-websites-campaign.md`).
- [ ] Claim Potcake handles on TikTok, Instagram, Facebook, YouTube and WhatsApp Channel (Deal's Aid keeps its own accounts). Try @potcake, then @potcakebs, @potcake242, @fetchtheislands. Same name everywhere if possible.
- [ ] Bios: "Fetch the islands. Search anything in The Bahamas. Built in Nassau." with the link (tagged `?utm_source=instagram` etc.).
- [ ] Warm up the accounts: 15 min a day scrolling and commenting on Bahamian accounts. Don't post until ~Dec 14.
- [ ] Launch site checklist: domain live; `NEXT_PUBLIC_SITE_URL` updated; sample listings off (they are, unless `INCLUDE_SAMPLE_DATA=true`); old "Bahamas Search" text replaced; old Netlify project deleted; Google Search Console + sitemap submitted; analytics working.
- [ ] Write down a baseline: searches and visitors per day this week.
- [ ] **Line up 5–8 Nassau businesses for free websites** (friends, family, places you use). Build them before launch so you can reveal one a day from Dec 21. Get permission to film.
- [ ] Teasers from Dec 14: 3–4 posts ("Something for The Bahamas is coming Dec 21", a potcake dog, a search being typed with the result hidden).
- [ ] Message 20 people who'll share on launch day (friends, family, school groups, business owners). Send them the launch post link on Dec 21 morning.

## 2. Christmas sprint: Dec 21 – Jan 11 (on camera)

Two jobs: **launch loud** and **film the bank**.

### Launch week (Dec 21–27)
- **Dec 21:** launch video on all platforms. You on camera, 30–45 seconds: who you are, why you built it ("finding anything in The Bahamas shouldn't take five Facebook groups"), live search demo, "free websites for Bahamian businesses: comment who we should build next." Pin it.
- One free-website reveal a day (the 5–8 built before launch).
- Christmas-timed search demos: "Last-minute Christmas gifts in Nassau", "Who's open Boxing Day", "Junkanoo: where to watch" (Boxing Day and New Year's Day parades are the biggest local moment of the season; use them).
- Post in Facebook groups by answering real questions (see `social-plan.md`), not by posting ads.

### Film the bank (Dec 28 – Jan 11)
Goal: **40–60 finished on-camera videos** scheduled through March. Spend 2–3 filming days on this.
- 20 search demos with you reacting ("Let's see if Potcake knows what a 'food store' is").
- 10 "Talk Bahamian" clips.
- 10 Nassau spots: walk-in clips at places you visit (with permission), "where locals eat on Bay Street", etc.
- 5–10 free-website reveals with owners filmed in person (Nassau).
- 3–5 "why I built Potcake" / founder story pieces, released monthly.
- Lots of b-roll: streets, beaches, Junkanoo, food, potcake dogs. Faceless posts will reuse it.

Batch edit in CapCut with captions, then schedule everything (Meta Business Suite for Facebook and Instagram is free; TikTok's own scheduler works on desktop).

## 3. School term: from Jan 12 (faceless)

**Time budget: ~3 hours a week**, one batch session (e.g. Sunday), plus 10 minutes a day replying to comments.

Post 4–5 times a week: about half from the Christmas bank, half new faceless posts:

| Faceless format | How to make it | Time |
|---|---|---|
| **Screen-recorded searches** | Record your phone screen searching Potcake; add text and a voiceover (record your voice without showing your face, or use CapCut's free text-to-speech). | 10 min |
| **Island photo slideshows** | Use the 65 island photos already in the repo (Nassau, Eleuthera, Long Island, Exuma) and b-roll; text overlay "3 places locals go in Exuma". | 15 min |
| **Animated Potcake** | The dog-in-a-magnifier mark as a simple animated mascot (Canva animations; free). Recurring character: "Potcake fetched it." | 20 min |
| **Talk Bahamian text videos** | Bold text on Junkanoo Gold or black; one word per video. | 10 min |
| **Business-filmed reveals** | Send owners the new site; ask them to film a 10-second reaction on their phone. | 5 min |
| **"What Nassau searched this week"** | Top searches from real search logs as a carousel. Real data only. | 15 min |
| **Carousels** | "5 things you can find on Potcake that Google gets wrong" etc. | 20 min |

**Other islands, from Nassau:** call or WhatsApp Family Island businesses from the listings, offer the free website, and ask them for 3 photos and a 10-second phone video. That covers the "16 islands" series without travel.

## 4. Paid ads (small budget)

Rule: **only pay to boost posts that already did well organically.** Ads amplify a winner; they don't rescue a weak post.

| Phase | Budget | What |
|---|---|---|
| Dec 21 – Jan 3 | $0 | Organic only. Find out which posts win. |
| Jan 4 – Feb | **$5–10 a day** (~$150–300 a month) | Meta (Facebook + Instagram). Boost the 1–2 best search-demo or reveal videos. Location: New Providence first, then all of The Bahamas. Goal: "Traffic / landing page views" to a Potcake search page. Link with `?utm_source=meta&utm_campaign=...`. |
| Later | Test $5/day on TikTok | Only if TikTok is the strongest organic platform. |

Judge ads on **cost per visit and searches per visit**, not likes. If a boost doesn't beat about $0.30–0.50 per landing-page visit after 3–4 days (a rough local benchmark to check against your own results), stop it and boost the next best post. Meta requires the ad account holder to be 18 or older.

Skip Google Search ads for now: few Bahamians search for "Bahamas search engine". Social is where you create the demand.

## 5. Free press (no budget needed)

News and radio coverage is **free**. Journalists cover stories; you don't pay them. "Nassau student launches a Bahamian search engine and builds free websites for local businesses" is a good local story.

- Week of Dec 14: email a short pitch to 5–10 local outlets: newspapers (The Tribune, The Nassau Guardian, Eyewitness News), radio talk shows, and Bahamian YouTube and podcast hosts. Include the launch date, a 2-line story, a photo of you and the link.
- Jan: pitch again with a result ("25 Bahamian businesses got free websites in our first month").
- The `public-relations` skill can write the pitch email.

## 6. Numbers to watch

| Weekly | Target by end of Jan *(starting guesses; reset after week 2)* |
|---|---|
| Searches on Potcake | Up week over week |
| Visits from social | Shown separately by UTM |
| Free websites built | 25 |
| Followers (all platforms) | 1,000 |
| Businesses claiming listings | 20 |

Review every Sunday during the batch session: best and worst 3 posts, and what to change.
