import { AnimatePresence, motion } from "framer-motion";
import { Palmtree, AlertTriangle, Info, Sparkles, Zap } from "lucide-react";
import { useContent } from "@/cms/store";
import { vacationActive, visibleAnnouncements, formatDateSk } from "@/lib/utils";
import type { Category } from "@/cms/types";

/* Pozadia sú zámerne plne krycie — pásy teraz stoja natrvalo nad rolujúcim
   obsahom a čokoľvek presvitajúce by pod nimi rušilo čitateľnosť. */
const CATEGORY_UI: Record<Category, { icon: typeof Info; bg: string; border: string; fg: string }> = {
  "Dôležité":   { icon: AlertTriangle, bg: "#FEF2F2", border: "#FCA5A5", fg: "#B91C1C" },
  "Informácia": { icon: Info,          bg: "#F4FCE2", border: "#C2E86E", fg: "#3E7A11" },
  "Novinka":    { icon: Sparkles,      bg: "#FFF7ED", border: "#FDBA74", fg: "#C2410C" },
  "Zmena":      { icon: Zap,           bg: "#F0FAFE", border: "#9AD9EE", fg: "#1F7C9C" },
};

/**
 * Maximum pásov naraz. Bez stropu by pri viacerých označených oznamoch
 * hlavička zjedla pol obrazovky — na mobile obzvlášť.
 */
const MAX_BANNERS = 3;

/**
 * Pásy naprieč webom: dovolenka + oznamy označené v CMS ako „banner“.
 * Sedia natrvalo pod navigačnou lištou (sú súčasťou fixnej hlavičky),
 * stohujú sa pod sebou a návštevník ich nemôže zavrieť — sú to prevádzkové
 * informácie, ktoré musí vidieť aj ten, kto príde až na podstránku.
 */
export function NoticeBanner() {
  const { vacation, announcements } = useContent();

  const showVacation = vacationActive(vacation);
  const bannerAnns = visibleAnnouncements(announcements)
    .filter((a) => a.banner)
    .slice(0, MAX_BANNERS - (showVacation ? 1 : 0));

  if (!showVacation && bannerAnns.length === 0) return null;

  return (
    <div className="relative">
      <AnimatePresence initial={false}>
        {showVacation && (
          <motion.div
            key="vacation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div
              className="border-b"
              style={{ background: "linear-gradient(120deg, #FEF3C7, #FDE68A)", borderColor: "#FBBF24" }}
              role="status"
            >
              <div className="mx-auto max-w-[1320px] px-5 lg:px-8 py-2.5 flex items-start sm:items-center gap-3">
                <span className="w-7 h-7 rounded-lg grid place-items-center flex-shrink-0 bg-amber-400/30">
                  <Palmtree size={15} className="text-amber-700" />
                </span>
                <p className="flex-1 text-[13px] leading-snug text-amber-900">
                  <strong className="font-heading font-extrabold">
                    Dovolenka
                    {vacation.from && vacation.to && (
                      <> · {formatDateSk(vacation.from)} – {formatDateSk(vacation.to)}</>
                    )}
                  </strong>
                  <span className="block sm:inline sm:ml-2">{vacation.text}</span>
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {bannerAnns.map((a) => {
          const ui = CATEGORY_UI[a.category] ?? CATEGORY_UI["Informácia"];
          const IconCmp = ui.icon;
          return (
            <motion.div
              key={`ann-${a.id}`}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="border-b" style={{ background: ui.bg, borderColor: ui.border }} role="status">
                <div className="mx-auto max-w-[1320px] px-5 lg:px-8 py-2 flex items-start sm:items-center gap-3">
                  <span
                    className="w-7 h-7 rounded-lg grid place-items-center flex-shrink-0"
                    style={{ background: `${ui.border}40` }}
                  >
                    <IconCmp size={14} style={{ color: ui.fg }} />
                  </span>
                  <p className="flex-1 text-[12.5px] leading-snug" style={{ color: ui.fg }}>
                    <strong className="font-heading font-extrabold">{a.title}</strong>
                    <span className="block sm:inline sm:ml-2 opacity-90">{a.text}</span>
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
