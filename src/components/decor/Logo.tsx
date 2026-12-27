/**
 * DOČASNÉ LOGO — medvedík so srdiečkom namiesto ňufáka.
 *
 * Keď príde hotové logo, stačí vymeniť obsah tohto súboru (napr. za <img>);
 * používa ho hlavička aj pätička. Je štvorcové, veľkosť určuje `className`.
 */
export function Logo({ className = "", farba = "#24500B", svetla = "#FFFFFF" }: { className?: string; farba?: string; svetla?: string }) {
  return (
    <svg viewBox="0 0 64 60" className={className} aria-hidden>
      <g fill={farba}>
        <circle cx="13" cy="14" r="10.5" /><circle cx="51" cy="14" r="10.5" />
        <ellipse cx="32" cy="33" rx="27" ry="25" />
      </g>
      <circle cx="13" cy="14" r="5" fill="#A9DD3B" /><circle cx="51" cy="14" r="5" fill="#A9DD3B" />
      <ellipse cx="32" cy="42" rx="15.5" ry="12" fill={svetla} />
      <circle cx="20.5" cy="27.5" r="3.4" fill={svetla} /><circle cx="43.5" cy="27.5" r="3.4" fill={svetla} />
      <path fill="#E2542B" d="M32 44.5C27.5 41.6 25.4 39.3 25.4 36.9C25.4 35 26.8 33.7 28.6 33.7C30 33.7 31.3 34.5 32 35.8C32.7 34.5 34 33.7 35.4 33.7C37.2 33.7 38.6 35 38.6 36.9C38.6 39.3 36.5 41.6 32 44.5Z" />
      <path d="M26.5 47.2Q32 51.6 37.5 47.2" fill="none" stroke={farba} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
