import { JS_TO_DAY, DAY_LABELS } from "@/data/content";
import type { DayKey, HoursRow, Vacation, Announcement } from "@/cms/types";

/** Minimal className combiner (no external deps). */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** Format a service price the same way the original site did. */
export function formatPrice(p: number | string, unit = "€"): string {
  if (p === "" || p == null) return "–";
  const n = typeof p === "number" ? p : parseFloat(String(p).replace(",", "."));
  if (isNaN(n)) return String(p);
  if (n === 0) return "podľa dohody";
  return `${n.toFixed(2).replace(".", ",")} ${unit}`;
}

export function formatDateSk(iso?: string | null): string {
  if (!iso) return "";
  try {
    return new Date(iso + "T00:00:00").toLocaleDateString("sk-SK", {
      day: "numeric", month: "long", year: "numeric",
    });
  } catch {
    return iso;
  }
}

function parseTime(v: string): number | null {
  if (!v) return null;
  const [h, m] = v.split(":").map(Number);
  if (isNaN(h) || isNaN(m)) return null;
  return h * 60 + m;
}

/** „08:00“ → „8:00“ — do viet a tabuľky bez úvodnej nuly. */
export function formatTime(t: string): string {
  return t.replace(/^0(?=\d)/, "");
}

/** „7:30“ → 7.5. Neplatný alebo prázdny vstup → null. */
export function timeToHours(v: string): number | null {
  const m = parseTime(v);
  return m == null ? null : m / 60;
}

function todayIso(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Je dovolenka aktívna pre daný deň? (prázdne dátumy = neobmedzene) */
export function vacationActive(vacation: Vacation, now = new Date()): boolean {
  if (!vacation?.active) return false;
  const today = todayIso(now);
  if (vacation.from && today < vacation.from) return false;
  if (vacation.to && today > vacation.to) return false;
  return true;
}

export type ClinicStatus = "open" | "closed" | "vacation";

/** Živý stav ambulancie podľa CMS hodín a dovolenky. */
export function getClinicStatus(
  hours: Record<DayKey, HoursRow>,
  vacation: Vacation,
  now = new Date(),
): { status: ClinicStatus; todayKey: DayKey; row: HoursRow } {
  const todayKey = JS_TO_DAY[now.getDay()];
  const row = hours[todayKey];
  if (vacationActive(vacation, now)) return { status: "vacation", todayKey, row };

  const t = now.getHours() * 60 + now.getMinutes();
  let status: ClinicStatus = "closed";
  if (row?.open) {
    const ranges: Array<[number | null, number | null]> = [
      [parseTime(row.mFrom), parseTime(row.mTo)],
      [parseTime(row.aFrom), parseTime(row.aTo)],
    ];
    for (const [from, to] of ranges) {
      if (from != null && to != null && t >= from && t < to) status = "open";
    }
  }
  return { status, todayKey, row };
}

const DAY_ACCUSATIVE: Record<DayKey, string> = {
  pondelok: "v pondelok", utorok: "v utorok", streda: "v stredu", stvrtok: "vo štvrtok",
  piatok: "v piatok", sobota: "v sobotu", nedela: "v nedeľu",
};

/** Popis najbližšieho otvorenia, napr. „Otvára zajtra o 7:30“. */
export function nextOpenLabel(
  hours: Record<DayKey, HoursRow>,
  vacation: Vacation,
  now = new Date(),
): string {
  if (vacationActive(vacation, now)) {
    return vacation.to ? `Dovolenka do ${formatDateSk(vacation.to)}` : "Dovolenka";
  }
  for (let add = 0; add < 8; add++) {
    const d = new Date(now);
    d.setDate(now.getDate() + add);
    if (vacationActive(vacation, d)) continue;
    const key = JS_TO_DAY[d.getDay()];
    const row = hours[key];
    if (!row?.open) continue;
    // Dnes môže nasledovať aj popoludnie — počas obeda sa otvára „dnes o 13:00“.
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const zaciatok = [row.mFrom, row.aFrom].find((z) => {
      const min = parseTime(z);
      return min != null && (add > 0 || nowMin < min);
    });
    if (!zaciatok) continue;
    const dayWord = add === 0 ? "dnes" : add === 1 ? "zajtra" : DAY_ACCUSATIVE[key];
    return `Otvára ${dayWord} o ${formatTime(zaciatok)}`;
  }
  return "";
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

export { DAY_LABELS };
