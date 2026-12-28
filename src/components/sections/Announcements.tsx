import { useMemo } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Editable } from "@/cms/edit";
import { useContent } from "@/cms/store";
import { visibleAnnouncements } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { Category } from "@/cms/types";

const FARBY: Record<Category, { bg: string; biely?: boolean }> = {
  "Dôležité": { bg: "#B93A0C", biely: true },
  "Informácia": { bg: "#A9DD3B" },
  "Novinka": { bg: "#FFC93C" },
  "Zmena": { bg: "#FF9DB0" },
};

/**
 * Oznamy — celý text je vidno hneď, bez rozklikávania. Farba hovorí o druhu
 * oznamu. Keď nie je čo oznámiť, sekcia na stránke vôbec nie je.
 *
 * `blend` — triedy, ktorými sa sekcia zlieva do farby susedov (viď Home.tsx).
 */
export function Announcements({ blend = "" }: { blend?: string }) {
  const { announcements } = useContent();
  const oznamy = useMemo(() => visibleAnnouncements(announcements), [announcements]);
  if (!oznamy.length) return null;

  const stlpce = oznamy.length === 1 ? "max-w-[860px] mx-auto" : oznamy.length === 2 || oznamy.length === 4 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3";
  return (
    <section id="oznamy" className={`relative ${blend} bg-cream pt-16 pb-28 lg:pt-20 lg:pb-32`}>
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <h2 className="font-heading font-black text-ink text-[clamp(2.2rem,5.6vw,4.4rem)] leading-[1.02] tracking-[-0.025em] text-balance mb-9 lg:mb-12"><Editable path="texty.oznamy" /></h2>
        </Reveal>
        <div className={cn("grid gap-4 lg:gap-6", stlpce)}>
          {oznamy.map((a, i) => {
            const f = FARBY[a.category] ?? FARBY["Informácia"];
            return (
              <Reveal key={a.id} direction="up" delay={(i % 3) * 0.08} className="h-full">
                <article className={cn("h-full rounded-[2.25rem] lg:rounded-[2.75rem] px-7 py-8 lg:px-9 lg:py-10", f.biely ? "text-white" : "text-ink")} style={{ background: f.bg }}>
                  <p className="text-[15px] font-bold">{a.category}</p>
                  <h3 className={cn("mt-1.5 font-heading font-extrabold text-[1.55rem] lg:text-[1.9rem] leading-[1.12] tracking-[-0.015em] text-balance", f.biely ? "text-white" : "text-ink")}>{a.title}</h3>
                  {a.text && <p className="mt-3 text-[16.5px] lg:text-[17.5px] leading-relaxed whitespace-pre-line">{a.text}</p>}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
