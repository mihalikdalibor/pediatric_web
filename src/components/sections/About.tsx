import { Hospital, ArrowRight, Award, HeartHandshake, CalendarDays } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import { AboutScene } from "@/components/decor/AboutScene";
import { useContent } from "@/cms/store";
import { Editable } from "@/cms/edit";
import { DAY_ORDER } from "@/data/content";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

const statTone = ["#4F9D14", "#EA6A0A", "#2C90B5"];
const statIcon = [Award, HeartHandshake, CalendarDays];

/** `blend` — pozri poznámku v TrustBar. `teamLink` — odkaz na sekciu tímu, na úvode sa vypína spolu s ňou. */
export function About({ blend = "blend-y blend-b-mint", teamLink = true }: { blend?: string; teamLink?: boolean }) {
  const { about, hours } = useContent();

  // Súhrn hodín pre plávajúci štítok — z CMS. Len začiatok: koniec je každý deň iný.
  const openDays = DAY_ORDER.filter((d) => hours[d]?.open);
  const first = hours[openDays[0]];
  const hoursLabel = first ? `Po – Pia · od ${first.mFrom.replace(/^0/, "")}` : "";

  return (
    <section id="o-nas" className={`relative ${blend} py-24 bg-cream overflow-hidden`}>
      <MedicalBackdrop seed={44} count={12} />
      <div className="absolute inset-0 aurora opacity-70 pointer-events-none" />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Text */}
          <Reveal direction="right">
            <Editable path="about.label" className="pill pill-brand mb-5" />
            <h2 className="font-heading font-extrabold text-ink text-[clamp(1.9rem,4vw,2.75rem)] leading-[1.12] tracking-tight mb-6">
              <Editable path="about.headingLead" />{" "}
              <Editable path="about.headingHighlight" className="text-gradient-coral" />{" "}
              <Editable path="about.headingTail" />
            </h2>
            <div className="space-y-4 text-ink-light text-[15.5px] leading-relaxed mb-9">
              <Editable path="about.p1" as="p" multiline />
              <Editable path="about.p2" as="p" multiline />
            </div>

            {/* Štatistiky — jedna spoločná lišta, aby čísla „neposkakovali“
                a text sa vošiel aj na úzkych displejoch. */}
            <Reveal direction="up" delay={0.15} className="mb-9">
              <dl className={`card-premium grid grid-cols-1 ${about.stats.length === 2 ? "xs:grid-cols-2" : "xs:grid-cols-3"} divide-y xs:divide-y-0 xs:divide-x divide-line/80 overflow-hidden`}>
                {about.stats.map((s, i) => {
                  const tone = statTone[i % statTone.length];
                  const StatIcon = statIcon[i % statIcon.length];
                  return (
                    <div
                      key={s.label}
                      className="group relative flex xs:flex-col items-center xs:items-start gap-3 xs:gap-0 px-5 py-4 sm:px-6 sm:py-6"
                    >
                      <span
                        aria-hidden
                        className="absolute inset-x-0 bottom-0 h-[3px] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500"
                        style={{ background: tone }}
                      />
                      <span
                        className="grid place-items-center w-9 h-9 rounded-xl flex-shrink-0 xs:mb-3 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"
                        style={{ background: `${tone}1f` }}
                      >
                        <StatIcon size={17} style={{ color: tone }} strokeWidth={2.2} />
                      </span>
                      <div className="min-w-0">
                        <dd
                          className="font-heading font-black leading-none tracking-tight text-[clamp(1.6rem,3.2vw,2.15rem)]"
                          style={{ color: tone }}
                        >
                          <CountUp value={s.number} />
                        </dd>
                        <dt className="mt-1.5 text-[11.5px] sm:text-[12px] leading-tight text-ink-muted font-semibold tracking-[0.04em] uppercase text-balance">
                          {s.label}
                        </dt>
                      </div>
                    </div>
                  );
                })}
              </dl>
            </Reveal>

            {teamLink && (
              <a href="#tim" className="btn btn-brand px-7 py-3.5 text-sm">
                Zoznámte sa s nami <ArrowRight size={16} />
              </a>
            )}
          </Reveal>

          {/* Illustration */}
          <Reveal direction="left" delay={0.15} className="relative">
            <div
              className="absolute -top-10 -right-10 w-72 h-72 rounded-full pointer-events-none"
              style={{ background: "radial-gradient(circle, rgba(163,219,46,0.12), transparent 70%)" }}
            />
            <div
              className="absolute -bottom-8 -left-8 w-56 h-56 rounded-full pointer-events-none"
              style={{ background: "radial-gradient(circle, rgba(249,115,22,0.1), transparent 70%)" }}
            />
            <div className="relative rounded-[36px] shadow-hover overflow-hidden ring-1 ring-black/5 animate-float-y">
              <AboutScene />
            </div>

            <div className="absolute bottom-6 left-6 glass rounded-2xl p-4 flex items-center gap-3.5 max-w-[260px]">
              <span
                className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #A3DB2E, #66C41C)" }}
              >
                <Hospital size={20} className="text-white" />
              </span>
              <div className="leading-snug">
                <p className="font-heading font-bold text-ink text-[13px]">Otvorené každý pracovný deň</p>
                <p className="text-xs text-ink-muted">{hoursLabel}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
