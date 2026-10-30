import type { SVGProps } from "react";

/**
 * Karta pacienta
 *
 * Kreslené jednotným rukopisom: plátno 48 × 48, ťahy hrúbky 2.2, zaoblené
 * konce. Farbu neurčuje ikona — dedí ju cez `currentColor`, aby sa dala
 * ladiť podľa pozadia, na ktorom práve leží.
 */
export function Clipboard(props: SVGProps<SVGSVGElement>) {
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
      <rect x="11" y="10" width="26" height="31" rx="3" />
      <rect x="18" y="6" width="12" height="7" rx="2" />
      <path d="M17 25l4 4 9-10" />
    </svg>
  );
}
