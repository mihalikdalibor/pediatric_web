import type { SVGProps } from "react";

/**
 * Lekárnička
 *
 * Kreslené jednotným rukopisom: plátno 48 × 48, ťahy hrúbky 2.2, zaoblené
 * konce. Farbu neurčuje ikona — dedí ju cez `currentColor`, aby sa dala
 * ladiť podľa pozadia, na ktorom práve leží.
 */
export function FirstAidKit(props: SVGProps<SVGSVGElement>) {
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
      <rect x="7" y="15" width="34" height="24" rx="4" />
      <path d="M18 15v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3" />
      <path d="M24 21v12M18 27h12" />
    </svg>
  );
}
