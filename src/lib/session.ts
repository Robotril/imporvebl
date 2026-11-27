import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Audience } from "./types";

// Minimal signed-cookie sessions so the dashboards are protected out of the box.
// This is a stand-in for Supabase Auth (or any OIDC provider): replace
// `getSession` / `signIn` with the provider's helpers and keep `requireRole`.

export type Role = "member" | "owner" | "admin";
export interface Session {
  email: string;
  name: string;
  role: Role;
  listingIds: string[]; // listings this owner manages
  exp: number;
}

const COOKIE = "bs_session";
const secret = () => process.env.AUTH_SECRET || "dev-only-secret-change-me";

function sign(value: string) {
  return crypto.createHmac("sha256", secret()).update(value).digest("base64url");
}

export function encodeSession(s: Session) {
  const v = Buffer.from(JSON.stringify(s)).toString("base64url");
  return `${v}.${sign(v)}`;
}

export function decodeSession(raw?: string): Session | null {
  if (!raw) return null;
  const [v, sig] = raw.split(".");
  if (!v || !sig) return null;
  const expected = sign(v);
  if (expected.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
  try {
    const s = JSON.parse(Buffer.from(v, "base64url").toString()) as Session;
    return s.exp > Date.now() ? s : null;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const c = await cookies();
  return decodeSession(c.get(COOKIE)?.value);
}

export async function setSession(s: Omit<Session, "exp">) {
  const c = await cookies();
  c.set(COOKIE, encodeSession({ ...s, exp: Date.now() + 7 * 86400_000 }), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 7 * 86400 });
}

export async function clearSession() {
  const c = await cookies();
  c.delete(COOKIE);
}

export async function requireRole(role: Role, next: string): Promise<Session> {
  const s = await getSession();
  const rank: Record<Role, number> = { member: 0, owner: 1, admin: 2 };
  if (!s || rank[s.role] < rank[role]) redirect(`/signin?next=${encodeURIComponent(next)}&need=${role}`);
  return s;
}

export async function getAudience(): Promise<Audience> {
  const c = await cookies();
  return c.get("bs_audience")?.value === "local" ? "local" : "visitor";
}
