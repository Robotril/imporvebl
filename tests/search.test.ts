import { describe, expect, it } from "vitest";
import { search } from "../src/lib/search/engine";
import { suggest } from "../src/lib/search/suggest";
import { understand } from "../src/lib/search/understand";
import { places } from "../src/lib/data/places";
import { sampleListings } from "../src/lib/data/sample-listings";

const L = [...places, ...sampleListings];
const run = (q: string, o = {}) => search(L, "test", q, { audience: "visitor", ...o });
const names = (q: string, o = {}) => run(q, o).results.map((r) => r.listing.name);

describe("layer 1: exact", () => {
  it("finds plumbers on New Providence", () => {
    const r = run("Plumbers in Nassau");
    expect(r.understanding.island?.id).toBe("nassau-paradise-island");
    expect(r.results.every((x) => x.listing.categoryId === "plumbers")).toBe(true);
  });
  it("finds a business by name", () => expect(names("seagrape")[0]).toBe("Seagrape Conch Kitchen"));
  it("keeps Harbour Island searches on Eleuthera & Harbour Island", () => {
    const r = run("restaurants in harbour island");
    expect(r.results.length).toBeGreaterThan(0);
    expect(r.results.every((x) => x.listing.locations.some((l) => l.islandId === "eleuthera-harbour-island"))).toBe(true);
  });
});

describe("layer 2: fuzzy", () => {
  it.each([
    ["Resturant Nassau", "restaurant nassau"],
    ["Plummer near me", "plumber near me"],
    ["Conch sallad", "conch salad"],
    ["electrition freeport", "electrician freeport"],
  ])("corrects %s", (q, c) => {
    const r = run(q);
    expect(r.corrected).toBe(c);
    expect(r.total).toBeGreaterThan(0);
  });
});

describe("layer 3: semantic", () => {
  it("somewhere to eat local food → Bahamian food", () => expect(run("Somewhere to eat local food").results[0].listing.categoryId).toBe("bahamian-food"));
  it("get around Nassau → transport", () => {
    const cats = run("I need to get around Nassau").results.slice(0, 4).map((r) => r.listing.categoryId);
    expect(cats.every((c) => ["transportation", "car-rentals"].includes(c))).toBe(true);
  });
  it("children in Exuma → family activities", () => {
    const r = run("What can I do with my children in Exuma?");
    expect(r.understanding.island?.id).toBe("exuma");
    expect(r.results.length).toBeGreaterThan(2);
  });
  it("three hours in Nassau → short activities", () => {
    const r = run("I have three hours in Nassau and want something fun to do");
    expect(r.understanding.attributes.map((a) => a.key)).toContain("short");
    expect(r.results[0].why).toContain("Fits a few hours");
  });
});

describe("layers 4-5: never empty-handed", () => {
  it("plumber on Cat Island falls back to related trades there", () => {
    const r = run("plumber in cat island");
    expect(r.total).toBe(0);
    expect(r.layer).toBe("related");
    expect(r.related[0].items[0].listing.name).toBe("Cat Island General Contractors");
    expect(r.notices[0]).toMatch(/don't have any plumbers listed on Cat Island/);
  });
  it("boat rental on Harbour Island offers nearby islands", () => {
    const r = run("boat rental in harbour island");
    expect(r.related.length).toBeGreaterThan(0);
  });
  it("gibberish still returns suggestions, never fake results", () => {
    const r = run("xqzv blorp");
    expect(r.results).toHaveLength(0);
    expect(r.suggestions.length).toBeGreaterThan(0);
  });
});

describe("trust rules", () => {
  it("paid tier never changes organic order", () => {
    const before = names("restaurants nassau");
    const promoted = L.map((l) => (l.name === "Bay Front Grill" ? { ...l, tier: "premium" as const } : l));
    const after = search(promoted, "promoted", "restaurants nassau", { audience: "visitor" }).results.map((r) => r.listing.name);
    expect(after).toEqual(before);
  });
  it("sponsored results are labelled separately and relevant", () => {
    const r = run("plumbers in nassau");
    expect(r.sponsored.every((s) => s.listing.tier !== "free" && s.listing.categoryId === "plumbers")).toBe(true);
  });
  it("open now only uses verified hours", () => {
    const r = run("restaurants", { openNow: true, now: new Date("2026-11-27T03:00:00Z") });
    for (const x of r.results) if (x.open.known) expect(x.listing.hoursVerified).toBe(true);
  });
});

describe("understanding & autocomplete", () => {
  it("parses settlement", () => expect(understand("hotels near cable beach").settlement).toBe("Cable Beach"));
  it("suggests categories for a typo prefix", () => {
    const s = suggest(L, "resta");
    expect(s.some((x) => x.label.startsWith("Restaurants"))).toBe(true);
  });
  it("suggests islands", () => expect(suggest(L, "exu").some((x) => x.label === "Exuma")).toBe(true));
});

describe("coverage: almost every query returns something", () => {
  it.each([
    ["resteraunt", "restaurant"],
    ["electrishun", "electrician"],
  ])("sound-alike %s corrects to %s", (q, c) => expect(run(q).corrected).toBe(c));
  it("a place alone lists that island", () => {
    const r = run("andros");
    expect(r.total).toBeGreaterThan(3);
    // listings on Andros, plus services that cover every island (police, post office)
    expect(r.results.every((x) => x.listing.locations.some((l) => l.islandId === "andros") || x.listing.servesIslands?.some((i) => i === "andros" || i === "*"))).toBe(true);
  });
  it("a mood alone finds tagged places", () => expect(run("honeymoon").results[0].why).toContain("Romantic"));
  it("gibberish falls back to popular places, labelled as such", () => {
    const r = run("asdfgh qwerty");
    expect(r.results).toHaveLength(0);
    expect(r.related[0].title).toMatch(/Popular/);
  });
  it("80 everyday queries all return listings", async () => {
    const { QUERIES } = await import("./coverage");
    const empty = QUERIES.filter((q: string) => {
      const r = run(q);
      return r.total + r.related.reduce((s, g) => s + g.items.length, 0) === 0;
    });
    expect(empty).toEqual([]);
  });
});
