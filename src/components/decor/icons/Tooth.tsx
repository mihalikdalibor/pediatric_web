import type { SVGProps } from "react";

/**
 * Zúbok
 *
 * Kreslené jednotným rukopisom: plátno 48 × 48, ťahy hrúbky 2.2, zaoblené
 * konce. Farbu neurčuje ikona — dedí ju cez `currentColor`, aby sa dala
 * ladiť podľa pozadia, na ktorom práve leží.
 */
export function Tooth(props: SVGProps<SVGSVGElement>) {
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
      <path d="M24 9c-4.5 0-5.5-2-9.5-2C10.7 7 9 10 9 14.5c0 7 2.7 9 3.7 14.5.9 4.6 1.8 9 4.5 9s2.7-7.5 6.8-7.5 4.1 7.5 6.8 7.5 3.6-4.4 4.5-9C36.3 23.5 39 21.5 39 14.5 39 10 37.3 7 33.5 7 29.5 7 28.5 9 24 9Z" />
    </svg>
  );
}
