import type { SVGProps } from "react";

/**
 * Stetoskop
 *
 * Kreslené jednotným rukopisom: plátno 48 × 48, ťahy hrúbky 2.2, zaoblené
 * konce. Farbu neurčuje ikona — dedí ju cez `currentColor`, aby sa dala
 * ladiť podľa pozadia, na ktorom práve leží.
 */
export function Stethoscope(props: SVGProps<SVGSVGElement>) {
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
      <path d="M13 7v9a9 9 0 0 0 18 0V7" />
      <circle cx="13" cy="6" r="2" fill="currentColor" stroke="none" />
      <circle cx="31" cy="6" r="2" fill="currentColor" stroke="none" />
      <path d="M22 25v5a8 8 0 0 0 16 0v-3" />
      <circle cx="38" cy="20" r="4.5" />
    </svg>
  );
}
