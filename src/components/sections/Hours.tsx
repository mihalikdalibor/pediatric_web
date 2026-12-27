import { useEffect, useState } from "react";
import { ArrowRight, Palmtree } from "lucide-react";
import fonendoskop from "@/assets/kufrik/fonendoskop.webp";
import poradna from "@/assets/kufrik/poradna.webp";
import jablko from "@/assets/predmety/jablko.webp";
import { Reveal, motion } from "@/components/ui/Reveal";
import { Obluk } from "@/components/decor/Obluk";
import { useContent } from "@/cms/store";
import { DAY_ORDER, DAY_LABELS, DAY_TO_JS } from "@/data/content";
import { cn, formatDateSk, formatTime, getClinicStatus, nextOpenLabel } from "@/lib/utils";

const BG = "#8FD8EF";

/** Šírky stĺpcov približne podľa dĺžky: dopoludnie je najdlhšie, obed najkratší. */
const STLPCE = "grid grid-cols-3 sm:grid-cols-[1.15fr_1.9fr_1.15fr_1.5fr] gap-2 sm:gap-3";
const HODINY = "font-heading font-black text-ink tabular-nums whitespace-nowrap tracking-[-0.02em] text-[clamp(0.9rem,4vw,1.1rem)] sm:text-[1.2rem] lg:text-[1.85rem]";

const rozsah = (od: string, po: string) => (od && po ? `${formatTime(od)} – ${formatTime(po)}` : "–");

/**
 * Otváracie hodiny — farebná tabuľka cez celú šírku. Farba patrí stĺpcu
 * (ordinácia, obed, poradenstvo), dnešný deň má tmavý názov.
 */
export function Hours() {
  const { clinic, hours, hoursInfo, hoursSection, vacation } = useContent();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const { status, row: dnes } = getClinicStatus(hours, vacation, now);
  const dni = DAY_ORDER.filter((d) => hours[d].open);
  const dovolenka = status === "vacation";

  // Popoludnie je poradenstvo, keď to hovorí poznámka pri každom otvorenom dni.
  // Ak sa dni líšia, stĺpec je „Popoludní“ a poznámka sa ukáže pri čase.
  const vsadePoradna = dni.length > 0 && dni.every((d) => /porad/i.test(hours[d].note ?? ""));
  const stlpce = [
    { nazov: "Ordinácia", farba: "#A9DD3B", obrazok: fonendoskop },
    { nazov: "Obed", farba: "#FFC93C", obrazok: jablko },
    { nazov: vsadePoradna ? "Poradenstvo" : "Popoludní", farba: "#FF9DB0", obrazok: poradna },
  ];

  const stav = dovolenka
    ? ["#FFC93C", "Máme dovolenku", vacation.to ? `do ${formatDateSk(vacation.to)}` : ""]
    : status === "open"
      ? ["#4F9D14", "Práve máme otvorené", `dnes do ${formatTime(dnes?.aTo || dnes?.mTo || "")}`]
      : ["#E2542B", "Práve máme zatvorené", nextOpenLabel(hours, vacation, now).toLowerCase()];

  return (
    <section id="hodiny" className="relative z-[1] [overflow-x:clip] pt-16 pb-28 lg:pt-20 lg:pb-36" style={{ background: BG }}>
      <Obluk position="top" color={BG} />
      <div className="relative mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <Reveal direction="up" className="text-center">
          <h2 className="font-heading font-black text-ink text-[clamp(2.2rem,5.6vw,4.4rem)] leading-[1.02] tracking-[-0.025em] text-balance">
            {hoursSection.heading} {hoursSection.highlight}
          </h2>
          {hoursSection.intro && <p className="mt-4 mx-auto max-w-[56ch] text-ink text-[17px] lg:text-[19px] leading-relaxed text-pretty">{hoursSection.intro}</p>}
          <p className="mt-5 inline-flex flex-wrap items-center justify-center gap-x-2.5 text-ink text-[16px] lg:text-[17px]">
            <span aria-hidden className="w-3 h-3 rounded-full" style={{ background: stav[0] }} />
            <strong className="font-bold">{stav[1]}</strong>
            {stav[2] && <span>{stav[2]}</span>}
          </p>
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
                <div role="columnheader" className="flex flex-col lg:flex-row items-center justify-center gap-x-3 pb-1 lg:pb-2">
                  <img src={s.obrazok} alt="" loading="lazy" className="w-[68px] h-[68px] lg:w-[96px] lg:h-[96px] object-contain" />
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
                    "col-span-3 sm:col-span-1 flex items-center gap-2.5 rounded-full sm:rounded-[1.75rem] px-5 lg:px-8 h-[42px] sm:h-[68px] lg:h-[84px] font-heading font-extrabold text-[1.1rem] sm:text-[1.15rem] lg:text-[1.5rem] tracking-[-0.01em]",
                    jeDnes ? "bg-[#24500B] text-white" : "bg-white text-ink",
                  )}
                >
                  {DAY_LABELS[d]}
                  {jeDnes && <span className="sm:max-lg:hidden ml-auto rounded-full bg-[#FFC93C] text-ink text-[13px] lg:text-[14px] font-bold px-2.5 py-0.5">Dnes</span>}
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
            <div role="rowheader" className="col-span-3 sm:col-span-1 flex items-center rounded-full sm:rounded-[1.75rem] bg-white text-ink px-5 lg:px-8 h-[42px] sm:h-[68px] lg:h-[84px] font-heading font-extrabold text-[1.1rem] sm:text-[1rem] lg:text-[1.4rem] tracking-[-0.01em]">
              {hoursSection.weekendLabel}
            </div>
            <div role="cell" className="col-span-3 grid place-items-center rounded-[1.25rem] sm:rounded-[1.75rem] bg-[#FF9457] h-[56px] sm:h-[68px] lg:h-[84px]">
              <span className={HODINY}>{hoursSection.weekendValue}</span>
            </div>
          </div>
        </div>

        <div className="mt-9 lg:mt-12 flex flex-col lg:flex-row items-center justify-center gap-5 lg:gap-9 text-center lg:text-left">
          <p className="text-ink text-[17px] lg:text-[18px] leading-relaxed max-w-[48ch] text-pretty">{hoursInfo}</p>
          <a href={clinic.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn flex-shrink-0 px-8 py-4 text-[17px] text-white bg-[#24500B] hover:bg-[#38700F]">
            Objednať sa online <ArrowRight size={18} aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
