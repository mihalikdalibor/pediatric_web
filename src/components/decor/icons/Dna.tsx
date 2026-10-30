import type { SVGProps } from "react";

/**
 * Vlákno DNA
 *
 * Kreslené jednotným rukopisom: plátno 48 × 48, ťahy hrúbky 2.2, zaoblené
 * konce. Farbu neurčuje ikona — dedí ju cez `currentColor`, aby sa dala
 * ladiť podľa pozadia, na ktorom práve leží.
 */
export function Dna(props: SVGProps<SVGSVGElement>) {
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
      <path d="M16 5c0 9 16 10 16 19s-16 10-16 19" />
      <path d="M32 5c0 9-16 10-16 19s16 10 16 19" />
      <path d="M18 13h12M17 24h14M18 35h12" />
    </svg>
  );
}
