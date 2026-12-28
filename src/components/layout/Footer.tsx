import { Link } from "react-router-dom";
import { Logo } from "@/components/decor/Logo";
import { CookieSettingsLink } from "./CookieBanner";
import { FOOTER_STLPCE, sekciaZapnuta, uvodZapnuta } from "@/data/content";
import { useContent } from "@/cms/store";

export function Footer() {
  const content = useContent();
  const { clinic, footer, company } = content;
  const odkaz = "text-white/85 hover:text-white hover:underline underline-offset-4";

  return (
    <footer className="relative bg-[#16300A] text-white">
      <div className="mx-auto w-full max-w-[1320px] px-5 lg:px-8 pt-14 pb-10 lg:pt-16">
        <div className="grid lg:grid-cols-[1.5fr_1fr_1fr] gap-x-10 gap-y-10">
          <div>
            <div className="flex items-center gap-4">
              <Logo className="h-[60px] w-auto flex-shrink-0" farba="#FFFFFF" svetla="#24500B" />
              <p className="leading-tight">
                <span className="block font-heading font-black text-[1.35rem] tracking-[-0.01em]">{clinic.doctor}</span>
                <span className="block mt-0.5 text-[15px] text-white/85">{clinic.tagline}</span>
              </p>
            </div>
            <p className="mt-5 text-[16px] text-white/85 leading-relaxed max-w-[40ch]">{footer.blurb}</p>
            <address className="mt-5 not-italic text-[16px] leading-[1.9]">
              <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className="font-bold hover:underline underline-offset-4">{clinic.phone}</a><br />
              <a href={`mailto:${clinic.email}`} className={odkaz}>{clinic.email}</a><br />
              <span className="text-white/85">{clinic.address1}, {clinic.address2}</span>
            </address>
          </div>

          <div className="grid grid-cols-2 gap-x-6 lg:contents">
            {FOOTER_STLPCE.map((s) => (
              <nav key={s.nadpis} aria-label={s.nadpis}>
                <h2 className="font-heading font-extrabold text-white text-[1.15rem] mb-3">{s.nadpis}</h2>
                <ul className="space-y-2 text-[16px]">
                  {s.odkazy.filter((l) => sekciaZapnuta(content, l.sekcia) && uvodZapnuta(content, l.uvod)).map((l) => (
                    <li key={l.to}><Link to={l.to} className={odkaz}>{l.label}</Link></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* Prevádzkovateľ — úplne na spodku stránky. Údaje, ktoré musí
            poskytovateľ zdravotnej starostlivosti zverejniť (§ 79 zákona
            578/2004) a podnikateľ podľa Obchodného zákonníka. */}
        <div className="mt-12 border-t border-white/20 pt-6 grid lg:grid-cols-[1fr_auto] gap-x-12 gap-y-5 text-[14px] text-white/80 leading-relaxed">
          <div>
            <p>
              <strong className="text-white font-semibold">{company.role}:</strong>{" "}
              {company.name}, {company.street}, {company.city}, IČO {company.ico}, DIČ {company.dic}
              {company.icDph && <>, IČ DPH {company.icDph}</>}
              {company.vatNote && <> ({company.vatNote})</>}
            </p>
            {company.supervisor && <p className="mt-1"><strong className="text-white font-semibold">Orgán dozoru:</strong> {company.supervisor}</p>}
          </div>
          <div className="lg:text-right">
            {/* {rok} dopĺňame až pri vykreslení — pätička tak nezostarne. */}
            <p>{clinic.copyright.replace("{rok}", String(new Date().getFullYear()))}</p>
            <p className="mt-1 flex lg:justify-end gap-x-5">
              <CookieSettingsLink className="hover:text-white hover:underline underline-offset-4" />
              <Link to="/admin" className="hover:text-white hover:underline underline-offset-4">Administrácia</Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
