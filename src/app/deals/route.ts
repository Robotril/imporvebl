import { redirect } from "next/navigation";

// The Deals section was removed; old links go to the homepage.
export function GET() {
  redirect("/");
}
