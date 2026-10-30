import type { SVGProps } from "react";

/**
 * Injekčná striekačka
 *
 * Kreslené jednotným rukopisom: plátno 48 × 48, ťahy hrúbky 2.2, zaoblené
 * konce. Farbu neurčuje ikona — dedí ju cez `currentColor`, aby sa dala
 * ladiť podľa pozadia, na ktorom práve leží.
 */
export function Syringe(props: SVGProps<SVGSVGElement>) {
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
      <g transform="rotate(-45 24 24)">
        <rect x="14" y="20" width="20" height="8" rx="1.5" />
        <path d="M34 24h7M14 24H8M8 20v8M20 20v8M25.5 20v8" />
      </g>
    </svg>
  );
}
