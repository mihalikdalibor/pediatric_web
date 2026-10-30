import { timeToHours } from "@/lib/utils";
import type { HoursRow } from "@/cms/types";

/**
 * Denný ciferník — 24 hodín po obvode, poludnie hore, polnoc dole.
 * Zelené oblúky ukazujú, kedy sa dnes ordinuje, ručička ukazuje „teraz“.
 *
 * Kreslené vlastnou rukou v štýle ilustrácií webu (mäkké tvary, značková
 * zelená, zlaté akcenty) — žiadna externá knižnica.
 */

const SIZE = 280;
const C = SIZE / 2;
const R = 92; // polomer prstenca (nechá miesto slnku a mesiacu okolo)
const STROKE = 16;
const CIRC = 2 * Math.PI * R;

/** Bod na obvode pre daný čas (0–24 h). */
function pointAt(t: number, radius: number) {
  const rad = ((90 + (t / 24) * 360) * Math.PI) / 180;
  return { x: C + radius * Math.cos(rad), y: C + radius * Math.sin(rad) };
}

/** Oblúk cez stroke-dasharray — spoľahlivejšie než ručne skladaná path. */
function Arc({
  from,
  to,
  color,
  width = STROKE,
  opacity = 1,
}: {
  from: number;
  to: number;
  color: string;
  width?: number;
  opacity?: number;
}) {
  const span = Math.max(0, to - from);
  if (!span) return null;
  return (
    <circle
      cx={C}
      cy={C}
      r={R}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      opacity={opacity}
      strokeDasharray={`${(span / 24) * CIRC} ${CIRC}`}
      strokeDashoffset={-(from / 24) * CIRC}
      transform={`rotate(90 ${C} ${C})`}
    />
  );
}

export function TodayDial({
  row,
  now,
  closed = false,
}: {
  row?: HoursRow;
  now: Date;
  closed?: boolean;
}) {
  const nowT = now.getHours() + now.getMinutes() / 60;
  // Značka „teraz“ žije v prstenci, nie v strede — inak by prekrývala text.
  const nowIn = pointAt(nowT, R - STROKE / 2 - 5);
  const nowOut = pointAt(nowT, R + STROKE / 2 + 6);

  const m1 = timeToHours(row?.mFrom ?? "");
  const m2 = timeToHours(row?.mTo ?? "");
  const a1 = timeToHours(row?.aFrom ?? "");
  const a2 = timeToHours(row?.aTo ?? "");

  const sun = pointAt(12, R + 28);
  const moon = pointAt(0, R + 28);

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="w-full h-full"
      role="img"
      aria-label="Ciferník dňa so zvýrazneným ordinačným časom"
    >
      <defs>
        <linearGradient id="dialMorning" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A3DB2E" />
          <stop offset="1" stopColor="#4F9D14" />
        </linearGradient>
        <linearGradient id="dialAfternoon" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7BC91E" />
          <stop offset="1" stopColor="#66C41C" />
        </linearGradient>
        <radialGradient id="dialCore" cx="0.5" cy="0.38" r="0.7">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#F4FCE2" />
        </radialGradient>
        <filter id="dialShadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="5" stdDeviation="7" floodColor="#3E7A11" floodOpacity="0.16" />
        </filter>
      </defs>

      {/* dráha ciferníka */}
      <circle cx={C} cy={C} r={R} fill="none" stroke="#E2EFC4" strokeWidth={STROKE} />

      {/* ordinačné okná */}
      {!closed && m1 != null && m2 != null && (
        <Arc from={m1} to={m2} color="url(#dialMorning)" />
      )}
      {!closed && a1 != null && a2 != null && (
        <Arc from={a1} to={a2} color="url(#dialAfternoon)" />
      )}
      {/* obedňajšia prestávka ako zlatá medzera */}
      {!closed && m2 != null && a1 != null && a1 > m2 && (
        <Arc from={m2} to={a1} color="#FCD34D" width={7} opacity={0.85} />
      )}

      {/* hodinové značky — každé 3 hodiny */}
      {[0, 3, 6, 9, 12, 15, 18, 21].map((h) => {
        const p1 = pointAt(h, R - STROKE / 2 - 5);
        const p2 = pointAt(h, R - STROKE / 2 - 11);
        return (
          <line
            key={h}
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke="#86946A"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.4"
          />
        );
      })}

      {/* slnko hore (poludnie) */}
      <g className="spin-slower" style={{ transformOrigin: `${sun.x}px ${sun.y}px` }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <rect
            key={i}
            x={sun.x - 1.4}
            y={sun.y - 17}
            width="2.8"
            height="5.5"
            rx="1.4"
            fill="#FBBF24"
            opacity="0.75"
            transform={`rotate(${i * 45} ${sun.x} ${sun.y})`}
          />
        ))}
      </g>
      <circle cx={sun.x} cy={sun.y} r="8.5" fill="#FBBF24" />
      <circle cx={sun.x - 2.5} cy={sun.y - 2.5} r="2.6" fill="#FDE68A" />

      {/* mesiac dole (polnoc) */}
      <path
        d={`M ${moon.x + 4} ${moon.y - 8} a 8.5 8.5 0 1 0 0 16 a 10.5 10.5 0 0 1 0 -16 Z`}
        fill="#C2E86E"
        opacity="0.8"
      />
      <circle cx={moon.x - 13} cy={moon.y - 9} r="1.6" fill="#A3DB2E" opacity="0.7" />
      <circle cx={moon.x + 14} cy={moon.y + 7} r="1.3" fill="#A3DB2E" opacity="0.55" />

      {/* stred — podklad pre text */}
      <circle cx={C} cy={C} r={R - STROKE / 2 - 10} fill="url(#dialCore)" filter="url(#dialShadow)" />

      {/* značka „teraz“ */}
      <line
        x1={nowIn.x}
        y1={nowIn.y}
        x2={nowOut.x}
        y2={nowOut.y}
        stroke="#F97316"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx={nowOut.x} cy={nowOut.y} r="6" fill="#F97316" />
      <circle cx={nowOut.x} cy={nowOut.y} r="2.4" fill="#FFF3E8" />
    </svg>
  );
}
