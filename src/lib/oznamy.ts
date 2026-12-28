import type { Announcement } from "@/cms/types";

function todayIso(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Oznamy viditeľné dnes (aktívne + v dátumovom okne), zoradené podľa priority. */
export function visibleAnnouncements(list: Announcement[], now = new Date()): Announcement[] {
  const today = todayIso(now);
  return list
    .filter((a) => a.active)
    .filter((a) => !a.dateFrom || a.dateFrom <= today)
    .filter((a) => !a.dateTo || a.dateTo >= today)
    .sort((a, b) => (b.priority || 0) - (a.priority || 0));
}

