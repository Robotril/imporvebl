// Coverage probe: how often does a query return something useful?
// npx tsx tests/coverage.ts
import { search } from "../src/lib/search/engine";
import { places } from "../src/lib/data/places";
import { sampleListings } from "../src/lib/data/sample-listings";
const L = [...places, ...sampleListings];
export const QUERIES = [
  "pizza", "sushi", "burger nassau", "steak", "vegan food", "chinese food", "ice cream", "coffee exuma", "breakfast near me", "lunch spot",
  "where can i get a haircut", "nail salon", "gym", "yoga class", "laundromat", "wifi cafe", "atm", "gas station", "pharmacy open now", "dentist freeport",
  "vet for my dog", "pet store", "church sunday", "school for my kid", "daycare", "college", "driving lessons", "car wash", "tyre shop", "battery for my car",
  "ac guy", "my fridge broke", "roof leak", "termites", "generator repair", "solar panels", "lumber", "paint store", "carpenter", "welding",
  "snorkeling", "scuba", "parasail", "jet ski", "kayak", "swim with dolphins", "sharks", "turtles", "flamingos", "pigs",
  "nightclub", "live music tonight", "casino", "spa massage", "golf", "fishing charter bimini", "romantic dinner", "cheap hotel", "airbnb exuma", "honeymoon",
  "asdfgh", "xyz", "bahamas", "nassau", "andros", "help", "jobs", "lawyer divorce", "passport renewal", "police",
  "conk salad", "resteraunt", "plumer", "electrishun", "mechanik", "hotell", "beech", "snorkle", "ferrie", "groseries",
];
if (import.meta.url === `file://${process.argv[1]}`) {
let empty = 0;
for (const q of QUERIES) {
  const r = search(L, "cov", q, { audience: "visitor" });
  const n = r.total + r.related.reduce((s, g) => s + g.items.length, 0);
  if (n === 0) {
    empty++;
    console.log("EMPTY:", q, "| layer", r.layer, "| guides", r.guides.length);
  }
}
console.log(`\n${QUERIES.length - empty}/${QUERIES.length} queries returned listings (${Math.round(((QUERIES.length - empty) / QUERIES.length) * 100)}%)`);
}
