import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Sparkles } from "lucide-react";
import { HeroScene } from "@/components/decor/HeroScene";
import { FloatingMedical } from "@/components/decor/FloatingMedical";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useContent } from "@/cms/store";
import { Editable } from "@/cms/edit";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";
import { todayHoursLabel } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
});

export function Hero() {
  const { clinic, hero, hours, vacation } = useContent();

  // Štítok s hodinami sa prepočíta každú minútu, nech po zatvorení neklame.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  const dnes = todayHoursLabel(hours, vacation, now);

  return (
    <section id="uvod" className="relative overflow-hidden bg-mint">
      <div className="grid lg:grid-cols-[1.05fr_0.95fr] lg:min-h-[calc(100dvh-68px)]">
        {/* ── LEFT: brand panel ── */}
        <div
          // Zeleň je zámerne tmavšia než značková #66C41C — biely text na nej
          // potrebuje kontrast aspoň 4,5 : 1. Šikmý okraj robí jeden orez.
          className="relative z-10 flex items-center overflow-hidden lg:[clip-path:polygon(0_0,100%_0,calc(100%-7rem)_100%,0_100%)]"
          style={{ background: "linear-gradient(135deg, #2C5A0E 0%, #38700F 45%, #417F12 100%)" }}
        >
          <div className="absolute inset-0 dot-grid pointer-events-none" />
          <div aria-hidden className="absolute inset-0 grain pointer-events-none" />
          {/* glow blobs */}
          <div className="blob anim-blob-a" style={{ width: 520, height: 520, top: "-12%", left: "-12%", background: "radial-gradient(circle, rgba(163,219,46,0.14), transparent 65%)" }} />
          <div className="blob anim-blob-b" style={{ width: 360, height: 360, bottom: "-8%", right: "8%", background: "radial-gradient(circle, rgba(163,219,46,0.16), transparent 70%)" }} />
          <FloatingMedical variant="onGreen" density="minimal" />

          <div className="relative z-10 w-full max-w-2xl mx-auto px-6 sm:px-10 lg:pl-14 lg:pr-28 py-9 sm:py-14 lg:py-16">
            <motion.div {...rise(0.05)} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/25 bg-white/10 backdrop-blur-sm mb-5 lg:mb-7">
              <span className="w-2 h-2 rounded-full bg-gold-light animate-pulse" />
              <Editable path="hero.badge" className="text-white text-[13px] font-bold tracking-wide" />
            </motion.div>

            <motion.div {...rise(0.12)} className="hidden sm:block h-[3px] w-28 mb-7 rounded-full" style={{ background: "linear-gradient(90deg, #FCD34D, #F97316 60%, transparent)" }} />

            <h1 className="font-heading font-black text-white leading-[1.06] tracking-tight text-[clamp(2.6rem,6vw,4.1rem)] mb-4 lg:mb-6">
              <motion.span {...rise(0.16)} className="block"><Editable path="hero.headingLead" /></motion.span>
              <motion.span {...rise(0.24)} className="block">
                <Editable path="hero.headingHighlight" className="shimmer-text" />
              </motion.span>
              <motion.span {...rise(0.32)} className="block"><Editable path="hero.headingTail" /></motion.span>
            </h1>

            <motion.p {...rise(0.42)} className="text-[17px] lg:text-[19px] text-white leading-relaxed max-w-xl mb-6 lg:mb-9 font-medium">
              <Editable path="hero.subheading" multiline />
            </motion.p>

            <motion.div {...rise(0.5)} className="flex flex-wrap gap-3 sm:gap-4 mb-6 lg:mb-10">
              <a href={clinic.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-white px-5 sm:px-7 py-4 text-[15px]" style={{ color: "#3E7A11" }}>
                {hero.cta1}
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full text-white text-xs" style={{ background: "#4F9D14" }}>
                  <ArrowRight size={12} />
                </span>
              </a>
              <a href="#kontakt" className="btn btn-outline px-5 sm:px-7 py-4 text-[15px]">{hero.cta2}</a>
            </motion.div>

            <motion.div {...rise(0.6)} className="flex flex-wrap gap-2 sm:gap-3">
              {hero.trust.map((t) => (
                <div key={t.label} className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm">
                  <Icon name={t.icon as IconName} size={13} className="text-gold-light" />
                  <span className="text-white text-xs font-semibold">{t.label}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* ── RIGHT: illustration + floating chips ── */}
        <div className="relative flex items-center justify-center px-6 pt-12 pb-16 lg:py-0">
          {/* Pozadie zasahuje aj pod šikmý okraj zelenej plochy, nech nevidno šev. */}
          <div aria-hidden className="absolute inset-0 lg:-left-28 overflow-hidden pointer-events-none">
            <MedicalBackdrop seed={5} count={6} />
            <div className="absolute inset-0 cross-grid" />
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
            className="relative w-full max-w-[460px]"
          >
            <div className="rounded-[40px] shadow-hover overflow-hidden ring-1 ring-black/5 animate-float-y">
              <HeroScene />
            </div>

            {/* Štítky ležia na okrajoch rámu, aby nezakrývali medvedíka ani slnko. */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8, ease: EASE }}
              className="absolute inset-x-0 -bottom-7 flex justify-center"
            >
              <a href="#hodiny" className="bg-white border border-line shadow-card rounded-2xl pl-3 pr-5 py-3 flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(102,196,28,0.14)" }}>
                  <Clock size={18} className="text-brand-700" />
                </span>
                <span className="leading-tight">
                  <span className="block text-[12px] font-bold text-ink-light">{dnes.label}</span>
                  <span className="block text-[15px] font-extrabold text-ink">{dnes.value}</span>
                </span>
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 1.1, ease: EASE }}
              className="absolute left-7 -top-4 flex items-center gap-1.5 px-4 py-2 rounded-full text-ink text-[12px] font-bold shadow-card"
              style={{ background: "#FCD34D" }}
            >
              <Sparkles size={13} /> Láskavá starostlivosť
            </motion.div>
          </motion.div>
        </div>
      </div>

    </section>
  );
}
