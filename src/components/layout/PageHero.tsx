import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { FloatingMedical } from "@/components/decor/FloatingMedical";
import { WaveDivider } from "@/components/decor/WaveDivider";
import { Icon, type IconName } from "@/components/ui/Icon";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Green gradient banner used at the top of every standalone route. */
export function PageHero({
  eyebrow,
  eyebrowIcon,
  title,
  subtitle,
  waveColor = "#FAFAF5",
  parent,
  compact = false,
  children,
}: {
  eyebrow?: string;
  eyebrowIcon?: IconName;
  title: string;
  subtitle?: string;
  waveColor?: string;
  /** Medzičlánok v omrvinkovej ceste — napr. Články pred názvom článku. */
  parent?: { label: string; to: string };
  /** Menší nadpis. Pre názvy článkov, ktoré bývajú dlhé. */
  compact?: boolean;
  /** Doplnok pod podnadpisom — napr. autor a dátum článku. */
  children?: React.ReactNode;
}) {
  return (
    <div
      className="relative overflow-hidden pt-16 pb-24"
      style={{ background: "linear-gradient(135deg, #3E7A11 0%, #57AC17 35%, #66C41C 70%, #7BC91E 100%)" }}
    >
      <div className="absolute inset-0 dot-grid pointer-events-none" />
      <MedicalBackdrop seed={7} count={10} tone="light" />
      <div className="blob anim-blob-a" style={{ width: 420, height: 420, top: "-20%", left: "-6%", background: "radial-gradient(circle, rgba(255,255,255,0.16), transparent 70%)" }} />
      <div className="blob anim-blob-b" style={{ width: 320, height: 320, bottom: "-30%", right: "8%", background: "radial-gradient(circle, rgba(252,211,77,0.18), transparent 70%)" }} />

      <div className="relative z-10 mx-auto w-full max-w-4xl px-5 lg:px-8 text-center">
        {/* breadcrumb */}
        <motion.nav
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}
          className="flex items-center justify-center gap-1.5 text-white/70 text-[13px] mb-5"
        >
          <Link to="/" className="hover:text-white transition-colors">Úvod</Link>
          <ChevronRight size={14} />
          {parent && (
            <>
              <Link to={parent.to} className="hover:text-white transition-colors">{parent.label}</Link>
              <ChevronRight size={14} />
            </>
          )}
          {/* Pri dlhom názve článku by omrvinka rozbila riadok — preto sa
              skráti troma bodkami, nie zalomením. */}
          <span className="text-white font-semibold truncate max-w-[min(60vw,28rem)]">{title}</span>
        </motion.nav>

        {eyebrow && (
          <motion.span
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.05, ease: EASE }}
            className="pill bg-white/15 text-white border border-white/25 mb-4"
          >
            {eyebrowIcon && <Icon name={eyebrowIcon} size={13} className="text-gold-light" />}
            {eyebrow}
          </motion.span>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
          className={
            compact
              ? "font-heading font-black text-white text-[clamp(1.8rem,3.6vw,2.6rem)] tracking-tight leading-[1.15]"
              : "font-heading font-black text-white text-[clamp(2.2rem,5vw,3.4rem)] tracking-tight"
          }
        >
          {title}
        </motion.h1>

        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.18, ease: EASE }}
            className="text-white/85 text-[17px] leading-relaxed max-w-2xl mx-auto mt-5"
          >
            {subtitle}
          </motion.p>
        )}

        {children && (
          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.24, ease: EASE }}
            className="mt-6"
          >
            {children}
          </motion.div>
        )}
      </div>

      <WaveDivider position="bottom" color={waveColor} height={56} />
    </div>
  );
}
