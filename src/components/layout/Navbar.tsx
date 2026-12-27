import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowRight, ChevronDown, Phone, Mail, MapPin } from "lucide-react";
import { Logo } from "@/components/decor/Logo";
import { Icon, type IconName } from "@/components/ui/Icon";
import { NAV_MENU, NAV_ANCHORS, sekciaZapnuta, uvodZapnuta, type NavEntry, type NavLeaf } from "@/data/content";
import { useContent } from "@/cms/store";
import { useScrolled, useScrollSpy } from "@/hooks/useUi";
import { cn, getClinicStatus, nextOpenLabel, type ClinicStatus } from "@/lib/utils";

/**
 * Odkaz na kotvu úvodnej stránky.
 *
 * Na úvode ostáva obyčajné `<a href="#…">` — prehliadač si plynulé rolovanie
 * odrolujeme sám. Mimo úvodu to MUSÍ byť router `<Link to="/#…">`: obyčajné
 * `<a href="/#…">` by znovu natiahlo celý dokument a prehliadač by potom
 * animovane odroloval zhora nadol. Cez router sa iba prepne routa a SiteShell
 * skočí rovno na sekciu.
 */
function AnchorLink({
  isHome,
  href,
  className,
  onClick,
  children,
}: {
  isHome: boolean;
  href: string;
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return isHome ? (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  ) : (
    <Link to={`/${href}`} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

export function Navbar({ notices }: { notices?: React.ReactNode }) {
  const content = useContent();
  const { clinic, hours, vacation } = content;
  const location = useLocation();
  const isHome = location.pathname === "/";
  const scrolled = useScrolled(90);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number>();

  /* Po odrolovaní (a pri otvorenom mobilnom menu) sa hlavička zloží do
     jedného riadku. Výšku rozloženej hlavičky pozná aj CSS (`--lista`). */
  const zlozena = scrolled || mobileOpen;

  // Živý stav ambulancie do horného pásu.
  const [stav, setStav] = useState<ClinicStatus>("closed");
  useEffect(() => {
    const tik = () => setStav(getClinicStatus(hours, vacation).status);
    tik();
    const id = window.setInterval(tik, 60_000);
    return () => window.clearInterval(id);
  }, [hours, vacation]);

  /*
   * Menu je statická konštanta, ale niektoré sekcie sa dajú v administrácii
   * vypnúť. Filtrovanie preto beží tu, nie v dátach — inak by odkaz viedol
   * na stránku, ktorá o sebe povie, že neexistuje.
   */
  const menu = useMemo(
    () =>
      NAV_MENU.map((e) =>
        e.kind === "group"
          ? { ...e, items: e.items.filter((l) => sekciaZapnuta(content, l.sekcia) && uvodZapnuta(content, l.uvod)) }
          : e,
      )
        .filter((e) => e.kind !== "link" || uvodZapnuta(content, e.uvod))
        .filter((e) => e.kind !== "group" || e.items.length > 0),
    [content],
  );

  const anchorIds = NAV_ANCHORS.map((a) => a.href.slice(1));
  const activeAnchor = useScrollSpy(isHome ? anchorIds : []);

  const isLeafActive = (leaf: NavLeaf) =>
    leaf.to
      ? location.pathname === leaf.to
      : isHome && !!leaf.href && activeAnchor === leaf.href.slice(1);

  const isEntryActive = (e: NavEntry) =>
    e.kind === "group"
      ? e.items.some(isLeafActive)
      : e.to
        ? location.pathname === e.to
        : isHome && !!e.href && activeAnchor === e.href.slice(1);

  useEffect(() => {
    setMobileOpen(false);
    setOpenGroup(null);
    setMobileGroup(null);
  }, [location]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  // Zavretie panela klikom mimo lišty alebo klávesom Escape.
  useEffect(() => {
    if (!openGroup) return;
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenGroup(null);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenGroup(null); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openGroup]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  // Krátke oneskorenie pri odchode myši, nech panel „neutečie“ cestou k nemu.
  const hoverOpen = (label: string) => {
    window.clearTimeout(closeTimer.current);
    setOpenGroup(label);
  };
  const hoverClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenGroup(null), 140);
  };

  const telefon = `tel:${clinic.phone.replace(/\s/g, "")}`;
  const vPase = "inline-flex items-center gap-2 hover:underline underline-offset-4 decoration-2";
  const objednat = "inline-flex items-center justify-center rounded-full bg-[#FFC93C] hover:bg-[#FFD869] text-ink font-bold whitespace-nowrap transition-colors";
  const polozka = (active: boolean) =>
    cn("relative inline-flex items-center gap-1 px-3 xl:px-4 py-2 font-heading font-extrabold text-[16px] xl:text-[17px] whitespace-nowrap transition-colors duration-200", active ? "text-[#24500B]" : "text-ink hover:text-[#38700F]");
  const ciara = <motion.span layoutId="nav-ciara" className="absolute inset-x-3 xl:inset-x-4 bottom-0.5 h-[3px] rounded-full bg-[#E2542B]" transition={{ type: "spring", stiffness: 380, damping: 32 }} />;

  return (
    <nav aria-label="Hlavná ponuka" className="relative">
      {/* Oznamy sú úplne hore, hlavička je pod nimi. */}
      <div className="relative z-0 pointer-events-auto">{notices}</div>

      <div ref={navRef} className="relative z-20 pointer-events-auto">
        {/* ── Pás s kontaktom ── */}
        <div className={cn("hlavicka-zlozi bg-[#24500B] text-white", zlozena && "je-zlozena")}>
          <div className="min-h-0 overflow-hidden">
            <div className="mx-auto max-w-[1320px] h-[50px] px-4 sm:px-6 flex items-center justify-between sm:justify-center gap-5 lg:gap-8 text-[15px] font-semibold whitespace-nowrap">
              <span className="hidden lg:inline-flex items-center gap-2.5">
                <span aria-hidden className={cn("w-2.5 h-2.5 rounded-full", stav === "open" ? "bg-[#A9DD3B]" : "bg-[#FF9457]")} />
                {stav === "open" ? "Teraz máme otvorené" : nextOpenLabel(hours, vacation)}
              </span>
              <a href={telefon} className={vPase}><Phone size={16} aria-hidden /> {clinic.phone}</a>
              <a href={`mailto:${clinic.email}`} className={cn(vPase, "hidden sm:inline-flex")}><Mail size={16} aria-hidden /> {clinic.email}</a>
              <AnchorLink isHome={isHome} href="#kontakt" className={cn(vPase, "hidden xl:inline-flex")}><MapPin size={16} aria-hidden /> {clinic.address1}</AnchorLink>
              <a href={clinic.bookingUrl} target="_blank" rel="noopener noreferrer" className={cn(objednat, "h-[36px] px-5 text-[15px]")}>Objednať sa</a>
            </div>
          </div>
        </div>

        {/* ── Biela plocha: logo, meno a ponuka. Spodok je oblúk, najhrubší v strede. ── */}
        <div className="relative z-10 flow-root bg-white">
          <div className={cn("hlavicka-zlozi", zlozena && "je-zlozena")}>
            <div className="min-h-0 overflow-hidden">
              <Link to="/" className="group mx-auto flex w-fit flex-col items-center px-4 whitespace-nowrap pt-2.5 lg:pt-3 text-center">
                <Logo className="h-[50px] lg:h-[62px] w-auto transition-transform duration-500 ease-spring group-hover:-rotate-6 group-hover:scale-105" />
                <span className="mt-1 font-heading font-black text-ink text-[19px] lg:text-[23px] leading-tight tracking-[-0.015em]">{clinic.doctor}</span>
                <span className="text-ink-light text-[clamp(12px,3.4vw,13.5px)] lg:text-[14.5px] leading-snug">{clinic.tagline}</span>
              </Link>
            </div>
          </div>

          {/* Mobil: tlačidlo menu, po zložení aj logo s menom a telefón */}
          <div className={cn("lg:hidden", zlozena ? "relative h-[56px]" : "h-0")}>
            {zlozena && (
              <>
                <a href={telefon} aria-label={`Zavolať na ${clinic.phone}`} className="absolute left-3 top-1/2 -translate-y-1/2 grid place-items-center w-12 h-12 text-[#24500B]"><Phone size={23} aria-hidden /></a>
                <Link to="/" className="absolute inset-x-16 inset-y-0 flex items-center justify-center gap-2.5 min-w-0">
                  <Logo className="h-[34px] w-auto flex-shrink-0" />
                  <span className="font-heading font-black text-ink text-[16px] sm:text-[18px] tracking-[-0.01em] truncate">{clinic.doctor}</span>
                </Link>
              </>
            )}
            <button
              className={cn("absolute right-3 grid place-items-center w-12 h-12 text-[#24500B]", zlozena ? "top-1/2 -translate-y-1/2" : "top-3")}
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Zatvoriť menu" : "Otvoriť menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={28} strokeWidth={2.4} aria-hidden /> : <Menu size={28} strokeWidth={2.4} aria-hidden />}
            </button>
          </div>

          {/* Počítač: ponuka v strede */}
          <div className={cn("hidden lg:flex items-center justify-center transition-[height,margin] duration-300", zlozena ? "h-[54px] -mb-1" : "h-[46px] mt-0.5 -mb-9")}>
            {zlozena && (
              <Link to="/" aria-label={`${clinic.doctor} – úvod`} className="mr-4 xl:mr-6 transition-transform duration-300 hover:scale-105"><Logo className="h-[40px] w-auto" /></Link>
            )}
            {menu.map((entry) => {
              const active = isEntryActive(entry);
              if (entry.kind === "link") {
                const inner = <>{entry.label}{active && ciara}</>;
                return entry.to ? (
                  <Link key={entry.label} to={entry.to} className={polozka(active)}>{inner}</Link>
                ) : (
                  <AnchorLink key={entry.label} isHome={isHome} href={entry.href!} className={polozka(active)}>{inner}</AnchorLink>
                );
              }
              const open = openGroup === entry.label;
              return (
                <div key={entry.label} className="relative" onMouseEnter={() => hoverOpen(entry.label)} onMouseLeave={hoverClose}>
                  <button onClick={() => setOpenGroup(open ? null : entry.label)} aria-expanded={open} aria-haspopup="true" className={polozka(active || open)}>
                    {entry.label}
                    <ChevronDown size={16} strokeWidth={2.6} aria-hidden className={cn("transition-transform duration-200", open && "rotate-180")} />
                    {active && ciara}
                  </button>
                  <AnimatePresence>
                    {open && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        /* Vycentrovanie musí ísť cez motion `x`, nie cez triedu
                           -translate-x-1/2 — framer prepisuje celý transform. */
                        style={{ x: "-50%" }}
                        className="absolute left-1/2 top-full pt-2 w-[300px]"
                      >
                        <div className="rounded-[1.5rem] bg-white p-2.5 shadow-[0_18px_44px_rgba(20,40,5,0.22)]">
                          {entry.items.map((leaf) => {
                            const body = (
                              <>
                                <span className="block font-heading font-extrabold text-[16.5px] leading-tight text-ink">{leaf.label}</span>
                                <span className="block text-[13.5px] text-ink-light leading-snug mt-0.5">{leaf.desc}</span>
                              </>
                            );
                            const cls = cn("block rounded-2xl px-4 py-2.5 transition-colors duration-150", isLeafActive(leaf) ? "bg-[#E3F3C4]" : "hover:bg-[#FFF1CC]");
                            return leaf.to ? (
                              <Link key={leaf.label} to={leaf.to} className={cls}>{body}</Link>
                            ) : (
                              <AnchorLink key={leaf.label} isHome={isHome} href={leaf.href!} className={cls} onClick={() => setOpenGroup(null)}>{body}</AnchorLink>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
            {zlozena && (
              <>
                <a href={telefon} className="ml-3 xl:ml-6 inline-flex items-center gap-2 font-bold text-[16px] text-ink whitespace-nowrap hover:underline underline-offset-4 decoration-2"><Phone size={17} aria-hidden /> {clinic.phone}</a>
                <a href={clinic.bookingUrl} target="_blank" rel="noopener noreferrer" className={cn(objednat, "ml-4 xl:ml-6 h-[40px] px-5 text-[15.5px]")}>Objednať sa</a>
              </>
            )}
          </div>
        </div>
        <svg
          aria-hidden
          viewBox="0 0 1440 64"
          preserveAspectRatio="none"
          className={cn("relative -mt-px block w-full overflow-visible pointer-events-none transition-[height] duration-300", zlozena ? "h-[12px]" : "h-[26px] lg:h-[64px]")}
        >
          <path fill="rgba(20,40,5,0.16)" d="M0 0V5Q720 133 1440 5V0Z" />
          <path fill="#fff" d="M0 0Q720 128 1440 0Z" />
        </svg>
      </div>

      {/* Mobilné menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setMobileOpen(false)}
            aria-hidden
            /* -z-10 drží stmavenie pod hlavičkou aj pod oznamovacími pásmi,
               ale stále nad obsahom stránky (celá hlavička je vlastná vrstva). */
            className="pointer-events-auto lg:hidden fixed inset-0 -z-10 bg-ink/40 backdrop-blur-[2px]"
          />
        )}
        {mobileOpen && (
          <motion.div
            key="drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto lg:hidden overflow-hidden relative z-10 mx-3 mt-1 rounded-[1.75rem] bg-white shadow-hover"
          >
            <div
              className="p-4 space-y-1.5 overflow-y-auto no-scrollbar"
              style={{ maxHeight: "calc(100dvh - 84px - var(--banner-h, 0px))" }}
            >
              <div className="flex gap-2 mb-3">
                <a
                  href={clinic.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn flex-1 py-3.5 text-[16px] text-ink bg-[#FFC93C]"
                >
                  Objednať sa <ArrowRight size={16} />
                </a>
                <a
                  href={`tel:${clinic.phone.replace(/\s/g, "")}`}
                  aria-label={`Zavolať na ${clinic.phone}`}
                  className="btn btn-ghost w-14 py-3.5"
                >
                  <Phone size={17} />
                </a>
                <a
                  href={`mailto:${clinic.email}`}
                  aria-label={`Napísať na ${clinic.email}`}
                  className="btn btn-ghost w-14 py-3.5"
                >
                  <Mail size={17} />
                </a>
              </div>

              {menu.map((entry, i) => {
                const active = isEntryActive(entry);

                if (entry.kind === "link") {
                  const cls = cn(
                    "flex items-center justify-between py-3 px-4 rounded-2xl text-[15px] font-semibold transition-colors",
                    active ? "text-brand-800 bg-brand-50" : "text-ink-light hover:bg-brand-50/60",
                  );
                  const dot = active ? <span className="w-2 h-2 rounded-full bg-brand-500" /> : null;
                  return (
                    <motion.div
                      key={entry.label}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      {entry.to ? (
                        <Link to={entry.to} className={cls}>{entry.label}{dot}</Link>
                      ) : (
                        <AnchorLink
                          isHome={isHome}
                          href={entry.href!}
                          className={cls}
                          onClick={() => setMobileOpen(false)}
                        >
                          {entry.label}{dot}
                        </AnchorLink>
                      )}
                    </motion.div>
                  );
                }

                const expanded = mobileGroup === entry.label;
                return (
                  <motion.div
                    key={entry.label}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={cn(
                      "rounded-2xl overflow-hidden transition-colors",
                      expanded ? "bg-brand-50/60" : "",
                    )}
                  >
                    <button
                      onClick={() => setMobileGroup(expanded ? null : entry.label)}
                      aria-expanded={expanded}
                      className={cn(
                        "w-full flex items-center justify-between py-3 px-4 text-[15px] font-semibold transition-colors",
                        active ? "text-brand-800" : "text-ink-light",
                      )}
                    >
                      {entry.label}
                      <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.22 }}>
                        <ChevronDown size={16} />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {expanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-2 pb-2 space-y-1">
                            {entry.items.map((leaf) => {
                              const leafActive = isLeafActive(leaf);
                              const body = (
                                <>
                                  <span
                                    className={cn(
                                      "grid place-items-center w-8 h-8 rounded-lg flex-shrink-0",
                                      leafActive ? "bg-brand-500 text-white" : "bg-white text-brand-700",
                                    )}
                                  >
                                    <Icon name={leaf.icon as IconName} size={15} strokeWidth={2.1} />
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block text-[14px] font-semibold text-ink leading-tight">
                                      {leaf.label}
                                    </span>
                                    <span className="block text-[11.5px] text-ink-muted leading-snug">
                                      {leaf.desc}
                                    </span>
                                  </span>
                                </>
                              );
                              const cls = "flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-white transition-colors";
                              return leaf.to ? (
                                <Link key={leaf.label} to={leaf.to} className={cls}>{body}</Link>
                              ) : (
                                <AnchorLink
                                  key={leaf.label}
                                  isHome={isHome}
                                  href={leaf.href!}
                                  className={cls}
                                  onClick={() => setMobileOpen(false)}
                                >
                                  {body}
                                </AnchorLink>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
