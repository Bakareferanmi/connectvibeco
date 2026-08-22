import TripDetailView from "@/components/TripDetailView";
import { sql } from "@/lib/db";
import type { TripListing } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getTrip(id: string): Promise<TripListing | null> {
  const rows = await sql`SELECT * FROM trips WHERE id = ${id} LIMIT 1`;
  return (rows[0] as TripListing) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trip = await getTrip(id);
  if (!trip) return { title: "Connect Vibe Co" };
  return { title: `${trip.title}, Connect Vibe Co`, description: trip.description };
}

export default async function TripDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Fetched once here (server-side) and handed straight to the client view —
  // avoids the client re-fetching the entire /api/trips collection just to
  // find this one row on mount.
  const trip = await getTrip(id);
  return <TripDetailView initialTrip={trip} />;
}
