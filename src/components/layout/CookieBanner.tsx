import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Cookie, Check, X, SlidersHorizontal, Lock } from "lucide-react";
import { useConsent } from "@/cms/consent";
import { useContent } from "@/cms/store";
import { cn } from "@/lib/utils";

/**
 * Lišta so súhlasom.
 *
 * Úrad pre reguláciu elektronických komunikácií očakáva, že odmietnutie
 * bude rovnako dostupné ako prijatie — obe tlačidlá sú preto v prvej vrstve
 * a rovnako výrazné. Žiadne predzaškrtnuté políčka.
 */
export function CookieBanner() {
  const { cookies } = useContent();
  const { decided, decide } = useConsent();
  const [open, setOpen] = useState(false);
  const [map, setMap] = useState(false);

  if (!cookies?.enabled || decided) return null;

  return (
    <AnimatePresence>
      <motion.aside
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.6 }}
        role="dialog"
        aria-label="Nastavenie súborov cookies"
        className="fixed z-[70] bottom-4 right-4 left-4 sm:left-auto sm:w-[26rem] max-w-[calc(100vw-2rem)]"
      >
        <div className="rounded-3xl bg-white border border-line shadow-hover overflow-hidden">
          <div className="p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-9 h-9 rounded-xl grid place-items-center bg-brand-50 flex-shrink-0">
                <Cookie size={17} className="text-brand-700" />
              </span>
              <h2 className="font-heading font-extrabold text-ink text-[15px]">{cookies.title}</h2>
            </div>

            <p className="text-[13px] text-ink-light leading-relaxed text-pretty">{cookies.text}</p>

            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 space-y-3">
                    {/* Nevyhnutné — bez nich web nefunguje, preto sa nedajú vypnúť. */}
                    <div className="rounded-2xl border border-line bg-cream/60 p-3.5">
                      <div className="flex items-start gap-2.5">
                        <Lock size={14} className="text-ink-muted flex-shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-bold text-ink">{cookies.necessaryTitle}</p>
                          <p className="text-[12px] text-ink-muted leading-relaxed mt-0.5">
                            {cookies.necessaryText}
                          </p>
                        </div>
                        <span className="text-[11px] font-bold text-ink-muted whitespace-nowrap mt-0.5">
                          vždy zapnuté
                        </span>
                      </div>
                    </div>

                    {/* Mapa — jediné, čo naozaj potrebuje súhlas. */}
                    <label className="flex items-start gap-2.5 rounded-2xl border border-line p-3.5 cursor-pointer hover:border-brand-200 transition-colors">
                      <input
                        type="checkbox"
                        checked={map}
                        onChange={(e) => setMap(e.target.checked)}
                        className="mt-0.5 w-[17px] h-[17px] rounded border-line text-brand-600 focus:ring-brand-400/40 flex-shrink-0"
                      />
                      <span className="min-w-0">
                        <span className="block text-[13px] font-bold text-ink">{cookies.mapTitle}</span>
                        <span className="block text-[12px] text-ink-muted leading-relaxed mt-0.5">
                          {cookies.mapText}
                        </span>
                      </span>
                    </label>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Prijať a odmietnuť sú rovnako veľké a rovnako dostupné. */}
            <div className="grid grid-cols-2 gap-2.5 mt-5">
              <button
                onClick={() => decide(true)}
                className="btn btn-brand py-3 text-[13.5px]"
              >
                <Check size={15} /> {cookies.acceptAll}
              </button>
              <button
                onClick={() => decide(false)}
                className="btn py-3 text-[13.5px] bg-white border border-line text-ink-light hover:bg-cream hover:text-ink"
              >
                <X size={15} /> {cookies.rejectAll}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 mt-3">
              <button
                onClick={() => setOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-muted hover:text-brand-700 transition-colors"
              >
                <SlidersHorizontal size={13} />
                {open ? "Skryť podrobnosti" : cookies.settings}
              </button>

              {open && (
                <button
                  onClick={() => decide(map)}
                  className={cn(
                    "text-[12.5px] font-bold px-4 py-1.5 rounded-full transition-colors",
                    "text-brand-800 bg-brand-50 hover:bg-brand-100",
                  )}
                >
                  {cookies.save}
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}

/** Odkaz do pätičky, ktorým sa dá rozhodnutie kedykoľvek zmeniť. */
export function CookieSettingsLink({ className }: { className?: string }) {
  const { reopen } = useConsent();
  const { cookies } = useContent();
  if (!cookies?.enabled) return null;
  return (
    <button onClick={reopen} className={className}>
      Nastavenia cookies
    </button>
  );
}
