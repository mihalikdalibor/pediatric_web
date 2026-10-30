import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, ArrowRight, Heart, Settings } from "lucide-react";
import { BrandMark } from "@/components/decor/BrandMark";
import { CookieSettingsLink } from "./CookieBanner";
import { FOOTER_ANCHORS, FOOTER_ROUTES, sekciaZapnuta, uvodZapnuta } from "@/data/content";
import { useContent } from "@/cms/store";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

export function Footer() {
  const content = useContent();
  const { clinic, footer, company } = content;

  return (
    <footer
      className="relative overflow-hidden text-white"
      style={{ background: "linear-gradient(150deg, #1E2A0F 0%, #294017 45%, #1E2A0F 100%)" }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(163,219,46,0.08) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <MedicalBackdrop seed={154} count={10} tone="light" />
      <div
        className="blob"
        style={{ width: 420, height: 220, top: -60, left: "20%", background: "radial-gradient(ellipse, rgba(102,196,28,0.16), transparent 70%)" }}
      />
      <div
        className="blob"
        style={{ width: 320, height: 180, top: -40, right: "22%", background: "radial-gradient(ellipse, rgba(249,115,22,0.12), transparent 70%)" }}
      />

      <div className="relative mx-auto w-full max-w-[1320px] px-5 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-5">
              <BrandMark size={44} />
              <div>
                <span className="block font-heading font-extrabold text-white text-lg leading-tight">
                  {clinic.doctor}
                </span>
                <span className="block text-xs text-white/55 font-medium tracking-wide">
                  {clinic.tagline}
                </span>
              </div>
            </div>
            <p className="text-white/60 text-sm leading-relaxed mb-6 max-w-sm">{footer.blurb}</p>
            <div className="space-y-2.5 mb-7">
              <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 text-white/65 hover:text-white transition-colors text-sm group">
                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center group-hover:bg-brand-500/25 transition-colors"><Phone size={13} /></span>
                {clinic.phone}
              </a>
              <a href={`mailto:${clinic.email}`} className="flex items-center gap-3 text-white/65 hover:text-white transition-colors text-sm group">
                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center group-hover:bg-brand-500/25 transition-colors"><Mail size={13} /></span>
                {clinic.email}
              </a>
              <div className="flex items-start gap-3 text-white/65 text-sm">
                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5"><MapPin size={13} /></span>
                <span>{clinic.address1}, {clinic.address2}</span>
              </div>
            </div>
            <a
              href={clinic.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-coral px-6 py-3 text-sm"
            >
              Objednať sa online <ArrowRight size={15} />
            </a>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-heading font-bold text-white text-sm mb-5 uppercase tracking-[0.12em]">
              Navigácia
            </h4>
            <ul className="space-y-2.5">
              {FOOTER_ANCHORS.filter((l) => uvodZapnuta(content, l.uvod)).map((l) => (
                <li key={l.href}>
                  <Link to={`/${l.href}`} className="text-sm text-white/60 hover:text-white transition-colors flex items-center gap-2 group">
                    <span className="w-1 h-1 rounded-full bg-brand-400 opacity-60 group-hover:opacity-100 transition-opacity" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Pages + insurers */}
          <div>
            <h4 className="font-heading font-bold text-white text-sm mb-5 uppercase tracking-[0.12em]">
              Stránky
            </h4>
            <ul className="space-y-2.5">
              {FOOTER_ROUTES.filter((l) => sekciaZapnuta(content, l.sekcia)).map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-white/60 hover:text-white transition-colors flex items-center gap-2 group">
                    <span className="w-1 h-1 rounded-full bg-coral opacity-60 group-hover:opacity-100 transition-opacity" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/40 mb-3">Poisťovne</p>
              <div className="flex gap-2 flex-wrap">
                {clinic.insurers.map((ins) => (
                  <span key={ins} className="text-[11px] font-semibold text-white/65 border border-white/15 px-2.5 py-1 rounded-full hover:border-white/35 hover:text-white transition-colors">
                    {ins}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Identifikačné údaje — Obchodný zákonník ich žiada mať ľahko dostupné. */}
        <div className="border-t border-white/10 pt-6 pb-5">
          <p className="text-[11.5px] text-white/45 leading-relaxed">
            <span className="text-white/65 font-semibold">{company.name}</span>
            {" · "}{company.role}
            <br className="sm:hidden" />
            <span className="hidden sm:inline"> · </span>
            {company.street}, {company.city}
            {" · IČO "}<span className="tabular-nums">{company.ico}</span>
            {" · DIČ "}<span className="tabular-nums">{company.dic}</span>
            {company.icDph && <>{" · IČ DPH "}<span className="tabular-nums">{company.icDph}</span></>}
          </p>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* {rok} dopĺňame až pri vykreslení — pätička tak nezostarne
              a nikto ju nemusí raz do roka prepisovať v administrácii. */}
          <span className="text-[12px] text-white/40">
            {clinic.copyright.replace("{rok}", String(new Date().getFullYear()))}
          </span>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-[12px] text-white/35">
              <span>Vytvorené s</span>
              <Heart size={11} className="text-brand-400" fill="currentColor" />
              <span>pre vaše deti</span>
            </div>
            <CookieSettingsLink className="text-[11px] text-white/35 hover:text-white/70 transition-colors" />
            <Link
              to="/admin"
              className="flex items-center gap-1 text-[11px] text-white/25 hover:text-white/60 transition-colors"
              title="Administrácia obsahu"
            >
              <Settings size={11} /> Administrácia
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
