import type { SVGProps } from "react";

/**
 * Medvedík
 *
 * Kreslené jednotným rukopisom: plátno 48 × 48, ťahy hrúbky 2.2, zaoblené
 * konce. Farbu neurčuje ikona — dedí ju cez `currentColor`, aby sa dala
 * ladiť podľa pozadia, na ktorom práve leží.
 */
export function TeddyBear(props: SVGProps<SVGSVGElement>) {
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
      <circle cx="14" cy="14" r="5.5" />
      <circle cx="34" cy="14" r="5.5" />
      <circle cx="24" cy="27" r="13" />
      <circle cx="19" cy="25" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="29" cy="25" r="1.5" fill="currentColor" stroke="none" />
      <path d="M21 31c1.8 1.8 4.2 1.8 6 0" />
    </svg>
  );
}
