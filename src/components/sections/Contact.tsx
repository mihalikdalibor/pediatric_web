import { MapPin, Phone, Mail, Clock, ArrowRight, Navigation } from "lucide-react";
import domcek from "@/assets/predmety/domcek.webp";
import znacka from "@/assets/predmety/znacka.webp";
import { Reveal } from "@/components/ui/Reveal";
import { Obluk } from "@/components/decor/Obluk";
import { useContent } from "@/cms/store";
import { useConsent } from "@/cms/consent";
import { DAY_ORDER } from "@/data/content";
import { formatTime } from "@/lib/utils";

const BG = "#6FD0EC";

/**
 * Kontakt — vľavo štyri veľké farebné tlačidlá, vpravo kreslená mapka
 * s ambulanciou. Skutočnú mapu Google načítame až po súhlase, dovtedy je na
 * jej mieste kresba (nezobrazuje skutočné ulice).
 *
 * Údaje o držiteľovi povolenia sú v pätičke.
 *
 * `hoursLink` — odkaz na sekciu hodín, na úvode sa vypína spolu s ňou.
 */
export function Contact({ hoursLink = true }: { hoursLink?: boolean }) {
  const { clinic, hours, contact, cookies } = useContent();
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

  const prvy = DAY_ORDER.map((d) => hours[d]).find((h) => h?.open);

  const items = [
    { icon: Phone, label: "Zavolajte nám", value: clinic.phone, bg: "#FFC93C", href: `tel:${clinic.phone.replace(/\s/g, "")}` },
    { icon: Mail, label: "Napíšte nám", value: clinic.email, bg: "#FF9457", href: `mailto:${clinic.email}` },
    { icon: MapPin, label: "Príďte za nami", value: `${clinic.address1}\n${clinic.address2}`, bg: "#A9DD3B", href: mapsSearch, external: true },
    { icon: Clock, label: "Ordinujeme", value: prvy ? `Po – Pia od ${formatTime(prvy.mFrom)}` : "", bg: "#FFFFFF", href: hoursLink ? "#hodiny" : undefined },
  ];

  return (
    <section id="kontakt" className="relative z-[1] [overflow-x:clip] pt-16 pb-28 lg:pt-24 lg:pb-36" style={{ background: BG }}>
      <Obluk position="top" color={BG} />
      <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none">
        <span className="absolute -left-24 top-1/3 w-[340px] h-[340px] rounded-full bg-[#8FDCF2]" />
        <span className="absolute right-[-110px] top-[150px] w-[380px] h-[380px] rounded-full bg-[#8FDCF2]" />
      </div>

      <div className="relative mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <Reveal direction="up">
          <h2 className="font-heading font-black text-ink text-[clamp(2.5rem,8vw,6.4rem)] leading-[0.98] tracking-[-0.035em]">
            {contact.heading} <span className="text-[#A8370A]">Topoľčanoch</span>
          </h2>
        </Reveal>

        <div className="mt-9 lg:mt-14 grid grid-cols-1 lg:grid-cols-[1fr_1.12fr] gap-8 lg:gap-12 items-stretch">
          <div className="min-w-0 flex flex-col gap-4">
            {items.map((it, i) => {
              const obsah = (
                <>
                  <span className="grid place-items-center flex-shrink-0 w-[52px] h-[52px] lg:w-[68px] lg:h-[68px] rounded-full bg-ink text-white transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12">
                    <it.icon size={26} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold">{it.label}</span>
                    <span className="block font-heading font-extrabold text-[clamp(0.88rem,3.95vw,1.45rem)] lg:text-[clamp(1.15rem,1.7vw,1.5rem)] leading-tight whitespace-pre-line [overflow-wrap:anywhere]">{it.value}</span>
                  </span>
                  {it.href && <ArrowRight size={24} aria-hidden className="hidden sm:block flex-shrink-0 transition-transform duration-300 group-hover:translate-x-1.5" />}
                </>
              );
              const cls = "group flex items-center gap-3.5 lg:gap-5 flex-1 min-w-0 min-h-[92px] lg:min-h-[108px] rounded-[3rem] text-ink pl-4 pr-5 lg:pl-5 lg:pr-8 py-4 transition-transform duration-300";
              return (
                <Reveal key={it.label} direction="right" delay={i * 0.08} className="flex flex-1">
                  {it.href ? (
                    <a href={it.href} className={`${cls} hover:translate-x-2`} style={{ background: it.bg }} {...(it.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{obsah}</a>
                  ) : (
                    <div className={cls} style={{ background: it.bg }}>{obsah}</div>
                  )}
                </Reveal>
              );
            })}
            <Reveal direction="up" delay={0.3}>
              <a href={clinic.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn w-full py-5 lg:py-6 text-[18px] text-white bg-[#A8370A] hover:bg-[#8F2E08]">
                Objednať sa online <ArrowRight size={20} aria-hidden />
              </a>
            </Reveal>
          </div>

          <Reveal direction="left" delay={0.1} className="flex">
            <div className="relative w-full min-h-[540px] sm:min-h-[620px] overflow-hidden bg-[#C5EA8B] ring-[8px] ring-white [border-radius:3.5rem_4.5rem_3.5rem_5rem]">
              {mapAllowed ? (
                <>
                  <iframe src={clinic.mapUrl} title="Mapa ambulancie" className="absolute inset-0 w-full h-full" style={{ border: 0 }} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" />
                  <a href={mapsSearch} target="_blank" rel="noopener noreferrer" className="absolute bottom-7 left-1/2 -translate-x-1/2 btn px-7 py-4 text-[16px] text-white bg-ink">
                    <Navigation size={17} aria-hidden /> Navigovať
                  </a>
                </>
              ) : (
                <>
                  <Mapka />
                  <div className="absolute inset-x-0 top-[7%] sm:top-[6%] grid place-items-center">
                    <div className="relative w-[84%] sm:w-[72%] max-w-[450px] pt-[13%]">
                      <img src={domcek} alt="" loading="lazy" className="w-full" style={{ filter: "drop-shadow(0 16px 12px rgba(30,60,5,.22))" }} />
                      <img src={znacka} alt="" loading="lazy" className="poskakuje absolute left-1/2 -ml-[7.5%] top-0 w-[15%]" />
                    </div>
                  </div>
                  <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6 rounded-[2.25rem] bg-white px-4 sm:px-6 py-5 text-center">
                    <div className="flex flex-wrap justify-center gap-2">
                      <a href={mapsSearch} target="_blank" rel="noopener noreferrer" className="btn px-5 sm:px-6 py-3.5 text-[15px] sm:text-[16px] text-white bg-ink"><Navigation size={16} aria-hidden /> Navigovať</a>
                      <button onClick={() => decide(true)} className="btn px-4 sm:px-6 py-3.5 text-[15px] sm:text-[16px] text-ink border-2 border-ink/80 hover:bg-ink/5">{cookies.mapBlockedButton}</button>
                    </div>
                    <p className="mt-3 text-[13.5px] leading-snug text-ink-light text-pretty">{cookies.mapBlockedText}</p>
                  </div>
                </>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/** Kreslené okolie ambulancie: cesty, rieka, domčeky a stromy. */
function Mapka() {
  const domy = [[60, 90, "#FFC93C"], [128, 60, "#FF9457"], [560, 70, "#FF9DB0"], [52, 330, "#FF9DB0"], [560, 330, "#FFC93C"], [90, 520, "#8FD8EF"], [545, 540, "#FF9457"]] as const;
  const stromy = [[205, 80], [30, 200], [612, 190], [500, 45], [130, 430], [590, 450], [200, 560], [470, 590], [20, 440]];
  return (
    <svg aria-hidden viewBox="0 0 660 660" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
      <path d="M-20 610C120 560 150 480 300 500S520 420 690 470" fill="none" stroke="#6FD0EC" strokeWidth="46" />
      <g fill="none" stroke="#fff" strokeWidth="30" strokeLinecap="round">
        <path d="M-20 270C140 250 260 420 680 300" /><path d="M250 -20C230 160 320 300 300 690" /><path d="M480 -20C520 180 420 380 520 690" /><path d="M-20 150C100 140 180 160 250 130" />
      </g>
      <g fill="none" stroke="#F5C542" strokeWidth="3" strokeDasharray="14 14"><path d="M-20 270C140 250 260 420 680 300" /><path d="M250 -20C230 160 320 300 300 690" /></g>
      {domy.map(([x, y, f], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><rect width="46" height="36" rx="6" fill="#fff" /><path d="M-7 4L23 -22L53 4Z" fill={f} stroke={f} strokeWidth="5" strokeLinejoin="round" /><rect x="17" y="15" width="12" height="21" rx="3" fill={f} /></g>
      ))}
      {stromy.map(([x, y], i) => <g key={i}><rect x={x - 3} y={y + 10} width="6" height="16" rx="3" fill="#8A5A2F" /><circle cx={x} cy={y} r="17" fill={i % 2 ? "#5DB027" : "#7BC91E"} /></g>)}
    </svg>
  );
}
