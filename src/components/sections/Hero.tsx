import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Clock, Sparkles } from "lucide-react";
import { HeroScene } from "@/components/decor/HeroScene";
import { FloatingMedical } from "@/components/decor/FloatingMedical";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useContent } from "@/cms/store";
import { Editable } from "@/cms/edit";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

const EASE = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
});

export function Hero() {
  const { clinic, hero } = useContent();
  return (
    <section id="uvod" className="relative overflow-hidden">
      <div className="grid lg:grid-cols-[1.05fr_0.95fr] min-h-[640px] lg:min-h-[calc(100dvh-68px)]">
        {/* ── LEFT: brand panel ── */}
        <div
          className="relative flex items-center overflow-hidden"
          style={{ background: "linear-gradient(135deg, #3E7A11 0%, #57AC17 32%, #66C41C 62%, #7BC91E 100%)" }}
        >
          <div className="absolute inset-0 dot-grid pointer-events-none" />
          <div aria-hidden className="absolute inset-0 grain pointer-events-none" />
          {/* glow blobs */}
          <div className="blob anim-blob-a" style={{ width: 520, height: 520, top: "-12%", left: "-12%", background: "radial-gradient(circle, rgba(255,255,255,0.2), transparent 65%)" }} />
          <div className="blob anim-blob-b" style={{ width: 360, height: 360, bottom: "-8%", right: "8%", background: "radial-gradient(circle, rgba(252,211,77,0.22), transparent 70%)" }} />
          <FloatingMedical variant="onGreen" density="dense" />

          <div className="relative z-10 w-full max-w-2xl mx-auto px-6 sm:px-10 lg:px-14 py-20 lg:py-16">
            <motion.div {...rise(0.05)} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/25 bg-white/10 backdrop-blur-sm mb-7">
              <span className="w-2 h-2 rounded-full bg-gold-light animate-pulse" />
              <Editable path="hero.badge" className="text-white text-[13px] font-bold tracking-wide" />
            </motion.div>

            <motion.div {...rise(0.12)} className="h-[3px] w-28 mb-7 rounded-full" style={{ background: "linear-gradient(90deg, #FCD34D, #F97316 60%, transparent)" }} />

            <h1 className="font-heading font-black text-white leading-[1.06] tracking-tight text-[clamp(2.6rem,6vw,4.1rem)] mb-6">
              <motion.span {...rise(0.16)} className="block"><Editable path="hero.headingLead" /></motion.span>
              <motion.span {...rise(0.24)} className="block">
                <Editable path="hero.headingHighlight" className="shimmer-text" />
              </motion.span>
              <motion.span {...rise(0.32)} className="block"><Editable path="hero.headingTail" /></motion.span>
            </h1>

            <motion.p {...rise(0.42)} className="text-[17px] lg:text-[19px] text-white/85 leading-relaxed max-w-xl mb-9 font-medium">
              <Editable path="hero.subheading" multiline />
            </motion.p>

            <motion.div {...rise(0.5)} className="flex flex-wrap gap-4 mb-10">
              <a href={clinic.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-white px-7 py-4 text-[15px]">
                {hero.cta1}
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full text-white text-xs" style={{ background: "#66C41C" }}>
                  <ArrowRight size={12} />
                </span>
              </a>
              <a href="#kontakt" className="btn btn-outline px-7 py-4 text-[15px]">{hero.cta2}</a>
            </motion.div>

            <motion.div {...rise(0.6)} className="flex flex-wrap gap-3">
              {hero.trust.map((t) => (
                <div key={t.label} className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm">
                  <Icon name={t.icon as IconName} size={13} className="text-gold-light" />
                  <span className="text-white/85 text-xs font-semibold">{t.label}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* diagonal seam to the illustration side (desktop) */}
          <div aria-hidden className="hidden lg:block absolute top-0 right-[-1px] h-full w-24 z-20 pointer-events-none"
            style={{ background: "linear-gradient(100deg, transparent 0%, transparent 48%, #F0FCD9 50%)" }} />
        </div>

        {/* ── RIGHT: illustration + floating chips ── */}
        <div className="relative flex items-center justify-center overflow-hidden bg-mint px-6 py-12 lg:py-0">
          <MedicalBackdrop seed={5} count={9} />
          <div className="absolute inset-0 cross-grid pointer-events-none" />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
            className="relative w-full max-w-[460px]"
          >
            <div className="rounded-[40px] shadow-hover overflow-hidden ring-1 ring-black/5 animate-float-y">
              <HeroScene />
            </div>

            {/* floating glass chip — opening hours */}
            <motion.div
              initial={{ opacity: 0, x: -24, y: 10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8, ease: EASE }}
              className="absolute -left-3 sm:-left-6 top-[22%] glass rounded-2xl px-4 py-3 flex items-center gap-3"
            >
              <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(102,196,28,0.14)" }}>
                <Clock size={17} className="text-brand-700" />
              </span>
              <div className="leading-tight">
                <p className="text-[11px] font-bold uppercase tracking-wide text-ink-muted">Ordinujeme</p>
                <p className="text-[13px] font-extrabold text-ink">Po–Pia · 7:30–16:00</p>
              </div>
            </motion.div>

            {/* floating glass chip — insurers */}
            <motion.div
              initial={{ opacity: 0, x: 24, y: 10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.6, delay: 0.95, ease: EASE }}
              className="absolute -right-2 sm:-right-5 bottom-[16%] glass rounded-2xl px-4 py-3 max-w-[210px]"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <ShieldCheck size={15} className="text-brand-600" />
                <span className="text-[12px] font-extrabold text-ink">Zazmluvnené poisťovne</span>
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {clinic.insurers.map((i) => (
                  <span key={i} className="text-[10px] font-bold text-brand-800 bg-brand-100 px-2 py-0.5 rounded-full">{i}</span>
                ))}
              </div>
            </motion.div>

            {/* sparkle tag */}
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 1.1, ease: EASE }}
              className="absolute right-6 top-[6%] flex items-center gap-1.5 px-3 py-1.5 rounded-full text-white text-[11px] font-bold shadow-coral"
              style={{ background: "linear-gradient(135deg, #FBBF24, #F97316)" }}
            >
              <Sparkles size={12} /> Láskavá starostlivosť
            </motion.div>
          </motion.div>
        </div>
      </div>

    </section>
  );
}
