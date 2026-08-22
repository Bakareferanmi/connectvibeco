import EventDetailView from "@/components/EventDetailView";
import { sql } from "@/lib/db";
import type { EventListing } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getEvent(id: string): Promise<EventListing | null> {
  const rows = await sql`SELECT * FROM events WHERE id = ${id} LIMIT 1`;
  return (rows[0] as EventListing) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event) return { title: "Connect Vibe Co" };
  return { title: `${event.title}, Connect Vibe Co`, description: event.description };
}

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Fetched once here (server-side) and handed straight to the client view —
  // avoids the client re-fetching the entire /api/events collection just to
  // find this one row on mount.
  const event = await getEvent(id);
  return <EventDetailView initialEvent={event} />;
}
