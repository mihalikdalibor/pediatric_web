import { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ChevronDown, BellOff } from "lucide-react";
import { Reveal, RevealGroup, revealItem, motion } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useContent } from "@/cms/store";
import { visibleAnnouncements, formatDateSk } from "@/lib/utils";
import type { Category } from "@/cms/types";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

const CONFIG: Record<Category, { icon: IconName; color: string; bg: string }> = {
  "Dôležité": { icon: "alertTriangle", color: "#EF4444", bg: "rgba(239,68,68,0.1)" },
  "Informácia": { icon: "info", color: "#66C41C", bg: "rgba(102,196,28,0.1)" },
  "Novinka": { icon: "sparkles", color: "#F97316", bg: "rgba(249,115,22,0.1)" },
  "Zmena": { icon: "zap", color: "#8B5CF6", bg: "rgba(139,92,246,0.1)" },
};

/** `blend` — triedy, ktorými sa sekcia zlieva do farby susedov (viď Home.tsx). */
export function Announcements({ blend = "blend-y blend-b-cream" }: { blend?: string }) {
  const { announcements } = useContent();
  const visible = useMemo(() => visibleAnnouncements(announcements), [announcements]);
  const [open, setOpen] = useState<number | null>(visible[0]?.id ?? null);

  return (
    <section id="oznamy" className={`relative ${blend} py-28 bg-mint overflow-hidden`}>
      <MedicalBackdrop seed={22} count={10} />
      <div className="absolute inset-0 dot-grid-dark opacity-60 pointer-events-none" />
      <div className="relative mx-auto w-full max-w-[720px] px-5 lg:px-8">
        <SectionHeading eyebrow="Oznamy" title="Aktuálne informácie pre pacientov" />

        {visible.length === 0 && (
          <Reveal>
            <div className="rounded-3xl border border-line bg-white/70 backdrop-blur-sm text-center py-12 px-6">
              <BellOff size={26} className="text-brand-500 mx-auto mb-3 opacity-60" />
              <p className="text-ink-light text-sm">Momentálne nie sú žiadne aktuálne oznamy.</p>
            </div>
          </Reveal>
        )}

        <RevealGroup className="space-y-3.5" stagger={0.08}>
          {visible.map((a) => {
            const cfg = CONFIG[a.category] ?? CONFIG["Informácia"];
            const isOpen = open === a.id;
            return (
              <motion.div key={a.id} variants={revealItem}>
                <div
                  className="rounded-2xl border bg-white/85 backdrop-blur-sm overflow-hidden transition-all duration-300"
                  style={{
                    borderColor: isOpen ? cfg.color + "55" : "rgba(226,239,196,0.9)",
                    borderLeft: `4px solid ${isOpen ? cfg.color : cfg.color + "66"}`,
                    boxShadow: isOpen ? `0 10px 34px ${cfg.color}1f` : "0 2px 10px rgba(30,42,15,0.05)",
                  }}
                >
                  <button
                    onClick={() => setOpen(isOpen ? null : a.id)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="flex items-center gap-3.5 min-w-0">
                      <span
                        className="w-10 h-10 rounded-xl grid place-items-center flex-shrink-0 transition-colors"
                        style={{ background: isOpen ? cfg.color : cfg.bg }}
                      >
                        <Icon name={cfg.icon} size={17} style={{ color: isOpen ? "#fff" : cfg.color }} />
                      </span>
                      <span className="font-heading font-bold text-[15.5px] truncate" style={{ color: isOpen ? cfg.color : "#1E2A0F" }}>
                        {a.title}
                      </span>
                    </span>
                    <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.25 }} className="text-ink-muted flex-shrink-0">
                      <ChevronDown size={19} />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pl-[68px]">
                          <span
                            className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide mb-3"
                            style={{ background: cfg.bg, color: cfg.color }}
                          >
                            {a.category}
                          </span>
                          <p className="text-ink-light text-[14.5px] leading-relaxed mb-2 whitespace-pre-line">{a.text}</p>
                          {a.dateFrom && (
                            <span className="text-xs text-ink-muted font-medium">📅 {formatDateSk(a.dateFrom)}</span>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
