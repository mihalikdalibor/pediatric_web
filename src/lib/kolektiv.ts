import type { TeamMember } from "@/cms/types";
import { naAdresu } from "@/lib/richtext";

/** Základ kotvy z mena. Prázdne meno → `clen-<id>`. */
function zakladKotvy(m: TeamMember): string {
  return m.name.trim() ? naAdresu(m.name) : `clen-${m.id}`;
}

/** Kotva profilu v rámci /kolektiv. Rovnaké meno dvakrát → druhému sa pridá id. */
export function memberAnchor(m: TeamMember, all: TeamMember[]): string {
  const base = zakladKotvy(m);
  for (const x of all) {
    if (x.id === m.id) break;
    if (zakladKotvy(x) === base) return `${base}-${m.id}`;
  }
  return base;
}

/** Má člen profil, ktorý sa smie a oplatí ukázať? */
export function hasPublicProfile(m: TeamMember): boolean {
  const p = m.profile;
  if (!p?.enabled) return false;
  const milestones = p.milestones ?? [];
  return !!(
    (p.intro ?? "").trim() ||
    (p.bio ?? "").trim() ||
    milestones.some((x) => (x.text ?? "").trim() || (x.period ?? "").trim())
  );
}

/** Text → odseky. Prázdny riadok oddeľuje odseky, prázdne odseky vypadnú. */
export function paragraphs(text: string): string[] {
  return (text ?? "")
    .replace(/\r\n?/g, "\n")
    .split(/\n[ \t]*\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}
