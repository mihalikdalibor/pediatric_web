import { PageHero } from "@/components/layout/PageHero";
import { CtaBand } from "@/components/sections/CtaBand";
import { TEAM_TONE } from "@/components/sections/Team";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";
import { Reveal } from "@/components/ui/Reveal";
import { useContent } from "@/cms/store";
import { usePageTitle, useMetaDescription } from "@/hooks/useUi";
import { hasPublicProfile, memberAnchor, paragraphs } from "@/lib/kolektiv";

export default function Kolektiv() {
  const { team, kolektiv } = useContent();
  usePageTitle(kolektiv.title);
  useMetaDescription(kolektiv.subtitle);

  const profily = team.members.filter(hasPublicProfile);
  const ostatni = team.members.filter((m) => !hasPublicProfile(m));

  return (
    <>
      <PageHero
        eyebrow={kolektiv.eyebrow}
        eyebrowIcon="users"
        title={kolektiv.title}
        subtitle={kolektiv.subtitle}
        waveColor="#FAFAF5"
      />

      <section className="relative blend-y blend-b-mist py-20 bg-cream overflow-hidden">
        <MedicalBackdrop seed={91} count={10} />
        <div className="relative mx-auto w-full max-w-5xl px-5 lg:px-8 space-y-10">
          {profily.map((m) => {
            const p = m.profile;
            if (!p) return null;
            const intro = (p.intro ?? "").trim();
            const milniky = (p.milestones ?? []).filter((x) => (x.period ?? "").trim() || (x.text ?? "").trim());
            // Väčšia fotka z profilu má prednosť, inak fotka z Náš tím.
            const fotka = p.photo ? p : m;
            return (
              // Bez posunu: posun by skreslil pozíciu kotvy /kolektiv#…
              <Reveal key={m.id} direction="none" amount={0}>
                <article
                  id={memberAnchor(m, team.members)}
                  className="relative rounded-[28px] bg-white border border-line shadow-card p-6 sm:p-10 grid gap-8 md:grid-cols-[260px_1fr]"
                >
                  <div>
                    <div
                      className="relative aspect-[4/5] w-full max-w-[260px] mx-auto rounded-3xl overflow-hidden grid place-items-center text-white font-heading font-black text-6xl shadow-card"
                      style={{ background: TEAM_TONE[m.tone] ?? TEAM_TONE.brand }}
                    >
                      {fotka.photo ? (
                        <img
                          src={fotka.photo}
                          alt={m.name}
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover"
                          style={{
                            objectPosition: `${fotka.photoX ?? 50}% ${fotka.photoY ?? 50}%`,
                            transform: `scale(${fotka.photoZoom ?? 1})`,
                          }}
                        />
                      ) : (
                        m.initials
                      )}
                    </div>
                    <h2 className="font-heading font-extrabold text-ink text-2xl mt-5 text-center">{m.name}</h2>
                    <div className="flex items-center justify-center gap-2 mt-2">
                      <span className="h-px w-5 bg-brand-400" />
                      <p className="text-brand-700 text-[12px] font-bold uppercase tracking-[0.1em] text-center">{m.role}</p>
                      <span className="h-px w-5 bg-brand-400" />
                    </div>
                  </div>

                  <div className="min-w-0">
                    {intro && (
                      <p className="font-heading font-bold text-ink text-lg sm:text-xl leading-snug">{intro}</p>
                    )}
                    {milniky.length > 0 && (
                      <ol className="mt-6 relative border-l-2 border-brand-400/30 pl-6 space-y-4">
                        {milniky.map((x) => (
                          <li key={x.id} className="relative">
                            <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-brand-500 ring-4 ring-white" />
                            <span className="block text-brand-700 text-[12px] font-bold uppercase tracking-[0.08em]">{x.period}</span>
                            <span className="block text-ink font-semibold text-[15px]">{x.text}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                    <div className="mt-6 space-y-4">
                      {paragraphs(p.bio).map((text, i) => (
                        <p key={i} className="text-ink-light leading-relaxed whitespace-pre-line">{text}</p>
                      ))}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}

          {ostatni.length > 0 && (
            <div className="flex flex-wrap justify-center gap-6 pt-4">
              {ostatni.map((m) => (
                <Reveal key={m.id}>
                  <div className="rounded-3xl bg-white border border-line shadow-card p-6 text-center w-full max-w-xs">
                    <div
                      className="relative grid place-items-center w-28 h-28 mx-auto rounded-full overflow-hidden text-white font-heading font-black text-3xl"
                      style={{ background: TEAM_TONE[m.tone] ?? TEAM_TONE.brand }}
                    >
                      {m.photo ? (
                        <img
                          src={m.photo}
                          alt={m.name}
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover"
                          style={{
                            objectPosition: `${m.photoX ?? 50}% ${m.photoY ?? 50}%`,
                            transform: `scale(${m.photoZoom ?? 1})`,
                          }}
                        />
                      ) : (
                        m.initials
                      )}
                    </div>
                    <h3 className="font-heading font-extrabold text-ink text-lg mt-4">{m.name}</h3>
                    <div className="flex items-center justify-center gap-2 mt-2">
                      <span className="h-px w-5 bg-brand-400" />
                      <p className="text-brand-700 text-[12px] font-bold uppercase tracking-[0.1em]">{m.role}</p>
                      <span className="h-px w-5 bg-brand-400" />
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

      <CtaBand />
    </>
  );
}
