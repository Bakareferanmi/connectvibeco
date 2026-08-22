// Server-only data helpers. Only import this from Server Components (page.tsx
// files) — never from a "use client" component. Used to render listing pages
// with data already in hand, instead of shipping a blank shell that fetches
// client-side after hydration.
import { sql } from "@/lib/db";
import type { EventListing, TripListing } from "@/lib/types";

export async function getEvents(): Promise<EventListing[]> {
  const rows = await sql`SELECT * FROM events ORDER BY created_at DESC`;
  return rows as EventListing[];
}

export async function getTrips(): Promise<TripListing[]> {
  const rows = await sql`SELECT * FROM trips ORDER BY created_at DESC`;
  return rows as TripListing[];
}
