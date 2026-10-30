import { Reveal, RevealGroup, revealItem, motion } from "@/components/ui/Reveal";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useContent } from "@/cms/store";
import { Editable } from "@/cms/edit";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

/**
 * Piliere dôvery hneď pod hlavičkou. Zámerne bez kartičiek — sú to
 * fakty, nie akcie, a rada oddelená vlasovými linkami pôsobí pokojnejšie
 * než štyri boxy s tieňmi tesne pod veľkým hero blokom.
 */
/** `blend` určuje, do akých farieb sa sekcia zlieva — líši sa podľa toho,
 *  čo je nad ňou a pod ňou na danej stránke. */
export function TrustBar({ blend = "blend-y blend-b-mint" }: { blend?: string }) {
  const { trust } = useContent();
  return (
    <section className={`relative ${blend} bg-cream py-16 sm:py-20 overflow-hidden`}>
      <MedicalBackdrop seed={11} count={8} />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 lg:px-8">
        <Reveal className="text-center mb-12 sm:mb-14">
          <Editable path="trust.eyebrow" as="p" className="pill pill-brand mx-auto" />
          <h2 className="mt-4 font-heading font-extrabold text-ink text-[clamp(1.6rem,3.4vw,2.4rem)] tracking-tight text-balance">
            <Editable path="trust.heading" />
          </h2>
        </Reveal>

        <RevealGroup
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10 lg:divide-x divide-line"
          stagger={0.09}
        >
          {trust.pillars.map((p, i) => (
            <motion.div
              key={p.title}
              variants={revealItem}
              className="group relative flex flex-col lg:px-7 first:lg:pl-0 last:lg:pr-0"
            >
              <span
                className="inline-flex items-center justify-center rounded-2xl mb-4 transition-transform duration-500 ease-spring group-hover:scale-110 group-hover:-rotate-6"
                style={{
                  width: 52,
                  height: 52,
                  background: "linear-gradient(135deg, rgba(163,219,46,0.22), rgba(102,196,28,0.1))",
                }}
              >
                <Icon name={p.icon as IconName} size={24} className="text-brand-700" strokeWidth={2} />
              </span>
              <h3 className="font-heading font-extrabold text-ink text-[17px] mb-2 flex items-baseline gap-2">
                <span className="text-[11px] font-black text-brand-400 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <Editable path={`trust.pillars.${i}.title`} />
              </h3>
              {/* flex-1 zarovná linky pod textami na spoločnú základňu */}
              <Editable path={`trust.pillars.${i}.text`} as="p" multiline className="flex-1 text-ink-light text-[14px] leading-relaxed text-pretty" />
              <span
                aria-hidden
                className="mt-4 block h-[2px] w-9 rounded-full bg-brand-400 origin-left transition-transform duration-500 group-hover:scale-x-[2.6]"
              />
            </motion.div>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
