import { MapPin, MapPinOff, Phone, Mail, Clock, ArrowRight, Navigation, ExternalLink, Building2 } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ContactForm } from "./ContactForm";
import { useContent } from "@/cms/store";
import { useConsent } from "@/cms/consent";
import { DAY_ORDER } from "@/data/content";
import { cn } from "@/lib/utils";
import { MedicalBackdrop } from "@/components/decor/MedicalBackdrop";

/** `blend` — pozri poznámku v TrustBar. `hoursLink` — odkaz „Celý rozvrh“ na sekciu hodín, na úvode sa vypína spolu s ňou. */
export function Contact({ blend = "blend-y blend-b-mist", hoursLink = true }: { blend?: string; hoursLink?: boolean }) {
  const { clinic, hours, contact, company, cookies } = useContent();
  const { mapAllowed, decide } = useConsent();

  /*
   * Cieľ pre „Navigovať“ a „Otvoriť v mapách“.
   *
   * Prednostne berieme súradnice z `mapUrl`, aby odkazy viedli presne tam,
   * kde je bodka na vloženej mape. Podľa adresy by skončili o 38 m vedľa —
   * Google si „Pribinova 4727/1A“ kladie na druhú stranu Obchodnej.
   * Ak by niekto v administrácii vložil mapu bez súradníc, vrátime sa
   * k adrese; nepresné je lepšie než nefunkčné.
   */
  const coords = clinic.mapUrl.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/);
  const mapsSearch =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      coords ? `${coords[1]},${coords[2]}` : `${clinic.address1} ${clinic.address2}`,
    );

  // Súhrn hodín z CMS: rozsahy popoludňajších koncov (16:00 / 15:00 / 14:00…)
  const openRows = DAY_ORDER.filter((d) => hours[d]?.open).map((d) => hours[d]);
  const ends = [...new Set(openRows.map((r) => r.aTo || r.mTo).filter(Boolean))];
  const first = openRows[0];
  const hoursSummary = first
    ? `Po–Pia · ${first.mFrom} – ${first.mTo} · ${first.aFrom} – ${ends.join(" / ")}`
    : "";

  // Iba značkové odtiene — žiadna farba mimo palety webu.
  const items = [
    {
      icon: MapPin,
      label: "Adresa",
      value: `${clinic.address1}\n${clinic.address2}`,
      action: "Otvoriť v mapách",
      color: "#EA6A0A",
      bg: "rgba(249,115,22,0.1)",
      href: mapsSearch,
      external: true,
    },
    {
      icon: Phone,
      label: "Telefón",
      value: clinic.phone,
      action: "Zavolať",
      color: "#4F9D14",
      bg: "rgba(102,196,28,0.1)",
      href: `tel:${clinic.phone.replace(/\s/g, "")}`,
    },
    {
      icon: Mail,
      label: "E-mail",
      value: clinic.email,
      action: "Napísať",
      color: "#B7791F",
      bg: "rgba(251,191,36,0.16)",
      href: `mailto:${clinic.email}`,
    },
    {
      icon: Clock,
      label: "Ordinačné hodiny",
      value: hoursSummary,
      action: hoursLink ? "Celý rozvrh" : "",
      color: "#2C90B5",
      bg: "rgba(94,200,232,0.14)",
      href: hoursLink ? "#hodiny" : undefined,
    },
  ];

  return (
    <section id="kontakt" className={`relative ${blend} py-24 bg-cream overflow-hidden`}>
      <MedicalBackdrop seed={99} count={12} />
      <div className="absolute inset-0 aurora opacity-60 pointer-events-none" />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 lg:px-8">
        <SectionHeading
          eyebrow="Kontakt"
          title={contact.heading}
          highlight="Topoľčanoch"
          subtitle="Sme tu pre vás – ozvite sa nám alebo sa pohodlne objednajte online."
        />

        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-6 lg:gap-8 items-start">
          {/* ── Kontaktné údaje ── */}
          <Reveal direction="right" className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              {items.map((it, i) => (
                <Reveal key={it.label} direction="up" delay={0.05 + i * 0.06}>
                  <a
                    href={it.href}
                    {...(it.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="card-premium group relative h-full p-5 flex flex-col"
                  >
                    <span className="card-glow" />
                    <span className="relative flex items-center gap-3 mb-3">
                      <span
                        className="w-10 h-10 rounded-xl grid place-items-center flex-shrink-0 transition-transform duration-400 group-hover:scale-110 group-hover:-rotate-6"
                        style={{ background: it.bg }}
                      >
                        <it.icon size={18} style={{ color: it.color }} />
                      </span>
                      <span
                        className="text-[10.5px] font-extrabold uppercase tracking-[0.14em]"
                        style={{ color: it.color }}
                      >
                        {it.label}
                      </span>
                    </span>
                    <p className="relative text-[15px] text-ink leading-snug whitespace-pre-line font-medium flex-1">
                      {it.value}
                    </p>
                    {it.action && (
                      <span className="relative mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-ink-muted group-hover:text-ink transition-colors">
                        {it.action}
                        {it.external ? (
                          <ExternalLink size={12} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                        ) : (
                          <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
                        )}
                      </span>
                    )}
                  </a>
                </Reveal>
              ))}
            </div>

            <Reveal direction="up" delay={0.36}>
              <a
                href={clinic.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-brand w-full py-4 text-[15px]"
              >
                Objednať sa online <ArrowRight size={17} />
              </a>
            </Reveal>
          </Reveal>

          {/* ── Mapa ── */}
          <Reveal direction="left" delay={0.15} className="relative">
            <div className="relative rounded-[28px] overflow-hidden border border-line shadow-card">
              {mapAllowed ? (
                <>
                  <iframe
                    src={clinic.mapUrl}
                    title="Mapa ambulancie"
                    className="w-full block h-[420px] sm:h-[520px] lg:h-[640px]"
                    style={{ border: 0 }}
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                  {/* jemný prechod, aby mapa nekončila tvrdou hranou */}
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
                    style={{ background: "linear-gradient(to top, rgba(250,250,245,0.85), transparent)" }}
                  />
                </>
              ) : (
                /*
                 * Mapu načítava Google, ktorý si pri tom ukladá vlastné cookies —
                 * preto počká na súhlas. Miesto ostáva rovnaké, aby sa rozloženie
                 * sekcie po odsúhlasení nepohlo.
                 */
                <div className="w-full h-[420px] sm:h-[520px] lg:h-[640px] bg-mint cross-grid grid place-items-center px-6 text-center">
                  <div className="max-w-xs">
                    <span className="mx-auto w-14 h-14 rounded-2xl grid place-items-center bg-white shadow-soft mb-4">
                      <MapPinOff size={24} className="text-ink-muted" />
                    </span>
                    <p className="font-heading font-extrabold text-ink text-[15.5px]">
                      {cookies.mapBlockedTitle}
                    </p>
                    <p className="text-[13.5px] text-ink-light leading-relaxed mt-2 text-pretty">
                      {cookies.mapBlockedText}
                    </p>
                    <div className="flex flex-wrap justify-center gap-2.5 mt-5">
                      <button onClick={() => decide(true)} className="btn btn-brand px-5 py-2.5 text-[13px]">
                        {cookies.mapBlockedButton}
                      </button>
                      <a
                        href={mapsSearch}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost px-5 py-2.5 text-[13px]"
                      >
                        <ExternalLink size={13} /> Otvoriť v mapách
                      </a>
                    </div>
                  </div>
                </div>
              )}
              <a
                href={mapsSearch}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "absolute bottom-4 right-4 btn btn-white px-5 py-2.5 text-[13px] shadow-hover",
                  !mapAllowed && "hidden",
                )}
              >
                <Navigation size={14} /> Navigovať
              </a>
            </div>
          </Reveal>
        </div>

        {/* ── Prevádzkovateľ ──
            Údaje, ktoré musí poskytovateľ zdravotnej starostlivosti zverejniť
            (§ 79 zákona 578/2004) a podnikateľ podľa Obchodného zákonníka. */}
        <Reveal direction="up" delay={0.08} className="mt-8">
          <div className="rounded-3xl border border-line bg-white/70 p-6 sm:p-7">
            <div className="flex items-center gap-2.5 mb-5">
              <Building2 size={17} className="text-brand-700 flex-shrink-0" />
              <h3 className="font-heading font-extrabold text-ink text-[15px]">
                {company.role}
              </h3>
            </div>

            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4 text-[13.5px]">
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted mb-1">
                  Obchodné meno
                </dt>
                <dd className="text-ink font-semibold">{company.name}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted mb-1">
                  Sídlo
                </dt>
                <dd className="text-ink-light leading-snug">
                  {company.street}
                  <br />
                  {company.city}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted mb-1">
                  IČO / DIČ
                </dt>
                <dd className="text-ink-light tabular-nums">
                  {company.ico}
                  <br />
                  {company.dic}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted mb-1">
                  IČ DPH
                </dt>
                <dd className="text-ink-light">
                  <span className="tabular-nums">{company.icDph}</span>
                  {company.vatNote && (
                    <span className="block text-[12px] text-ink-muted mt-0.5">{company.vatNote}</span>
                  )}
                </dd>
              </div>
            </dl>

            {company.supervisor && (
              <p className="mt-5 pt-4 border-t border-line text-[12.5px] text-ink-muted leading-relaxed">
                <strong className="font-semibold text-ink-light">Orgán dozoru:</strong>{" "}
                {company.supervisor}
              </p>
            )}
          </div>
        </Reveal>

        {/* ── Formulár ──
            Vlastná kotva `#formular`, aby sa dalo odkázať priamo naň —
            `#kontakt` skočí na začiatok sekcie, kde formulár ešte nevidno.

            Kotva musí sedieť na NEHYBNOM obale, nie na Reveal. Ten sa
            vysúva o 34 px nahor, takže by prehliadač doskroloval na miesto,
            odkiaľ sa formulár vzápätí odsunie — a schoval by sa pod lištu. */}
        <div id="formular" data-kotva className="mt-8 mx-auto w-full max-w-3xl">
          <Reveal direction="up" delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
