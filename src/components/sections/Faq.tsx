import { ArrowRight, Phone } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { Bublina } from "@/components/ui/Bublina";
import { Obluk } from "@/components/decor/Obluk";
import { Editable } from "@/cms/edit";
import { useContent } from "@/cms/store";

const BG = "#0C4A60";
const FARBY = ["#FFC93C", "#FF9457", "#A9DD3B", "#8FD8EF", "#FF9DB0", "#FFF1CC"];

/** Bubliny stúpajúce v pozadí: poloha, veľkosť, trvanie a posun v sekundách. */
const POZADIE = [[4, 26, 17, 0], [13, 54, 24, -9], [27, 18, 14, -4], [41, 36, 20, -14], [58, 22, 16, -2], [69, 60, 26, -18], [81, 30, 19, -7], [93, 44, 22, -12]];

/** Časté otázky — šesť farebných bublín, v každej otázka aj s odpoveďou. */
export function Faq() {
  const { faq, clinic } = useContent();

  return (
    <section id="faq" className="relative z-[1] [overflow-x:clip] py-16 lg:py-24" style={{ background: BG }}>
      <Obluk position="top" color={BG} />
      <Obluk position="bottom" color={BG} />
      <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none">
        {POZADIE.map(([x, v, t, o], i) => (
          <span key={i} className="faq-stupa" style={{ left: `${x}%`, width: v, height: v, animationDuration: `${t}s`, animationDelay: `${o}s` }} />
        ))}
      </div>

      <div className="relative mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <Reveal direction="up" className="text-center">
          <h2 className="font-heading font-black text-white text-[clamp(2.2rem,5.6vw,4.4rem)] leading-[1.02] tracking-[-0.025em] text-balance mb-10 lg:mb-14"><Editable path="texty.faq" /></h2>
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-9 lg:gap-x-7 lg:gap-y-11">
          {faq.map((f, i) => (
            <Bublina key={f.id} farba={FARBY[i % FARBY.length]} tvar={i} poradie={i % 3} className={i % 3 === 1 ? "lg:translate-y-7" : ""}>
              <article className="h-full flex flex-col justify-center px-[13%] py-14 lg:min-h-[350px]">
                <h3 className="font-heading font-extrabold text-ink text-[1.3rem] lg:text-[1.4rem] leading-[1.18] text-balance"><Editable path={`faq.${i}.question`}>{f.question}</Editable></h3>
                <p className="mt-3 text-ink text-[16px] leading-[1.55] whitespace-pre-line"><Editable path={`faq.${i}.answer`} multiline>{f.answer}</Editable></p>
              </article>
            </Bublina>
          ))}
        </div>

        <div className="mt-14 lg:mt-20 text-center">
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
