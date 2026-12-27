import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Wallet } from "lucide-react";
import mince from "@/assets/predmety/mince.webp";
import { PageHero } from "@/components/layout/PageHero";
import { HelpStrip } from "@/components/layout/HelpStrip";
import { Reveal } from "@/components/ui/Reveal";
import { Obluk } from "@/components/decor/Obluk";
import { useContent } from "@/cms/store";
import { sekciaZapnuta } from "@/data/content";
import { formatPrice } from "@/lib/utils";
import { usePageTitle } from "@/hooks/useUi";

const FARBY = ["#A9DD3B", "#8FD8EF", "#FF9DB0", "#FFC93C", "#FF9457"];

/** Cenník — každý výkon na jednom riadku, cena vo farebnej bubline a popis rovno pod názvom. */
export default function Cennik() {
  usePageTitle("Cenník");
  const content = useContent();
  const { services, servicesNote, clinic } = content;

  // Zoskupenie podľa kategórií v poradí výskytu.
  const skupiny = useMemo(() => {
    const m = new Map<string, typeof services>();
    for (const s of services) m.set(s.category || "Ostatné", [...(m.get(s.category || "Ostatné") ?? []), s]);
    return [...m];
  }, [services]);

  return (
    <>
      <PageHero
        eyebrow="Samoplatné výkony"
        eyebrowIcon="creditCard"
        title="Cenník"
        subtitle="Výkony, ktoré neplatí zdravotná poisťovňa. Ceny sú vrátane DPH."
        ton="zlta"
        obrazok={mince}
      />

      <section className="relative bg-cream pt-24 pb-24 lg:pt-28 lg:pb-32">
        <div className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 space-y-12 lg:space-y-14">
          {skupiny.map(([kat, polozky], i) => {
            const farba = FARBY[i % FARBY.length];
            return (
              <div key={kat}>
                <h2 className="font-heading font-black text-ink text-[clamp(1.7rem,3.4vw,2.5rem)] tracking-[-0.02em] leading-tight mb-4">{kat}</h2>
                <ul className="space-y-4">
                  {polozky.map((s) => (
                    <li key={s.id}>
                      <Reveal direction="up">
                        <div className="grid sm:grid-cols-[1fr_auto] items-center gap-x-8 gap-y-4 rounded-[2.25rem] bg-white pl-7 pr-7 sm:pr-5 lg:pl-9 py-5">
                          <div>
                            <h3 className="font-heading font-extrabold text-ink text-[1.2rem] lg:text-[1.4rem] leading-snug">{s.name}</h3>
                            {s.description?.trim() && <p className="mt-1.5 text-ink-light text-[16px] leading-relaxed whitespace-pre-line max-w-[62ch]">{s.description}</p>}
                          </div>
                          <span className="justify-self-start sm:justify-self-end grid place-items-center min-w-[164px] min-h-[76px] px-6 text-center font-heading font-black text-ink text-[1.55rem] leading-tight tabular-nums [border-radius:48%_52%_46%_54%/56%_48%_52%_44%]" style={{ background: farba }}>
                            {formatPrice(s.price, s.unit)}
                          </span>
                        </div>
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          <p className="flex items-start gap-4 text-ink text-[17px] leading-relaxed"><Wallet size={26} aria-hidden className="flex-shrink-0 mt-0.5 text-brand-800" /> {servicesNote}</p>
        </div>
      </section>

      <section className="relative z-[1] bg-[#24500B] text-white py-14 lg:py-20">
        <Obluk position="top" color="#24500B" />
        <Obluk position="bottom" color="#24500B" />
        <div className="mx-auto w-full max-w-[1080px] px-5 lg:px-8 grid lg:grid-cols-[1.2fr_1fr] gap-8 lg:gap-14 items-center">
          <Reveal direction="up">
            <h2 className="font-heading font-black text-white text-[clamp(2rem,4.6vw,3.5rem)] leading-[1.04] tracking-[-0.025em] text-balance">Bežnú starostlivosť platí poisťovňa</h2>
            <p className="mt-4 text-[17.5px] leading-relaxed">Zmluvu máme so všetkými tromi zdravotnými poisťovňami na Slovensku.</p>
            {sekciaZapnuta(content, "sluzby") && (
              <Link to="/sluzby" className="btn mt-7 px-7 py-4 text-[16px] text-ink bg-[#FFC93C] hover:bg-[#FFD869]">Pozrieť služby <ArrowRight size={17} aria-hidden /></Link>
            )}
          </Reveal>
          <ul className="space-y-3">
            {clinic.insurers.map((p, i) => (
              <li key={p}>
                <Reveal direction="left" delay={i * 0.1}>
                  <span className="flex items-center gap-4 rounded-full bg-white text-ink pl-3 pr-7 py-3 font-heading font-extrabold text-[1.2rem]">
                    <span className="grid place-items-center w-11 h-11 rounded-full bg-[#A9DD3B]"><Check size={24} strokeWidth={3} aria-hidden /></span>{p}
                  </span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <div className="pt-20 bg-cream"><HelpStrip /></div>
    </>
  );
}
