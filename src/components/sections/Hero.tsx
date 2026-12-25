import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Phone } from "lucide-react";
import medved from "@/assets/hero/medved.webp";
import medvedMaly from "@/assets/hero/medved-760.webp";
import kapsula from "@/assets/hero/kapsula.webp";
import kriz from "@/assets/hero/kriz.webp";
import { useContent } from "@/cms/store";
import { Editable } from "@/cms/edit";

const EASE = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
});

/**
 * Úvodná obrazovka: obrí nadpis VZADU, 3D medvedík VPREDU.
 *
 * Hĺbku robia tri vrstvy nad sebou (nadpis z-10, medvedík z-20, dve
 * veľké tlačidlá z-30), tieň medvedíka padajúci na písmená a jemný posun vrstiev
 * za kurzorom. Medvedík smie prekryť len okraj písmen a nikdy nie dĺžeň
 * („detí“ sa bez neho číta ako „deti“) — pri zmene veľkostí to skontrolujte.
 *
 * Na počítači sa nadpis aj medvedík merajú tou istou jednotkou `--hu`
 * (pozri `.hero-3d` v index.css), takže sa prekrývajú rovnako na každom okne.
 *
 * Obrázky sú vyrenderované v Blenderi, zdroj je v `tools/medved-3d.py`.
 */
export function Hero() {
  const { clinic, hero } = useContent();

  // Posun vrstiev za myšou: −1 … 1 od stredu. Na dotyku a pri obmedzenom
  // pohybe ostáva všetko na mieste.
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  // Nadpis a medvedík sa voči sebe pohnú len o pár pixelov, inak by pri kraji
  // okna zakryl písmená. Hĺbku ťahajú najmä doplnky vpredu.
  const textX = useTransform(sx, (v) => v * -4);
  const textY = useTransform(sy, (v) => v * -3);
  const bearX = useTransform(sx, (v) => v * 8);
  const bearY = useTransform(sy, (v) => v * 5);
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

      <div className="hero-3d relative w-full lg:min-h-[calc(100dvh-68px)] lg:flex lg:flex-col lg:justify-center lg:pl-[var(--hx)] lg:pb-[var(--hb)]">
        {/* ── 1. vrstva: nadpis ── */}
        <motion.div style={{ x: textX, y: textY }} className="relative z-10 px-6 sm:px-10 lg:px-0 pt-7 lg:pt-6 lg:pb-6">
          <h1 className="font-heading font-black text-white leading-[0.96] tracking-[-0.03em] text-[clamp(2.7rem,14vw,7rem)] lg:text-[calc(var(--hu)*9.2)]">
            <motion.span {...rise(0.14)} className="block w-fit lg:text-[1.05em]"><Editable path="hero.headingLead" /></motion.span>
            <motion.span {...rise(0.22)} className="block w-fit text-brand-300"><Editable path="hero.headingHighlight" /></motion.span>
            <motion.span {...rise(0.3)} className="block w-fit"><Editable path="hero.headingTail" /></motion.span>
          </h1>
        </motion.div>

        {/* ── 2. vrstva: 3D medvedík ── */}
        <motion.div
          style={{ x: bearX, y: bearY }}
          className="pointer-events-none relative z-20 -mt-[13vw] sm:-mt-24 w-[106vw] -ml-[4vw] sm:w-[640px] sm:ml-[calc(50%-320px)] lg:absolute lg:mt-0 lg:ml-0 lg:left-[calc(var(--hx)+var(--hu)*40.8)] lg:-bottom-2 lg:w-[calc(var(--hu)*57)]"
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
          <img src={kapsula} alt="" width={420} height={420} className="absolute w-[21vw] max-w-[96px] right-[5%] top-[15%] lg:max-w-none lg:w-[clamp(96px,9.5vw,150px)] lg:right-[1%] lg:top-[5%] mfloat-2" />
          <img src={kriz} alt="" width={420} height={420} className="hidden lg:block absolute w-[clamp(76px,7.4vw,116px)] right-[1.5%] top-[35%] mfloat-1" />
        </motion.div>

        {/* ── 3. vrstva: dve veľké tlačidlá, každé na svojej polovici ── */}
        <motion.div {...rise(0.55)} className="absolute z-30 inset-x-0 bottom-0 grid grid-cols-2 gap-3 lg:gap-6 px-4 pb-4 sm:px-8 sm:pb-6">
          <a
            href={clinic.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn hero-btn text-white"
            style={{ background: "linear-gradient(135deg, #DD4A0B, #B93A08)", boxShadow: "0 18px 44px rgba(20,40,5,0.45), inset 0 2px 0 rgba(255,255,255,0.25)" }}
          >
            {hero.cta1}
            <ArrowRight aria-hidden className="hidden sm:block" />
          </a>
          <a
            href="#kontakt"
            className="btn hero-btn text-ink"
            style={{ background: "linear-gradient(135deg, #FDE047, #FBBF24)", boxShadow: "0 18px 44px rgba(20,40,5,0.45), inset 0 2px 0 rgba(255,255,255,0.6)" }}
          >
            <Phone aria-hidden />
            {hero.cta2}
          </a>
        </motion.div>
      </div>
    </section>
  );
}
