import { ArrowRight, Stethoscope } from "lucide-react";
import { Link } from "react-router-dom";
import { RevealGroup, revealItem, motion } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useContent } from "@/cms/store";
import { sekciaZapnuta } from "@/data/content";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";
import { hasPublicProfile, memberAnchor } from "@/lib/kolektiv";

/** Farby avatara — musia sedieť s TONE_OPTIONS v administrácii. Používa ich aj stránka Kolektív. */
export const TEAM_TONE: Record<string, string> = {
  brand:  "linear-gradient(135deg, #A3DB2E 0%, #66C41C 100%)",
  coral:  "linear-gradient(135deg, #FBBF24 0%, #F97316 100%)",
  sky:    "linear-gradient(135deg, #7DD3F0 0%, #2C90B5 100%)",
  gold:   "linear-gradient(135deg, #FDE68A 0%, #D97706 100%)",
  violet: "linear-gradient(135deg, #C4B5FD 0%, #7C3AED 100%)",
  rose:   "linear-gradient(135deg, #FDA4AF 0%, #E11D48 100%)",
  teal:   "linear-gradient(135deg, #7EE7D3 0%, #0D9488 100%)",
  slate:  "linear-gradient(135deg, #A8BE8C 0%, #4F6B3A 100%)",
};

/** `blend` — pozri poznámku v TrustBar. */
export function Team({ blend = "blend-y" }: { blend?: string }) {
  const content = useContent();
  const { team, kolektiv } = content;
  return (
    <section id="tim" className={`relative ${blend} py-24 bg-mint overflow-hidden`}>
      <MedicalBackdrop seed={77} count={11} />
      <div
        className="absolute -top-20 -right-20 w-80 h-80 rounded-full border-2 border-brand-400/10 pointer-events-none spin-slow"
        style={{ transformOrigin: "center" }}
      />

      <div className="relative mx-auto w-full max-w-5xl px-5 lg:px-8">
        <SectionHeading eyebrow="Náš tím" title={team.heading} subtitle={team.subheading} />

        <RevealGroup className="flex flex-col sm:flex-row justify-center items-stretch gap-8" stagger={0.16}>
          {team.members.map((m) => (
            <motion.div key={m.id} variants={revealItem} className="flex-1 max-w-sm mx-auto w-full">
              <div className="card-premium h-full p-8 text-center group">
                <span className="card-glow" />
                <div className="relative inline-block mb-6">
                  <span
                    className="absolute inset-0 rounded-full blur-xl opacity-0 group-hover:opacity-70 transition-opacity duration-500"
                    style={{ background: TEAM_TONE[m.tone] ?? TEAM_TONE.brand, transform: "scale(1.05)" }}
                  />
                  {/* S fotkou ju ukážeme, bez nej ostanú iniciály na farbe.
                      Výrez a priblíženie nastavuje administrácia. */}
                  <span
                    className="relative grid place-items-center w-40 h-40 rounded-full overflow-hidden text-white font-heading font-black text-5xl shadow-card transition-transform duration-500 group-hover:scale-105"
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
                    <span className="absolute inset-[6px] rounded-full border-2 border-white/40 pointer-events-none" />
                  </span>
                  <span
                    className="absolute bottom-2 right-2 w-11 h-11 rounded-full grid place-items-center shadow-lg"
                    style={{ background: "linear-gradient(135deg, #66C41C, #A3DB2E)" }}
                  >
                    <Stethoscope size={19} className="text-white" />
                  </span>
                </div>

                <h3 className="font-heading font-extrabold text-ink text-xl mb-2">{m.name}</h3>
                <div className="flex items-center justify-center gap-2">
                  <span className="h-px w-5 bg-brand-400" />
                  <p className="text-brand-700 text-[12px] font-bold uppercase tracking-[0.1em]">{m.role}</p>
                  <span className="h-px w-5 bg-brand-400" />
                </div>

                {hasPublicProfile(m) && sekciaZapnuta(content, "kolektiv") && (
                  <Link
                    to={`/kolektiv#${memberAnchor(m, team.members)}`}
                    aria-label={`${kolektiv.moreLabel} – ${m.name}`}
                    className="mt-5 inline-flex items-center gap-1.5 text-brand-700 hover:text-brand-800 font-bold text-[13.5px] transition-colors after:absolute after:inset-0 after:rounded-[inherit] after:content-['']"
                  >
                    {kolektiv.moreLabel}
                    <ArrowRight size={15} />
                  </Link>
                )}
              </div>
            </motion.div>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
