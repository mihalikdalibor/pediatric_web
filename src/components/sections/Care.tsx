import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Reveal, RevealGroup, revealItem, motion } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useContent } from "@/cms/store";
import { sekciaZapnuta } from "@/data/content";
import { Editable } from "@/cms/edit";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

const TONES: Record<string, { from: string; to: string; fg: string; chip: string }> = {
  brand: { from: "rgba(163,219,46,0.2)", to: "rgba(102,196,28,0.12)", fg: "#4F9D14", chip: "rgba(102,196,28,0.12)" },
  coral: { from: "rgba(249,115,22,0.18)", to: "rgba(234,106,10,0.1)", fg: "#EA6A0A", chip: "rgba(249,115,22,0.1)" },
  sky:   { from: "rgba(94,200,232,0.2)", to: "rgba(94,200,232,0.1)", fg: "#2C90B5", chip: "rgba(94,200,232,0.12)" },
  gold:  { from: "rgba(251,191,36,0.22)", to: "rgba(245,158,11,0.12)", fg: "#B7791F", chip: "rgba(251,191,36,0.14)" },
};

/** `blend` — pozri poznámku v TrustBar. */
export function Care({ blend = "blend-y blend-b-cream" }: { blend?: string }) {
  const content = useContent();
  const { care } = content;
  return (
    <section id="starostlivost" className={`relative ${blend} py-24 bg-mint overflow-hidden`}>
      <MedicalBackdrop seed={55} count={12} />
      <div className="absolute inset-0 cross-grid pointer-events-none" />
      <div
        className="absolute -top-24 -right-24 w-96 h-96 rounded-full border border-brand-400/15 pointer-events-none spin-slow"
        style={{ transformOrigin: "center" }}
      />

      <div className="relative mx-auto w-full max-w-[1320px] px-5 lg:px-8">
        <SectionHeading
          eyebrow={care.label}
          title={care.heading}
          subtitle={care.subheading}
        />

        <RevealGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" stagger={0.08}>
          {care.areas.map((a, ai) => {
            const t = TONES[a.tone] ?? TONES.brand;
            return (
              <motion.div key={a.title} variants={revealItem}>
                <div className="card-premium h-full p-7 group relative overflow-hidden">
                  <span className="card-glow" />
                  {/* corner accent */}
                  <span
                    className="absolute -top-10 -right-10 w-28 h-28 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ background: `radial-gradient(circle, ${t.from}, transparent 70%)` }}
                  />
                  <span
                    className="relative inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-5 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
                    style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})` }}
                  >
                    <Icon name={a.icon as IconName} size={26} style={{ color: t.fg }} strokeWidth={2} />
                  </span>
                  <Editable path={`care.areas.${ai}.title`} as="h3" className="relative font-heading font-bold text-ink text-[18px] mb-2.5" />
                  <Editable path={`care.areas.${ai}.text`} as="p" multiline className="relative text-ink-light text-[14.5px] leading-relaxed" />
                </div>
              </motion.div>
            );
          })}
        </RevealGroup>

        {sekciaZapnuta(content, "cennik") && (
          <Reveal className="mt-12 text-center" delay={0.1}>
            <p className="text-ink-light text-[15px] mb-5">
              Prehľad samoplatných výkonov a ich cien nájdete v cenníku.
            </p>
            <Link to="/cennik" className="btn btn-ghost px-7 py-3.5 text-sm">
              Zobraziť cenník <ArrowRight size={16} />
            </Link>
          </Reveal>
        )}
      </div>
    </section>
  );
}
