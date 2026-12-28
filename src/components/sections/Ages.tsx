import { useEffect, useRef } from "react";
import babatko from "@/assets/vek/babatko.webp";
import skolak from "@/assets/vek/skolak.webp";
import tinedzer from "@/assets/vek/tinedzer.webp";
import { Reveal } from "@/components/ui/Reveal";
import { Foto } from "@/components/ui/Foto";
import { Obluk } from "@/components/decor/Obluk";
import fonendoskop from "@/assets/kufrik/fonendoskop.webp";
import injekcia from "@/assets/kufrik/injekcia.webp";
import potvrdenie from "@/assets/kufrik/potvrdenie.webp";
import { Editable } from "@/cms/edit";
import { useContent } from "@/cms/store";

/** Predmety na miesto fotiek, kým nie sú nahraté. */
const NAHRADY = [fonendoskop, injekcia, potvrdenie];
const BG = "#FFC93C";
const TONY = ["#FFE9AE", "#CFEBF5", "#FFD9C2"];

/** Postavička pre každý vek a jej výška na metri (v cm). */
const POSTAVY = [
  { src: babatko, cm: 65 },
  { src: skolak, cm: 120 },
  { src: tinedzer, cm: 172 },
];
const METER = 205;

/**
 * Starostlivosť v každom veku — detský meter, pri ktorom medvedík rastie.
 *
 * Meter s medvedíkom ostáva pri rolovaní stáť (sticky) a karty idú popri ňom.
 * Výška sa počíta plynule podľa toho, medzi ktorými kartami práve čitateľ je;
 * v polovici cesty majú obe postavičky rovnakú výšku, takže sa vymenia
 * nenápadne, s malým poskočením. Texty na efekte nezávisia.
 */
export function Ages() {
  const { ages } = useContent();
  const karty = useRef<(HTMLElement | null)[]>([]);
  const obrazky = useRef<(HTMLImageElement | null)[]>([]);
  const ryska = useRef<HTMLDivElement>(null);
  const cislo = useRef<HTMLSpanElement>(null);
  const skok = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pokoj = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let g = -1;
    let ukazana = -1;

    // Poloha v príbehu: 0 = prvá karta, 1 = druhá, 2 = tretia (aj medzi nimi).
    const ciel = () => {
      const stred = window.innerHeight * (window.innerWidth < 1024 ? 0.68 : 0.55);
      const c = karty.current.filter(Boolean).map((k) => { const r = k!.getBoundingClientRect(); return r.top + r.height / 2; });
      if (stred <= c[0]) return 0;
      for (let i = 0; i < c.length - 1; i++) if (stred < c[i + 1]) return i + (stred - c[i]) / (c[i + 1] - c[i]);
      return c.length - 1;
    };
    const kresli = () => {
      const n = POSTAVY.length;
      const v = Math.min(n - 1, Math.max(0, g));
      const i = Math.min(n - 2, Math.floor(v));
      const t = Math.min(1, Math.max(0, (v - i - 0.2) / 0.6)); // pri karte chvíľu stojí
      const f = t * t * (3 - 2 * t);
      const cm = POSTAVY[i].cm + (POSTAVY[i + 1].cm - POSTAVY[i].cm) * f;
      const kto = f < 0.5 ? i : i + 1;
      obrazky.current.forEach((o, k) => {
        if (!o) return;
        o.style.height = `${(cm / METER) * 100}%`;
        o.style.opacity = k === kto ? "1" : "0";
      });
      if (ryska.current) ryska.current.style.bottom = `${(cm / METER) * 100}%`;
      if (cislo.current) cislo.current.textContent = `${Math.round(cm)} cm`;
      if (kto !== ukazana) {
        if (ukazana >= 0 && !pokoj) skok.current?.animate(
          [{ transform: "scale(1.12,.86)" }, { transform: "scale(.93,1.09)", offset: 0.45 }, { transform: "scale(1.03,.97)", offset: 0.75 }, { transform: "none" }],
          { duration: 520, easing: "ease-out" },
        );
        ukazana = kto;
      }
    };
    const krok = () => {
      const c = ciel();
      g = pokoj || g < 0 ? c : g + (c - g) * 0.14;
      kresli();
      raf = Math.abs(c - g) > 0.002 ? requestAnimationFrame(krok) : 0;
    };
    const spusti = () => { if (!raf) raf = requestAnimationFrame(krok); };
    spusti();
    window.addEventListener("scroll", spusti, { passive: true });
    window.addEventListener("resize", spusti);
    return () => { window.removeEventListener("scroll", spusti); window.removeEventListener("resize", spusti); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section id="vek" className="relative z-[1] [overflow-x:clip] pt-14 pb-16 lg:pt-16 lg:pb-24" style={{ background: BG }}>
      <Obluk position="top" color={BG} />
      <Obluk position="bottom" color={BG} />
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <Reveal direction="up">
          <h2 className="font-heading font-black text-ink text-[clamp(2.2rem,5.6vw,4.4rem)] leading-[1.02] tracking-[-0.025em] text-balance mb-6 lg:mb-10"><Editable path="ages.heading" /></h2>
        </Reveal>

        <div className="grid lg:grid-cols-[430px_1fr] lg:gap-16">
          {/* Meter s medvedíkom. Na mobile pás pod lištou, na počítači stĺpec. */}
          <div aria-hidden className="sticky top-[62px] lg:top-[100px] z-10 self-start -mx-4 sm:-mx-6 lg:mx-0 px-4 sm:px-6 lg:px-0 pt-3 pb-3 lg:p-0" style={{ background: BG }}>
            <div className="relative h-[210px] lg:h-[min(74vh,640px)] max-w-[430px] mx-auto">
              <div className="absolute left-0 bottom-0 top-0 w-[54px] lg:w-[76px] rounded-2xl bg-white overflow-hidden">
                {Array.from({ length: 20 }, (_, i) => (i + 1) * 10).map((v) => (
                  <span key={v} className="absolute right-0 h-[3px] rounded-l-full bg-ink/75" style={{ bottom: `calc(${(v / METER) * 100}% - 1.5px)`, width: v % 50 === 0 ? "46%" : "24%" }}>
                    {v % 50 === 0 && <b className="absolute right-full mr-1 top-1/2 -translate-y-1/2 text-[11px] lg:text-[15px] font-extrabold text-ink">{v}</b>}
                  </span>
                ))}
              </div>
              <div className="absolute left-[54px] lg:left-[76px] right-0 bottom-0 top-0">
                <div className="absolute inset-x-[8%] -bottom-1.5 lg:-bottom-3 h-4 lg:h-7 rounded-[50%] bg-ink/15" />
                <div ref={skok} className="absolute inset-0 origin-bottom">
                  {POSTAVY.map((p, i) => (
                    <img key={i} ref={(o) => { obrazky.current[i] = o; }} src={p.src} alt="" loading="lazy" className="absolute bottom-0 left-1/2 -translate-x-1/2 w-auto max-w-none" style={{ opacity: i ? 0 : 1, height: `${(p.cm / METER) * 100}%` }} />
                  ))}
                </div>
                <div ref={ryska} className="absolute inset-x-0 h-0 border-t-[3px] border-dashed border-ink/60" style={{ bottom: `${(POSTAVY[0].cm / METER) * 100}%` }}>
                  <span ref={cislo} className="absolute right-0 bottom-1.5 lg:bottom-2 rounded-full bg-ink text-white font-heading font-extrabold text-[14px] lg:text-[19px] px-3 py-1 lg:px-4 lg:py-1.5 tabular-nums">65 cm</span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative pt-6 lg:pt-0 space-y-6 lg:space-y-[16vh] lg:pb-[8vh]">
            {ages.items.map((it, i) => (
              <article key={i} ref={(k) => { karty.current[i] = k; }} className="rounded-[2rem] lg:rounded-[2.75rem] bg-white p-4 sm:p-5 lg:p-6">
                <Foto foto={it.photo} nahrada={NAHRADY[i % NAHRADY.length]} tone={TONY[i % TONY.length]} className="aspect-[1.9] rounded-[1.5rem] lg:rounded-[2rem]" />
                <div className="px-2 lg:px-4 pt-5 pb-3 lg:pt-7 lg:pb-5">
                  <h3 className="font-heading font-extrabold text-ink text-[1.6rem] lg:text-[2.2rem] leading-tight"><Editable path={`ages.items.${i}.title`}>{it.title}</Editable></h3>
                  <ul className="mt-4 space-y-2 text-ink text-[16px] lg:text-[18px] leading-snug">
                    {it.points.split("\n").filter(Boolean).map((p) => (
                      <li key={p} className="flex gap-3"><span aria-hidden className="mt-[.45em] w-2.5 h-2.5 rounded-full bg-coral flex-shrink-0" />{p}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
