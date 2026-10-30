import type { SVGProps } from "react";

/**
 * Srdce s tepovou krivkou
 *
 * Kreslené jednotným rukopisom: plátno 48 × 48, ťahy hrúbky 2.2, zaoblené
 * konce. Farbu neurčuje ikona — dedí ju cez `currentColor`, aby sa dala
 * ladiť podľa pozadia, na ktorom práve leží.
 */
export function HeartPulse(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <path d="M24 41S8 30 8 19c0-5.5 4-9 9-9 3 0 5.6 1.8 7 4.6C25.4 11.8 28 10 31 10c5 0 9 3.5 9 9 0 11-16 22-16 22Z" />
      <path d="M13 22h5l3-6 4.5 12L28 21l2 3h5" />
    </svg>
  );
}
