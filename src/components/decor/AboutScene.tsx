/** Warm "cozy clinic corner" illustration for the About section. Decorative. */
export function AboutScene() {
  return (
    <svg viewBox="0 0 480 460" fill="none" className="w-full h-full" role="img" aria-label="Ilustrácia útulnej detskej ambulancie">
      <defs>
        <linearGradient id="aWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F0FCD9" />
          <stop offset="1" stopColor="#FFFFFF" />
        </linearGradient>
        <linearGradient id="aWin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#CFEFF9" />
          <stop offset="1" stopColor="#EAF9CC" />
        </linearGradient>
      </defs>

      <rect width="480" height="460" rx="36" fill="url(#aWall)" />

      {/* window */}
      <rect x="56" y="56" width="200" height="160" rx="20" fill="url(#aWin)" stroke="#A3DB2E" strokeWidth="5" />
      <line x1="156" y1="56" x2="156" y2="216" stroke="#A3DB2E" strokeWidth="4" opacity="0.6" />
      <line x1="56" y1="136" x2="256" y2="136" stroke="#A3DB2E" strokeWidth="4" opacity="0.6" />
      <circle cx="210" cy="100" r="22" fill="#FBBF24" />
      <g className="mfloat-1"><ellipse cx="100" cy="110" rx="26" ry="11" fill="#fff" opacity="0.85" /></g>

      {/* floating heart in window */}
      <g className="mfloat-2" style={{ transformOrigin: "120px 170px" }}>
        <path d="M120 188 C120 188 104 178 104 166 C104 159 109 155 114 155 C117 155 119 157 120 160 C121 157 123 155 126 155 C131 155 136 159 136 166 C136 178 120 188 120 188Z" fill="#F97316" />
      </g>

      {/* growth chart on the right */}
      <rect x="300" y="60" width="120" height="220" rx="16" fill="#FFFFFF" stroke="#E2EFC4" strokeWidth="3" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1="312" y1={92 + i * 32} x2="332" y2={92 + i * 32} stroke="#A3DB2E" strokeWidth="3" strokeLinecap="round" />
      ))}
      <path d="M348 250 L348 150 C348 130 360 118 378 118 C396 118 408 130 408 150" stroke="#66C41C" strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="378" cy="104" r="18" fill="#C58B5A" />
      <circle cx="372" cy="100" r="2.4" fill="#3D2815" />
      <circle cx="384" cy="100" r="2.4" fill="#3D2815" />
      <path d="M374 110 q4 4 8 0" stroke="#7A5230" strokeWidth="2.4" strokeLinecap="round" fill="none" />

      {/* shelf */}
      <rect x="40" y="300" width="400" height="14" rx="7" fill="#DBF2A6" />
      {/* potted plant */}
      <path d="M86 300 L80 270 C78 262 86 256 92 262 C96 250 108 252 108 264 C116 258 124 266 118 274 L112 300 Z" fill="#7BC91E" />
      <path d="M84 300 L100 300 L97 332 L87 332 Z" fill="#F97316" />
      {/* teddy on shelf */}
      <g>
        <circle cx="200" cy="278" r="10" fill="#C58B5A" />
        <circle cx="220" cy="278" r="10" fill="#C58B5A" />
        <circle cx="210" cy="288" r="20" fill="#C58B5A" />
        <circle cx="204" cy="285" r="2.6" fill="#3D2815" />
        <circle cx="216" cy="285" r="2.6" fill="#3D2815" />
        <ellipse cx="210" cy="294" rx="7" ry="5" fill="#F3DCC1" />
      </g>
      {/* blocks */}
      <rect x="300" y="276" width="26" height="26" rx="5" fill="#FBBF24" />
      <rect x="330" y="276" width="26" height="26" rx="5" fill="#5EC8E8" />
      <rect x="315" y="250" width="26" height="26" rx="5" fill="#A3DB2E" />

      {/* floor line */}
      <rect x="36" y="372" width="408" height="52" rx="20" fill="#F4FCE2" />
      <g stroke="#A3DB2E" strokeWidth="3" strokeLinecap="round" opacity="0.5">
        <path d="M120 398 l10 0" /><path d="M260 398 l10 0" /><path d="M350 398 l10 0" />
      </g>
    </svg>
  );
}
