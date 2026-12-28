import { Link } from "react-router-dom";
import { ArrowRight, Phone } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { Editable } from "@/cms/edit";
import { useContent } from "@/cms/store";
import { sekciaZapnuta } from "@/data/content";

/** Pás „Idete k nám prvýkrát?“ — odkaz na samostatnú stránku s krokmi. */
export function FirstVisitBand() {
  const content = useContent();
  const { firstVisit: f, clinic } = content;
  return (
    <section id="prva-navsteva" className="relative py-10 lg:py-14 bg-[#24500B]">
      <div className="mx-auto w-full max-w-[1240px] px-5 lg:px-8">
        <Reveal direction="up">
          <div className="rounded-[1.75rem] bg-[#FFF8EA] px-7 py-8 lg:px-10 flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10">
            <div className="flex-1">
              <h2 className="font-heading font-extrabold text-ink text-[clamp(1.6rem,2.8vw,2.2rem)] leading-tight"><Editable path="firstVisit.cardTitle" /></h2>
              <p className="mt-1.5 text-ink-light text-[16.5px] leading-relaxed"><Editable path="firstVisit.cardText" /></p>
            </div>
            <div className="flex flex-wrap gap-3">
              {sekciaZapnuta(content, "prvaNavsteva") && (
                <Link to="/prva-navsteva" className="btn px-7 py-4 text-[16px] text-white bg-[#C2410C] hover:bg-[#A8370A]">
                  {f.cardButton} <ArrowRight size={17} aria-hidden />
                </Link>
              )}
              <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className="btn px-7 py-4 text-[16px] text-ink bg-white border border-ink/25 hover:border-ink/60">
                <Phone size={16} aria-hidden /> {clinic.phone}
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
