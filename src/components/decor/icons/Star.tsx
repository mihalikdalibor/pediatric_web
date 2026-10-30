import type { SVGProps } from "react";

/**
 * Hviezda
 *
 * Kreslené jednotným rukopisom: plátno 48 × 48, ťahy hrúbky 2.2, zaoblené
 * konce. Farbu neurčuje ikona — dedí ju cez `currentColor`, aby sa dala
 * ladiť podľa pozadia, na ktorom práve leží.
 */
export function Star(props: SVGProps<SVGSVGElement>) {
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
      <path d="M24 7l4.6 9.8 10.4 1.4-7.6 7.2 1.9 10.6L24 30.9l-9.3 5.1 1.9-10.6L9 18.2l10.4-1.4z" />
    </svg>
  );
}
