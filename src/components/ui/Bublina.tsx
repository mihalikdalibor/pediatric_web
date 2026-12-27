import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Organické tvary v štvorci 100 × 100; roztiahnu sa podľa veľkosti obsahu. */
const TVARY = [
  "M50 2C68 -1 88 5 95 24C102 43 100 72 90 88C80 101 62 95 48 97C32 99 14 101 6 85C-2 68 -1 38 5 21C12 4 33 4 50 2Z",
  "M42 3C60 -2 82 1 93 15C103 29 98 52 99 68C100 88 84 98 66 97C52 96 40 100 24 97C7 93 0 78 2 60C3 44 -2 30 7 16C15 5 30 6 42 3Z",
  "M55 4C72 0 91 8 97 26C103 45 94 60 95 75C95 93 78 99 60 96C46 94 34 100 18 95C2 89 -1 70 3 52C6 38 0 24 12 12C24 1 40 7 55 4Z",
];
/** Dve menšie kvapky pri okraji: poloha a priemer v px. */
const KVAPKY: CSSProperties[][] = [
  [{ right: "3%", bottom: "-3%", width: 40, height: 40 }, { right: "-1%", bottom: "9%", width: 18, height: 18 }],
  [{ left: "4%", bottom: "-4%", width: 34, height: 34 }, { left: "15%", bottom: "-7%", width: 16, height: 16 }],
  [{ right: "5%", top: "-3%", width: 36, height: 36 }, { right: "-1%", top: "9%", width: 17, height: 17 }],
];

/**
 * Farebná bublina s obsahom — rovnaká reč tvarov ako blok „O nás“.
 *
 * Vyskočí raz, keď príde na obrazovku. Text je v stránke od začiatku.
 */
export function Bublina({ farba, tvar = 0, poradie = 0, kvapky = true, className, children }: {
  farba: string; tvar?: number; poradie?: number; kvapky?: boolean; className?: string; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [tu, setTu] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([z]) => {
      if (z.isIntersecting || z.boundingClientRect.top < 0) { setTu(true); io.disconnect(); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const t = tvar % TVARY.length;
  return (
    // Vonkajší prvok sa nehýbe — inak by zväčšovanie menilo to, čo meria observer.
    <div ref={ref} className={cn("relative", className)} style={{ "--po": `${poradie * 0.11}s`, "--faza": `${-poradie * 1.7}s` } as CSSProperties}>
      <div className={cn("bublina relative h-full", tu && "je-tu")}>
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="bublina-tvar absolute inset-0 w-full h-full overflow-visible">
          <path fill={farba} d={TVARY[t]} />
        </svg>
        {kvapky && KVAPKY[t].map((s, i) => <span key={i} aria-hidden className="bublina-kvapka absolute rounded-full" style={{ ...s, background: farba }} />)}
        <div className="relative h-full">{children}</div>
      </div>
    </div>
  );
}
