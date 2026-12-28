import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal } from "@/components/ui/Reveal";
import { Portret } from "@/components/ui/Portret";
import { Obluk } from "@/components/decor/Obluk";
import { Editable } from "@/cms/edit";
import { useContent } from "@/cms/store";
import { sekciaZapnuta } from "@/data/content";
import { hasPublicProfile, memberAnchor } from "@/lib/kolektiv";

const BG = "#FF9457";

export function Team() {
  const content = useContent();
  const { team, kolektiv } = content;
  return (
    <section id="tim" className="relative z-[1] [overflow-x:clip] py-16 lg:py-24" style={{ background: BG }}>
      <Obluk position="top" color={BG} />
      <Obluk position="bottom" color={BG} />

      <div className="relative mx-auto w-full max-w-[1100px] px-4 sm:px-6 lg:px-8">
        <Reveal direction="up" className="text-center mb-9 lg:mb-14">
          <h2 className="font-heading font-black text-ink text-[clamp(2.2rem,5.6vw,4.4rem)] leading-[1.02] tracking-[-0.025em] text-balance"><Editable path="team.heading" /></h2>
          <p className="mt-4 text-ink text-[17px] lg:text-[20px]"><Editable path="team.subheading" /></p>
        </Reveal>

        <ul className="flex flex-wrap justify-center gap-4 lg:gap-8">
          {team.members.map((m, i) => (
            <li key={m.id} className="w-full sm:w-[calc(50%-8px)] lg:w-[calc(50%-16px)] max-w-[500px]">
              <Reveal direction="up" delay={i * 0.1} className="h-full">
                {/* Na mobile vedľa seba, aby dve karty nezabrali dve obrazovky. */}
                <div className="group relative h-full rounded-[2.25rem] lg:rounded-[3rem] bg-white p-5 lg:p-9 flex sm:flex-col items-center gap-5 lg:gap-6 sm:text-center">
                  <Portret osoba={m} meno={m.name} inicialy={m.initials} ton={m.tone} className="flex-shrink-0 w-[104px] sm:w-[190px] lg:w-[230px] aspect-[1/1.06] text-[2.4rem] sm:text-6xl" />
                  <div className="min-w-0">
                    <h3 className="font-heading font-extrabold text-ink text-[1.25rem] lg:text-[1.7rem] leading-tight tracking-[-0.01em]">{m.name}</h3>
                    <p className="mt-1 text-ink-light text-[15.5px] lg:text-[17px] leading-snug">{m.role}</p>
                    {hasPublicProfile(m) && sekciaZapnuta(content, "kolektiv") && (
                      <Link
                        to={`/kolektiv#${memberAnchor(m, team.members)}`}
                        aria-label={`${kolektiv.moreLabel} – ${m.name}`}
                        className="mt-2.5 lg:mt-4 inline-flex items-center gap-1.5 text-[#38700F] font-bold text-[16px] group-hover:underline underline-offset-4 decoration-2 after:absolute after:inset-0 after:rounded-[inherit] after:content-['']"
                      >
                        {kolektiv.moreLabel} <ArrowRight size={16} aria-hidden />
                      </Link>
                    )}
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
