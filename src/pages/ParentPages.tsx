import { Link } from "react-router-dom";
import { ArrowRight, Check, Phone } from "lucide-react";
import fonendoskop from "@/assets/kufrik/fonendoskop.webp";
import injekcia from "@/assets/kufrik/injekcia.webp";
import poradna from "@/assets/kufrik/poradna.webp";
import potvrdenie from "@/assets/kufrik/potvrdenie.webp";
import recept from "@/assets/kufrik/recept.webp";
import teplomer from "@/assets/kufrik/teplomer.webp";
import kalendar from "@/assets/predmety/kalendar.webp";
import kniha from "@/assets/predmety/kniha.webp";
import kufrik from "@/assets/predmety/kufrik.webp";
import stit from "@/assets/predmety/stit.webp";
import telefon from "@/assets/predmety/telefon.webp";
import { PageHero } from "@/components/layout/PageHero";
import { HelpStrip } from "@/components/layout/HelpStrip";
import { Obluk } from "@/components/decor/Obluk";
import { Bublina } from "@/components/ui/Bublina";
import { Reveal } from "@/components/ui/Reveal";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useContent } from "@/cms/store";
import { DAY_ORDER, sekciaZapnuta } from "@/data/content";
import { usePageTitle } from "@/hooks/useUi";
import { formatTime } from "@/lib/utils";
import type { Article } from "@/cms/types";

const FARBY = ["#A9DD3B", "#FFC93C", "#8FD8EF", "#FF9DB0", "#FF9457", "#FFF1CC"];
const NADPIS = "font-heading font-black text-[clamp(2.2rem,5.6vw,4.4rem)] leading-[1.02] tracking-[-0.025em] text-balance";

/** 3D predmet k ikone zvolenej v administrácii. Ikona bez predmetu sa ukáže ako obyčajná. */
const PREDMET: Record<string, string> = {
  baby: fonendoskop, stethoscope: fonendoskop, syringe: injekcia, activity: teplomer, messageHeart: poradna,
  clipboardCheck: potvrdenie, fileText: recept, calendarCheck: kalendar, phone: telefon, shieldCheck: stit,
};

const DNI: Record<string, string> = { pondelok: "Pondelok", utorok: "Utorok", streda: "Streda", stvrtok: "Štvrtok", piatok: "Piatok", sobota: "Sobota", nedela: "Nedeľa" };

function Predmet({ ikona, className }: { ikona: string; className: string }) {
  return PREDMET[ikona]
    ? <img src={PREDMET[ikona]} alt="" loading="lazy" className={`object-contain ${className}`} style={{ filter: "drop-shadow(0 14px 12px rgba(20,35,5,.22))" }} />
    : <Icon name={ikona as IconName} size={96} strokeWidth={1.6} aria-hidden className="text-ink" />;
}

/** Text článku: odseky, a riadky začínajúce odrážkou ako zoznam s fajkami. */
function Telo({ text }: { text: string }) {
  return (
    <div className="space-y-3.5 text-ink text-[17px] leading-relaxed">
      {text.split(/\n{2,}/).map((o, i) => {
        const riadky = o.split("\n").filter(Boolean);
        return riadky.every((r) => /^\s*[•-]\s/.test(r)) ? (
          <ul key={i} className="space-y-2.5">
            {riadky.map((r) => (
              <li key={r} className="flex gap-3">
                <span className="grid place-items-center flex-shrink-0 mt-0.5 w-6 h-6 rounded-full bg-[#38700F] text-white"><Check size={15} strokeWidth={3} aria-hidden /></span>
                {r.replace(/^\s*[•-]\s*/, "").replace(/[,.]$/, "")}
              </li>
            ))}
          </ul>
        ) : <p key={i} className="whitespace-pre-line">{o}</p>;
      })}
    </div>
  );
}

/** Ďalší krok k článku — podľa ikony, ktorú článok má. */
function DalsiKrok({ ikona, prvaNavsteva }: { ikona: string; prvaNavsteva: boolean }) {
  const content = useContent();
  const { clinic } = content;
  const cls = "btn mt-6 px-7 py-4 text-[16px] text-white bg-[#24500B] hover:bg-[#38700F]";
  const sip = <ArrowRight size={17} aria-hidden />;
  if (ikona === "calendarCheck" || ikona === "messageHeart") return <a href={clinic.bookingUrl} target="_blank" rel="noopener noreferrer" className={cls}>Objednať sa {sip}</a>;
  if (ikona === "phone") return <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className={cls}><Phone size={16} aria-hidden /> {clinic.phone}</a>;
  if (ikona === "clipboardCheck" && prvaNavsteva && sekciaZapnuta(content, "prvaNavsteva")) return <Link to="/prva-navsteva" className={cls}>Ako prebieha prvá návšteva {sip}</Link>;
  if (ikona === "fileText") return <a href={`mailto:${clinic.email}`} className={cls}>Napísať o recept {sip}</a>;
  if (ikona === "shieldCheck" && sekciaZapnuta(content, "cennik")) return <Link to="/cennik" className={cls}>Pozrieť cenník {sip}</Link>;
  return null;
}

/** Články rovno otvorené: farebná plocha s predmetom a vedľa celý text. Strany sa striedajú. */
function Clanocky({ articles, od = 0, prvaNavsteva = false }: { articles: Article[]; /** Koľkým blokom na stránke sa začína — kvôli farbám a stranám. */ od?: number; prvaNavsteva?: boolean }) {
  return (
    <div className="space-y-7 lg:space-y-10">
      {articles.map((a, x) => {
        const i = x + od;
        return (
        <Reveal key={a.id} direction="up" amount={0.12}>
          <article className={`grid rounded-[2.5rem] lg:rounded-[3.5rem] overflow-hidden bg-white ${i % 2 ? "lg:grid-cols-[1fr_380px]" : "lg:grid-cols-[380px_1fr]"}`}>
            <div className={`grid place-items-center py-8 lg:py-10 ${i % 2 ? "lg:order-2" : ""}`} style={{ background: FARBY[i % FARBY.length] }}>
              <Predmet ikona={a.icon} className="h-[150px] lg:h-[230px] w-auto" />
            </div>
            <div className="px-6 py-8 sm:px-10 lg:px-14 lg:py-14 self-center">
              <h2 className="font-heading font-extrabold text-ink text-[clamp(1.6rem,3vw,2.4rem)] leading-[1.1] tracking-[-0.015em] text-balance mb-4">{a.title}</h2>
              <Telo text={a.body} />
              <DalsiKrok ikona={a.icon} prvaNavsteva={prvaNavsteva} />
            </div>
          </article>
        </Reveal>
        );
      })}
    </div>
  );
}

/** Témy poradne: žltá plocha s krátkymi textami. */
function Temy({ nadpis, temy }: { nadpis: string; temy: { title: string; text: string }[] }) {
  const plne = temy.filter((t) => t.title.trim() || t.text.trim());
  if (!plne.length) return null;
  return (
    <section className="relative z-[1] [overflow-x:clip] bg-[#FFC93C] py-14 lg:py-20">
      <Obluk position="top" color="#FFC93C" />
      <Obluk position="bottom" color="#FFC93C" />
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center"><h2 className={`${NADPIS} text-ink mb-9 lg:mb-12`}>{nadpis}</h2></Reveal>
        <ul className="flex flex-wrap justify-center gap-4 lg:gap-6">
          {plne.map((t, i) => (
            <li key={i} className="w-full md:w-[calc(50%-8px)] lg:w-[calc(33.333%-16px)]">
              <Reveal direction="up" delay={(i % 3) * 0.08} className="h-full">
                <div className="h-full rounded-[2.25rem] lg:rounded-[2.75rem] bg-white px-7 py-7 lg:px-9 lg:py-9 text-ink">
                  <h3 className="font-heading font-extrabold text-[1.45rem] lg:text-[1.65rem] leading-[1.12] tracking-[-0.015em] text-balance">{t.title}</h3>
                  <p className="mt-3 text-[16.5px] lg:text-[17px] leading-relaxed whitespace-pre-line">{t.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Dni, ktoré majú v ordinačných hodinách poznámku „Poradňa“. */
function KedyPoradna() {
  const { hours } = useContent();
  const dni = DAY_ORDER.filter((d) => hours[d]?.open && hours[d].aFrom && /porad/i.test(hours[d].note ?? ""));
  if (!dni.length) return null;
  return (
    <section className="relative z-[1] [overflow-x:clip] bg-[#0C4A60] py-14 lg:py-20">
      <Obluk position="top" color="#0C4A60" />
      <Obluk position="bottom" color="#0C4A60" />
      <div className="mx-auto w-full max-w-[1240px] px-5 lg:px-8">
        <Reveal className="text-center"><h2 className={`${NADPIS} text-white mb-10 lg:mb-12`}>Kedy je poradňa</h2></Reveal>
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-8 lg:gap-6">
          {dni.map((d, i) => (
            <li key={d} className="w-[calc(50%-8px)] sm:w-[200px] lg:w-[calc(20%-20px)]">
              <Bublina farba={FARBY[i % FARBY.length]} tvar={i} poradie={i}>
                <div className="grid place-items-center content-center text-center text-ink min-h-[150px] lg:min-h-[210px] px-3">
                  <span className="text-[17px] lg:text-[20px] font-semibold">{DNI[d]}</span>
                  <span className="font-heading font-black text-[1.35rem] sm:text-[1.5rem] lg:text-[1.75rem] tracking-[-0.02em] whitespace-nowrap tabular-nums">{formatTime(hours[d].aFrom)} – {formatTime(hours[d].aTo)}</span>
                </div>
              </Bublina>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Poradenstvo() {
  const { pages } = useContent();
  usePageTitle(pages.poradenstvo.title);
  const { articles } = pages.poradenstvo;
  const akutne = articles.filter((a) => a.icon === "alertTriangle");
  const bezne = articles.filter((a) => a.icon !== "alertTriangle");
  return (
    <>
      <PageHero eyebrow="Pre rodičov" eyebrowIcon="messageHeart" title={pages.poradenstvo.title} subtitle={pages.poradenstvo.intro} ton="ruzova" obrazok={poradna} />
      <section className="relative bg-cream pt-24 pb-24 lg:pt-28 lg:pb-32">
        <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8"><Clanocky articles={bezne.slice(0, 1)} /></div>
      </section>
      <Temy nadpis={pages.poradenstvo.temyNadpis} temy={pages.poradenstvo.temy} />
      {bezne.length > 1 && (
        <section className="relative bg-cream pt-24 pb-24 lg:pt-32 lg:pb-32">
          <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8"><Clanocky articles={bezne.slice(1)} od={3} /></div>
        </section>
      )}
      <KedyPoradna />
      {akutne.map((a) => (
        <section key={a.id} className="relative bg-cream pt-24 pb-10 lg:pt-32 lg:pb-14">
          <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8">
            <Reveal direction="up">
              <div className="grid lg:grid-cols-[1fr_auto] gap-8 lg:gap-14 items-center rounded-[2.5rem] lg:rounded-[3.5rem] bg-[#B42318] text-white px-7 py-10 sm:px-10 lg:px-14 lg:py-14">
                <div>
                  <h2 className="font-heading font-black text-white text-[clamp(1.9rem,4vw,3.2rem)] leading-[1.05] tracking-[-0.02em] text-balance">{a.title}</h2>
                  <div className="mt-4 space-y-3 text-[17.5px] leading-relaxed">{a.body.split(/\n{2,}/).map((o, i) => <p key={i} className="whitespace-pre-line">{o}</p>)}</div>
                </div>
                <div className="flex gap-4 sm:gap-5">
                  {[["155", "Záchranka"], ["112", "Tiesňová linka"]].map(([cislo, popis]) => (
                    <a key={cislo} href={`tel:${cislo}`} className="grid place-items-center content-center flex-1 lg:flex-none lg:w-[172px] aspect-square max-w-[172px] rounded-full bg-white text-[#8F1A10] transition-transform duration-300 hover:scale-105">
                      <span className="font-heading font-black text-[2.7rem] lg:text-[3.3rem] leading-none">{cislo}</span>
                      <span className="mt-1.5 text-[14px] lg:text-[15px] font-semibold">{popis}</span>
                    </a>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      ))}
      <div className="pt-10 bg-cream"><HelpStrip /></div>
    </>
  );
}

export function Navody() {
  const { pages } = useContent();
  usePageTitle(pages.navody.title);
  return (
    <>
      <PageHero eyebrow="Praktické rady" eyebrowIcon="info" title={pages.navody.title} subtitle={pages.navody.intro} ton="petrolej" obrazok={kniha} />
      <section className="relative bg-cream pt-24 pb-14 lg:pt-28 lg:pb-20">
        <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8"><Clanocky articles={pages.navody.articles} prvaNavsteva /></div>
      </section>
      <HelpStrip />
    </>
  );
}

export function Sluzby() {
  const content = useContent();
  const { pages } = content;
  usePageTitle(pages.sluzby.title);
  return (
    <>
      <PageHero eyebrow="Naša starostlivosť" eyebrowIcon="stethoscope" title={pages.sluzby.title} subtitle={pages.sluzby.intro} ton="modra" obrazok={kufrik} />
      <section className="relative bg-cream pt-24 pb-24 lg:pt-28 lg:pb-32">
        <ul className="mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-7">
          {pages.sluzby.items.map((item, i) => (
            <li key={item.title}>
              <Reveal direction="up" delay={(i % 3) * 0.08} className="h-full">
                <div className="group h-full rounded-[2.75rem] px-7 pt-5 pb-9 lg:px-9 text-ink" style={{ background: FARBY[i % FARBY.length] }}>
                  <div className="h-[170px] lg:h-[200px] flex items-center transition-transform duration-500 ease-spring group-hover:scale-110 group-hover:-rotate-6 origin-left">
                    <Predmet ikona={item.icon} className="h-full w-auto -ml-4" />
                  </div>
                  <h2 className="mt-2 font-heading font-extrabold text-[1.6rem] lg:text-[1.8rem] leading-[1.1] tracking-[-0.015em] text-balance">{item.title}</h2>
                  <p className="mt-3 text-[16.5px] leading-relaxed">{item.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {sekciaZapnuta(content, "cennik") && (
        <section className="relative z-[1] bg-[#24500B] text-white text-center py-14 lg:py-20">
          <Obluk position="top" color="#24500B" />
          <Obluk position="bottom" color="#24500B" />
          <Reveal className="mx-auto max-w-[900px] px-5">
            <h2 className={`${NADPIS} text-white`}>Čo sa u nás platí</h2>
            <p className="mt-4 text-[18px] leading-relaxed">Potvrdenia a vyšetrenia na žiadosť poisťovňa neplatí. Ceny nájdete v cenníku.</p>
            <Link to="/cennik" className="btn mt-7 px-8 py-4 text-[17px] text-ink bg-[#FFC93C] hover:bg-[#FFD869]">Pozrieť cenník <ArrowRight size={18} aria-hidden /></Link>
          </Reveal>
        </section>
      )}
      <div className="pt-20 bg-cream"><HelpStrip /></div>
    </>
  );
}
