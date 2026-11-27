import type { Listing, WeeklyHours } from "../types";

const TZ = "America/Nassau";

/** Current day-of-week (0 = Sunday) and minutes since midnight in The Bahamas. */
export function nassauNow(at: Date = new Date()): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(at);
  const wd = parts.find((p) => p.type === "weekday")?.value ?? "Sun";
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(wd);
  return { day, minutes: h * 60 + m };
}

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export type OpenState = { known: false } | { known: true; open: boolean; closesAt?: string; opensAt?: string; lateNight: boolean };

/** Only answers when hours are present AND marked verified; otherwise "unknown". */
export function openState(l: Pick<Listing, "hours" | "hoursVerified">, at: Date = new Date()): OpenState {
  if (!l.hours || !l.hoursVerified) return { known: false };
  const { day, minutes } = nassauNow(at);
  const h: WeeklyHours = l.hours;
  const late = isLateNight(h);
  const today = h[day as 0];
  const yesterday = h[((day + 6) % 7) as 0];
  // Still open from yesterday's late shift?
  if (yesterday) {
    const o = toMin(yesterday.open);
    const c = toMin(yesterday.close);
    if (c <= o && minutes < c) return { known: true, open: true, closesAt: yesterday.close, lateNight: late };
  }
  if (today) {
    const o = toMin(today.open);
    const c = toMin(today.close);
    const overnight = c <= o;
    if (minutes >= o && (overnight || minutes < c)) return { known: true, open: true, closesAt: today.close, lateNight: late };
    if (minutes < o) return { known: true, open: false, opensAt: today.open, lateNight: late };
  }
  // find next opening
  for (let i = 1; i <= 7; i++) {
    const d = h[((day + i) % 7) as 0];
    if (d) return { known: true, open: false, opensAt: `${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][(day + i) % 7]} ${d.open}`, lateNight: late };
  }
  return { known: true, open: false, lateNight: late };
}

/** Closes at or after 23:00 on at least one day. */
export function isLateNight(h?: WeeklyHours): boolean {
  if (!h) return false;
  return Object.values(h).some((d) => d && (toMin(d.close) >= 23 * 60 || toMin(d.close) < toMin(d.open)));
}

export function formatTime(t: string): string {
  const [hh, mm] = t.split(":").map(Number);
  if (hh === 23 && mm === 59) return "midnight";
  const suffix = hh >= 12 ? "pm" : "am";
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return mm ? `${h12}:${String(mm).padStart(2, "0")}${suffix}` : `${h12}${suffix}`;
}
