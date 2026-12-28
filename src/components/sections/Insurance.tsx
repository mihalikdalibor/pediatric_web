import vseob from "@/assets/vseob_logo.png";
import dovera from "@/assets/dovera-logo.webp";
import union from "@/assets/union-logo.png";
import { Reveal } from "@/components/ui/Reveal";
import { Editable } from "@/cms/edit";

const POISTOVNE = [
  { nazov: "Všeobecná zdravotná poisťovňa", logo: vseob, mierka: 2.1 },
  { nazov: "Dôvera", logo: dovera, mierka: 1 },
  { nazov: "Union", logo: union, mierka: 1 },
];

/** Zmluvné poisťovne — jedna veta a tri logá. */
export function Insurance() {
  return (
    <section id="poistovne" className="relative bg-[#FFF1CC] pt-24 pb-24 lg:pt-28 lg:pb-32">
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8 text-center">
        <Reveal>
          <h2 className="font-heading font-black text-ink text-[clamp(1.8rem,3.8vw,3rem)] leading-[1.06] tracking-[-0.02em] text-balance"><Editable path="texty.poistovne" /></h2>
        </Reveal>
        <ul className="mt-8 lg:mt-10 grid grid-cols-3 gap-2.5 sm:gap-6">
          {POISTOVNE.map((p, i) => (
            <li key={p.nazov}>
              <Reveal direction="up" delay={i * 0.08}>
                <div className="grid place-items-center h-[92px] sm:h-[132px] lg:h-[156px] rounded-[1.5rem] sm:rounded-[2.25rem] bg-white px-3 sm:px-7 overflow-hidden">
                  <img src={p.logo} alt={p.nazov} loading="lazy" className="max-h-[44px] sm:max-h-[62px] lg:max-h-[72px] max-w-full object-contain" style={{ transform: `scale(${p.mierka})` }} />
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
