import { Phone } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { Foto } from "@/components/ui/Foto";
import { Obluk } from "@/components/decor/Obluk";
import kalendar from "@/assets/predmety/kalendar.webp";
import { Editable } from "@/cms/edit";
import { useContent } from "@/cms/store";

const BG = "#8FD8EF";

/** Prijímame nových pacientov — fotka vľavo, tri krátke pokyny vpravo. */
export function NewPatients() {
  const { newPatients: n, clinic } = useContent();
  return (
    <section id="novi-pacienti" className="relative z-[1] [overflow-x:clip] py-16 lg:py-24" style={{ background: BG }}>
      <Obluk position="top" color={BG} />
      <div className="mx-auto w-full max-w-[1240px] px-5 lg:px-8 grid lg:grid-cols-[1.1fr_1fr] gap-9 lg:gap-16 items-center">
        <Reveal direction="right">
          <Foto foto={n.photo} nahrada={kalendar} tone="#D3F0F8" className="aspect-[1.36] rounded-[2rem]" />
        </Reveal>
        <Reveal direction="left" delay={0.1}>
          <h2 className="font-heading font-black text-ink text-[clamp(2.2rem,4.6vw,3.7rem)] leading-[1.04] tracking-[-0.02em] text-balance"><Editable path="newPatients.heading" /></h2>
          <ul className="mt-6 space-y-3 text-ink text-[17px] lg:text-[18px] leading-relaxed">
            {n.points.map((p, i) => (
              <li key={i}><strong className="font-bold"><Editable path={`newPatients.points.${i}.strong`}>{p.strong}</Editable></strong> <Editable path={`newPatients.points.${i}.text`}>{p.text}</Editable></li>
            ))}
          </ul>
          <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className="btn mt-8 px-7 py-4 text-[16px] text-white bg-[#C2410C] hover:bg-[#A8370A]">
            <Phone size={17} aria-hidden /> {n.button}
          </a>
        </Reveal>
      </div>
    </section>
  );
}
