import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon, type IconName } from "@/components/ui/Icon";
import {
  SceneWaiting,
  SceneOffice,
  ScenePlay,
  SceneVaccine,
} from "@/components/decor/ClinicScenes";
import { useContent } from "@/cms/store";
import { cn } from "@/lib/utils";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

/**
 * Ilustrovaná prehliadka návštevy. Skutočné fotografie priestorov
 * neexistujú, preto sú scény kreslené — a sekcia to aj otvorene píše.
 */
const SCENE_ART = [SceneWaiting, SceneOffice, ScenePlay, SceneVaccine];
const SCENE_META = [
  {
    id: "cakaren",
    step: "Príchod",
    title: "Príchod a čakáreň",
    text: "Po príchode počkáte v čakárni, kým na vás príde rad. Ak sa objednáte cez eCasenku, čakanie býva kratšie.",
    icon: "users",
  },
  {
    id: "ordinacia",
    step: "Vyšetrenie",
    title: "V ordinácii",
    text: "Prebehne vyšetrenie alebo preventívna prehliadka podľa veku dieťaťa – vždy s vysvetlením, čo bude nasledovať.",
    icon: "stethoscope",
  },
  {
    id: "kutik",
    step: "Pre deti",
    title: "Kútik pre deti",
    text: "Deťom sa snažíme návštevu spríjemniť, aby k lekárke chodili bez strachu a s dôverou.",
    icon: "smile",
  },
  {
    id: "ockovanie",
    step: "Očkovanie",
    title: "Očkovanie",
    text: "Povinné očkovanie aj očkovanie na vlastnú žiadosť so záznamom do očkovacieho preukazu.",
    icon: "syringe",
  },
] as const;

/** `blend` — triedy, ktorými sa sekcia zlieva do farby susedov (viď Home.tsx). */
export function Gallery({ blend = "blend-y blend-b-mint" }: { blend?: string }) {
  const { gallery } = useContent();
  // Texty prichádzajú z CMS, kresby sú napevno — obrázky sa neupravujú.
  /*
   * Kroky určuje CMS — dajú sa pridávať, mazať aj presúvať. Kreslené scény
   * sú štyri a priraďujú sa podľa poradia; ak krok nemá vlastnú fotku ani
   * zodpovedajúcu kresbu, ostane preň prázdne miesto (administrácia na to
   * pri piatom a ďalšom kroku upozorňuje).
   */
  const SCENES = gallery.steps.map((k, idx) => ({
    ...(SCENE_META[idx] ?? { id: `krok-${k.id ?? idx}`, icon: "smile" }),
    ...k,
    id: String(k.id ?? SCENE_META[idx]?.id ?? idx),
    Scene: SCENE_ART[idx],
  }));
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const tabsRef = useRef<HTMLDivElement>(null);
  const active = SCENES[i];
  const hidden = !gallery.enabled;

  const go = useCallback((next: number) => {
    setDir(next > i || (i === SCENES.length - 1 && next === 0) ? 1 : -1);
    setI((next + SCENES.length) % SCENES.length);
  }, [i]);

  // Šípkami sa dá prechádzať medzi krokmi, keď je zoznam zameraný.
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (i + (e.key === "ArrowRight" ? 1 : -1) + SCENES.length) % SCENES.length;
    go(next);
    const btns = tabsRef.current?.querySelectorAll<HTMLButtonElement>("[role='tab']");
    btns?.[next]?.focus();
  };

  // Hooky musia zbehnúť vždy rovnako, preto sa sekcia skrýva až tu.
  if (hidden) return null;

  return (
    <section id="galeria" className={`relative ${blend} py-24 bg-cream overflow-hidden`}>
      <MedicalBackdrop seed={66} count={12} />
      <div className="absolute inset-0 aurora opacity-50 pointer-events-none" />
      <div
        className="absolute -bottom-24 -left-20 w-80 h-80 rounded-full border border-brand-400/15 pointer-events-none spin-slow"
        style={{ transformOrigin: "center" }}
      />

      <div className="relative mx-auto w-full max-w-[1320px] px-5 lg:px-8">
        <SectionHeading
          eyebrow={gallery.label}
          title={gallery.heading}
          highlight={gallery.highlight}
          subtitle={gallery.subheading}
        />

        <div className="grid lg:grid-cols-[1.55fr_1fr] gap-6 lg:gap-8 items-start">
          {/* ── Veľká scéna ── */}
          <Reveal direction="right">
            <div className="relative rounded-[28px] sm:rounded-[36px] overflow-hidden border border-line shadow-card bg-white">
              <div className="relative aspect-[480/340] overflow-hidden">
                <AnimatePresence initial={false} mode="popLayout" custom={dir}>
                  <motion.div
                    key={active.id}
                    custom={dir}
                    initial={{ opacity: 0, x: dir * 40, scale: 0.98 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: dir * -40, scale: 0.98 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                    role="tabpanel"
                    id={`panel-${active.id}`}
                    aria-labelledby={`tab-${active.id}`}
                  >
                    {active.image ? (
                      <img
                        src={active.image}
                        alt={active.title}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover"
                        style={{ objectPosition: `${active.imageX ?? 50}% ${active.imageY ?? 50}%` }}
                      />
                    ) : active.Scene ? (
                      <active.Scene />
                    ) : null}
                  </motion.div>
                </AnimatePresence>

                {/* jemné zrno, nech kresba nepôsobí ploche */}
                <span aria-hidden className="absolute inset-0 grain pointer-events-none" />
              </div>

              {/* ovládanie */}
              <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-t border-line bg-white">
                <span className="font-heading font-black text-ink text-[15px] tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                  <span className="text-ink-muted font-bold"> / {String(SCENES.length).padStart(2, "0")}</span>
                </span>

                <div className="flex-1 flex items-center gap-1.5 max-w-[180px]">
                  {SCENES.map((s, idx) => (
                    <span
                      key={s.id}
                      className={cn(
                        "h-1.5 rounded-full transition-all duration-500",
                        idx === i ? "flex-[2] bg-brand-500" : "flex-1 bg-line",
                      )}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => go(i - 1)}
                    aria-label="Predchádzajúci krok"
                    className="w-10 h-10 rounded-full grid place-items-center text-brand-700 bg-brand-50 hover:bg-brand-100 active:scale-95 transition-all duration-200"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => go(i + 1)}
                    aria-label="Ďalší krok"
                    className="w-10 h-10 rounded-full grid place-items-center text-white bg-brand-600 hover:bg-brand-700 active:scale-95 transition-all duration-200"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          </Reveal>

          {/* ── Kroky ── */}
          <Reveal direction="left" delay={0.1}>
            <div
              ref={tabsRef}
              role="tablist"
              aria-label="Kroky návštevy"
              onKeyDown={onKey}
              className="space-y-2.5"
            >
              {SCENES.map((s, idx) => {
                const on = idx === i;
                return (
                  <button
                    key={s.id}
                    role="tab"
                    id={`tab-${s.id}`}
                    aria-selected={on}
                    aria-controls={`panel-${s.id}`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => go(idx)}
                    className={cn(
                      "group w-full text-left rounded-3xl border p-4 sm:p-5 flex gap-4 transition-all duration-400",
                      on
                        ? "bg-white border-brand-300 shadow-card"
                        : "bg-white/55 border-line hover:bg-white hover:border-brand-200",
                    )}
                  >
                    <span
                      className={cn(
                        "grid place-items-center w-11 h-11 rounded-2xl flex-shrink-0 transition-all duration-400",
                        on
                          ? "bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-brand"
                          : "bg-brand-50 text-brand-700 group-hover:scale-105",
                      )}
                    >
                      <Icon name={s.icon as IconName} size={19} strokeWidth={2.1} />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-600">
                          {String(idx + 1).padStart(2, "0")} · {s.step}
                        </span>
                      </span>
                      <span className="block font-heading font-extrabold text-ink text-[16px] leading-tight">
                        {s.title}
                      </span>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.span
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                            className="block overflow-hidden"
                          >
                            <span className="block text-[14px] text-ink-light leading-relaxed mt-1.5 text-pretty">
                              {s.text}
                            </span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </button>
                );
              })}

              <p className="pt-2 text-[12.5px] text-ink-muted leading-relaxed">
                {gallery.footnote}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
