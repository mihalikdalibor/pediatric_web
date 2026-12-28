import medved from "@/assets/hero/medved-760.webp";
import fonendoskop from "@/assets/kufrik/fonendoskop.webp";
import poradna from "@/assets/kufrik/poradna.webp";
import srdce from "@/assets/hero/srdce.webp";
import { About } from "@/components/sections/About";
import { Team } from "@/components/sections/Team";
import { FirstVisitBand } from "@/components/sections/FirstVisitBand";
import { PageHero } from "@/components/layout/PageHero";
import { HelpStrip } from "@/components/layout/HelpStrip";
import { Bublina } from "@/components/ui/Bublina";
import { Reveal } from "@/components/ui/Reveal";
import { Editable } from "@/cms/edit";
import { useContent } from "@/cms/store";
import { usePageTitle } from "@/hooks/useUi";

const VZHLAD = [
  { obrazok: fonendoskop, farba: "#FFC93C" },
  { obrazok: srdce, farba: "#8FD8EF" },
  { obrazok: poradna, farba: "#FF9DB0" },
];

export default function ONas() {
  usePageTitle("O nás");
  const { texty } = useContent();
  return (
    <>
      <PageHero
        eyebrow="O ambulancii"
        eyebrowIcon="heart"
        title="O nás"
        subtitle={texty.onasIntro}
        ton="limetka"
        obrazok={medved}
      />
      <div className="pt-8 bg-cream"><About blend="" /></div>

      <section className="relative bg-cream [overflow-x:clip] pt-6 pb-24 lg:pb-36">
        <div className="mx-auto w-full max-w-[1320px] px-5 lg:px-8">
          <Reveal className="text-center">
            <h2 className="font-heading font-black text-ink text-[clamp(2.2rem,5.6vw,4.4rem)] leading-[1.02] tracking-[-0.025em] mb-10 lg:mb-14"><Editable path="texty.zasadyNadpis" /></h2>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-8">
            {texty.zasady.map((z, i) => (
              <Bublina key={i} farba={VZHLAD[i % 3].farba} tvar={i} poradie={i}>
                <div className="h-full flex flex-col items-center text-center px-[12%] pt-9 pb-14 text-ink">
                  <img src={VZHLAD[i % 3].obrazok} alt="" loading="lazy" className="w-[150px] h-[150px] object-contain" />
                  <h3 className="mt-2 font-heading font-extrabold text-[1.6rem] leading-tight"><Editable path={`texty.zasady.${i}.title`}>{z.title}</Editable></h3>
                  <p className="mt-2.5 text-[16.5px] leading-relaxed"><Editable path={`texty.zasady.${i}.text`}>{z.text}</Editable></p>
                </div>
              </Bublina>
            ))}
          </div>
        </div>
      </section>

      <Team />
      <div className="relative bg-[#24500B] pt-10"><FirstVisitBand /></div>
      <div className="pt-14 bg-cream"><HelpStrip /></div>
    </>
  );
}
