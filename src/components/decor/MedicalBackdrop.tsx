import { useMemo } from "react";
import { MEDICAL_ICONS } from "./icons";

/**
 * Pozadie zo zdravotníckych ikon — leží pod obsahom každej svetlej sekcie.
 *
 * Ikony sa rozsypú po ploche a veľmi pomaly sa unášajú, podobne ako na
 * úvodnej obrazovke, len oveľa tichšie: cykly majú 26 až 52 sekúnd, takže
 * pohyb je na okraji vnímania a pri čítaní neruší.
 *
 * Rozloženie NIE JE náhodné pri každom vykreslení. Počíta sa z čísla `seed`,
 * takže tá istá sekcia vyzerá po obnovení stránky rovnako a susedné sekcie
 * majú rôzne rozloženie. Bez toho by ikony pri každom prekreslení poskočili.
 */

/** Malý deterministický generátor (mulberry32) — rovnaké zadanie, rovnaký výsledok. */
function generator(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DRIFTY = ["mdriftA", "mdriftB", "mdriftC"] as const;

/**
 * Farby ikon na svetlom podklade.
 *
 * Väčšina je tmavozelená, aby pozadie držalo pokojný celkový tón; zvyšok
 * preberá akcenty z palety webu, nech to nepôsobí ako jednofarebná tapeta.
 * Poradie určuje pomer — zeleň je v poli päťkrát, každý akcent raz.
 */
const FARBY_TMAVE = [
  "#2C5A0E", "#2C5A0E", "#2C5A0E", "#2C5A0E", "#2C5A0E",
  "#EA6A0A", // koralová
  "#B7791F", // zlatá
  "#2C90B5", // modrá
];

export type BackdropTone = "dark" | "light";

export function MedicalBackdrop({
  seed = 1,
  count = 11,
  tone = "dark",
  className = "",
}: {
  /** Určuje rozloženie. Každej sekcii dajte iné číslo. */
  seed?: number;
  /** Koľko ikon rozsypať. Pri nízkych sekciách stačí menej. */
  count?: number;
  /** `dark` = tmavozelené na svetlom podklade, `light` = biele na zelenom. */
  tone?: BackdropTone;
  className?: string;
}) {
  const ikony = useMemo(() => {
    const nah = generator(seed * 2654435761);
    /*
     * Plocha sa rozdelí na stĺpce a riadky a do každého políčka padne jedna
     * ikona s trochou rozhodenia. Čisto náhodné súradnice by sa zhlukovali
     * a inde by ostávali holé miesta.
     */
    const stlpcov = count >= 10 ? 4 : 3;
    const riadkov = Math.ceil(count / stlpcov);

    return Array.from({ length: count }, (_, i) => {
      const sx = i % stlpcov;
      const sy = Math.floor(i / stlpcov);
      const left = ((sx + 0.18 + nah() * 0.64) / stlpcov) * 100;
      const top = ((sy + 0.15 + nah() * 0.7) / riadkov) * 100;

      return {
        Ikona: MEDICAL_ICONS[Math.floor(nah() * MEDICAL_ICONS.length)],
        left,
        top,
        velkost: 34 + Math.floor(nah() * 46), // 34–80 px
        // Dosť na to, aby boli ikony vidieť, no stále pod textom.
        krytie: tone === "light" ? 0.14 + nah() * 0.08 : 0.09 + nah() * 0.06,
        farba: tone === "light" ? "#ffffff" : FARBY_TMAVE[Math.floor(nah() * FARBY_TMAVE.length)],
        drift: DRIFTY[Math.floor(nah() * DRIFTY.length)],
        trvanie: 26 + nah() * 26, // 26–52 s
        posun: -nah() * 30, // rozfázovanie, nech sa nehýbu naraz
        otocenie: -18 + nah() * 36,
      };
    });
  }, [seed, count, tone]);

  return (
    <div
      aria-hidden
      className={`medical-backdrop absolute inset-0 overflow-hidden pointer-events-none ${className}`}
    >
      {ikony.map((it, i) => (
        // Vonkajší obal drží polohu a natočenie, vnútorný sa unáša —
        // inak by animácia prepísala `rotate` zo `transform`.
        <span
          key={i}
          className="absolute"
          style={{
            left: `${it.left}%`,
            top: `${it.top}%`,
            transform: `rotate(${it.otocenie}deg)`,
            color: it.farba,
            opacity: it.krytie,
          }}
        >
          <it.Ikona
            style={{
              width: it.velkost,
              height: it.velkost,
              display: "block",
              animationName: it.drift,
              animationDuration: `${it.trvanie}s`,
              animationDelay: `${it.posun}s`,
              animationTimingFunction: "ease-in-out",
              animationIterationCount: "infinite",
              willChange: "transform",
            }}
          />
        </span>
      ))}
    </div>
  );
}
