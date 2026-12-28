import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { NoticeBanner } from "./NoticeBanner";
import { EditToolbar, EditEscapeHint } from "./EditToolbar";
import { CookieBanner } from "./CookieBanner";
import { useContent } from "@/cms/store";
import { DAY_ORDER, DAY_TO_JS } from "@/data/content";

const DAY_SCHEMA = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Structured data (JSON-LD) pre vyhľadávače — generované z CMS obsahu. */
function useJsonLd() {
  const { clinic, hours } = useContent();
  useEffect(() => {
    const spec = DAY_ORDER.filter((d) => hours[d]?.open).flatMap((d) => {
      const row = hours[d];
      const day = DAY_SCHEMA[DAY_TO_JS[d]];
      const out: object[] = [];
      if (row.mFrom && row.mTo) out.push({ "@type": "OpeningHoursSpecification", dayOfWeek: day, opens: row.mFrom, closes: row.mTo });
      if (row.aFrom && row.aTo) out.push({ "@type": "OpeningHoursSpecification", dayOfWeek: day, opens: row.aFrom, closes: row.aTo });
      return out;
    });
    const data = {
      "@context": "https://schema.org",
      "@type": "MedicalClinic",
      name: `${clinic.doctor} – ${clinic.tagline}`,
      medicalSpecialty: "Pediatric",
      telephone: clinic.phone.replace(/\s/g, ""),
      email: clinic.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: clinic.address1,
        addressLocality: clinic.city,
        postalCode: clinic.address2.split(" ").slice(0, 2).join(" "),
        addressCountry: "SK",
      },
      openingHoursSpecification: spec,
    };
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.text = JSON.stringify(data);
    document.head.appendChild(el);
    return () => { el.remove(); };
  }, [clinic, hours]);
}

/**
 * Kam presne doskrolovať pri kotve.
 *
 * MUSÍ sedieť so `scroll-margin-top` v index.css. Na úvodnej stránke rieši
 * skok prehliadač sám cez `scroll-margin-top`, mimo nej ho počíta JavaScript
 * nižšie — keby si tie dve čísla nesedeli, tá istá kotva by skončila inde
 * podľa toho, odkiaľ človek prišiel.
 */
const ANCHOR_OFFSET = 84; // zložená hlavička a malá medzera

/**
 * Sleduje výšku stohu oznamovacích pásov a vystaví ju ako CSS premennú
 * `--banner-h`. Odsadenie obsahu aj kotvy sa tak prispôsobia tomu, koľko
 * pásov je práve zapnutých v CMS.
 */
function useBannerHeight() {
  const ref = useRef<HTMLDivElement>(null);
  const [h, setH] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      const next = el.offsetHeight;
      setH(next);
      document.documentElement.style.setProperty("--banner-h", `${next}px`);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => {
      ro.disconnect();
      document.documentElement.style.setProperty("--banner-h", "0px");
    };
  }, []);

  return { ref, h };
}

/** Spoločný rámec stránky: fixná lišta s oznamami, pätička, návrat hore. */
export function SiteShell({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const [showTop, setShowTop] = useState(false);
  const { ref: bannerRef, h: bannerH } = useBannerHeight();
  const prevPath = useRef(pathname);
  /** Kedy človek prišiel na túto stránku — kým sa ešte skladá, skáčeme, nerolujeme. */
  const prichod = useRef(performance.now());
  useJsonLd();

  useEffect(() => {
    // Prvé vykreslenie = niekto prišiel priamo na odkaz s kotvou (napr.
    // preposlaný „…/#hodiny“). Aj vtedy chceme byť rovno pri sekcii.
    if (prevPath.current !== pathname) prichod.current = performance.now();
    prevPath.current = pathname;
    const fromAnotherPage = performance.now() - prichod.current < 2500;

    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      return;
    }

    // Kotva v rámci úvodnej stránky sa doroluje. Ak však návštevník príde
    // z inej stránky (napr. Poradenstvo → Hodiny), preskočí rovno na sekciu —
    // rolovať cez celý web zhora nadol nedáva zmysel.
    const behavior: ScrollBehavior = fromAnotherPage
      ? ("instant" as ScrollBehavior)
      : "smooth";
    const id = hash.slice(1);

    let tries = 0;
    let raf = 0;
    const jump = () => {
      const el = document.getElementById(id);
      if (!el) {
        // Sekcia sa po prepnutí routy nemusí stihnúť vykresliť hneď.
        if (tries++ < 12) raf = requestAnimationFrame(jump);
        return;
      }
      /*
       * Sekcie majú hore veľké odsadenie (py-24), takže po doskrolovaní
       * ostával nad nadpisom pás prázdna. Zájdeme preto o 8 % výšky okna
       * nižšie — odsadenie sa schová za lištu a text začína hneď pod ňou.
       *
       * Netýka sa to kotiev typu `data-kotva` (formulár): tie mieria na
       * kartu bez vlastného odsadenia a schovali by sa pod lištu.
       */
      const jeSekcia = el.tagName === "SECTION" && !el.hasAttribute("data-kotva");
      const offset =
        ANCHOR_OFFSET + bannerH - (jeSekcia ? window.innerHeight * 0.08 : 0);

      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior });
      // Pri okamžitom skoku ešte raz dorovnáme — dolayoutovanie (fonty,
      // ilustrácie) môže cieľ o pár pixelov posunúť.
      if (behavior !== "smooth" && tries++ < 4) raf = requestAnimationFrame(jump);
    };
    raf = requestAnimationFrame(jump);

    // Obsah zo servera a obrázky dorazia o chvíľu neskôr a stránku nad cieľom
    // predĺžia. Preto cieľ ešte dorovnáme — ale len kým človek sám neroluje.
    const casovace: number[] = [];
    const stop = () => casovace.forEach((t) => window.clearTimeout(t));
    if (behavior !== "smooth") {
      for (const ms of [250, 700, 1500]) casovace.push(window.setTimeout(jump, ms));
      for (const u of ["wheel", "touchstart", "keydown", "mousedown"]) window.addEventListener(u, stop, { passive: true, once: true });
    }
    return () => {
      cancelAnimationFrame(raf);
      stop();
      for (const u of ["wheel", "touchstart", "keydown", "mousedown"]) window.removeEventListener(u, stop);
    };
  }, [pathname, hash, bannerH]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <a
        href="#obsah"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-white focus:text-brand-700 focus:shadow-hover focus:text-sm focus:font-bold"
      >
        Preskočiť na obsah
      </a>

      {/* Pásy sú súčasťou fixnej hlavičky, takže zostávajú svietiť aj pri rolovaní.
          Navbar ich vykreslí nad lištu. */}
      <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
        <Navbar
          notices={
            <div ref={bannerRef}>
              <NoticeBanner />
            </div>
          }
        />
      </header>

      <main id="obsah" className="[overflow-x:clip]" style={{ paddingTop: `calc(var(--lista) + var(--banner-h, 0px))` }}>
        {children}
      </main>

      <Footer />

      {/* Nástroje pre prihláseného správcu — návštevník ich nikdy neuvidí. */}
      <EditToolbar />
      <EditEscapeHint />
      <CookieBanner />

      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6, y: 12 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Späť hore"
            className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full flex items-center justify-center text-white shadow-brand"
            style={{ background: "linear-gradient(135deg, #7BC91E, #66C41C)" }}
          >
            <ArrowUp size={20} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
