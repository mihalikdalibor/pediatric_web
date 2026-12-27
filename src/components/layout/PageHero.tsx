import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Obluk } from "@/components/decor/Obluk";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Farby podstránok. Každá má svoju, aby návštevník hneď videl, že je inde. */
const TONY = {
  limetka: { bg: "#A9DD3B", tvar: "#BDE95D", biely: false },
  oranzova: { bg: "#FF9457", tvar: "#FFAC7C", biely: false },
  modra: { bg: "#8FD8EF", tvar: "#B0E5F6", biely: false },
  zlta: { bg: "#FFC93C", tvar: "#FFD869", biely: false },
  ruzova: { bg: "#FF9DB0", tvar: "#FFB7C5", biely: false },
  petrolej: { bg: "#0C4A60", tvar: "#125C77", biely: true },
  zelena: { bg: "#24500B", tvar: "#326B12", biely: true },
} as const;
export type HeroTon = keyof typeof TONY;

/** Farebná hlavička podstránky: veľký nadpis vľavo, 3D predmet vpravo. */
export function PageHero({
  eyebrow, eyebrowIcon, title, subtitle, ton = "zelena", obrazok, parent, compact = false, children,
}: {
  eyebrow?: string;
  eyebrowIcon?: IconName;
  title: string;
  subtitle?: string;
  ton?: HeroTon;
  /** 3D predmet vpravo — ozdoba, čítačka ho preskočí. */
  obrazok?: string;
  /** Medzičlánok v omrvinkovej ceste — napr. Články pred názvom článku. */
  parent?: { label: string; to: string };
  /** Menší nadpis. Pre názvy článkov, ktoré bývajú dlhé. */
  compact?: boolean;
  /** Doplnok pod podnadpisom — napr. autor a dátum článku. */
  children?: React.ReactNode;
}) {
  const t = TONY[ton];
  const odkaz = t.biely ? "text-white/85 hover:text-white" : "text-ink/80 hover:text-ink";
  const pohyb = (delay: number) => ({ initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay, ease: EASE } });

  return (
    <div className={cn("pod-listou relative z-[1]", t.biely ? "text-white" : "text-ink")} style={{ background: t.bg }}>
      <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute right-[-8%] top-[-14%] w-[78%] lg:w-[52%] h-[108%]">
          <path fill={t.tvar} d="M50 2C68 -1 88 5 95 24C102 43 100 72 90 88C80 101 62 95 48 97C32 99 14 101 6 85C-2 68 -1 38 5 21C12 4 33 4 50 2Z" />
        </svg>
        <span className="absolute left-[-95px] bottom-[14px] w-[190px] h-[190px] rounded-full" style={{ background: t.tvar }} />
      </div>
      <Obluk position="bottom" color={t.bg} />

      <div className={cn("relative mx-auto w-full max-w-[1240px] px-5 lg:px-8 pt-8 lg:pt-12 pb-9 lg:pb-12 grid items-center gap-4 lg:gap-12", obrazok && "lg:grid-cols-[1.35fr_1fr]")}>
        <div className="min-w-0">
          <motion.nav {...pohyb(0)} aria-label="Omrvinková cesta" className="flex items-center gap-1.5 text-[14px] mb-5 lg:mb-6">
            <Link to="/" className={odkaz}>Úvod</Link>
            <ChevronRight size={14} aria-hidden />
            {parent && (
              <>
                <Link to={parent.to} className={odkaz}>{parent.label}</Link>
                <ChevronRight size={14} aria-hidden />
              </>
            )}
            {/* Dlhý názov článku sa skráti troma bodkami, nie zalomením. */}
            <span className="font-semibold truncate max-w-[min(52vw,24rem)]">{title}</span>
          </motion.nav>

          {eyebrow && (
            <motion.p {...pohyb(0.05)} className="flex items-center gap-2 mb-4 lg:mb-6 text-[15px] lg:text-[16px] font-bold">
              {eyebrowIcon && <Icon name={eyebrowIcon} size={18} aria-hidden />}
              {eyebrow}
            </motion.p>
          )}

          <motion.h1
            {...pohyb(0.1)}
            className={cn(
              "font-heading font-black text-balance",
              t.biely ? "text-white" : "text-ink",
              compact
                ? "text-[clamp(1.9rem,4vw,3rem)] leading-[1.08] tracking-[-0.02em]"
                : "text-[clamp(2.9rem,8.6vw,6.2rem)] leading-[0.96] tracking-[-0.035em]",
            )}
          >
            {title}
          </motion.h1>

          {subtitle && (
            <motion.p {...pohyb(0.18)} className="text-[17.5px] lg:text-[20px] leading-relaxed max-w-[44ch] mt-4 lg:mt-6 text-pretty">
              {subtitle}
            </motion.p>
          )}

          {children && <motion.div {...pohyb(0.24)} className="mt-6">{children}</motion.div>}
        </div>

        {obrazok && (
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 130, damping: 13, delay: 0.2 }}
            className="grid place-items-center"
          >
            <img src={obrazok} alt="" className="vznasa w-auto h-[170px] sm:h-[220px] lg:h-[350px] max-w-full object-contain" style={{ filter: "drop-shadow(0 22px 20px rgba(20,35,5,.26))" }} />
          </motion.div>
        )}
      </div>
    </div>
  );
}
