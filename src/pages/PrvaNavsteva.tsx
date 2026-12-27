import { useRef } from "react";
import { ArrowRight, Check, Phone } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import lokomotiva from "@/assets/predmety/vlacik.webp";
import { Trat } from "@/components/decor/Trat";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useContent } from "@/cms/store";
import { usePageTitle, useMetaDescription } from "@/hooks/useUi";

const TONY = ["#FFF1CC", "#E3F3C4", "#DDF0F6", "#FFE4D1", "#E3F3C4"];

/** Prvá návšteva — zastávky striedavo vľavo a vpravo, medzi nimi jazdí vláčik. */
export default function PrvaNavsteva() {
  const { firstVisit: f, clinic } = useContent();
  const trat = useRef<HTMLDivElement>(null);
  usePageTitle(f.title);
  useMetaDescription(f.intro);

  return (
    <>
      <PageHero eyebrow="Pre nových pacientov" eyebrowIcon="heartHandshake" title={f.title} subtitle={f.intro} ton="modra" obrazok={lokomotiva} />
      <div className="relative bg-cream overflow-hidden">
        <div ref={trat} className="relative mx-auto w-full max-w-[1200px] px-3 sm:px-6 lg:px-8 pt-24 lg:pt-28 pb-20 lg:pb-28">
          <Trat box={trat} />

          <ol className="relative z-10 space-y-[150px] lg:space-y-[210px]">
            {f.steps.map((k, i) => {
              const vlavo = i % 2 === 0;
              return (
                <li key={i} className={`flex ${vlavo ? "justify-start" : "justify-end"}`}>
                  <article
                    data-zastavka={vlavo ? "vlavo" : "vpravo"}
                    className="group w-[83%] sm:w-[78%] lg:w-[60%] rounded-[2rem] lg:rounded-[2.75rem] p-6 sm:p-8 lg:p-11"
                    style={{ background: TONY[i % TONY.length] }}
                  >
                    <div className="flex items-center gap-4 lg:gap-5">
                      <span className="grid place-items-center flex-shrink-0 w-14 h-14 lg:w-[76px] lg:h-[76px] rounded-full bg-white text-brand-900 font-heading font-black text-[1.6rem] lg:text-[2.2rem] transition-colors duration-500 group-data-[prejdena]:bg-brand-900 group-data-[prejdena]:text-white">
                        {i + 1}
                      </span>
                      <h2 className="font-heading font-extrabold text-ink text-[clamp(1.35rem,2.7vw,2.1rem)] leading-tight">{k.title}</h2>
                      <Icon name={k.icon as IconName} size={38} strokeWidth={1.6} aria-hidden className="hidden sm:block ml-auto text-brand-800/60 flex-shrink-0" />
                    </div>
                    <p className="mt-5 text-ink text-[16px] lg:text-[18px] leading-relaxed">{k.text}</p>
                    <ul className="mt-5 space-y-2.5">
                      {k.points.split("\n").filter(Boolean).map((b) => (
                        <li key={b} className="flex gap-3 text-ink text-[15.5px] lg:text-[17px] leading-snug">
                          <Check aria-hidden size={19} strokeWidth={2.6} className="flex-shrink-0 mt-0.5 text-brand-800" /> {b}
                        </li>
                      ))}
                    </ul>
                  </article>
                </li>
              );
            })}
          </ol>

          <div data-konecna className="relative z-10 mt-[300px] lg:mt-[430px] rounded-[2rem] lg:rounded-[2.75rem] bg-[#24500B] text-center px-6 py-12 lg:py-16">
            <h2 className="font-heading font-extrabold text-white text-[clamp(1.7rem,3.6vw,2.8rem)] leading-tight text-balance">{f.endTitle}</h2>
            <p className="mt-4 mx-auto max-w-[56ch] text-white text-[16.5px] lg:text-[18px] leading-relaxed">{f.endText}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href={clinic.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn px-7 py-4 text-[16px] text-ink bg-[#FCD34D] hover:bg-[#FDE047]">
                Objednať sa online <ArrowRight size={17} aria-hidden />
              </a>
              <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className="btn px-7 py-4 text-[16px] text-white border border-white/55 hover:bg-white/10">
                <Phone size={16} aria-hidden /> {clinic.phone}
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
