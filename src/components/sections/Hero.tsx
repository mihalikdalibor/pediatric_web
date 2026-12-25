import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import medved from "@/assets/hero/medved.webp";
import medvedMaly from "@/assets/hero/medved-760.webp";
import kapsula from "@/assets/hero/kapsula.webp";
import kriz from "@/assets/hero/kriz.webp";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useContent } from "@/cms/store";
import { Editable } from "@/cms/edit";
import { todayHoursLabel } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
});

/**
 * Úvodná obrazovka: obrí nadpis VZADU, 3D medvedík VPREDU.
 *
 * Hĺbku robia tri vrstvy nad sebou (nadpis z-10, medvedík z-20, texty
 * a tlačidlá z-30), tieň medvedíka padajúci na písmená a jemný posun vrstiev
 * za kurzorom. Medvedík smie prekryť len okraj písmen a nikdy nie dĺžeň
 * („detí“ sa bez neho číta ako „deti“) — pri zmene veľkostí to skontrolujte.
 *
 * Na počítači sa nadpis aj medvedík merajú tou istou jednotkou `--hu`
 * (pozri `.hero-3d` v index.css), takže sa prekrývajú rovnako na každom okne.
 *
 * Obrázky sú vyrenderované v Blenderi, zdroj je v `tools/medved-3d.py`.
 */
export function Hero() {
  const { clinic, hero, hours, vacation } = useContent();

  // Štítok s hodinami sa prepočíta každú minútu, nech po zatvorení neklame.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  const dnes = todayHoursLabel(hours, vacation, now);

  // Posun vrstiev za myšou: −1 … 1 od stredu. Na dotyku a pri obmedzenom
  // pohybe ostáva všetko na mieste.
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const textX = useTransform(sx, (v) => v * -12);
  const textY = useTransform(sy, (v) => v * -6);
  const bearX = useTransform(sx, (v) => v * 18);
  const bearY = useTransform(sy, (v) => v * 8);
  const propX = useTransform(sx, (v) => v * 42);
  const propY = useTransform(sy, (v) => v * 26);

  const onPointerMove = (e: { pointerType: string; clientX: number; clientY: number; currentTarget: HTMLElement }) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onPointerLeave = () => { mx.set(0); my.set(0); };

  return (
    <section
      id="uvod"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="relative overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse 46% 62% at 72% 52%, rgba(123,201,30,0.55), transparent 72%), linear-gradient(120deg, #24500B 0%, #2F640D 48%, #356F0E 100%)",
      }}
    >
      <div aria-hidden className="absolute inset-0 grain pointer-events-none" />

      <div className="hero-3d relative w-full lg:min-h-[calc(100dvh-68px)] lg:flex lg:flex-col lg:justify-center lg:pl-[var(--hx)] lg:pr-14 lg:py-7">
        {/* ── 1. vrstva: nadpis ── */}
        <motion.div style={{ x: textX, y: textY }} className="relative z-10 px-6 sm:px-10 lg:px-0 pt-7 lg:pt-0">
          <motion.div {...rise(0.05)} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/25 bg-white/10 mb-4 lg:mb-5">
            <span className="w-2 h-2 rounded-full bg-gold-light animate-pulse" />
            <Editable path="hero.badge" className="text-white text-[13px] font-bold tracking-wide" />
          </motion.div>

          <h1 className="font-heading font-black text-white leading-[0.96] tracking-[-0.03em] text-[clamp(2.7rem,14vw,7rem)] lg:text-[calc(var(--hu)*9.2)]">
            <motion.span {...rise(0.14)} className="block w-fit lg:text-[1.05em]"><Editable path="hero.headingLead" /></motion.span>
            <motion.span {...rise(0.22)} className="block w-fit text-brand-300"><Editable path="hero.headingHighlight" /></motion.span>
            <motion.span {...rise(0.3)} className="block w-fit"><Editable path="hero.headingTail" /></motion.span>
          </h1>
        </motion.div>

        {/* ── 2. vrstva: 3D medvedík ── */}
        <motion.div
          style={{ x: bearX, y: bearY }}
          className="pointer-events-none relative z-20 mx-auto -mt-[15vw] sm:-mt-20 h-[84vw] max-h-[470px] w-full max-w-[560px] lg:absolute lg:mt-0 lg:mx-0 lg:left-[calc(var(--hx)+var(--hu)*40.8)] lg:-bottom-[4%] lg:h-auto lg:max-h-none lg:w-[calc(var(--hu)*57)] lg:max-w-none"
        >
          <motion.img
            src={medved}
            srcSet={`${medvedMaly} 760w, ${medved} 1500w`}
            sizes="(min-width: 1024px) 61vw, 100vw"
            width={1500}
            height={1500}
            alt="Medvedík v lekárskom plášti máva a drží srdce"
            fetchPriority="high"
            initial={{ opacity: 0, y: 90, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.95, delay: 0.35, ease: EASE }}
            className="block w-full h-auto origin-bottom"
            style={{ filter: "drop-shadow(-14px 22px 22px rgba(14,38,4,0.5))" }}
          />
        </motion.div>

        {/* 3D doplnky — najbližšie k divákovi, preto sa hýbu najviac */}
        <motion.div aria-hidden style={{ x: propX, y: propY }} className="pointer-events-none absolute inset-0 z-20">
          <img src={kapsula} alt="" width={420} height={420} className="absolute w-[21vw] max-w-[96px] right-[5%] top-[12.5%] lg:max-w-none lg:w-[clamp(96px,9.5vw,150px)] lg:right-[1%] lg:top-[5%] mfloat-2" />
          <img src={kriz} alt="" width={420} height={420} className="hidden lg:block absolute w-[clamp(90px,8.5vw,130px)] left-[calc(var(--hx)+var(--hu)*43)] bottom-[4%] mfloat-1" />
        </motion.div>

        {/* ── 3. vrstva: texty a tlačidlá ── */}
        <div className="relative z-30 -mt-4 lg:mt-6 rounded-t-[2rem] lg:rounded-none bg-[#24500B] lg:bg-transparent px-6 sm:px-10 lg:px-0 pt-6 pb-9 lg:p-0 lg:max-w-[calc(var(--hu)*43)]">
          <motion.p {...rise(0.42)} className="text-[17px] lg:text-[19px] text-white leading-relaxed mb-5 lg:mb-6 font-medium lg:max-w-[560px]">
            <Editable path="hero.subheading" multiline />
          </motion.p>

          <motion.div {...rise(0.5)} className="flex flex-wrap items-center gap-3 mb-5 lg:mb-6">
            <a href={clinic.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn text-ink px-5 sm:px-8 py-4 text-[15px] lg:text-[17px] hover:-translate-y-[3px]"
              style={{ background: "linear-gradient(135deg, #FDE047, #FBBF24)", boxShadow: "0 12px 34px rgba(251,191,36,0.35), inset 0 1px 0 rgba(255,255,255,0.6)" }}
            >
              {hero.cta1}
              <ArrowRight size={17} />
            </a>
            <a href="#kontakt" className="btn btn-outline px-5 sm:px-7 py-4 text-[15px] lg:text-[17px]">{hero.cta2}</a>
          </motion.div>

          <motion.div {...rise(0.58)} className="flex flex-wrap gap-2">
            <a href="#hodiny" className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white text-ink text-[13px] font-bold">
              <Clock size={14} className="text-brand-700" />
              {dnes.label} · {dnes.value}
            </a>
            {hero.trust.map((t) => (
              <div key={t.label} className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/10 border border-white/20 text-white text-[13px] font-semibold">
                <Icon name={t.icon as IconName} size={14} className="text-gold-light" />
                {t.label}
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
