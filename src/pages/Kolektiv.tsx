import { PageHero } from "@/components/layout/PageHero";
import { HelpStrip } from "@/components/layout/HelpStrip";
import { TEAM_TONE } from "@/components/sections/Team";
import { Bublina } from "@/components/ui/Bublina";
import fonendoskop from "@/assets/kufrik/fonendoskop.webp";
import { Reveal } from "@/components/ui/Reveal";
import { useContent } from "@/cms/store";
import { usePageTitle, useMetaDescription } from "@/hooks/useUi";
import { hasPublicProfile, memberAnchor, paragraphs } from "@/lib/kolektiv";

const FARBY = ["#FFC93C", "#A9DD3B", "#8FD8EF", "#FF9DB0", "#FF9457"];

/** Portrét v bubline; bez fotky sú na jej mieste iniciály. */
function Portret({ osoba, meno, inicialy, ton, className }: {
  osoba: { photo?: string; photoX?: number; photoY?: number; photoZoom?: number }; meno: string; inicialy: string; ton: string; className: string;
}) {
  return (
    <div
      className={`relative overflow-hidden grid place-items-center text-white font-heading font-black [border-radius:46%_54%_52%_48%/44%_40%_60%_56%] ${className}`}
      style={{ background: TEAM_TONE[ton] ?? TEAM_TONE.brand }}
    >
      {osoba.photo ? (
        <img src={osoba.photo} alt={meno} loading="lazy" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: `${osoba.photoX ?? 50}% ${osoba.photoY ?? 50}%`, transform: `scale(${osoba.photoZoom ?? 1})` }} />
      ) : inicialy}
    </div>
  );
}

export default function Kolektiv() {
  const { team, kolektiv } = useContent();
  usePageTitle(kolektiv.title);
  useMetaDescription(kolektiv.subtitle);

  const profily = team.members.filter(hasPublicProfile);
  const ostatni = team.members.filter((m) => !hasPublicProfile(m));

  return (
    <>
      <PageHero eyebrow={kolektiv.eyebrow} eyebrowIcon="users" title={kolektiv.title} subtitle={kolektiv.subtitle} ton="oranzova" obrazok={fonendoskop} />

      <section className="relative bg-cream pt-24 pb-16 lg:pt-32 lg:pb-24 [overflow-x:clip]">
        <div className="relative mx-auto w-full max-w-[1240px] px-5 lg:px-8 space-y-20 lg:space-y-28">
          {profily.map((m) => {
            const p = m.profile;
            if (!p) return null;
            const intro = (p.intro ?? "").trim();
            const milniky = (p.milestones ?? []).filter((x) => (x.period ?? "").trim() || (x.text ?? "").trim());
            // Väčšia fotka z profilu má prednosť, inak fotka z Náš tím.
            const fotka = p.photo ? p : m;
            return (
              <article key={m.id} id={memberAnchor(m, team.members)}>
                <div className="grid lg:grid-cols-[400px_1fr] gap-9 lg:gap-16 items-center">
                  <Portret osoba={fotka} meno={m.name} inicialy={m.initials} ton={m.tone} className="w-full max-w-[400px] mx-auto aspect-[6/7] text-8xl" />
                  <div>
                    <h2 className="font-heading font-black text-ink text-[clamp(2.2rem,5vw,4rem)] leading-[1.02] tracking-[-0.025em] text-balance">{m.name}</h2>
                    <p className="mt-3 text-brand-800 text-[18px] lg:text-[20px] font-bold">{m.role}</p>
                    {intro && <p className="mt-6 text-ink text-[1.2rem] lg:text-[1.5rem] leading-[1.45] font-medium text-pretty">{intro}</p>}
                  </div>
                </div>

                {milniky.length > 0 && (
                  <ol className="mt-14 lg:mt-20 grid sm:grid-cols-2 lg:grid-cols-5 gap-x-5 gap-y-8">
                    {milniky.map((x, i) => (
                      <li key={x.id}>
                        <Bublina farba={FARBY[i % FARBY.length]} tvar={i} poradie={i} kvapky={false} className="h-full">
                          <div className="h-full min-h-[190px] lg:min-h-[250px] flex flex-col items-center justify-center text-center px-7 py-8 text-ink">
                            <span className="font-heading font-black text-[1.75rem] leading-tight tracking-[-0.02em]">{x.period}</span>
                            <span className="mt-2 text-[16px] leading-snug">{x.text}</span>
                          </div>
                        </Bublina>
                      </li>
                    ))}
                  </ol>
                )}

                <div className="mt-14 lg:mt-20 grid lg:grid-cols-[1fr_1.7fr] gap-5 lg:gap-16">
                  <h3 className="font-heading font-black text-ink text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.05] tracking-[-0.02em]">Niečo o mne</h3>
                  <div className="space-y-5 text-ink text-[17px] lg:text-[18px] leading-[1.7] max-w-[66ch]">
                    {paragraphs(p.bio).map((text, i) => <p key={i} className="whitespace-pre-line">{text}</p>)}
                  </div>
                </div>
              </article>
            );
          })}

          {ostatni.length > 0 && (
            <div className="grid gap-6">
              {ostatni.map((m) => (
                <Reveal key={m.id}>
                  <div className="grid sm:grid-cols-[230px_1fr] items-center gap-6 lg:gap-12 rounded-[2.75rem] lg:rounded-[3.5rem] bg-[#8FD8EF] px-7 py-8 lg:px-14">
                    <Portret osoba={m} meno={m.name} inicialy={m.initials} ton={m.tone} className="w-[200px] lg:w-[230px] aspect-square text-6xl" />
                    <div>
                      <h2 className="font-heading font-black text-ink text-[clamp(1.8rem,3.8vw,3rem)] leading-[1.05] tracking-[-0.02em]">{m.name}</h2>
                      <p className="mt-2 text-ink text-[18px] font-semibold">{m.role}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}

          {team.members.length === 0 && (
            <p className="text-center text-ink-muted">Zoznam kolektívu pripravujeme.</p>
          )}
        </div>
      </section>

      <HelpStrip />
    </>
  );
}
