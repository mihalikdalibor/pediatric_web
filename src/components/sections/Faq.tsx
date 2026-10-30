import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ChevronDown, MessageCircleQuestion, ArrowRight } from "lucide-react";
import { Reveal, RevealGroup, revealItem, motion } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useContent } from "@/cms/store";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

/** Subtle floating "?" marks. */
function QuestionMarks() {
  const marks = [
    { l: "6%", t: "12%", s: 44, c: "#A3DB2E", d: "mfloat-1" },
    { l: "88%", t: "20%", s: 36, c: "#F97316", d: "mfloat-2" },
    { l: "12%", t: "74%", s: 30, c: "#5EC8E8", d: "mfloat-3" },
    { l: "82%", t: "78%", s: 48, c: "#A3DB2E", d: "mfloat-4" },
  ];
  return (
    <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
      {marks.map((m, i) => (
        <span key={i} className={`absolute font-black ${m.d}`} style={{ left: m.l, top: m.t, fontSize: m.s, color: m.c, opacity: 0.12 }}>
          ?
        </span>
      ))}
    </div>
  );
}

/** `blend` — pozri poznámku v TrustBar. */
export function Faq({ blend = "blend-y blend-b-cream" }: { blend?: string }) {
  const { faq, clinic } = useContent();
  const [open, setOpen] = useState<number | null>(faq[0]?.id ?? null);

  return (
    <section id="faq" className={`relative ${blend} py-24 bg-mint overflow-hidden`}>
      <MedicalBackdrop seed={88} count={11} />
      <QuestionMarks />
      <div className="relative mx-auto w-full max-w-3xl px-5 lg:px-8">
        <SectionHeading eyebrow="Otázky" title="Na čo sa rodičia pýtajú najčastejšie" />

        <RevealGroup className="space-y-3.5" stagger={0.07}>
          {faq.map((f, i) => {
            const isOpen = open === f.id;
            return (
              <motion.div key={f.id} variants={revealItem}>
                <div
                  className="rounded-2xl border bg-white/85 backdrop-blur-sm overflow-hidden transition-all duration-300"
                  style={{
                    borderColor: isOpen ? "rgba(102,196,28,0.4)" : "rgba(226,239,196,0.9)",
                    boxShadow: isOpen ? "0 12px 34px rgba(102,196,28,0.14)" : "0 2px 10px rgba(30,42,15,0.05)",
                  }}
                >
                  <button onClick={() => setOpen(isOpen ? null : f.id)} className="w-full flex items-center gap-4 text-left px-5 py-5 group" aria-expanded={isOpen}>
                    <span
                      className="flex-shrink-0 w-9 h-9 rounded-xl grid place-items-center text-sm font-bold transition-all duration-300"
                      style={{
                        background: isOpen ? "linear-gradient(135deg, #66C41C, #A3DB2E)" : "rgba(163,219,46,0.14)",
                        color: isOpen ? "#fff" : "#4F9D14",
                        boxShadow: isOpen ? "0 6px 16px rgba(102,196,28,0.3)" : "none",
                      }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 font-heading font-bold text-ink text-[15.5px] leading-snug group-hover:text-brand-700 transition-colors">
                      {f.question}
                    </span>
                    <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.25 }} style={{ color: isOpen ? "#66C41C" : "#86946A" }}>
                      <ChevronDown size={20} />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: "easeInOut" }} className="overflow-hidden">
                        <div className="px-5 pb-6 pl-[68px]">
                          <div className="h-px mb-4 rounded-full" style={{ background: "linear-gradient(90deg, rgba(163,219,46,0.4), transparent)" }} />
                          <p className="text-ink-light leading-relaxed text-[14.5px]">{f.answer}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </RevealGroup>

        <Reveal className="mt-10" delay={0.1}>
          <div className="rounded-3xl p-7 text-center bg-white/70 border border-line backdrop-blur-sm">
            <MessageCircleQuestion size={26} className="text-brand-600 mx-auto mb-3" />
            <p className="text-ink font-semibold mb-1">Nenašli ste odpoveď na svoju otázku?</p>
            <p className="text-ink-light text-sm mb-5">Radi vám pomôžeme – ozvite sa nám telefonicky alebo e-mailom.</p>
            <div className="flex flex-wrap gap-3 justify-center">
              <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className="btn btn-brand px-6 py-3 text-sm">{clinic.phone}</a>
              <a href="#kontakt" className="btn btn-ghost px-6 py-3 text-sm">Kontakt <ArrowRight size={15} /></a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
