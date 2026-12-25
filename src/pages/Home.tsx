import { Fragment, type ReactNode } from "react";
import { Hero } from "@/components/sections/Hero";
import { Announcements } from "@/components/sections/Announcements";
import { Hours } from "@/components/sections/Hours";
import { About } from "@/components/sections/About";
import { Care } from "@/components/sections/Care";
import { Gallery } from "@/components/sections/Gallery";
import { Team } from "@/components/sections/Team";
import { Faq } from "@/components/sections/Faq";
import { Contact } from "@/components/sections/Contact";
import { Insurance } from "@/components/sections/Insurance";
import { CtaBand } from "@/components/sections/CtaBand";
import { Ages } from "@/components/sections/Ages";
import { NewPatients } from "@/components/sections/NewPatients";
import { FirstVisitBand } from "@/components/sections/FirstVisitBand";
import { Newsletter } from "@/components/sections/Newsletter";
import { FormSection } from "@/components/sections/FormSection";
import { useContent } from "@/cms/store";
import { uvodZapnuta } from "@/data/content";
import type { UvodKluc } from "@/cms/types";
import { usePageTitle } from "@/hooks/useUi";

/** Celé názvy tried — Tailwind ich musí vidieť v zdrojáku, preto nie skladanie z farby. */
const BLEND_B = { cream: "blend-b-cream", mint: "blend-b-mint", mist: "blend-b-mist" } as const;

/**
 * Poradie sekcií sleduje to, čo rodič hľadá najskôr: čo je nové (oznamy),
 * kedy sa dá prísť (hodiny), a až potom kto sme a čo robíme.
 */
export default function Home() {
  usePageTitle();
  const content = useContent();

  // kluc: sekcia, ktorú sa dá vypnúť (null = vždy zobrazená) · bg: farba pozadia, do ktorej sa zlieva predošlá sekcia
  // (null = sekcia s vlastnou sýtou farbou; tá sa nezlieva, hranu jej robí oblúk)
  const bloky: { kluc: UvodKluc | null; bg: keyof typeof BLEND_B | null; render: (blend: string) => ReactNode }[] = [
    { kluc: "oznamy", bg: "mint", render: (blend) => <Announcements blend={blend} /> },
    { kluc: "hodiny", bg: "cream", render: (blend) => <Hours blend={blend} /> },
    { kluc: "vek", bg: null, render: () => <Ages /> },
    { kluc: "oAmbulancii", bg: "cream", render: (blend) => <About blend={blend} teamLink={uvodZapnuta(content, "tim")} /> },
    { kluc: "novi", bg: null, render: () => <NewPatients /> },
    { kluc: "prvaNavsteva", bg: null, render: () => <FirstVisitBand /> },
    { kluc: "starostlivost", bg: "mint", render: (blend) => <Care blend={blend} /> },
    { kluc: "galeria", bg: "cream", render: (blend) => <Gallery blend={blend} /> },
    { kluc: "tim", bg: "mint", render: (blend) => <Team blend={blend} /> },
    { kluc: "faq", bg: "mint", render: (blend) => <Faq blend={blend} /> },
    { kluc: "poistovne", bg: "mist", render: (blend) => <Insurance blend={blend} /> },
    { kluc: "vyzva", bg: "mist", render: () => <CtaBand /> },
    { kluc: null, bg: "cream", render: (blend) => <Contact blend={blend} hoursLink={uvodZapnuta(content, "hodiny")} /> },
    { kluc: "newsletter", bg: null, render: () => <Newsletter /> },
    { kluc: null, bg: null, render: () => <FormSection /> },
  ];

  // Sekcia sa zlieva do farby ďalšej viditeľnej sekcie – po vypnutí susedky sa prechod prepočíta.
  const visible = bloky.filter((b) => uvodZapnuta(content, b.kluc));

  return (
    <>
      <Hero />
      {visible.map((b, i) => {
        const next = visible[i + 1];
        const blend = next?.bg && next.bg !== b.bg ? `blend-y ${BLEND_B[next.bg]}` : "blend-y";
        return <Fragment key={b.kluc ?? `stale-${i}`}>{b.render(blend)}</Fragment>;
      })}
    </>
  );
}
