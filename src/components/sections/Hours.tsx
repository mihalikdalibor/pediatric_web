import { useEffect, useState } from "react";
import { Palmtree } from "lucide-react";
import { Reveal, motion } from "@/components/ui/Reveal";
import { Obluk } from "@/components/decor/Obluk";
import { useContent } from "@/cms/store";
import { DAY_ORDER, DAY_LABELS, DAY_TO_JS } from "@/data/content";
import { cn, formatDateSk, formatTime, getClinicStatus } from "@/lib/utils";

const BG = "#8FD8EF";

/** Všetky stĺpce sú rovnako široké, aby tabuľka sedela na stred. */
const STLPCE = "grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3";
const HODINY = "font-heading font-black text-ink tabular-nums whitespace-nowrap tracking-[-0.02em] text-[clamp(0.9rem,4vw,1.1rem)] sm:text-[1.2rem] lg:text-[1.85rem]";

const rozsah = (od: string, po: string) => (od && po ? `${formatTime(od)} – ${formatTime(po)}` : "–");

/**
 * Otváracie hodiny — farebná tabuľka cez celú šírku. Farba patrí stĺpcu
 * (ordinácia, obed, poradenstvo), dnešný deň má tmavý názov.
 */
export function Hours() {
  const { hours, hoursSection, vacation } = useContent();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const { status } = getClinicStatus(hours, vacation, now);
  const dni = DAY_ORDER.filter((d) => hours[d].open);
  const dovolenka = status === "vacation";

  // Popoludnie je poradenstvo, keď to hovorí poznámka pri každom otvorenom dni.
  // Ak sa dni líšia, stĺpec je „Popoludní“ a poznámka sa ukáže pri čase.
  const vsadePoradna = dni.length > 0 && dni.every((d) => /porad/i.test(hours[d].note ?? ""));
  const stlpce = [
    { nazov: "Ordinácia", farba: "#A9DD3B" },
    { nazov: "Obed", farba: "#FFC93C" },
    { nazov: vsadePoradna ? "Poradenstvo" : "Popoludní", farba: "#FF9DB0" },
  ];

  return (
    <section id="hodiny" className="relative z-[1] [overflow-x:clip] pt-12 pb-[136px] lg:pt-16 lg:pb-[152px]" style={{ background: BG }}>
      <Obluk position="top" color={BG} />
      <div className="relative mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <Reveal direction="up" className="text-center">
          <h2 className="font-heading font-black text-ink text-[clamp(2.2rem,5.6vw,4.4rem)] leading-[1.02] tracking-[-0.025em] text-balance">
            {hoursSection.heading} {hoursSection.highlight}
          </h2>
        </Reveal>

        {dovolenka && (
          <Reveal className="mt-7 mx-auto max-w-[900px]">
            <p className="flex items-start gap-3.5 rounded-[2rem] bg-white px-6 py-5 text-ink text-[17px] leading-relaxed">
              <Palmtree size={24} aria-hidden className="flex-shrink-0 mt-0.5" />
              <span>
                {vacation.from && vacation.to && <strong className="font-bold">{formatDateSk(vacation.from)} – {formatDateSk(vacation.to)}: </strong>}
                {vacation.text}
              </span>
            </p>
          </Reveal>
        )}

        <div role="table" aria-label={hoursSection.label} className="mt-8 lg:mt-10 space-y-2 sm:space-y-3">
          <div role="row" className={cn(STLPCE, "items-end")}>
            <span role="columnheader" className="hidden sm:block"><span className="sr-only">Deň</span></span>
            {stlpce.map((s, i) => (
              <Reveal key={s.nazov} direction="up" delay={i * 0.08}>
                <div role="columnheader" className="text-center pb-1">
                  <span className="font-heading font-extrabold text-ink text-[15px] sm:text-[1.15rem] lg:text-[1.6rem] tracking-[-0.01em]">{s.nazov}</span>
                </div>
              </Reveal>
            ))}
          </div>

          {dni.map((d, r) => {
            const h = hours[d];
            const jeDnes = now.getDay() === DAY_TO_JS[d] && !dovolenka;
            const casy = [rozsah(h.mFrom, h.mTo), rozsah(h.lFrom, h.lTo), rozsah(h.aFrom, h.aTo)];
            return (
              <div role="row" key={d} className={cn(STLPCE, "pt-2 sm:pt-0")}>
                <div
                  role="rowheader"
                  className={cn(
                    "col-span-3 sm:col-span-1 flex items-center justify-center gap-3 rounded-full sm:rounded-[1.75rem] px-5 lg:px-8 h-[42px] sm:h-[68px] lg:h-[84px] font-heading font-extrabold text-[1.1rem] sm:text-[1.15rem] lg:text-[1.5rem] tracking-[-0.01em]",
                    jeDnes ? "bg-[#24500B] text-white" : "bg-white text-ink",
                  )}
                >
                  {DAY_LABELS[d]}
                  {jeDnes && <span className="sm:max-lg:hidden rounded-full bg-[#FFC93C] text-ink text-[13px] lg:text-[14px] font-bold px-2.5 py-0.5">Dnes</span>}
                </div>
                {casy.map((cas, i) => (
                  <motion.div
                    role="cell"
                    key={i}
                    initial={{ opacity: 0, scale: 0.7 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18, delay: i * 0.07 + r * 0.03 }}
                    className="grid place-items-center content-center rounded-[1.25rem] sm:rounded-[1.75rem] h-[56px] sm:h-[68px] lg:h-[84px]"
                    style={{ background: stlpce[i].farba }}
                  >
                    <span className={HODINY}>{cas}</span>
                    {i === 2 && !vsadePoradna && h.note && <span className="text-ink text-[13px] lg:text-[15px] font-semibold leading-tight">{h.note}</span>}
                  </motion.div>
                ))}
              </div>
            );
          })}

          <div role="row" className={cn(STLPCE, "pt-2 sm:pt-0")}>
            <div role="rowheader" className="col-span-3 sm:col-span-1 flex items-center justify-center text-center leading-tight rounded-full sm:rounded-[1.75rem] bg-white text-ink px-5 lg:px-8 h-[42px] sm:h-[68px] lg:h-[84px] font-heading font-extrabold text-[1.1rem] sm:text-[1rem] lg:text-[1.4rem] tracking-[-0.01em]">
              {hoursSection.weekendLabel}
            </div>
            <div role="cell" className="col-span-3 grid place-items-center rounded-[1.25rem] sm:rounded-[1.75rem] bg-[#FF9457] h-[56px] sm:h-[68px] lg:h-[84px]">
              <span className={HODINY}>{hoursSection.weekendValue}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
