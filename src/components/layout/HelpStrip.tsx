import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, CalendarCheck } from "lucide-react";
import { Bublina } from "@/components/ui/Bublina";
import { Reveal } from "@/components/ui/Reveal";
import { Editable } from "@/cms/edit";
import { useContent } from "@/cms/store";

/**
 * Spoločný záver podstránok: tri rovnocenné cesty k nám. Kto chce odpoveď
 * hneď volá, kto plánuje návštevu sa objedná, kto sa pýta na niečo
 * nesúrne napíše — preto majú rovnakú veľkosť.
 */
export function HelpStrip() {
  const { clinic, contact } = useContent();
  const cls = "group flex sm:flex-col items-center sm:justify-center gap-x-5 sm:text-center text-ink px-9 py-8 sm:px-8 sm:py-12 lg:py-14 rounded-[3rem] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ink/50";
  const obsah = (ikona: ReactNode, nadpis: string, text: string) => (
    <>
      <span className="grid place-items-center flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12">{ikona}</span>
      <span className="min-w-0">
        <span className="block sm:mt-4 font-heading font-extrabold text-[1.35rem] sm:text-[1.5rem] leading-tight group-hover:underline underline-offset-4 decoration-2">{nadpis}</span>
        <span className="block mt-1 text-[16.5px]">{text}</span>
      </span>
    </>
  );
  return (
    <section className="relative bg-cream [overflow-x:clip] pt-6 pb-20 lg:pt-10 lg:pb-28">
      <div className="mx-auto w-full max-w-[1240px] px-5 lg:px-8">
        <Reveal className="text-center">
          <h2 className="font-heading font-black text-ink text-[clamp(2rem,4.8vw,3.6rem)] leading-[1.04] tracking-[-0.025em] mb-9 lg:mb-12"><Editable path="texty.ozvite" /></h2>
        </Reveal>
        <div className="grid sm:grid-cols-3 gap-6 sm:gap-7 lg:gap-8">
          <Bublina farba="#FFC93C" tvar={0} poradie={0}>
            <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className={cls}>{obsah(<Phone size={27} aria-hidden />, "Zavolajte", clinic.phone)}</a>
          </Bublina>
          <Bublina farba="#A9DD3B" tvar={1} poradie={1}>
            <a href={clinic.bookingUrl} target="_blank" rel="noopener noreferrer" className={cls}>{obsah(<CalendarCheck size={27} aria-hidden />, "Objednajte sa", "Online cez eCasenku")}</a>
          </Bublina>
          <Bublina farba="#8FD8EF" tvar={2} poradie={2}>
            {contact.form.enabled
              ? <Link to="/#formular" className={cls}>{obsah(<Mail size={27} aria-hidden />, "Napíšte", "Cez formulár na webe")}</Link>
              : <a href={`mailto:${clinic.email}`} className={cls}>{obsah(<Mail size={27} aria-hidden />, "Napíšte", clinic.email)}</a>}
          </Bublina>
        </div>
      </div>
    </section>
  );
}
