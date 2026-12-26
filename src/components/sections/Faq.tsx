import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Phone } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { Obluk } from "@/components/decor/Obluk";
import { useContent } from "@/cms/store";

const BG = "#0C4A60";
/** Farba bubliny a kvapiek po prasknutí. */
const FARBY = ["#FFC93C", "#FF8A4C", "#A9DD3B", "#6FD0EC", "#FF9DB0"];
const KVAPKY = 12;

/** Bubliny stúpajúce v pozadí: poloha, veľkosť, trvanie a posun v sekundách. */
const POZADIE = [[4, 26, 17, 0], [13, 54, 24, -9], [27, 18, 14, -4], [41, 36, 20, -14], [58, 22, 16, -2], [69, 60, 26, -18], [81, 30, 19, -7], [93, 44, 22, -12]];

/**
 * Časté otázky — každá príde v bubline, ktorá pri rolovaní sama praskne
 * a nechá po sebe odpoveď. Klikať netreba.
 *
 * Odpovede sú v stránke od začiatku (čítačky, vyhľadávanie aj Ctrl+F ich
 * nájdu) a majú svoje miesto, takže pri praskaní nič neposkočí. Bublina
 * praskne raz a už sa nevráti.
 */
export function Faq() {
  const { faq, clinic } = useContent();
  const mriezka = useRef<HTMLDivElement>(null);
  const [prasknute, setPrasknute] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const el = mriezka.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPrasknute(Object.fromEntries(faq.map((f) => [f.id, true])));
      return;
    }
    const casovace: number[] = [];
    // Praskne, keď je bublina celá nad spodnou štvrtinou obrazovky.
    const io = new IntersectionObserver((zaznamy) => {
      zaznamy.filter((z) => z.isIntersecting || z.boundingClientRect.top < 0).forEach((z, i) => {
        io.unobserve(z.target);
        const id = Number((z.target as HTMLElement).dataset.id);
        casovace.push(window.setTimeout(() => setPrasknute((s) => ({ ...s, [id]: true })), 350 + i * 260));
      });
    }, { rootMargin: "0px 0px -24% 0px", threshold: 0.55 });
    el.querySelectorAll("[data-id]").forEach((x) => io.observe(x));
    return () => { io.disconnect(); casovace.forEach(clearTimeout); };
  }, [faq]);

  return (
    <section id="faq" className="relative z-[1] [overflow-x:clip] py-16 lg:py-24" style={{ background: BG }}>
      <Obluk position="top" color={BG} />
      <Obluk position="bottom" color={BG} />
      <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none">
        {POZADIE.map(([x, v, t, o], i) => (
          <span key={i} className="faq-stupa" style={{ left: `${x}%`, width: v, height: v, animationDuration: `${t}s`, animationDelay: `${o}s` }} />
        ))}
      </div>

      <div className="relative mx-auto w-full max-w-[1160px] px-5 lg:px-8">
        <Reveal direction="up" className="text-center">
          <h2 className="font-heading font-black text-white text-[clamp(2.2rem,5.6vw,4.4rem)] leading-[1.02] tracking-[-0.025em] text-balance mb-10 lg:mb-14">Na čo sa rodičia pýtajú najčastejšie</h2>
        </Reveal>

        <div ref={mriezka} className="grid lg:grid-cols-2 gap-5 lg:gap-7">
          {faq.map((f, i) => {
            const hotovo = !!prasknute[f.id];
            const farba = FARBY[i % FARBY.length];
            const posledna = i === faq.length - 1 && faq.length % 2 === 1;
            return (
              <div key={f.id} data-id={f.id} className={`relative min-h-[210px] ${posledna ? "lg:col-span-2" : ""}`} style={{ "--farba": farba } as CSSProperties}>
                <article className={`faq-karta h-full rounded-[1.75rem] lg:rounded-[2.25rem] bg-white p-6 lg:p-8 ${hotovo ? "je-hotova" : ""}`}>
                  <h3 className="font-heading font-extrabold text-ink text-[1.25rem] lg:text-[1.5rem] leading-tight">{f.question}</h3>
                  <span aria-hidden className="block mt-4 mb-4 h-1.5 w-14 rounded-full" style={{ background: farba }} />
                  <p className="text-ink text-[16px] lg:text-[17px] leading-relaxed whitespace-pre-line">{f.answer}</p>
                </article>
                <div aria-hidden className={`faq-obal ${hotovo ? "je-prasknuty" : ""}`}>
                  <div className="faq-bublina" style={{ animationDelay: `${-i * 0.9}s` }}>
                    <span className="font-heading font-extrabold text-white text-[1.2rem] lg:text-[1.45rem] leading-tight text-balance">{f.question}</span>
                  </div>
                  <span className="faq-kruh" />
                  {Array.from({ length: KVAPKY }, (_, k) => (
                    <span key={k} className="faq-kvapka" style={{ "--u": `${(360 / KVAPKY) * k + (k % 2) * 9}deg`, "--v": `${9 + (k % 4) * 5}px`, "--d": `${120 + (k % 3) * 46}px` } as CSSProperties} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 lg:mt-14 text-center">
          <p className="text-white text-[18px] lg:text-[20px] font-semibold">Nenašli ste odpoveď? Radi vám pomôžeme.</p>
          <div className="mt-5 flex flex-wrap gap-3 justify-center">
            <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className="btn px-7 py-4 text-[16px] text-ink bg-[#FFC93C] hover:bg-[#FFD869]"><Phone size={16} aria-hidden /> {clinic.phone}</a>
            <a href="#kontakt" className="btn px-7 py-4 text-[16px] text-white border border-white/55 hover:bg-white/10">Kontakt <ArrowRight size={16} aria-hidden /></a>
          </div>
        </div>
      </div>
    </section>
  );
}
