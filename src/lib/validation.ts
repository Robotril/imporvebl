import { z } from "zod";
import { categoryById } from "./data/categories";
import { islandById } from "./data/islands";

const phone = z
  .string()
  .trim()
  .optional()
  .transform((v) => v || undefined)
  .refine((v) => !v || v.replace(/\D/g, "").length >= 7, "Enter a phone number with at least 7 digits, for example 242 555 0123.");

const url = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? (/^https?:\/\//i.test(v) ? v : `https://${v}`) : undefined))
  .refine((v) => {
    if (!v) return true;
    try {
      new URL(v);
      return true;
    } catch {
      return false;
    }
  }, "That doesn't look like a web address.");

export const listingSubmission = z.object({
  name: z.string().trim().min(2, "Enter the business name.").max(120),
  categoryId: z.string().refine((v) => categoryById.has(v), "Choose a category."),
  islandId: z.string().refine((v) => islandById.has(v), "Choose an island."),
  settlement: z.string().trim().min(2, "Enter the settlement or area, for example Rock Sound.").max(80),
  address: z.string().trim().max(160).optional(),
  description: z.string().trim().min(20, "Describe the business in at least 20 characters.").max(600, "Keep the description under 600 characters."),
  services: z.string().trim().max(400).optional(),
  phone,
  email: z.string().trim().optional().transform((v) => v || undefined).refine((v) => !v || z.string().email().safeParse(v).success, "Enter a valid email address."),
  website: url,
  mobile: z.boolean().optional(),
  contactName: z.string().trim().min(2, "Enter your name.").max(80),
  contactEmail: z.string().trim().email("Enter an email we can reach you at."),
  relationship: z.enum(["owner", "employee", "customer"]),
  agree: z.literal(true, { message: "Please confirm the information is accurate." }),
});

export const reviewSubmission = z.object({
  listingId: z.string().min(1),
  author: z.string().trim().min(2, "Enter your name.").max(60),
  rating: z.coerce.number().int().min(1, "Choose a rating.").max(5),
  title: z.string().trim().max(100).optional(),
  body: z.string().trim().min(30, "Tell people a little more: at least 30 characters.").max(2000),
  visitedOn: z.string().trim().optional(),
  receipt: z.boolean().optional(),
  website: z.string().max(0).optional(), // honeypot
});

export const reportSubmission = z.object({
  listingId: z.string().min(1),
  reason: z.enum(["closed", "contact", "hours", "location", "duplicate", "other"]),
  details: z.string().trim().max(1000).optional(),
});

export const editSubmission = z.object({
  listingId: z.string().min(1),
  description: z.string().trim().min(20).max(600),
  phone,
  website: url,
  services: z.string().trim().max(400).optional(),
  offer: z.string().trim().max(140).optional(),
  hours: z.string().trim().max(400).optional(),
});

export type FieldErrors = Record<string, string>;

export function fieldErrors(e: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const i of e.issues) {
    const k = String(i.path[0] ?? "form");
    out[k] ??= i.message;
  }
  return out;
}
