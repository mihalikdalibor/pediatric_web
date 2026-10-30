import type { SVGProps } from "react";

/**
 * Náplasť
 *
 * Kreslené jednotným rukopisom: plátno 48 × 48, ťahy hrúbky 2.2, zaoblené
 * konce. Farbu neurčuje ikona — dedí ju cez `currentColor`, aby sa dala
 * ladiť podľa pozadia, na ktorom práve leží.
 */
export function Bandage(props: SVGProps<SVGSVGElement>) {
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
      <g transform="rotate(-22 24 24)">
        <rect x="8" y="18" width="32" height="12" rx="6" />
        <path d="M18 18v12M30 18v12" />
        <circle cx="21" cy="22" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="24" cy="26" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="27" cy="22" r="1.2" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}
