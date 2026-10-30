import type { SVGProps } from "react";

/**
 * Teplomer
 *
 * Kreslené jednotným rukopisom: plátno 48 × 48, ťahy hrúbky 2.2, zaoblené
 * konce. Farbu neurčuje ikona — dedí ju cez `currentColor`, aby sa dala
 * ladiť podľa pozadia, na ktorom práve leží.
 */
export function Thermometer(props: SVGProps<SVGSVGElement>) {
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
      <path d="M20 30V11a4 4 0 0 1 8 0v19a7 7 0 1 1-8 0Z" />
      <circle cx="24" cy="35" r="3" fill="currentColor" stroke="none" />
      <path d="M31 14h4M31 20h4M31 26h4" />
    </svg>
  );
}
