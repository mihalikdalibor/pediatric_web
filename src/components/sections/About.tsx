import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import { useContent } from "@/cms/store";
import { Editable } from "@/cms/edit";

/**
 * O ambulancii — text aj čísla spolu v jednej veľkej zelenej bubline.
 * Čísla sú menšie bublinky na jej pravej strane.
 *
 * `blend` — triedy, ktorými sa sekcia zlieva do farby susedov (viď Home.tsx). `teamLink` — odkaz na sekciu tímu,
 * na úvode sa vypína spolu s ňou.
 */
export function About({ blend = "blend-y blend-b-mint", teamLink = true }: { blend?: string; teamLink?: boolean }) {
  const { about } = useContent();
  const dve = about.stats.length === 2;

  return (
    <section id="o-nas" className={`relative ${blend} bg-cream overflow-hidden py-16 lg:py-20`}>
      <div className="relative mx-auto w-full max-w-[1400px] px-3 sm:px-6 lg:px-8">
        <div className="relative">
          {/* Bublina: na mobile zaoblený obdĺžnik, na počítači organický tvar */}
          <div aria-hidden className="lg:hidden absolute inset-0 bg-[#38700F]" style={{ borderRadius: "48% 52% 54% 46% / 10% 13% 9% 12%" }} />
          <svg aria-hidden viewBox="0 0 1000 560" preserveAspectRatio="none" className="hidden lg:block absolute inset-0 w-full h-full">
            <path
              fill="#38700F"
              d="M500 12C650 2 860 30 940 150C1015 265 1005 420 900 500C800 575 690 520 560 528C420 536 330 575 200 540C60 500 -12 380 8 245C28 110 160 30 320 18C380 13 440 16 500 12Z"
            />
          </svg>

          <div className="relative grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-12 items-center px-7 sm:px-14 lg:pl-[11%] lg:pr-[6%] py-16 sm:py-20 lg:py-28">
            <Reveal direction="up">
              <h2 className="font-heading font-extrabold text-white text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.1] tracking-tight">
                <Editable path="about.headingLead" />{" "}
                <Editable path="about.headingHighlight" className="text-brand-300 whitespace-nowrap" />{" "}
                <Editable path="about.headingTail" />
              </h2>
              <div aria-hidden className="mt-5 mb-6 h-1 w-20 rounded-full bg-[#FCD34D]" />
              <div className="space-y-3 text-white text-[16px] lg:text-[17px] leading-relaxed max-w-[56ch]">
                <Editable path="about.p1" as="p" multiline />
                <Editable path="about.p2" as="p" multiline />
              </div>
              {teamLink && (
                <a href="#tim" className="btn mt-8 px-7 py-3.5 text-[15px] text-brand-900 bg-white hover:bg-brand-100">
                  Zoznámte sa s nami <ArrowRight size={16} />
                </a>
              )}
            </Reveal>

            <dl className={`flex justify-center items-center ${dve ? "" : "flex-wrap gap-4"}`}>
              {about.stats.map((s, i) => {
                const velka = dve && i === 1;
                return (
                  <div
                    key={s.label}
                    className={`flex flex-col-reverse items-center justify-center text-center rounded-full aspect-square shrink-0 ${
                      velka
                        ? "relative z-10 -ml-4 lg:-ml-6 w-[172px] sm:w-[250px] lg:w-[clamp(240px,21.5vw,310px)] bg-[#FCD34D] text-ink"
                        : "w-[132px] sm:w-[190px] lg:w-[clamp(170px,15vw,216px)] bg-white text-brand-900"
                    } ${dve && i === 0 ? "self-start" : ""} ${velka ? "mt-14 lg:mt-20" : ""}`}
                  >
                    <dt className={`mt-1.5 lg:mt-2.5 px-4 font-semibold leading-tight ${velka ? "text-[14px] sm:text-[18px] lg:text-[20px]" : "text-[12.5px] sm:text-[15px] lg:text-[16px]"}`}>
                      {s.label}
                    </dt>
                    <dd className={`font-heading font-black whitespace-nowrap leading-none tracking-[-0.03em] ${velka ? "text-[46px] sm:text-[70px] lg:text-[clamp(66px,6.2vw,90px)]" : "text-[42px] sm:text-[58px] lg:text-[clamp(52px,4.7vw,68px)]"}`}>
                      <CountUp value={s.number} />
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
