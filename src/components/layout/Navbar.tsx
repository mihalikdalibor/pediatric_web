import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowRight, ChevronDown, Phone, Mail, HeartPulse } from "lucide-react";
import { QuickContact } from "./QuickContact";
import { Icon, type IconName } from "@/components/ui/Icon";
import { NAV_MENU, NAV_ANCHORS, sekciaZapnuta, uvodZapnuta, type NavEntry, type NavLeaf } from "@/data/content";
import { useContent } from "@/cms/store";
import { useScrolled, useScrollSpy, useScrollProgress } from "@/hooks/useUi";
import { cn } from "@/lib/utils";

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
  const { clinic } = content;
  const location = useLocation();
  const isHome = location.pathname === "/";
  const scrolled = useScrolled(20);
  const progress = useScrollProgress();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number>();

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

  return (
    <motion.nav
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      {/* Oznamy sú úplne hore, dve časti lišty plávajú pod nimi. */}
      <div className="relative z-0 pointer-events-auto">{notices}</div>

      {/* Lišta má dve časti: vľavo bublina s menom, vpravo ponuka.
          Medzi nimi je voľno, cez ktoré vidno stránku — preto hlavička
          neprijíma kliknutia, iba jej časti (`pointer-events-auto`).
          `z-20` drží rozbalené panely nad oznamami aj nad mobilným menu. */}
      <div
        ref={navRef}
        className={cn(
          "relative z-20 mx-auto w-full max-w-[1400px] px-3 sm:px-5 lg:px-8 flex items-center justify-between gap-3",
          "transition-[padding] duration-500",
          scrolled ? "pt-2" : "pt-3",
        )}
      >
        {/* Bublina s menom */}
        <Link
          to="/"
          className={cn(
            "pointer-events-auto group relative flex items-center gap-2.5 min-w-0 lg:flex-shrink-0 rounded-full bg-[#24500B] ring-[3px] ring-white pl-1.5 pr-5 xl:pr-7",
            "shadow-[0_10px_30px_rgba(20,40,5,0.22)] transition-[height] duration-500",
            scrolled ? "h-[54px]" : "h-[60px]",
          )}
        >
          <span className="grid place-items-center flex-shrink-0 h-[calc(100%-10px)] aspect-square rounded-full bg-[#FFC93C] transition-transform duration-500 ease-spring group-hover:scale-110 group-hover:-rotate-12">
            <HeartPulse size={26} strokeWidth={2.3} className="text-[#24500B]" aria-hidden />
          </span>
          <span className="leading-tight min-w-0">
            <span className="block font-heading font-extrabold text-white text-[14px] sm:text-[16px] tracking-tight truncate">
              {clinic.doctor}
            </span>
            <span className="block lg:hidden xl:block text-[10.5px] sm:text-[11.5px] text-white/85 font-medium truncate">
              {clinic.tagline}
            </span>
          </span>
        </Link>

        {/* Ponuka */}
        <div
          className={cn(
            "pointer-events-auto relative flex-shrink-0 flex items-center gap-0 xl:gap-3 rounded-full bg-white pl-1.5 xl:pl-3 pr-1.5",
            "shadow-[0_10px_30px_rgba(20,40,5,0.16)] transition-[height] duration-500",
            scrolled ? "h-[54px]" : "h-[60px]",
          )}
        >
        {/* Desktop menu */}
        <div className="hidden lg:flex items-center gap-0.5 xl:gap-1">
          {menu.map((entry) => {
            const active = isEntryActive(entry);

            if (entry.kind === "link") {
              const cls = cn(
                "relative px-2.5 xl:px-3.5 py-2 rounded-full text-[14px] xl:text-[14.5px] font-semibold transition-colors duration-200",
                active ? "text-brand-800" : "text-ink hover:text-brand-700",
              );
              const inner = (
                <>
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-brand-100/80 ring-1 ring-brand-200"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{entry.label}</span>
                </>
              );
              return entry.to ? (
                <Link key={entry.label} to={entry.to} className={cls}>{inner}</Link>
              ) : (
                <AnchorLink key={entry.label} isHome={isHome} href={entry.href!} className={cls}>
                  {inner}
                </AnchorLink>
              );
            }

            const open = openGroup === entry.label;
            return (
              <div
                key={entry.label}
                className="relative"
                onMouseEnter={() => hoverOpen(entry.label)}
                onMouseLeave={hoverClose}
              >
                <button
                  onClick={() => setOpenGroup(open ? null : entry.label)}
                  aria-expanded={open}
                  aria-haspopup="true"
                  className={cn(
                    "relative inline-flex items-center gap-1 px-2.5 xl:px-3.5 py-2 rounded-full text-[14px] xl:text-[14.5px] font-semibold transition-colors duration-200",
                    active || open ? "text-brand-800" : "text-ink hover:text-brand-700",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-brand-100/80 ring-1 ring-brand-200"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{entry.label}</span>
                  <motion.span className="relative" animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.22 }}>
                    <ChevronDown size={14} />
                  </motion.span>
                </button>

                <AnimatePresence>
                  {open && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      /* Vycentrovanie musí ísť cez motion `x`, nie cez triedu
                         -translate-x-1/2 — framer prepisuje celý transform. */
                      style={{ x: "-50%" }}
                      className="absolute left-1/2 top-full pt-3 w-[330px]"
                    >
                      <div className="relative rounded-3xl bg-white border border-line shadow-hover overflow-hidden p-2">
                        {/* šípka smerom k tlačidlu */}
                        <span
                          aria-hidden
                          className="absolute left-1/2 -top-[7px] -translate-x-1/2 w-3.5 h-3.5 rotate-45 bg-white border-l border-t border-line"
                        />
                        <div className="relative">
                          {entry.items.map((leaf) => {
                            const leafActive = isLeafActive(leaf);
                            const body = (
                              <>
                                <span
                                  className={cn(
                                    "grid place-items-center w-9 h-9 rounded-xl flex-shrink-0 transition-colors duration-300",
                                    leafActive
                                      ? "bg-brand-500 text-white"
                                      : "bg-brand-50 text-brand-700 group-hover/item:bg-brand-100",
                                  )}
                                >
                                  <Icon name={leaf.icon as IconName} size={16} strokeWidth={2.1} />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block text-[13.5px] font-bold text-ink leading-tight">
                                    {leaf.label}
                                  </span>
                                  <span className="block text-[11.5px] text-ink-muted leading-snug mt-0.5">
                                    {leaf.desc}
                                  </span>
                                </span>
                                <ArrowRight
                                  size={14}
                                  className="flex-shrink-0 text-brand-600 opacity-0 -translate-x-1 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-all duration-300"
                                />
                              </>
                            );
                            const cls = cn(
                              "group/item flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-colors duration-200",
                              leafActive ? "bg-brand-50" : "hover:bg-brand-50/70",
                            );
                            return leaf.to ? (
                              <Link key={leaf.label} to={leaf.to} className={cls}>{body}</Link>
                            ) : (
                              <AnchorLink
                                key={leaf.label}
                                isHome={isHome}
                                href={leaf.href!}
                                className={cls}
                                onClick={() => setOpenGroup(null)}
                              >
                                {body}
                              </AnchorLink>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Akcie */}
        <div className="flex items-center gap-0 sm:gap-2">
          {/* Bublina s číslom, e-mailom a stavom ambulancie. Nahradila
              samotný `tel:` odkaz — ten na počítači aj tak nič neurobil. */}
          <QuickContact isHome={isHome} />
          <a
            href={clinic.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn px-5 xl:px-6 h-[46px] text-[14.5px] text-white bg-[#C2410C] hover:bg-[#A8370A] hidden sm:inline-flex"
          >
            Objednať sa <ArrowRight size={15} />
          </a>
          <button
            className="lg:hidden w-12 h-12 rounded-full flex items-center justify-center text-ink-light hover:text-brand-700 hover:bg-brand-50 transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Zatvoriť menu" : "Otvoriť menu"}
            aria-expanded={mobileOpen}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileOpen ? "x" : "menu"}
                initial={{ rotate: -90, opacity: 0, scale: 0.7 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.18 }}
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>

        {/* Ukazovateľ scrollu — tenká linka na spodku ponuky. Orezáva ju
            vlastný obal, aby rozbalené panely mohli z ponuky vyčnievať. */}
        <span aria-hidden className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
          <span
            className="absolute bottom-0 left-0 h-[3px] w-full bg-gradient-to-r from-[#66C41C] via-[#FFC93C] to-[#FF8A4C] origin-left"
            style={{ transform: `scaleX(${progress})`, transition: "transform 80ms linear" }}
          />
        </span>
        </div>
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
            className="pointer-events-auto lg:hidden overflow-hidden mx-3 mt-2 rounded-[1.75rem] bg-white shadow-hover"
          >
            <div
              className="p-4 space-y-1.5 overflow-y-auto no-scrollbar"
              style={{ maxHeight: "calc(100dvh - 96px - var(--banner-h, 0px))" }}
            >
              <div className="flex gap-2 mb-3">
                <a
                  href={clinic.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-coral flex-1 py-3.5 text-sm"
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
                {/* Na mobile sa bublina rýchleho kontaktu nezobrazuje — ťuknutie
                    na číslo tam rovno volá, takže by bola len prekážkou navyše.
                    E-mail však musí zostať dostupný, keď zmizol horný pruh. */}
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
    </motion.nav>
  );
}
