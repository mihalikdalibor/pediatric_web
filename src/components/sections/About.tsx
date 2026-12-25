import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import { useContent } from "@/cms/store";
import { Editable } from "@/cms/edit";
import { sekciaZapnuta } from "@/data/content";

/**
 * O ambulancii — jeden pokojný slide, všetko na stredovej osi:
 * nadpis, čísla v rovnakých stĺpcoch s deliacou čiarou, jeden odkaz.
 *
 * Na úvode je bez textu (`withText` = false), aby čísla nemali konkurenciu;
 * celý text je na stránke O nás, kam vedie tlačidlo.
 */
export function About({ withText = false }: { blend?: string; withText?: boolean }) {
  const content = useContent();
  const { about } = content;
  const n = about.stats.length;
  // Predložka („v“) nesmie ostať visieť na konci riadku.
  const medzera = /(^|\s)\S$/.test(about.headingLead.trim()) ? "\u00a0" : " ";

  return (
    <section
      id="o-nas"
      className="relative overflow-hidden flex items-center lg:min-h-[calc(100dvh-68px)] py-16 lg:py-14"
      style={{ background: "radial-gradient(ellipse 60% 70% at 50% 58%, #417F12, transparent 75%), #24500B" }}
    >
      <div aria-hidden className="absolute inset-0 grain pointer-events-none" />
      <div className="relative mx-auto w-full max-w-[1320px] px-6 lg:px-8 text-center">
        <Reveal direction="up">
          <h2 className="font-heading font-extrabold text-white text-[clamp(1.7rem,3.2vw,2.9rem)] leading-[1.15] tracking-tight text-balance">
            <Editable path="about.headingLead" />{medzera}
            <Editable path="about.headingHighlight" />{" "}
            <Editable path="about.headingTail" />
          </h2>
        </Reveal>

        {withText && (
          <Reveal direction="up" delay={0.1}>
            <div className="mx-auto mt-6 max-w-[62ch] space-y-3 text-white/90 text-[16px] lg:text-[17px] leading-relaxed">
              <Editable path="about.p1" as="p" multiline />
              <Editable path="about.p2" as="p" multiline />
            </div>
          </Reveal>
        )}

        <dl className="mt-10 lg:mt-[7vh] flex flex-col sm:flex-row sm:justify-center divide-y divide-white/20 sm:divide-y-0 sm:divide-x">
          {about.stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse items-center py-8 sm:py-4 sm:px-[4.5vw] xl:px-16">
              <dt className="mt-5 lg:mt-7 text-white font-semibold text-[clamp(1.05rem,1.6vw,1.5rem)] leading-snug">{s.label}</dt>
              <dd
                className={`font-heading font-black text-brand-300 leading-[0.8] tracking-[-0.035em] ${
                  n <= 2 ? "text-[27vw] sm:text-[min(15.5vw,34vh,15rem)]" : "text-[22vw] sm:text-[min(9.5vw,26vh,9rem)]"
                }`}
              >
                <CountUp value={s.number} />
              </dd>
            </div>
          ))}
        </dl>

        {!withText && sekciaZapnuta(content, "onas") && (
          <Link to="/o-nas" className="btn mt-8 lg:mt-[7vh] px-7 py-3.5 text-[16px] text-white border border-white/45 hover:bg-white/10">
            Viac o ambulancii <ArrowRight size={17} />
          </Link>
        )}
      </div>
    </section>
  );
}
