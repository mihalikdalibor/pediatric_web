import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Heart, Phone } from "lucide-react";
import kapsula from "@/assets/hero/kapsula.webp";
import kriz from "@/assets/hero/kriz.webp";
import srdce from "@/assets/hero/srdce.webp";
import { useContent } from "@/cms/store";
import { Editable } from "@/cms/edit";

const EASE = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
});

/** Organický tvar bubliny v jednotkách 0–1, aby sa natiahol na každú veľkosť. */
const BUBLINA =
  "M.5 .02C.72 -.01 .93 .12 .98 .36C1.03 .62 .9 .93 .64 .98C.46 1.01 .38 .9 .22 .86C.05 .81 -.02 .62 .03 .42C.08 .18 .28 .05 .5 .02Z";

/**
 * Úvodná obrazovka: obrí nadpis a obe tlačidlá vľavo, vpravo fotka v bubline.
 *
 * Fotka sa nahráva v administrácii (Texty webu → Úvodná sekcia). Hĺbku robí
 * tieň, druhá bublina za fotkou a 3D doplnky, ktoré sa hýbu za kurzorom.
 *
 * Na počítači sa nadpis aj fotka merajú tou istou jednotkou `--hu` (pozri
 * `.hero-3d` v index.css), takže k sebe sedia rovnako na každom okne.
 *
 * Doplnky (aj odložený medvedík `medved.webp`) sú z Blenderu, zdroj je
 * v `tools/medved-3d.py`.
 */
export function Hero() {
  const { clinic, hero } = useContent();
  const foto = hero.photo;

  // Posun vrstiev za myšou: −1 … 1 od stredu. Na dotyku a pri obmedzenom
  // pohybe ostáva všetko na mieste.
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const textX = useTransform(sx, (v) => v * -4);
  const textY = useTransform(sy, (v) => v * -3);
  const fotoX = useTransform(sx, (v) => v * 8);
  const fotoY = useTransform(sy, (v) => v * 5);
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
      className="pod-listou relative overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse 46% 62% at 72% 52%, rgba(123,201,30,0.55), transparent 72%), linear-gradient(120deg, #24500B 0%, #2F640D 48%, #356F0E 100%)",
      }}
    >
      <div aria-hidden className="absolute inset-0 grain pointer-events-none" />

      <div className="hero-3d relative w-full lg:min-h-[calc(100dvh-var(--lista))] lg:flex lg:flex-col lg:justify-center lg:pl-[var(--hx)]">
        {/* Nadpis a tlačidlá */}
        <motion.div style={{ x: textX, y: textY }} className="relative z-10 px-6 sm:px-10 lg:px-0 pt-8 lg:pt-0">
          <h1 className="font-heading font-black text-white leading-[0.96] tracking-[-0.03em] text-[clamp(2.7rem,14vw,7rem)] lg:text-[calc(var(--hu)*9.2)]">
            <motion.span {...rise(0.14)} className="block w-fit"><Editable path="hero.headingLead" /></motion.span>
            <motion.span {...rise(0.22)} className="block w-fit text-brand-300"><Editable path="hero.headingHighlight" /></motion.span>
            <motion.span {...rise(0.3)} className="block w-fit"><Editable path="hero.headingTail" /></motion.span>
          </h1>

          <motion.div {...rise(0.45)} className="mt-7 lg:mt-[calc(var(--hu)*3.6)] flex flex-wrap gap-3 lg:gap-4">
            <a href={clinic.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn hero-btn text-ink bg-[#FCD34D] hover:bg-[#FDE047]">
              {hero.cta1}
              <ArrowRight aria-hidden size={17} />
            </a>
            <a href="#kontakt" className="btn hero-btn text-white bg-white/10 hover:bg-white/20 border border-white/55">
              <Phone aria-hidden size={16} />
              {hero.cta2}
            </a>
          </motion.div>
        </motion.div>

        {/* Fotka v bubline */}
        <div className="mt-9 mb-10 lg:m-0 lg:absolute lg:inset-y-0 lg:left-[calc(var(--hx)+var(--hu)*55)] flex items-center justify-center">
        <motion.div style={{ x: fotoX, y: fotoY }} className="relative w-[86vw] max-w-[520px] lg:max-w-none lg:w-[calc(var(--hu)*40.5)] aspect-[1/1.04]">
          <svg aria-hidden width="0" height="0" className="absolute">
            <clipPath id="bublina" clipPathUnits="objectBoundingBox"><path d={BUBLINA} /></clipPath>
          </svg>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
            className="absolute inset-0"
          >
            <svg aria-hidden viewBox="0 0 1 1" preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible">
              <path d={BUBLINA} fill="#7BC91E" transform="rotate(-20 .5 .5) translate(-.01 .015)" />
            </svg>
            <div className="absolute inset-0" style={{ filter: "drop-shadow(-10px 22px 26px rgba(14,38,4,0.45))" }}>
              <div className="w-full h-full bg-[#E4F6BF]" style={{ clipPath: "url(#bublina)" }}>
                {foto?.url ? (
                  <img
                    src={foto.url}
                    alt={foto.alt}
                    fetchPriority="high"
                    className="w-full h-full object-cover"
                    style={{ objectPosition: `${foto.x}% ${foto.y}%`, transform: `scale(${foto.zoom})`, transformOrigin: `${foto.x}% ${foto.y}%` }}
                  />
                ) : (
                  <div className="w-full h-full grid place-content-center justify-items-center gap-3 text-brand-800">
                    <Heart aria-hidden size={54} strokeWidth={1.6} />
                    {import.meta.env.DEV && <span className="font-heading font-extrabold text-xl">Sem príde fotka</span>}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
          {/* 3D doplnky — najbližšie k divákovi, preto sa hýbu najviac */}
          <motion.div aria-hidden style={{ x: propX, y: propY }} className="pointer-events-none absolute inset-0">
            <img src={srdce} alt="" width={420} height={420} className="absolute w-[34%] -left-[5%] -bottom-[3%] mfloat-1" />
            <img src={kapsula} alt="" width={420} height={420} className="absolute w-[25%] -right-[3%] -top-[3%] mfloat-2" />
            <img src={kriz} alt="" width={420} height={420} className="absolute w-[19%] right-[1%] bottom-[7%] mfloat-3" />
          </motion.div>
        </motion.div>
        </div>
      </div>
    </section>
  );
}
