import type { SVGProps } from "react";

/**
 * Molekula
 *
 * Kreslené jednotným rukopisom: plátno 48 × 48, ťahy hrúbky 2.2, zaoblené
 * konce. Farbu neurčuje ikona — dedí ju cez `currentColor`, aby sa dala
 * ladiť podľa pozadia, na ktorom práve leží.
 */
export function Molecule(props: SVGProps<SVGSVGElement>) {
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
      <circle cx="24" cy="11" r="4" />
      <circle cx="11" cy="34" r="4" />
      <circle cx="37" cy="34" r="4" />
      <circle cx="24" cy="26" r="3.5" />
      <path d="M24 15v7M21 28.5l-6.5 3.5M27 28.5l6.5 3.5" />
    </svg>
  );
}
