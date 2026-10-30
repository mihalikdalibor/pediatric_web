/**
 * Custom on-brand pediatric illustration — a friendly "doctor bear" in a soft,
 * magical scene. Used as the hero focal point in place of a real photo
 * (the original site had no real photography). Swap for real imagery anytime.
 */
export function HeroScene() {
  return (
    <svg viewBox="0 0 500 540" fill="none" className="w-full h-full" role="img" aria-label="Ilustrácia priateľského medvedíka – detský lekár">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4FCE2" />
          <stop offset="1" stopColor="#FFFFFF" />
        </linearGradient>
        <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#BFE86E" />
          <stop offset="1" stopColor="#8FD53A" />
        </linearGradient>
        <linearGradient id="hill2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A3DB2E" />
          <stop offset="1" stopColor="#6FBE1F" />
        </linearGradient>
        <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FDE68A" />
          <stop offset="1" stopColor="#FBBF24" />
        </radialGradient>
        <linearGradient id="fur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C58B5A" />
          <stop offset="1" stopColor="#A86E3F" />
        </linearGradient>
      </defs>

      {/* backdrop */}
      <rect width="500" height="540" rx="40" fill="url(#sky)" />

      {/* sun + rays */}
      <g className="spin-slower" style={{ transformOrigin: "402px 96px" }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x="400" y="44" width="4" height="16" rx="2" fill="#FBBF24" opacity="0.5"
            transform={`rotate(${i * 30} 402 96)`} />
        ))}
      </g>
      <circle cx="402" cy="96" r="34" fill="url(#sun)" />

      {/* soft clouds */}
      <g fill="#FFFFFF" opacity="0.9">
        <ellipse cx="120" cy="92" rx="46" ry="20" />
        <ellipse cx="150" cy="80" rx="30" ry="16" />
        <ellipse cx="300" cy="150" rx="34" ry="14" opacity="0.7" />
      </g>

      {/* hills */}
      <path d="M0 430 C120 380 200 420 280 410 C360 400 440 370 500 392 L500 540 L0 540 Z" fill="url(#hill)" />
      <path d="M0 470 C140 430 240 470 330 458 C410 448 470 470 500 460 L500 540 L0 540 Z" fill="url(#hill2)" />

      {/* little plants */}
      <g stroke="#4F9D14" strokeWidth="4" strokeLinecap="round">
        <path d="M70 470 L70 448" /><path d="M70 458 L60 450" /><path d="M70 458 L80 450" />
        <path d="M440 478 L440 456" /><path d="M440 466 L431 458" /><path d="M440 466 L449 458" />
      </g>

      {/* shadow */}
      <ellipse cx="250" cy="470" rx="120" ry="22" fill="#3E7A11" opacity="0.18" />

      {/* ===== BEAR ===== */}
      <g>
        {/* ears */}
        <circle cx="186" cy="168" r="32" fill="url(#fur)" />
        <circle cx="314" cy="168" r="32" fill="url(#fur)" />
        <circle cx="186" cy="168" r="16" fill="#E9C19A" />
        <circle cx="314" cy="168" r="16" fill="#E9C19A" />

        {/* body / lab coat */}
        <path d="M150 360 C150 300 196 270 250 270 C304 270 350 300 350 360 L350 460 C350 470 342 476 332 476 L168 476 C158 476 150 470 150 460 Z" fill="#FFFFFF" />
        <path d="M250 274 L250 470" stroke="#E2EFC4" strokeWidth="3" />
        {/* coat shading */}
        <path d="M150 360 C150 300 196 270 250 270 L250 300 C214 300 182 320 178 372 Z" fill="#F4FCE2" opacity="0.8" />
        {/* coat pocket + pen */}
        <rect x="196" y="392" width="40" height="30" rx="6" fill="#F0FCD9" stroke="#DBF2A6" strokeWidth="2" />
        <rect x="214" y="386" width="5" height="20" rx="2.5" fill="#F97316" />

        {/* arms */}
        <path d="M168 348 C140 360 130 400 146 432 C152 444 168 442 172 430 L186 372 Z" fill="url(#fur)" />
        <path d="M332 348 C360 360 370 400 354 432 C348 444 332 442 328 430 L314 372 Z" fill="url(#fur)" />
        <circle cx="156" cy="430" r="18" fill="#C58B5A" />
        <circle cx="344" cy="430" r="18" fill="#C58B5A" />

        {/* head */}
        <circle cx="250" cy="226" r="92" fill="url(#fur)" />
        {/* muzzle */}
        <ellipse cx="250" cy="258" rx="52" ry="42" fill="#F3DCC1" />
        <ellipse cx="250" cy="244" rx="12" ry="9" fill="#5A3B22" />
        <path d="M250 253 L250 268 M250 268 C250 276 242 280 236 276 M250 268 C250 276 258 280 264 276" stroke="#7A5230" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {/* eyes (happy) */}
        <path d="M210 214 C216 206 228 206 234 214" stroke="#3D2815" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M266 214 C272 206 284 206 290 214" stroke="#3D2815" strokeWidth="5" strokeLinecap="round" fill="none" />
        {/* cheeks */}
        <circle cx="196" cy="246" r="13" fill="#F9A8A8" opacity="0.55" />
        <circle cx="304" cy="246" r="13" fill="#F9A8A8" opacity="0.55" />

        {/* head mirror (doctor) */}
        <rect x="214" y="150" width="72" height="14" rx="7" fill="#4F9D14" />
        <circle cx="250" cy="157" r="22" fill="#EAF9CC" stroke="#66C41C" strokeWidth="5" />
        <circle cx="250" cy="157" r="8" fill="#66C41C" />
        <circle cx="245" cy="152" r="3" fill="#fff" opacity="0.9" />

        {/* stethoscope */}
        <path d="M214 300 C206 330 210 360 236 372" stroke="#3E7A11" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M286 300 C300 326 300 356 286 372" stroke="#3E7A11" strokeWidth="6" fill="none" strokeLinecap="round" />
        <circle cx="262" cy="392" r="16" fill="#66C41C" stroke="#4F9D14" strokeWidth="4" />
        <circle cx="262" cy="392" r="6" fill="#EAF9CC" />
      </g>

      {/* heart balloon in paw */}
      <g className="mfloat-2" style={{ transformOrigin: "356px 360px" }}>
        <path d="M356 400 C356 388 348 374 344 366" stroke="#EA6A0A" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M356 356 C356 356 332 342 332 324 C332 314 340 308 348 308 C352 308 356 311 357 316 C358 311 362 308 366 308 C374 308 382 314 382 324 C382 342 356 356 356 356Z" fill="#F97316" />
        <ellipse cx="348" cy="320" rx="5" ry="7" fill="#fff" opacity="0.5" />
      </g>

      {/* floating sparkles */}
      <g fill="#FBBF24">
        <path className="mfloat-4" d="M120 250 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3Z" opacity="0.8" />
        <path className="mfloat-6" d="M388 240 l2.5 7 7 2.5 -7 2.5 -2.5 7 -2.5 -7 -7 -2.5 7 -2.5Z" opacity="0.7" />
      </g>
      <g fill="#66C41C" opacity="0.5">
        <rect className="mfloat-3" x="96" y="330" width="7" height="22" rx="3" />
        <rect className="mfloat-3" x="88" y="338" width="22" height="7" rx="3" />
      </g>
    </svg>
  );
}
