import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ChevronDown, Info, ArrowRight, Wallet, MessageSquareText } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal, motion } from "@/components/ui/Reveal";
import { useContent } from "@/cms/store";
import { formatPrice } from "@/lib/utils";
import { usePageTitle } from "@/hooks/useUi";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

export default function Cennik() {
  usePageTitle("Cenník");
  const { services, servicesNote } = useContent();
  const [open, setOpen] = useState<number | null>(null);
  const hasDesc = (d: string) => !!(d && d.trim().length);

  // Zoskupenie podľa kategórií v poradí výskytu.
  const groups = useMemo(() => {
    const order: string[] = [];
    const map = new Map<string, typeof services>();
    for (const s of services) {
      const cat = s.category || "Ostatné";
      if (!map.has(cat)) { map.set(cat, []); order.push(cat); }
      map.get(cat)!.push(s);
    }
    return order.map((cat) => ({ cat, items: map.get(cat)! }));
  }, [services]);

  return (
    <>
      <PageHero
        eyebrow="Samoplatné výkony"
        eyebrowIcon="creditCard"
        title="Cenník"
        subtitle="Prehľad výkonov, ktoré nie sú hradené zdravotnou poisťovňou. Ceny sú uvedené vrátane DPH. Kliknutím na položku zobrazíte podrobnosti."
      />

      <section className="relative bg-cream py-16 overflow-hidden">
        <MedicalBackdrop seed={121} count={10} />
        <div className="relative mx-auto w-full max-w-4xl px-5 lg:px-8">
          <Reveal>
            <div className="rounded-[28px] overflow-hidden border border-line shadow-card bg-white">
              {/* header */}
              <div className="grid grid-cols-[1fr_auto_auto] gap-4 px-6 py-4 border-b border-line" style={{ background: "rgba(163,219,46,0.08)" }}>
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-brand-800">Výkon / Služba</span>
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-brand-800 text-right w-28 sm:w-32">Cena s DPH</span>
                <span className="w-5" />
              </div>

              {groups.map((group) => (
                <div key={group.cat}>
                  {/* category row */}
                  <div className="px-6 py-2.5 bg-mint/60 border-b border-line/60">
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">{group.cat}</span>
                  </div>
                  <ul className="divide-y divide-line/70">
                    {group.items.map((s) => {
                      const expandable = hasDesc(s.description);
                      const isOpen = open === s.id;
                      return (
                        <li key={s.id}>
                          <button
                            onClick={() => expandable && setOpen(isOpen ? null : s.id)}
                            className={`w-full grid grid-cols-[1fr_auto_auto] gap-4 items-center px-6 py-4 text-left transition-colors ${
                              expandable ? "hover:bg-brand-50/60 cursor-pointer" : "cursor-default"
                            } ${isOpen ? "bg-brand-50/60" : ""}`}
                            aria-expanded={isOpen}
                          >
                            <span className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-ink text-[14.5px]">{s.name}</span>
                              {expandable && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border border-brand-400/40 text-brand-700 bg-brand-50">
                                  <Info size={9} /> detail
                                </span>
                              )}
                            </span>
                            <span className="text-right w-28 sm:w-32 font-bold text-[15px] tabular-nums text-brand-700">
                              {formatPrice(s.price, s.unit)}
                            </span>
                            <span className="w-5 flex justify-end text-ink-muted">
                              {expandable ? (
                                <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                                  <ChevronDown size={18} />
                                </motion.span>
                              ) : <span className="w-5" />}
                            </span>
                          </button>

                          <AnimatePresence initial={false}>
                            {expandable && isOpen && (
                              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.26, ease: "easeInOut" }} className="overflow-hidden">
                                <div className="px-6 pb-5 pt-1" style={{ background: "rgba(240,252,217,0.4)" }}>
                                  <p className="text-sm text-ink-light leading-relaxed pt-3 border-t border-brand-400/20 whitespace-pre-line">{s.description}</p>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>

          {/* Platba a kontakt.
              Obe karty sú `items-center` — obsah druhej je o riadok kratší
              a pri zarovnaní k vrchu pôsobila dvojica krivo. */}
          <Reveal delay={0.1}>
            <div className="mt-6 grid sm:grid-cols-2 gap-4">
              <div className="card-premium p-6 flex items-center gap-4">
                <span className="w-11 h-11 rounded-2xl grid place-items-center flex-shrink-0" style={{ background: "rgba(102,196,28,0.12)" }}>
                  <Wallet size={20} className="text-brand-700" />
                </span>
                <div>
                  <p className="font-heading font-bold text-ink mb-1">Platba</p>
                  <p className="text-sm text-ink-light leading-relaxed">{servicesNote}</p>
                </div>
              </div>

              {/* Router `Link`, nie `<a>` — obyčajný odkaz by z /cennik natiahol
                  celý dokument znova a odroloval zhora nadol. */}
              <Link
                to="/#formular"
                className="card-premium group p-6 flex items-center justify-center gap-4 transition-transform duration-300 hover:-translate-y-0.5"
              >
                <span className="w-11 h-11 rounded-2xl grid place-items-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" style={{ background: "rgba(249,115,22,0.1)" }}>
                  <MessageSquareText size={20} className="text-coral-dark" />
                </span>
                <div>
                  <p className="font-heading font-bold text-ink mb-1">Potrebujete poradiť?</p>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                    Napíšte nám
                    <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
