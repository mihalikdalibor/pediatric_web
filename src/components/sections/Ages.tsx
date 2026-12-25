import { Reveal, RevealGroup, revealItem, motion } from "@/components/ui/Reveal";
import { Foto } from "@/components/ui/Foto";
import { Obluk } from "@/components/decor/Obluk";
import { useContent } from "@/cms/store";

const BG = "#FFF3DC";
const TONY = ["#FCE3A8", "#D9EFB2", "#FBD3B4"];

/** Starostlivosť v každom veku — tri karty s fotkou a bodmi. */
export function Ages() {
  const { ages } = useContent();
  return (
    <section id="vek" className="relative z-[1] py-16 lg:py-20" style={{ background: BG }}>
      <Obluk position="top" color={BG} />
      <Obluk position="bottom" color={BG} />
      <div className="mx-auto w-full max-w-[1320px] px-5 lg:px-8">
        <Reveal direction="up">
          <h2 className="font-heading font-extrabold text-ink text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1.12] tracking-tight mb-8 lg:mb-11">{ages.heading}</h2>
        </Reveal>
        <RevealGroup className="grid md:grid-cols-3 gap-10 md:gap-7 lg:gap-9" stagger={0.1}>
          {ages.items.map((it, i) => (
            <motion.article key={i} variants={revealItem}>
              <Foto foto={it.photo} icon={it.icon} tone={TONY[i % TONY.length]} className="aspect-[1.55] rounded-3xl" />
              <h3 className="mt-5 font-heading font-extrabold text-ink text-[1.45rem] leading-tight">{it.title}</h3>
              <ul className="mt-3 space-y-1.5 list-disc pl-5 marker:text-coral text-ink-light text-[16px] leading-relaxed">
                {it.points.split("\n").filter(Boolean).map((p) => <li key={p}>{p}</li>)}
              </ul>
            </motion.article>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
