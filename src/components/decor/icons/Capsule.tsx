import type { SVGProps } from "react";

/**
 * Kapsula
 *
 * Kreslené jednotným rukopisom: plátno 48 × 48, ťahy hrúbky 2.2, zaoblené
 * konce. Farbu neurčuje ikona — dedí ju cez `currentColor`, aby sa dala
 * ladiť podľa pozadia, na ktorom práve leží.
 */
export function Capsule(props: SVGProps<SVGSVGElement>) {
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
      <g transform="rotate(-35 24 24)">
        <rect x="10" y="18" width="28" height="12" rx="6" />
        <path d="M24 18v12" />
      </g>
    </svg>
  );
}
