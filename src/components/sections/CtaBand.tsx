import { ArrowRight, Phone } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { useContent } from "@/cms/store";

/** Výzva na objednanie. Predvolene vypnutá — to isté tlačidlo má hlavička aj Kontakt hneď pod ňou. */
export function CtaBand() {
  const { clinic } = useContent();
  return (
    <section className="relative bg-[#24500B] pt-16 pb-28 lg:pt-20 lg:pb-32 text-center">
      <Reveal className="mx-auto max-w-[900px] px-5">
        <h2 className="font-heading font-black text-white text-[clamp(2.2rem,5.6vw,4.4rem)] leading-[1.02] tracking-[-0.025em] text-balance">Objednajte sa online</h2>
        <p className="mt-4 text-white text-[18px] leading-relaxed">Termín si vyberiete v eCasenke, alebo nám zavolajte.</p>
        <div className="mt-7 flex flex-wrap gap-3 justify-center">
          <a href={clinic.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn px-8 py-4 text-[16px] text-ink bg-[#FFC93C] hover:bg-[#FFD869]">Objednať sa online <ArrowRight size={17} aria-hidden /></a>
          <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className="btn px-8 py-4 text-[16px] text-white border border-white/55 hover:bg-white/10"><Phone size={16} aria-hidden /> {clinic.phone}</a>
        </div>
      </Reveal>
    </section>
  );
}
