import { Reveal } from "@/components/ui/Reveal";
import clanok from "@/assets/predmety/clanok.webp";
import { Obluk } from "@/components/decor/Obluk";
import { Editable } from "@/cms/edit";
import { useContent } from "@/cms/store";
import { ContactForm } from "./ContactForm";

const BG = "#A9DD3B";

/**
 * Kontaktný formulár ako posledná sekcia úvodu.
 *
 * Kotva `#formular` musí sedieť na NEHYBNOM obale, nie na Reveal. Ten sa
 * vysúva o 34 px nahor, takže by prehliadač doskroloval na miesto, odkiaľ sa
 * formulár vzápätí odsunie — a schoval by sa pod lištu.
 */
export function FormSection() {
  const { contact, clinic } = useContent();
  if (!contact.form.enabled) return null;
  return (
    <section className="relative z-[1] [overflow-x:clip] pt-16 pb-16 lg:pt-24 lg:pb-24" style={{ background: BG }}>
      <Obluk position="top" color={BG} />
      <div id="formular" data-kotva className="relative mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[1fr_1.35fr] gap-9 lg:gap-16 items-start">
        <Reveal direction="up" className="lg:sticky lg:top-[110px]">
          <h2 className="font-heading font-black text-ink text-[clamp(2.7rem,7.4vw,5.8rem)] leading-[0.96] tracking-[-0.035em]"><Editable path="contact.form.heading" /></h2>
          <p className="mt-5 lg:mt-7 text-ink text-[17.5px] lg:text-[20px] leading-relaxed max-w-[36ch]"><Editable path="contact.form.intro" /></p>
          {contact.form.warning && (
            <p className="mt-4 text-ink text-[17.5px] lg:text-[20px] leading-relaxed max-w-[36ch]">
              <Editable path="contact.form.warning" />{" "}
              <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className="font-bold whitespace-nowrap underline underline-offset-4 decoration-2 hover:no-underline">{clinic.phone}</a>
            </p>
          )}
          <img src={clanok} alt="" loading="lazy" className="hidden lg:block mt-10 w-[270px] vznasa" style={{ filter: "drop-shadow(0 20px 18px rgba(20,35,5,.24))" }} />
        </Reveal>
        <Reveal direction="up" delay={0.1} className="min-w-0"><ContactForm /></Reveal>
      </div>
    </section>
  );
}
