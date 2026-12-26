import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import kufor from "@/assets/kufrik/kufrik.webp";
import fonendoskop from "@/assets/kufrik/fonendoskop.webp";
import injekcia from "@/assets/kufrik/injekcia.webp";
import teplomer from "@/assets/kufrik/teplomer.webp";
import potvrdenie from "@/assets/kufrik/potvrdenie.webp";
import poradna from "@/assets/kufrik/poradna.webp";
import recept from "@/assets/kufrik/recept.webp";
import { Reveal } from "@/components/ui/Reveal";
import { Obluk } from "@/components/decor/Obluk";
import { useContent } from "@/cms/store";
import { sekciaZapnuta } from "@/data/content";
import { Editable } from "@/cms/edit";

const BG = "#A9DD3B";
/** Predmety v poradí kariet; pri viacerých kartách sa opakujú. */
const PREDMETY = [fonendoskop, injekcia, teplomer, potvrdenie, poradna, recept];
const SNIMOK = 16;
const obmedz = (v: number) => Math.min(1, Math.max(0, v));

/**
 * S čím k nám môžete prísť — lekársky kufrík, z ktorého vyletia predmety.
 *
 * Všetko riadi rolovanie, klikať netreba. Kufrík má 16 snímok otvárania
 * (Blender, `tools/kufrik-3d.py`), predmety letia oblúkom z neho na svoje
 * miesto pri texte. Keď je sekcia v strede obrazovky, všetko už leží na mieste.
 */
export function Care() {
  const content = useContent();
  const { care } = content;
  const plocha = useRef<HTMLDivElement>(null);
  const kufrik = useRef<HTMLDivElement>(null);
  const riadky = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const k = kufrik.current;
    const pl = plocha.current;
    if (!k || !pl) return;
    const polozky = riadky.current.filter(Boolean).map((li) => ({
      li: li!, obal: li!.querySelector<HTMLElement>("[data-miesto]")!, obr: li!.querySelector<HTMLElement>("[data-predmet]")!, text: li!.querySelector<HTMLElement>("[data-text]")!,
    }));
    const pokoj = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let p = -1;

    const krok = () => {
      const vh = window.innerHeight;
      const siroke = window.innerWidth >= 1024;
      const rk = k.getBoundingClientRect();
      const rp = pl.getBoundingClientRect();
      // 0 = sekcia sa práve vynára zdola, 1 = kufrík je v pohodlnej výške na čítanie.
      const c = pokoj ? 1 : siroke ? obmedz((vh * 0.74 - rp.top) / (vh * 0.46)) : obmedz((vh * 0.98 - rk.top) / (vh * 0.42));
      p = p < 0 || pokoj ? c : p + (c - p) * 0.16;

      const snimka = Math.round(obmedz(p / 0.42) * (SNIMOK - 1));
      k.style.backgroundPosition = `${((snimka % 4) / 3) * 100}% ${(Math.floor(snimka / 4) / 3) * 100}%`;

      const x0 = rk.left + rk.width / 2;
      const y0 = rk.top + rk.height * 0.52;
      polozky.forEach(({ li, obal, obr, text }, i) => {
        const r = obal.getBoundingClientRect();
        const t = pokoj ? 1 : siroke
          ? obmedz((p - 0.26 - i * 0.055) / 0.42)
          : obmedz((vh * 0.99 - li.getBoundingClientRect().top) / (vh * 0.26)) * (p > 0.35 ? 1 : 0);
        const e = 1 - (1 - t) ** 3;
        const dx = (x0 - (r.left + r.width / 2)) * (1 - e);
        // Na mobile je kufrík ďaleko hore, predmet priletí len z kúska nad riadkom.
        const dy = (siroke ? y0 - (r.top + r.height / 2) : -170) * (1 - e) - Math.sin(e * Math.PI) * (siroke ? 130 : 30);
        obr.style.transform = `translate3d(${dx}px,${dy}px,0) rotate(${(1 - e) * (i % 2 ? 220 : -220)}deg) scale(${0.25 + 0.75 * e})`;
        obr.style.opacity = String(obmedz(t * 8));
        text.style.opacity = String(obmedz((t - 0.35) / 0.5));
      });
      raf = Math.abs(c - p) > 0.002 ? requestAnimationFrame(krok) : 0;
    };
    const spusti = () => { if (!raf) raf = requestAnimationFrame(krok); };
    spusti();
    window.addEventListener("scroll", spusti, { passive: true });
    window.addEventListener("resize", spusti);
    return () => { window.removeEventListener("scroll", spusti); window.removeEventListener("resize", spusti); cancelAnimationFrame(raf); };
  }, [care.areas.length]);

  const polovica = Math.ceil(care.areas.length / 2);

  return (
    <section id="starostlivost" className="relative z-[1] [overflow-x:clip] py-16 lg:py-20" style={{ background: BG }}>
      <Obluk position="top" color={BG} />
      <Obluk position="bottom" color={BG} />
      <div className="mx-auto w-full max-w-[1320px] px-5 lg:px-8">
        <Reveal direction="up" className="text-center">
          <h2 className="font-heading font-black text-ink text-[clamp(2.2rem,5.6vw,4.4rem)] leading-[1.02] tracking-[-0.025em] text-balance"><Editable path="care.heading" /></h2>
          <p className="mt-4 text-ink text-[17px] lg:text-[20px]"><Editable path="care.subheading" /></p>
        </Reveal>

        <div ref={plocha} className="relative mt-6 lg:mt-10 lg:grid lg:grid-cols-[1fr_minmax(340px,440px)_1fr] lg:gap-x-6 lg:items-center">
          <div
            ref={kufrik}
            aria-hidden
            className="mx-auto w-[min(76vw,330px)] lg:w-full aspect-square lg:row-start-1 lg:row-span-3 lg:col-start-2 -mb-2 lg:mb-0"
            style={{ backgroundImage: `url(${kufor})`, backgroundSize: "400% 400%", filter: "drop-shadow(0 22px 22px rgba(30,50,5,.28))" }}
          />
          <ul className="contents">
            {care.areas.map((a, i) => {
              const vlavo = i < polovica;
              const riadok = (vlavo ? i : i - polovica) + 1;
              return (
                <li
                  key={i}
                  ref={(el) => { riadky.current[i] = el; }}
                  className={`relative z-10 flex items-center gap-4 lg:gap-5 py-4 lg:py-5 ${vlavo ? "lg:col-start-1 lg:flex-row-reverse lg:text-right" : "lg:col-start-3"} lg:row-start-[var(--r)]`}
                  style={{ "--r": riadok } as Record<string, number>}
                >
                  <span data-miesto aria-hidden className="block w-[92px] h-[92px] lg:w-[138px] lg:h-[138px] flex-shrink-0">
                    <img data-predmet src={PREDMETY[i % PREDMETY.length]} alt="" width={360} height={360} className="w-full h-full" style={{ filter: "drop-shadow(0 10px 10px rgba(30,50,5,.25))", willChange: "transform" }} />
                  </span>
                  <div data-text className="min-w-0">
                    <Editable path={`care.areas.${i}.title`} as="h3" className="font-heading font-extrabold text-ink text-[1.25rem] lg:text-[1.5rem] leading-tight" />
                    <Editable path={`care.areas.${i}.text`} as="p" multiline className="mt-1.5 text-ink text-[15.5px] lg:text-[16px] leading-relaxed" />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {sekciaZapnuta(content, "cennik") && (
          <div className="mt-8 lg:mt-10 text-center">
            <Link to="/cennik" className="btn px-7 py-4 text-[16px] text-white bg-brand-900 hover:-translate-y-[3px]">
              Zobraziť cenník <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
