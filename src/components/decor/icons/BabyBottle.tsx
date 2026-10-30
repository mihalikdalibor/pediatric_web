import type { SVGProps } from "react";

/**
 * Dojčenská fľaša
 *
 * Kreslené jednotným rukopisom: plátno 48 × 48, ťahy hrúbky 2.2, zaoblené
 * konce. Farbu neurčuje ikona — dedí ju cez `currentColor`, aby sa dala
 * ladiť podľa pozadia, na ktorom práve leží.
 */
export function BabyBottle(props: SVGProps<SVGSVGElement>) {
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
      <path d="M22 5h4v5h-4z" />
      <path d="M19 15a5 5 0 0 1 10 0" />
      <rect x="17" y="15" width="14" height="26" rx="4" />
      <path d="M20 23h8M20 30h8" />
    </svg>
  );
}
