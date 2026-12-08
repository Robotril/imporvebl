"""Write a fuller, fact-based description for every researched listing.

Only facts we hold are used: category, place, address, services, tags,
contact channels, hours and where the information came from. No praise,
no invented details. Wording varies per listing (seeded) so pages don't
read like a form letter. Output: update items for the admin import box.
"""
import json, glob, random, re, sys

ISL = dict(re.findall(r'id: "([a-z-]+)",\s*\n\s*name: "([^"]+)"', open("src/lib/data/islands.ts").read()))
NAMES = dict(re.findall(r'id: "([a-z-]+)",\s*\n\s*name: "([^"]+)"', open("src/lib/data/categories.ts").read()))

# What a visitor should know, per category: practical, true of the category in general.
TIPS = {
    "restaurants": ["Opening hours on the islands can change with the season, so it's worth calling before you head over.", "Many island restaurants take cash and cards, but smaller spots may prefer cash."],
    "bahamian-food": ["Expect island staples like conch, fish, peas 'n' rice and mac and cheese, depending on the day.", "Local spots can sell out of popular dishes by late afternoon, so earlier is safer."],
    "seafood": ["What's on the menu usually depends on the day's catch.", "Lobster (crawfish) has a closed season from April to July in The Bahamas."],
    "fish-fry": ["Fish fry stalls are at their liveliest in the evening and on weekends.", "Ask what came in fresh today; the board doesn't always say."],
    "cafes": ["A good stop for breakfast, coffee or a light lunch.", "Small cafés can close early afternoon; call ahead if you're planning a late visit."],
    "bars": ["Check whether food is served and until what time.", "Weekend evenings are usually the busiest."],
    "food-trucks": ["Takeaway spots move or change hours often, so call before making a special trip."],
    "hotels": ["Ask about rates for Bahamian residents if you live here; many properties have them.", "Confirm what's included (taxes, resort fees, transfers) before you book."],
    "rentals": ["Confirm minimum stays and what's included before booking."],
    "guest-houses": ["Smaller places often book directly by phone or email, which can be better value."],
    "tours": ["Tours depend on weather and sea conditions; ask about the cancellation policy.", "Bring reef-safe sunscreen and water."],
    "boat-rentals": ["Ask what licence or experience is required to rent, and whether a captain is available.", "Weather and sea state decide most days on the water, so book with flexibility."],
    "fishing": ["Ask whether licences, tackle and catch-and-release rules are covered.", "Bonefishing seasons and tides matter; the operator can advise on timing."],
    "diving": ["Ask about certification requirements and what equipment is included.", "Dive schedules depend on conditions on the day."],
    "water-sports": ["Ask about safety briefings and age limits before you book."],
    "entertainment": ["Check opening times and any age limits before you go."],
    "transportation": ["Agree on the fare before the ride; taxi fares in The Bahamas are set but extras can apply."],
    "car-rentals": ["You drive on the left in The Bahamas. Ask about insurance and the age requirement.", "On the Family Islands, cars can be limited, so book early."],
    "ferries": ["Schedules change with the season and weather; confirm sailing times before you travel."],
    "airports": ["Check in early for domestic flights; Family Island schedules can change at short notice."],
    "marinas": ["Call or radio ahead to confirm dockage and fuel availability."],
    "grocery": ["Stock on the islands depends on boat and mailboat deliveries; fresh items go fastest."],
    "shopping": ["Ask about duty-free pricing and returns before you buy."],
    "hardware": ["Call ahead to check stock on larger items like lumber or appliances."],
    "delivery": ["Ask about cut-off times, rates and which islands they reach."],
    "healthcare": ["In an emergency, dial 919 or 911.", "Bring ID and any insurance or NIB card to your visit."],
    "pharmacies": ["Bring your prescription and ID; some medicines need a local doctor's prescription."],
    "plumbers": ["Ask for an estimate and whether they handle emergencies or call-outs after hours."],
    "electricians": ["Ask whether they're licensed for the job and if they work on generators."],
    "home-services": ["Ask for a quote up front and what's included."],
    "construction": ["Ask for references and whether permits are handled for you."],
    "real-estate": ["Foreign buyers should ask about the government approvals and stamp duty involved."],
    "auto-repair": ["Ask for an estimate before work starts and whether parts are in stock."],
    "car-dealers": ["Ask about warranty, financing and delivery times for imported models."],
    "lawyers": ["Ask about fees and whether the first consultation is charged."],
    "banks": ["Bring two forms of ID for most account services."],
    "professional": ["Call ahead to book an appointment."],
    "government": ["Government offices usually open weekdays only and close on public holidays; bring ID and any documents you were asked for."],
    "utilities": ["Have your account number ready when you call."],
    "schools": ["Contact the school for admissions dates, fees and openings."],
    "community": ["Call ahead to confirm opening times or service schedules."],
    "events": ["Dates and venues can change; confirm before you go."],
}
OPEN_PHRASES = ["{name} is {a} {cat} {prep} {place}.", "{name} is {a} {cat} located {prep} {place}.", "You'll find {name}, {a} {cat}, {prep} {place}."]
NOUN = {"restaurants":"restaurant","bahamian-food":"Bahamian restaurant","seafood":"seafood restaurant","fish-fry":"fish fry spot","cafes":"café","bars":"bar","food-trucks":"takeaway spot","hotels":"hotel","rentals":"vacation rental","guest-houses":"guest house","beaches":"beach","parks":"park","tours":"tour operator","boat-rentals":"boat rental company","fishing":"fishing operator","diving":"dive operator","water-sports":"water sports operator","entertainment":"entertainment venue","transportation":"transport service","car-rentals":"car rental company","ferries":"ferry service","airports":"airport","marinas":"marina","grocery":"grocery store","shopping":"shop","hardware":"hardware store","farm-supply":"farm supply store","delivery":"delivery service","healthcare":"healthcare provider","pharmacies":"pharmacy","plumbers":"plumbing company","electricians":"electrical contractor","home-services":"home services business","construction":"construction company","real-estate":"real estate agency","auto-repair":"mechanic","car-dealers":"car dealership","lawyers":"law firm","banks":"bank","professional":"professional services business","government":"government office","utilities":"utility","schools":"school","community":"community organisation","jobs":"employment service","events":"events business"}


def article(w):
    return "an" if w[:1].lower() in "aeiou" else "a"


def build(x):
    r = random.Random(x["name"])
    cid = x["categoryId"]
    cat = NOUN.get(cid, "business")
    loc = x["locations"][0]
    island = ISL.get(loc["islandId"], "")
    settlement = loc.get("settlement", "")
    place = settlement if settlement.lower() in island.lower() else f"{settlement}, {island}"
    prep = "on" if re.search(r"(Road|Street|Drive|Highway|Avenue|Boulevard)$", settlement) else "in"
    s = [r.choice(OPEN_PHRASES).format(name=x["name"], a=article(cat), cat=cat, place=place, prep=prep)]
    # The researched one-liner, which is specific to this business.
    d = x["description"].rstrip(".")
    if not d.lower().startswith(x["name"].lower()):
        s.append(d[0].upper() + d[1:] + ".")
    if loc.get("address"):
        s.append(f"The address on record is {loc['address']}.")
    sv = [v for v in x.get("services", []) if v][:5]
    if sv:
        s.append(("Services listed include " if len(sv) > 1 else "Listed service: ") + (", ".join(sv[:-1]) + " and " + sv[-1] if len(sv) > 1 else sv[0]) + ".")
    tags = [t.replace("-", " ") for t in x.get("tags", []) if t not in ("local-food",)][:4]
    if tags:
        s.append("Good to know: " + ", ".join(tags) + ".")
    ways = [w for w, k in (("by phone", "phone"), ("by email", "email"), ("through its website", "website")) if x.get(k)]
    if ways:
        s.append("You can reach them " + (", ".join(ways[:-1]) + " or " + ways[-1] if len(ways) > 1 else ways[0]) + ".")
    if x.get("hours"):
        s.append("Opening hours are shown below as published by the business; they haven't been confirmed by Potcake yet.")
    tip = TIPS.get(cid)
    if tip:
        s.append(r.choice(tip))
    if "Third-party" in x.get("source", ""):
        s.append("This listing was compiled from public directories and hasn't been confirmed by the business yet. If it's yours, claim it to correct anything.")
    return " ".join(s)


seen, out = set(), []
for f in sorted(glob.glob("data/imports/*.json")):
    for x in json.load(open(f)):
        key = (x["name"], x["locations"][0]["islandId"])
        if key in seen:
            continue
        seen.add(key)
        out.append({"match": {"name": x["name"], "islandId": x["locations"][0]["islandId"]}, "patch": {"longDescription": build(x), **({"subcategories": x["subcategories"]} if x.get("subcategories") else {})}})
json.dump(out, open(sys.argv[1], "w"), indent=1, ensure_ascii=False)
print(len(out))
for o in out[:2] + out[200:201] + out[-1:]:
    print("\n", o["match"]["name"], "\n ", o["patch"]["longDescription"])
