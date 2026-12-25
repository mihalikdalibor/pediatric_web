import { useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "framer-motion";

/** Rozloží "15+", "500+", "5" na číslo, predponu a príponu. */
function parse(value: string) {
  const m = String(value).match(/^(\D*)(\d+(?:[.,]\d+)?)(.*)$/);
  if (!m) return null;
  return { prefix: m[1], target: parseFloat(m[2].replace(",", ".")), suffix: m[3] };
}

/** „2540“ → „2 540“ (nezalomiteľná medzera medzi tisíckami). */
const group = (v: string) => v.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");

/**
 * Číslo, ktoré sa „naráta" po scrollnutí do zorného poľa.
 *
 * Pozn.: parsovanie musí byť memoizované — inak by pole z .match() bolo pri
 * každom rendri nový objekt, efekt by sa reštartoval po každom setState
 * a animácia by zamrzla na začiatku (presne to sa dialo v štatistikách).
 */
export function CountUp({
  value,
  duration = 1600,
  className,
}: {
  value: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const parsed = useMemo(() => parse(value), [value]);
  const decimals = useMemo(() => {
    const d = String(parsed?.target ?? "").split(".")[1];
    return d ? d.length : 0;
  }, [parsed]);

  const [n, setN] = useState(0);
  const done = useRef(false);

  useEffect(() => {
    if (!parsed || !inView || done.current) return;

    // Bez animácie, ak ju používateľ nechce — alebo ak je karta na pozadí
    // (requestAnimationFrame vtedy nebeží a číslo by zamrzlo v polovici).
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || document.hidden) {
      setN(parsed.target);
      done.current = true;
      return;
    }

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4); // ease-out quart
      setN(parsed.target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
      else done.current = true;
    };
    raf = requestAnimationFrame(tick);

    // Prepnutie na inú kartu uprostred animácie by ju zmrazilo — doskočíme na cieľ.
    const onHide = () => {
      if (!document.hidden || done.current) return;
      cancelAnimationFrame(raf);
      setN(parsed.target);
      done.current = true;
    };
    document.addEventListener("visibilitychange", onHide);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [inView, parsed, duration]);

  if (!parsed) return <span ref={ref} className={className}>{value}</span>;

  return (
    <span ref={ref} className={className}>
      {parsed.prefix}
      {/* Neviditeľná cieľová hodnota drží šírku od začiatku, takže okolie
          počas narátavania neposkakuje ani pri obrích číslach. */}
      <span className="inline-grid tabular-nums">
        <span aria-hidden className="invisible col-start-1 row-start-1">{group(parsed.target.toFixed(decimals))}</span>
        <span className="col-start-1 row-start-1">{group(n.toFixed(decimals))}</span>
      </span>
      {parsed.suffix}
    </span>
  );
}
