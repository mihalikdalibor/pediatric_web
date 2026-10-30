import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ChevronDown, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal, RevealGroup, revealItem, motion } from "@/components/ui/Reveal";
import { HelpStrip } from "@/components/layout/HelpStrip";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useContent } from "@/cms/store";
import { sekciaZapnuta } from "@/data/content";
import { usePageTitle } from "@/hooks/useUi";
import type { Article } from "@/cms/types";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

/** Zoznam rozbaľovacích článkov (Poradenstvo, Návody). */
function ArticleList({ articles }: { articles: Article[] }) {
  const [open, setOpen] = useState<number | null>(articles[0]?.id ?? null);
  return (
    <RevealGroup className="space-y-4" stagger={0.08}>
      {articles.map((a) => {
        const isOpen = open === a.id;
        return (
          <motion.div key={a.id} variants={revealItem}>
            <div
              className="rounded-3xl border bg-white overflow-hidden transition-all duration-300"
              style={{
                borderColor: isOpen ? "rgba(102,196,28,0.45)" : "var(--line)",
                boxShadow: isOpen ? "0 14px 40px rgba(102,196,28,0.14)" : "0 2px 10px rgba(30,42,15,0.05)",
              }}
            >
              <button
                onClick={() => setOpen(isOpen ? null : a.id)}
                className="w-full flex items-center gap-4 text-left px-6 py-5 group"
                aria-expanded={isOpen}
              >
                <span
                  className="flex-shrink-0 w-12 h-12 rounded-2xl grid place-items-center transition-all duration-300"
                  style={{
                    background: isOpen
                      ? "linear-gradient(135deg, #66C41C, #A3DB2E)"
                      : "rgba(163,219,46,0.13)",
                  }}
                >
                  <Icon name={a.icon as IconName} size={22} style={{ color: isOpen ? "#fff" : "#4F9D14" }} />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-heading font-extrabold text-ink text-[16.5px] leading-snug group-hover:text-brand-700 transition-colors">
                    {a.title}
                  </span>
                  <span className="block text-ink-muted text-[13px] mt-0.5">{a.perex}</span>
                </span>
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.25 }} style={{ color: isOpen ? "#66C41C" : "#86946A" }}>
                  <ChevronDown size={20} />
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
                    <div className="px-6 pb-6 pl-[88px]">
                      <div className="h-px mb-4 rounded-full" style={{ background: "linear-gradient(90deg, rgba(163,219,46,0.4), transparent)" }} />
                      {a.body.split(/\n{2,}/).map((para, i) => (
                        <p key={i} className="text-ink-light leading-relaxed text-[14.5px] mb-3 last:mb-0 whitespace-pre-line">
                          {para}
                        </p>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        );
      })}
    </RevealGroup>
  );
}

export function Poradenstvo() {
  const { pages } = useContent();
  usePageTitle(pages.poradenstvo.title);
  return (
    <>
      <PageHero eyebrow="Pre rodičov" eyebrowIcon="messageHeart" title={pages.poradenstvo.title} subtitle={pages.poradenstvo.intro} />
      <section className="relative bg-cream py-16 overflow-hidden">
        <MedicalBackdrop seed={132} count={10} />
        <div className="relative mx-auto w-full max-w-3xl px-5 lg:px-8">
          <ArticleList articles={pages.poradenstvo.articles} />
        </div>
      </section>
      <HelpStrip />
    </>
  );
}

export function Navody() {
  const { pages } = useContent();
  usePageTitle(pages.navody.title);
  return (
    <>
      <PageHero eyebrow="Praktické rady" eyebrowIcon="info" title={pages.navody.title} subtitle={pages.navody.intro} />
      <section className="relative bg-cream py-16 overflow-hidden">
        <MedicalBackdrop seed={132} count={10} />
        <div className="relative mx-auto w-full max-w-3xl px-5 lg:px-8">
          <ArticleList articles={pages.navody.articles} />
        </div>
      </section>
      <HelpStrip />
    </>
  );
}

const SLUZBY_TONES = [
  { from: "rgba(163,219,46,0.2)", to: "rgba(102,196,28,0.12)", fg: "#4F9D14" },
  { from: "rgba(249,115,22,0.18)", to: "rgba(234,106,10,0.1)", fg: "#EA6A0A" },
  { from: "rgba(94,200,232,0.2)", to: "rgba(94,200,232,0.1)", fg: "#2C90B5" },
];

export function Sluzby() {
  const content = useContent();
  const { pages } = content;
  usePageTitle(pages.sluzby.title);
  return (
    <>
      <PageHero eyebrow="Naša starostlivosť" eyebrowIcon="stethoscope" title={pages.sluzby.title} subtitle={pages.sluzby.intro} />
      <section className="relative bg-cream py-16 overflow-hidden">
        <MedicalBackdrop seed={132} count={10} />
        <div className="relative mx-auto w-full max-w-[1100px] px-5 lg:px-8">
          <RevealGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" stagger={0.08}>
            {pages.sluzby.items.map((item, i) => {
              const t = SLUZBY_TONES[i % SLUZBY_TONES.length];
              return (
                <motion.div key={item.title} variants={revealItem}>
                  <div className="card-premium h-full p-7 group">
                    <span className="card-glow" />
                    <span
                      className="relative inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-5 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
                      style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})` }}
                    >
                      <Icon name={item.icon as IconName} size={26} style={{ color: t.fg }} strokeWidth={2} />
                    </span>
                    <h3 className="relative font-heading font-bold text-ink text-[18px] mb-2.5">{item.title}</h3>
                    <p className="relative text-ink-light text-[14.5px] leading-relaxed">{item.text}</p>
                  </div>
                </motion.div>
              );
            })}
          </RevealGroup>

          {sekciaZapnuta(content, "cennik") && (
            <Reveal className="mt-12 text-center" delay={0.1}>
              <p className="text-ink-light text-[15px] mb-5">Samoplatné výkony a ich ceny nájdete v cenníku.</p>
              <Link to="/cennik" className="btn btn-ghost px-7 py-3.5 text-sm">
                Zobraziť cenník <ArrowRight size={16} />
              </Link>
            </Reveal>
          )}
        </div>
      </section>
      <HelpStrip />
    </>
  );
}
