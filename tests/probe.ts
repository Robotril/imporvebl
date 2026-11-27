import { search } from "../src/lib/search/engine";
import { places } from "../src/lib/data/places";
import { sampleListings } from "../src/lib/data/sample-listings";
const L = [...places, ...sampleListings];
const qs = process.argv.slice(2);
for (const q of qs) {
  const r = search(L, "k", q, { audience: "visitor" });
  console.log(`\n### ${q}  → layer=${r.layer} total=${r.total} corrected=${r.corrected ?? ""}`);
  console.log("   understood:", r.understanding.categories.map(c=>c.id+":"+c.source).join(","), "|", r.understanding.island?.id ?? "-", r.understanding.settlement ?? "", "|", r.understanding.attributes.map(a=>a.key).join(","));
  r.results.slice(0,5).forEach(x => console.log("   -", x.listing.name, "·", x.listing.categoryId, "·", x.score.toFixed(1), x.why.join("/")));
  r.related.forEach(g => console.log("   [related]", g.title, ":", g.items.slice(0,3).map(i=>i.listing.name).join("; ")));
  r.guides.forEach(g => console.log("   [guide]", g.title));
  r.notices.forEach(n => console.log("   [notice]", n));
  if (r.sponsored.length) console.log("   [sponsored]", r.sponsored.map(s=>s.listing.name).join("; "));
}
