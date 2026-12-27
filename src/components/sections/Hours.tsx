import { useEffect, useState } from "react";
import { ArrowRight, Sun, Moon, Coffee, Palmtree, Info } from "lucide-react";
import { Reveal, motion } from "@/components/ui/Reveal";
import { TodayDial } from "@/components/decor/TodayDial";
import { useContent } from "@/cms/store";
import { DAY_ORDER, DAY_LABELS, DAY_TO_JS } from "@/data/content";
import { getClinicStatus, nextOpenLabel, formatDateSk } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

function range(a: string, b: string) {
  if (!a && !b) return "–";
  return `${a} – ${b}`;
}

/** Jedno časové okno v riadku dňa. Na mobile má vlastný popisok. */
function Slot({
  label,
  value,
  icon: SlotIcon,
  muted = false,
  today = false,
}: {
  label: string;
  value: string;
  icon: typeof Sun;
  muted?: boolean;
  today?: boolean;
}) {
  const empty = value === "–";
  return (
    <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
      <span className="flex items-center gap-1.5 sm:hidden text-[11.5px] font-semibold text-ink-muted">
        <SlotIcon size={12} /> {label}
      </span>
      <span
        className={cn(
          "font-heading font-bold tabular-nums tracking-tight text-[15px] sm:text-[15.5px]",
          empty ? "text-ink-muted/60 font-semibold" : muted ? "text-ink-light" : "text-ink",
          today && !empty && "text-brand-800",
        )}
      >
        {value}
      </span>
    </div>
  );
}

/** `blend` — triedy, ktorými sa sekcia zlieva do farby susedov (viď Home.tsx). */
export function Hours({ blend = "blend-y" }: { blend?: string }) {
  const { clinic, hours, hoursInfo, hoursSection, vacation } = useContent();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const { status, todayKey, row: todayRow } = getClinicStatus(hours, vacation, now);
  const rows = DAY_ORDER.filter((d) => hours[d].open);
  const onVacation = status === "vacation";

  const todayOpen = !!todayRow?.open && !onVacation;
  const todaySpan = todayOpen
    ? `${todayRow.mFrom} – ${todayRow.aTo || todayRow.mTo}`
    : onVacation
      ? "Dovolenka"
      : "Zatvorené";

  const clock = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const statusUi = onVacation
    ? { dot: "#FBBF24", ring: "rgba(251,191,36,0.18)", label: "Máme dovolenku", detail: vacation.to ? `Do ${formatDateSk(vacation.to)}` : "" }
    : status === "open"
      ? { dot: "#66C41C", ring: "rgba(102,196,28,0.18)", label: "Práve máme otvorené", detail: `Dnes do ${todayRow?.aTo || todayRow?.mTo}` }
      : { dot: "#F97316", ring: "rgba(249,115,22,0.16)", label: "Práve máme zatvorené", detail: nextOpenLabel(hours, vacation, now) };

  return (
    <section id="hodiny" className={`relative ${blend} py-20 sm:py-24 bg-cream overflow-hidden`}>
      <MedicalBackdrop seed={33} count={12} />
      <div className="absolute inset-0 aurora opacity-60 pointer-events-none" />

      <div className="relative mx-auto w-full max-w-[1320px] px-5 lg:px-8">
        <div className="relative rounded-[32px] sm:rounded-[44px] bg-mint overflow-hidden px-5 sm:px-9 lg:px-14 py-12 sm:py-16">
          <div className="absolute inset-0 cross-grid pointer-events-none" />
          <div
            className="blob"
            style={{ width: 380, height: 380, top: "-14%", right: "-6%", background: "radial-gradient(circle, rgba(163,219,46,0.28), transparent 70%)" }}
          />

          {/* ── Hlavička: nadpis vľavo, živý stav vpravo ── */}
          <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-7 mb-10 sm:mb-12">
            <Reveal direction="right" className="max-w-xl">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="h-[3px] w-5 rounded-full bg-coral" />
                <span className="h-[3px] w-9 rounded-full bg-brand-400" />
                <span className="pill pill-brand">{hoursSection.label}</span>
              </div>
              <h2 className="font-heading font-extrabold text-ink text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.08] tracking-tight text-balance">
                {hoursSection.heading} <span className="text-gradient-coral">{hoursSection.highlight}</span>
              </h2>
              <p className="mt-4 text-ink-light text-[15.5px] leading-relaxed text-pretty">
                {hoursSection.intro}
              </p>
            </Reveal>

            <Reveal direction="left" delay={0.1} className="flex-shrink-0">
              <div className="bg-white rounded-2xl border border-line shadow-card px-5 py-4 flex items-center gap-4">
                <span className="relative flex h-3 w-3 flex-shrink-0">
                  {status === "open" && (
                    <span className="absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-70 animate-pulse-ring" />
                  )}
                  <span className="relative inline-flex rounded-full h-3 w-3" style={{ background: statusUi.dot }} />
                </span>
                <span className="leading-tight">
                  <span className="block font-heading font-extrabold text-ink text-[14.5px]">{statusUi.label}</span>
                  {statusUi.detail && (
                    <span className="block text-[12.5px] text-ink-muted mt-0.5">{statusUi.detail}</span>
                  )}
                </span>
              </div>
            </Reveal>
          </div>

          {/* ── Dovolenka ── */}
          {onVacation && (
            <Reveal className="relative mb-8">
              <div className="rounded-2xl px-5 py-4 flex items-start gap-3 bg-gold-soft/40 border border-gold/45">
                <Palmtree size={18} className="text-coral-dark flex-shrink-0 mt-0.5" />
                <p className="text-ink text-[14.5px] leading-relaxed">
                  {vacation.from && vacation.to && (
                    <strong className="font-bold">
                      {formatDateSk(vacation.from)} – {formatDateSk(vacation.to)}:{" "}
                    </strong>
                  )}
                  {vacation.text}
                </p>
              </div>
            </Reveal>
          )}

          {/* ── Ciferník + rozvrh ── */}
          <div className="relative grid lg:grid-cols-[minmax(0,340px)_1fr] gap-6 lg:gap-8 items-start">
            {/* Ciferník dňa */}
            <Reveal direction="right" delay={0.05}>
              {/* Na tablete je stĺpec široký, tak si ciferník a legenda sadnú
                  vedľa seba; na mobile a na desktope zostávajú pod sebou. */}
              <div className="card-premium p-6 sm:p-7 flex flex-col sm:flex-row lg:flex-col items-center gap-2 sm:gap-10 lg:gap-0">
                <div className="relative w-full max-w-[300px] sm:max-w-[250px] lg:max-w-[300px] flex-shrink-0 aspect-square">
                  <TodayDial row={todayRow} now={now} closed={!todayOpen} />
                  <div className="absolute inset-0 grid place-items-center pointer-events-none text-center">
                    <div className="w-[54%]">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                        {onVacation ? "Dovolenka" : DAY_LABELS[todayKey]}
                      </p>
                      <p className="font-heading font-black text-ink text-[17px] sm:text-[18.5px] leading-tight tabular-nums tracking-tight mt-1.5 text-balance">
                        {todaySpan}
                      </p>
                      <p className="text-[12px] text-ink-muted mt-1.5 tabular-nums">Teraz {clock}</p>
                    </div>
                  </div>
                </div>

                {/* legenda */}
                <div className="w-full sm:w-auto lg:w-full sm:flex-1 mt-5 pt-5 sm:mt-0 sm:pt-0 lg:mt-5 lg:pt-5 border-t sm:border-t-0 lg:border-t border-line">
                  <p className="hidden sm:block lg:hidden text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-muted mb-3">
                    Legenda
                  </p>
                  <div className="flex flex-wrap sm:flex-col lg:flex-row justify-center sm:justify-start lg:justify-center gap-x-5 gap-y-2.5">
                    {[
                      { c: "linear-gradient(135deg,#A3DB2E,#4F9D14)", t: "Dopoludnia" },
                      { c: "#FCD34D", t: "Obed" },
                      { c: "linear-gradient(135deg,#7BC91E,#66C41C)", t: "Popoludní" },
                    ].map((l) => (
                      <span key={l.t} className="flex items-center gap-2 text-[12px] font-semibold text-ink-light">
                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: l.c }} />
                        {l.t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Rozvrh */}
            <Reveal direction="left" delay={0.12}>
              <div className="card-premium overflow-hidden">
                {/* hlavička tabuľky — len od sm nahor */}
                <div className="hidden sm:grid grid-cols-[1.15fr_repeat(3,minmax(0,0.95fr))] gap-3 px-6 py-3.5 bg-brand-50/70 border-b border-line">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-muted">Deň</span>
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-muted flex items-center gap-1.5"><Sun size={12} /> Dopoludnia</span>
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-muted flex items-center gap-1.5"><Coffee size={12} /> Obed</span>
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-muted flex items-center gap-1.5"><Moon size={12} /> Popoludní</span>
                </div>

                <div className="divide-y divide-line">
                  {rows.map((d, idx) => {
                    const r = hours[d];
                    const isToday = now.getDay() === DAY_TO_JS[d] && !onVacation;
                    return (
                      <motion.div
                        key={d}
                        initial={{ opacity: 0, x: -12 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.4 }}
                        transition={{ duration: 0.4, delay: 0.1 + idx * 0.05 }}
                        className={cn(
                          "relative grid gap-2 sm:gap-3 px-5 sm:px-6 py-4",
                          "sm:grid-cols-[1.15fr_repeat(3,minmax(0,0.95fr))] sm:items-center",
                          isToday && "bg-brand-50",
                        )}
                      >
                        {isToday && (
                          <span
                            aria-hidden
                            className="absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-b from-brand-400 to-brand-600"
                          />
                        )}
                        <div className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "font-heading text-[15px] tracking-tight",
                              isToday ? "font-extrabold text-brand-800" : "font-bold text-ink",
                            )}
                          >
                            {DAY_LABELS[d]}
                          </span>
                          {isToday && (
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-white bg-brand-600 px-2 py-0.5 rounded-full">
                              Dnes
                            </span>
                          )}
                          {r.note && (
                            <span className="text-[10px] font-bold text-coral-dark bg-coral/10 px-2 py-0.5 rounded-full">
                              {r.note}
                            </span>
                          )}
                        </div>
                        <Slot label="Dopoludnia" icon={Sun} value={range(r.mFrom, r.mTo)} today={isToday} />
                        <Slot label="Obed" icon={Coffee} value={range(r.lFrom, r.lTo)} muted />
                        <Slot label="Popoludní" icon={Moon} value={range(r.aFrom, r.aTo)} today={isToday} />
                      </motion.div>
                    );
                  })}

                  <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-cream/60">
                    <span className="font-heading font-bold text-[14.5px] text-ink-muted">{hoursSection.weekendLabel}</span>
                    <span className="text-[13.5px] font-semibold text-ink-muted">{hoursSection.weekendValue}</span>
                  </div>
                </div>
              </div>

              {/* poznámka + objednanie */}
              <div className="mt-5 rounded-3xl bg-white border border-line shadow-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="flex items-start gap-3 flex-1">
                  <span className="w-9 h-9 rounded-xl grid place-items-center flex-shrink-0 bg-brand-50">
                    <Info size={16} className="text-brand-700" />
                  </span>
                  <p className="text-ink-light text-[14px] leading-relaxed text-pretty">{hoursInfo}</p>
                </div>
                <a
                  href={clinic.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-brand px-6 py-3.5 text-[14px] flex-shrink-0 w-full sm:w-auto"
                >
                  Objednať sa online <ArrowRight size={15} />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
