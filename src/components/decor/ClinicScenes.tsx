/**
 * Ilustrovaná prehliadka ambulancie — štyri scény kreslené v rovnakom
 * plochom, mäkkom štýle ako medvedík v hlavičke webu.
 *
 * Sú to ILUSTRÁCIE, nie fotografie — sekcia to aj otvorene pomenúva,
 * pretože skutočné fotky priestorov k dispozícii nie sú.
 */

const VB = "0 0 480 340";

/** Spoločné pozadie scény: stena, podlaha a mäkký tieň. */
function Room({ children, floor = "#DBF2A6" }: { children: React.ReactNode; floor?: string }) {
  return (
    <>
      <rect width="480" height="340" rx="26" fill="url(#wall)" />
      <path d="M0 246 H480 V314 A26 26 0 0 1 454 340 H26 A26 26 0 0 1 0 314 Z" fill={floor} />
      <rect x="0" y="244" width="480" height="4" fill="#C2E86E" opacity="0.6" />
      {children}
    </>
  );
}

function Defs() {
  return (
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F7FDEA" />
        <stop offset="1" stopColor="#FFFFFF" />
      </linearGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#CFEFF9" />
        <stop offset="1" stopColor="#EAF9CC" />
      </linearGradient>
      <linearGradient id="sofa" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7BC91E" />
        <stop offset="1" stopColor="#4F9D14" />
      </linearGradient>
      <linearGradient id="furL" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="1" stopColor="#EAF9CC" />
      </linearGradient>
      <linearGradient id="teddy" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#C58B5A" />
        <stop offset="1" stopColor="#A86E3F" />
      </linearGradient>
    </defs>
  );
}

/** Okno so slnkom — opakuje sa vo viacerých scénach. */
function Window({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-6" y="-6" width="124" height="104" rx="16" fill="#FFFFFF" stroke="#DBF2A6" strokeWidth="3" />
      <rect x="2" y="2" width="108" height="88" rx="10" fill="url(#sky)" />
      <circle cx="84" cy="26" r="14" fill="#FBBF24" />
      <circle cx="79" cy="21" r="4.5" fill="#FDE68A" />
      <ellipse cx="34" cy="40" rx="20" ry="8" fill="#FFFFFF" opacity="0.9" />
      <ellipse cx="46" cy="34" rx="13" ry="6" fill="#FFFFFF" opacity="0.9" />
      <path d="M2 74 C26 62 44 78 66 70 C84 64 98 74 110 68 L110 90 L2 90 Z" fill="#A3DB2E" opacity="0.55" />
      <line x1="56" y1="2" x2="56" y2="90" stroke="#DBF2A6" strokeWidth="3" />
      <line x1="2" y1="46" x2="110" y2="46" stroke="#DBF2A6" strokeWidth="3" />
    </g>
  );
}

/** Črepník s rastlinou. */
function Plant({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 C-4 -34 -22 -44 -30 -40 C-26 -18 -12 -4 0 0Z" fill="#66C41C" />
      <path d="M0 0 C4 -40 24 -50 32 -44 C28 -20 12 -4 0 0Z" fill="#7BC91E" />
      <path d="M0 0 C0 -26 8 -46 2 -58 C-4 -46 -2 -26 0 0Z" fill="#4F9D14" />
      <path d="M-20 0 H20 L15 30 A6 6 0 0 1 9 34 H-9 A6 6 0 0 1 -15 30 Z" fill="#F97316" />
      <rect x="-22" y="-4" width="44" height="9" rx="4.5" fill="#EA6A0A" />
    </g>
  );
}

/** Malý medvedík — rovnaká postavička ako v hlavičke, len drobná. */
function Teddy({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="-17" cy="-31" r="8.5" fill="url(#teddy)" />
      <circle cx="17" cy="-31" r="8.5" fill="url(#teddy)" />
      <ellipse cx="0" cy="8" rx="21" ry="19" fill="url(#teddy)" />
      <circle cx="0" cy="-19" r="18" fill="url(#teddy)" />
      <ellipse cx="0" cy="-13" rx="9" ry="7" fill="#F3DCC1" />
      <ellipse cx="0" cy="-17" rx="2.6" ry="2" fill="#5A3B22" />
      <path d="M-8 -24 a4 4 0 0 1 7 0" stroke="#3D2815" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M1 -24 a4 4 0 0 1 7 0" stroke="#3D2815" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="-22" cy="6" rx="6" ry="9" fill="#C58B5A" transform="rotate(-18 -22 6)" />
      <ellipse cx="22" cy="6" rx="6" ry="9" fill="#C58B5A" transform="rotate(18 22 6)" />
      <ellipse cx="0" cy="10" rx="11" ry="9" fill="#E9C19A" />
    </g>
  );
}

/* ─────────────────────────  1 · ČAKÁREŇ  ───────────────────────── */
export function SceneWaiting() {
  return (
    <svg viewBox={VB} className="w-full h-full" role="img" aria-label="Ilustrácia čakárne s pohovkou, hračkami a oknom">
      <Defs />
      <Room>
        <Window x={310} y={54} />

        {/* nástenné hodiny */}
        <circle cx="146" cy="72" r="27" fill="#FFFFFF" stroke="#66C41C" strokeWidth="5" />
        <line x1="146" y1="72" x2="146" y2="56" stroke="#1E2A0F" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="146" y1="72" x2="159" y2="78" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />
        <circle cx="146" cy="72" r="3" fill="#4F9D14" />

        {/* obrázok na stene */}
        <rect x="196" y="52" width="76" height="58" rx="9" fill="#FFFFFF" stroke="#DBF2A6" strokeWidth="3" />
        <path d="M202 100 L222 76 L238 94 L250 82 L266 100 Z" fill="#A3DB2E" />
        <circle cx="252" cy="68" r="7" fill="#FBBF24" />

        {/* pohovka */}
        <rect x="54" y="150" width="196" height="52" rx="20" fill="url(#sofa)" />
        <rect x="42" y="168" width="24" height="66" rx="12" fill="#4F9D14" />
        <rect x="238" y="168" width="24" height="66" rx="12" fill="#4F9D14" />
        <rect x="58" y="188" width="188" height="42" rx="16" fill="#7BC91E" />
        <rect x="74" y="192" width="76" height="32" rx="12" fill="#A3DB2E" opacity="0.65" />
        <rect x="158" y="192" width="76" height="32" rx="12" fill="#A3DB2E" opacity="0.65" />
        <rect x="62" y="228" width="14" height="18" rx="6" fill="#3E7A11" />
        <rect x="228" y="228" width="14" height="18" rx="6" fill="#3E7A11" />
        {/* vankúš so srdiečkom */}
        <rect x="176" y="158" width="46" height="40" rx="12" fill="#FFF3E8" transform="rotate(-8 199 178)" />
        <path d="M199 186 C199 186 187 179 187 171 C187 167 190 165 193 165 C195 165 197 166 199 169 C201 166 203 165 205 165 C208 165 211 167 211 171 C211 179 199 186 199 186Z" fill="#F97316" transform="rotate(-8 199 178)" />

        {/* stolík s knižkami */}
        <rect x="286" y="186" width="112" height="12" rx="6" fill="#EAF9CC" stroke="#C2E86E" strokeWidth="2.5" />
        <rect x="296" y="196" width="9" height="46" rx="4" fill="#C2E86E" />
        <rect x="379" y="196" width="9" height="46" rx="4" fill="#C2E86E" />
        <rect x="304" y="172" width="52" height="8" rx="4" fill="#F97316" />
        <rect x="310" y="164" width="52" height="8" rx="4" fill="#5EC8E8" />
        <rect x="306" y="156" width="46" height="8" rx="4" fill="#FBBF24" />

        <Plant x={432} y={236} s={0.95} />
        <Teddy x={272} y={214} s={0.72} />

        {/* koberček */}
        <ellipse cx="200" cy="284" rx="126" ry="26" fill="#EAF9CC" />
        <ellipse cx="200" cy="284" rx="88" ry="16" fill="#DBF2A6" />
      </Room>
    </svg>
  );
}

/* ─────────────────────────  2 · ORDINÁCIA  ───────────────────────── */
export function SceneOffice() {
  return (
    <svg viewBox={VB} className="w-full h-full" role="img" aria-label="Ilustrácia ordinácie s vyšetrovacím lôžkom a stolom lekárky">
      <Defs />
      <Room floor="#EAF9CC">
        {/* rastová tabuľka */}
        <rect x="44" y="42" width="82" height="118" rx="12" fill="#FFFFFF" stroke="#DBF2A6" strokeWidth="3" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1="54" y1={62 + i * 18} x2={i % 2 ? 76 : 88} y2={62 + i * 18} stroke="#A3DB2E" strokeWidth="3" strokeLinecap="round" />
        ))}
        <path d="M56 148 C74 118 92 108 114 60" stroke="#F97316" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <circle cx="114" cy="60" r="5" fill="#F97316" />

        {/* polička s fľaštičkami */}
        <rect x="150" y="96" width="112" height="9" rx="4.5" fill="#C2E86E" />
        <rect x="160" y="66" width="18" height="30" rx="6" fill="#5EC8E8" opacity="0.85" />
        <rect x="186" y="72" width="16" height="24" rx="6" fill="#FBBF24" opacity="0.9" />
        <rect x="210" y="60" width="20" height="36" rx="7" fill="#A3DB2E" />
        <rect x="238" y="76" width="16" height="20" rx="6" fill="#F97316" opacity="0.85" />

        <Window x={318} y={46} />

        {/* vyšetrovacie lôžko — plné tvary, aby nesplývalo s pozadím */}
        <rect x="42" y="184" width="200" height="30" rx="14" fill="url(#sofa)" />
        <rect x="42" y="172" width="72" height="24" rx="12" fill="#A3DB2E" />
        <rect x="50" y="178" width="56" height="10" rx="5" fill="#EAF9CC" opacity="0.75" />
        <rect x="118" y="190" width="118" height="9" rx="4.5" fill="#EAF9CC" opacity="0.55" />
        <rect x="56" y="214" width="13" height="34" rx="6" fill="#3E7A11" />
        <rect x="215" y="214" width="13" height="34" rx="6" fill="#3E7A11" />

        {/* stôl lekárky */}
        <rect x="270" y="190" width="168" height="16" rx="8" fill="#FFFFFF" stroke="#C2E86E" strokeWidth="3" />
        <rect x="278" y="206" width="152" height="26" rx="6" fill="#EAF9CC" />
        <rect x="284" y="212" width="52" height="14" rx="4" fill="#DBF2A6" />
        <rect x="284" y="232" width="13" height="16" rx="6" fill="#86946A" />
        <rect x="411" y="232" width="13" height="16" rx="6" fill="#86946A" />
        {/* notebook */}
        <path d="M310 190 L320 154 H382 L392 190 Z" fill="#DBF2A6" stroke="#A3DB2E" strokeWidth="2.5" />
        <rect x="326" y="159" width="50" height="25" rx="4" fill="#4F9D14" opacity="0.45" />
        {/* papiere + pero */}
        <rect x="276" y="172" width="32" height="20" rx="3" fill="#FFFFFF" stroke="#C2E86E" strokeWidth="2" transform="rotate(-8 292 182)" />
        <rect x="282" y="178" width="20" height="3" rx="1.5" fill="#C2E86E" transform="rotate(-8 292 182)" />
        <rect x="399" y="168" width="10" height="24" rx="5" fill="#F97316" />

        {/* stetoskop na háčiku */}
        <circle cx="288" cy="60" r="5" fill="#4F9D14" />
        <path d="M288 64 C272 88 284 112 300 116 C316 120 330 108 330 92 L330 78" stroke="#4F9D14" strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="300" cy="122" r="9" fill="#66C41C" stroke="#4F9D14" strokeWidth="3" />

        {/* otočná stolička */}
        <g>
          <ellipse cx="256" cy="212" rx="24" ry="9" fill="#F97316" />
          <rect x="248" y="212" width="16" height="22" rx="6" fill="#EA6A0A" />
          <path d="M236 246 L256 232 L276 246" stroke="#EA6A0A" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="234" cy="248" r="5" fill="#86946A" />
          <circle cx="278" cy="248" r="5" fill="#86946A" />
        </g>
      </Room>
    </svg>
  );
}

/* ─────────────────────────  3 · HRACÍ KÚTIK  ───────────────────────── */
export function ScenePlay() {
  return (
    <svg viewBox={VB} className="w-full h-full" role="img" aria-label="Ilustrácia hracieho kútika s kockami, knižkami a plyšovým medvedíkom">
      <Defs />
      <Room floor="#DBF2A6">
        {/* girlanda */}
        <path d="M20 40 C120 92 340 92 460 36" stroke="#C2E86E" strokeWidth="3" fill="none" />
        {[
          { x: 86, y: 68, c: "#F97316" },
          { x: 150, y: 80, c: "#FBBF24" },
          { x: 216, y: 85, c: "#5EC8E8" },
          { x: 282, y: 83, c: "#A3DB2E" },
          { x: 346, y: 72, c: "#F97316" },
        ].map((f, i) => (
          <path key={i} d={`M${f.x - 11} ${f.y} L${f.x + 11} ${f.y} L${f.x} ${f.y + 20} Z`} fill={f.c} opacity="0.9" />
        ))}

        {/* polica s knihami */}
        <rect x="300" y="122" width="140" height="10" rx="5" fill="#C2E86E" />
        {[
          { x: 312, h: 42, c: "#66C41C" },
          { x: 326, h: 34, c: "#F97316" },
          { x: 338, h: 46, c: "#5EC8E8" },
          { x: 352, h: 36, c: "#FBBF24" },
          { x: 364, h: 44, c: "#A3DB2E" },
        ].map((b, i) => (
          <rect key={i} x={b.x} y={122 - b.h} width="11" height={b.h} rx="3" fill={b.c} />
        ))}
        <rect x="386" y="96" width="46" height="26" rx="5" fill="#FFF3E8" stroke="#FBBF24" strokeWidth="2.5" />

        {/* koberec */}
        <ellipse cx="212" cy="272" rx="168" ry="52" fill="#EAF9CC" />
        <ellipse cx="212" cy="272" rx="118" ry="34" fill="#F4FCE2" />
        <ellipse cx="212" cy="272" rx="66" ry="18" fill="#DBF2A6" opacity="0.7" />

        {/* veža z kociek */}
        <rect x="62" y="198" width="42" height="42" rx="8" fill="#F97316" />
        <rect x="68" y="158" width="34" height="40" rx="8" fill="#5EC8E8" />
        <rect x="72" y="122" width="28" height="36" rx="8" fill="#FBBF24" />
        <path d="M86 122 L70 96 H102 Z" fill="#66C41C" />
        <circle cx="83" cy="219" r="4" fill="#FFF3E8" />
        <circle cx="85" cy="178" r="4" fill="#FFFFFF" opacity="0.7" />

        {/* lopta */}
        <circle cx="352" cy="230" r="30" fill="#A3DB2E" />
        <path d="M322 230 A30 30 0 0 1 382 230" fill="#FFFFFF" opacity="0.55" />
        <circle cx="352" cy="230" r="30" fill="none" stroke="#4F9D14" strokeWidth="3" />
        <path d="M322 230 H382" stroke="#4F9D14" strokeWidth="3" />

        {/* pastelky */}
        {[
          { x: 260, c: "#F97316" },
          { x: 272, c: "#5EC8E8" },
          { x: 284, c: "#FBBF24" },
        ].map((p, i) => (
          <g key={i} transform={`rotate(${-8 + i * 8} ${p.x} 244)`}>
            <rect x={p.x} y="216" width="10" height="30" rx="4" fill={p.c} />
            <path d={`M${p.x} 216 L${p.x + 5} 206 L${p.x + 10} 216 Z`} fill={p.c} />
          </g>
        ))}

        <Teddy x={176} y={206} s={1.15} />
        <Plant x={452} y={244} s={0.8} />
      </Room>
    </svg>
  );
}

/* ─────────────────────────  4 · OČKOVANIE  ───────────────────────── */
export function SceneVaccine() {
  return (
    <svg viewBox={VB} className="w-full h-full" role="img" aria-label="Ilustrácia očkovacieho kútika s chladničkou na vakcíny a odmenou pre statočných">
      <Defs />
      <Room floor="#EAF9CC">
        {/* chladnička na vakcíny */}
        <rect x="52" y="72" width="112" height="174" rx="18" fill="#EAF9CC" stroke="#A3DB2E" strokeWidth="3" />
        <rect x="60" y="86" width="96" height="46" rx="10" fill="#FFFFFF" />
        <rect x="60" y="170" width="96" height="46" rx="10" fill="#FFFFFF" />
        <line x1="52" y1="140" x2="164" y2="140" stroke="#A3DB2E" strokeWidth="3" />
        <rect x="146" y="104" width="7" height="24" rx="3.5" fill="#66C41C" />
        <rect x="146" y="152" width="7" height="24" rx="3.5" fill="#66C41C" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={68 + i * 22} y="96" width="14" height="30" rx="6" fill="#5EC8E8" opacity={0.55 + i * 0.12} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={68 + i * 22} y="180" width="14" height="30" rx="6" fill="#A3DB2E" opacity={0.55 + i * 0.12} />
        ))}
        {/* teplomer chladničky */}
        <rect x="72" y="56" width="46" height="16" rx="8" fill="#4F9D14" />
        <circle cx="82" cy="64" r="3.5" fill="#A3DB2E" />
        <rect x="92" y="61" width="18" height="6" rx="3" fill="#EAF9CC" />

        {/* diplom pre statočných */}
        <rect x="272" y="52" width="150" height="104" rx="14" fill="#FFFFFF" stroke="#FBBF24" strokeWidth="3.5" />
        <path d="M347 74 l6.4 13 14.3 2.1 -10.3 10.1 2.4 14.2 -12.8 -6.7 -12.8 6.7 2.4 -14.2 -10.3 -10.1 14.3 -2.1Z" fill="#FBBF24" />
        <rect x="298" y="120" width="98" height="7" rx="3.5" fill="#DBF2A6" />
        <rect x="314" y="134" width="66" height="7" rx="3.5" fill="#DBF2A6" />

        {/* vozík s tácňou */}
        <rect x="216" y="196" width="176" height="13" rx="6.5" fill="#FFFFFF" stroke="#C2E86E" strokeWidth="3" />
        <rect x="230" y="209" width="10" height="34" rx="5" fill="#C2E86E" />
        <rect x="368" y="209" width="10" height="34" rx="5" fill="#C2E86E" />
        <circle cx="235" cy="248" r="7" fill="#86946A" />
        <circle cx="373" cy="248" r="7" fill="#86946A" />

        {/* tácka */}
        <rect x="238" y="176" width="132" height="20" rx="8" fill="#EAF9CC" stroke="#C2E86E" strokeWidth="2.5" />
        {/* striekačka */}
        <g transform="rotate(-12 296 176)">
          <rect x="256" y="166" width="60" height="12" rx="6" fill="#FFFFFF" stroke="#5EC8E8" strokeWidth="2.5" />
          <rect x="262" y="169" width="34" height="6" rx="3" fill="#A3DB2E" />
          <rect x="248" y="168" width="10" height="8" rx="3" fill="#5EC8E8" />
          <line x1="316" y1="172" x2="336" y2="172" stroke="#86946A" strokeWidth="3" strokeLinecap="round" />
        </g>
        {/* vata a náplasť */}
        <circle cx="336" cy="184" r="9" fill="#FFFFFF" stroke="#DBF2A6" strokeWidth="2" />
        <g transform="rotate(24 358 184)">
          <rect x="342" y="178" width="34" height="13" rx="6" fill="#FFF3E8" stroke="#F97316" strokeWidth="2.5" />
          <circle cx="354" cy="184" r="1.8" fill="#F97316" />
          <circle cx="364" cy="184" r="1.8" fill="#F97316" />
        </g>

        {/* očkovací preukaz */}
        <rect x="186" y="222" width="76" height="24" rx="7" fill="#FFFFFF" stroke="#DBF2A6" strokeWidth="2.5" transform="rotate(-6 224 234)" />
        <rect x="196" y="229" width="34" height="5" rx="2.5" fill="#A3DB2E" transform="rotate(-6 224 234)" />
        <rect x="196" y="237" width="50" height="4" rx="2" fill="#DBF2A6" transform="rotate(-6 224 234)" />

        {/* medaila pre statočných */}
        <g transform="translate(432 206)">
          <path d="M-11 -30 L-4 -6 H4 L11 -30 Z" fill="#F97316" />
          <circle cx="0" cy="8" r="17" fill="#FBBF24" stroke="#F59E0B" strokeWidth="3" />
          <path d="M0 -2 l2.6 5.6 6 0.9 -4.3 4.3 1 6.1 -5.3 -2.9 -5.3 2.9 1 -6.1 -4.3 -4.3 6 -0.9Z" fill="#FFF3E8" />
        </g>
      </Room>
    </svg>
  );
}
