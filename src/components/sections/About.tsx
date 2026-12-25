import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import { useContent } from "@/cms/store";
import { Editable } from "@/cms/edit";

/**
 * O ambulancii — celá obrazovka, ktorej dominujú obrie čísla.
 *
 * Plocha má vlastnú sýtu farbu s ostrými hranami, takže sa zámerne nezlieva
 * so susednými sekciami. `teamLink` — odkaz na sekciu tímu, na úvode sa
 * vypína spolu s ňou.
 */
export function About({ teamLink = true }: { blend?: string; teamLink?: boolean }) {
  const { about } = useContent();
  // Dve čísla zaplnia šírku; pri viacerých sa písmo zmenší, nech sa zmestia.
  const velke = about.stats.length <= 2;

  return (
    <section
      id="o-nas"
      className="relative overflow-hidden flex items-center lg:min-h-[calc(100dvh-68px)] py-14 lg:py-12"
      style={{ background: "radial-gradient(ellipse 70% 90% at 80% 100%, #D9F28F, transparent 70%), linear-gradient(135deg, #B4E24A, #9FD62F)" }}
    >
      <div className="relative mx-auto w-full max-w-[1520px] px-6 sm:px-10 lg:px-14 grid lg:grid-cols-[1.05fr_1fr] gap-y-8 lg:gap-y-[clamp(1.5rem,5vh,3.5rem)] lg:gap-x-16 lg:items-end">
        {/* Na mobile idú čísla hneď pod nadpis, text až za ne. */}
          <Reveal direction="up">
            <h2 className="font-heading font-black text-ink text-[clamp(2.1rem,4.4vw,4rem)] leading-[1.04] tracking-tight text-balance">
              <Editable path="about.headingLead" />{" "}
              <Editable path="about.headingHighlight" />{" "}
              <Editable path="about.headingTail" />
            </h2>
          </Reveal>
          <Reveal direction="up" delay={0.1} className="order-2 lg:order-none">
            <div className="space-y-3 text-ink text-[16px] lg:text-[17px] leading-relaxed font-medium">
              <Editable path="about.p1" as="p" multiline />
              <Editable path="about.p2" as="p" multiline />
            </div>
          </Reveal>

        <dl className="order-1 lg:order-none lg:col-span-2 flex flex-col sm:flex-row sm:flex-wrap sm:justify-between gap-x-12 gap-y-8">
          {about.stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse">
              <dt className="mt-2 lg:mt-4 font-heading font-extrabold text-ink text-[clamp(1.35rem,2.5vw,2.4rem)] leading-tight">
                {s.label}
              </dt>
              <dd
                className={`font-heading font-black text-brand-900 leading-[0.8] tracking-[-0.045em] ${
                  velke ? "text-[34vw] sm:text-[19vw] lg:text-[min(20vw,32vh,20rem)]" : "text-[26vw] sm:text-[13vw] lg:text-[min(12.5vw,30vh,12.5rem)]"
                }`}
              >
                <CountUp value={s.number} />
              </dd>
            </div>
          ))}
        </dl>

        {teamLink && (
          <a href="#tim" className="btn order-3 lg:order-none justify-self-start px-8 py-4 text-[17px] text-white bg-brand-900 hover:-translate-y-[3px]">
            Zoznámte sa s nami <ArrowRight size={18} />
          </a>
        )}
      </div>
    </section>
  );
}
