// Converts between the display strings the app stores/renders ("Sat, Aug 15",
// "7:00 PM", "Aug 14 to Aug 16") and the values native <input type="date">
// and <input type="time"> controls need (ISO "YYYY-MM-DD" and 24h "HH:MM").
// Keeping the stored format unchanged means every existing consumer
// (parseEventDate in EventsPageClient/HomeClient, display strings across
// TicketCard/EventDetailView/dashboard) keeps working without changes.

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

export function dateToIso(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function isoToDate(iso: string): Date | null {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const [, y, m, d] = match;
  return new Date(Number(y), Number(m) - 1, Number(d));
}

// "2026-08-15" -> "Sat, Aug 15"
export function isoDateToDisplay(iso: string): string {
  const date = isoToDate(iso);
  if (!date) return "";
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

// "Sat, Aug 15" -> "2026-08-15" (assumes the current year, same as the
// parseEventDate helpers already do when reading this format back)
export function displayDateToIso(display: string): string {
  if (!display.trim()) return "";
  const cleaned = display.replace(/^[A-Za-z]+,\s*/, "");
  const parsed = new Date(`${cleaned}, ${new Date().getFullYear()}`);
  if (Number.isNaN(parsed.getTime())) return "";
  return dateToIso(parsed);
}

// "19:00" -> "7:00 PM"
export function time24ToDisplay(time24: string): string {
  const match = time24.match(/^(\d{2}):(\d{2})$/);
  if (!match) return "";
  let hour = Number(match[1]);
  const minute = match[2];
  const period = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${hour}:${minute} ${period}`;
}

// "7:00 PM" -> "19:00"
export function displayTimeTo24(display: string): string {
  const match = display.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return "";
  let hour = Number(match[1]);
  const minute = match[2];
  const period = match[3].toUpperCase();
  if (period === "PM" && hour !== 12) hour += 12;
  if (period === "AM" && hour === 12) hour = 0;
  return `${pad(hour)}:${minute}`;
}

// (startIso, endIso) -> "Aug 14 to Aug 16", or just "Aug 22" if same day
export function isoRangeToDisplay(startIso: string, endIso: string): string {
  const start = isoToDate(startIso);
  if (!start) return "";
  const startStr = start.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const end = isoToDate(endIso);
  if (!end || endIso === startIso) return startStr;
  const endStr = end.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${startStr} to ${endStr}`;
}

// "Aug 14 to Aug 16" or "Aug 22" -> { start: "2026-08-14", end: "2026-08-16" }
export function displayRangeToIso(display: string): { start: string; end: string } {
  if (!display.trim()) return { start: "", end: "" };
  const year = new Date().getFullYear();
  const [startPart, endPart] = display.split(" to ").map((s) => s.trim());

  const parseOne = (s?: string) => {
    if (!s) return "";
    const parsed = new Date(`${s}, ${year}`);
    return Number.isNaN(parsed.getTime()) ? "" : dateToIso(parsed);
  };

  const start = parseOne(startPart);
  const end = endPart ? parseOne(endPart) : start;
  return { start, end };
}
