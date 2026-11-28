// Text utilities shared by indexing and querying.

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’‘`]/g, "'")
    .replace(/&/g, " and ")
    .replace(/'s\b/g, "s")
    .replace(/'/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const STOPWORDS = new Set(
  "a an the and or of in on at to for from with by near nearby me my i im i'm we our us is are be am was it its this that these those some any best top good great nice cheap find looking look need want get where what which who how can could should would will do does there here around close closest please some something somewhere place places spot spots in bahamas bahama island islands".split(" "),
);

// Words that should never be removed even though they look like stopwords in
// some contexts; they carry intent.
const KEEP = new Set(["open", "late", "now", "tonight", "today", "free", "kids", "family"]);

/** Light English stemmer: enough to match plumbers/plumber, beaches/beach, rentals/rental. */
export function stem(w: string): string {
  if (w.length <= 3) return w;
  if (w.endsWith("ies") && w.length > 4) return w.slice(0, -3) + "y";
  if (w.endsWith("ches") || w.endsWith("shes") || w.endsWith("sses") || w.endsWith("xes")) return w.slice(0, -2);
  if (w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us") && !w.endsWith("is")) return w.slice(0, -1);
  return w;
}

export function tokens(s: string, { keepStop = false } = {}): string[] {
  const out: string[] = [];
  for (const t of normalize(s).split(" ")) {
    if (!t) continue;
    if (!keepStop && STOPWORDS.has(t) && !KEEP.has(t)) continue;
    out.push(t);
  }
  return out;
}

export function stems(s: string, opts?: { keepStop?: boolean }): string[] {
  return tokens(s, opts).map(stem);
}

/** Optimal string alignment distance (Damerau–Levenshtein with adjacent transpositions). */
export function editDistance(a: string, b: string, max = 3): number {
  if (a === b) return 0;
  const al = a.length;
  const bl = b.length;
  if (Math.abs(al - bl) > max) return max + 1;
  let prev2: number[] = new Array(bl + 1).fill(0);
  let prev: number[] = Array.from({ length: bl + 1 }, (_, j) => j);
  let cur: number[] = new Array(bl + 1).fill(0);
  for (let i = 1; i <= al; i++) {
    cur[0] = i;
    let rowMin = cur[0];
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    [prev2, prev, cur] = [prev, cur, prev2];
  }
  return prev[bl];
}

/** Collapse doubled letters and common phonetic swaps: "plummer" ≈ "plumer", "resturant" ≈ "restaurant". */
export function phoneticKey(w: string): string {
  return w
    .replace(/ph/g, "f")
    .replace(/sh/g, "s")
    .replace(/ti(?=[aeiou])/g, "s")
    .replace(/ck/g, "k")
    .replace(/c(?=[eiy])/g, "s")
    .replace(/c/g, "k")
    .replace(/q/g, "k")
    .replace(/z/g, "s")
    .replace(/([a-z])\1+/g, "$1")
    .replace(/(?!^)[aeiou]/g, "");
}

export function maxEditsFor(word: string): number {
  if (word.length <= 3) return 0;
  if (word.length <= 5) return 1;
  return 2;
}

export function trigrams(w: string): Set<string> {
  const s = `  ${w} `;
  const out = new Set<string>();
  for (let i = 0; i < s.length - 2; i++) out.add(s.slice(i, i + 3));
  return out;
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter || 1);
}
