import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Reveal } from "@/components/ui/Reveal";
import { Obluk } from "@/components/decor/Obluk";
import { SceneWaiting, SceneOffice, ScenePlay, SceneVaccine } from "@/components/decor/ClinicScenes";
import { Editable } from "@/cms/edit";
import { useContent } from "@/cms/store";
import { cn } from "@/lib/utils";

const BG = "#FF9DB0";

/** Kreslené scény držia miesto, kým krok nemá vlastnú fotku. Priraďujú sa podľa poradia. */
const KRESBY = [SceneWaiting, SceneOffice, ScenePlay, SceneVaccine];

/** Prehliadka návštevy — vľavo obraz, vpravo kroky, ktoré ho prepínajú. */
export function Gallery() {
  const { gallery } = useContent();
  const [i, setI] = useState(0);
  const zoznam = useRef<HTMLDivElement>(null);
  const kroky = gallery.steps;
  const aktivny = kroky[i] ?? kroky[0];
  if (!gallery.enabled || !aktivny) return null;
  const Kresba = KRESBY[kroky.indexOf(aktivny)];

  // Šípkami sa dá prechádzať medzi krokmi, keď je zoznam zameraný.
  const klaves = (e: React.KeyboardEvent) => {
    const smer = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!smer) return;
    e.preventDefault();
    const dalsi = (i + smer + kroky.length) % kroky.length;
    setI(dalsi);
    zoznam.current?.querySelectorAll<HTMLButtonElement>("[role='tab']")[dalsi]?.focus();
  };

  return (
    <section id="galeria" className="relative z-[1] [overflow-x:clip] py-16 lg:py-24" style={{ background: BG }}>
      <Obluk position="top" color={BG} />
      <div className="relative mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <h2 className="font-heading font-black text-ink text-[clamp(2.2rem,5.6vw,4.4rem)] leading-[1.02] tracking-[-0.025em] text-balance">
            <Editable path="gallery.heading" /> <Editable path="gallery.highlight" />
          </h2>
          {gallery.subheading && <p className="mt-4 mx-auto max-w-[56ch] text-ink text-[17px] lg:text-[19px] leading-relaxed text-pretty"><Editable path="gallery.subheading" /></p>}
        </Reveal>

        <div className="mt-9 lg:mt-14 grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-5 lg:gap-8 items-center">
          <Reveal direction="right">
            <div role="tabpanel" id="prehliadka-obraz" aria-label={aktivny.title} className="relative aspect-[480/340] overflow-hidden rounded-[2.25rem] lg:rounded-[3.5rem] ring-[6px] lg:ring-[10px] ring-white bg-white">
              <AnimatePresence initial={false}>
                <motion.div key={aktivny.id ?? i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="absolute inset-0">
                  {aktivny.image ? (
                    <img src={aktivny.image} alt={aktivny.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: `${aktivny.imageX ?? 50}% ${aktivny.imageY ?? 50}%` }} />
                  ) : Kresba ? <Kresba /> : null}
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>

          <Reveal direction="left" delay={0.1}>
            <div ref={zoznam} role="tablist" aria-label="Kroky návštevy" aria-orientation="vertical" onKeyDown={klaves} className="space-y-2.5">
              {kroky.map((k, idx) => {
                const on = k === aktivny;
                return (
                  <button
                    key={k.id ?? idx}
                    role="tab"
                    aria-selected={on}
                    aria-controls="prehliadka-obraz"
                    tabIndex={on ? 0 : -1}
                    onClick={() => setI(idx)}
                    className={cn("block w-full text-left rounded-[1.75rem] lg:rounded-[2rem] px-6 lg:px-8 text-ink transition-colors duration-300", on ? "bg-white py-5 lg:py-6" : "bg-white/35 hover:bg-white/60 py-4")}
                  >
                    <span className="block font-heading font-extrabold text-[1.2rem] lg:text-[1.4rem] leading-tight">{k.title}</span>
                    {on && k.text && <span className="block mt-1.5 text-[16px] lg:text-[17px] leading-relaxed text-pretty">{k.text}</span>}
                  </button>
                );
              })}
              {gallery.footnote && <p className="px-2 pt-2 text-ink text-[14px] leading-relaxed">{gallery.footnote}</p>}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
