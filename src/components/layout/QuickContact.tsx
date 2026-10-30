import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Phone, Mail, Copy, Check, ChevronDown, ArrowRight } from "lucide-react";
import { useContent } from "@/cms/store";
import { getClinicStatus, nextOpenLabel, type ClinicStatus } from "@/lib/utils";
import { cn } from "@/lib/utils";

/**
 * Rýchly kontakt — bublina pri tlačidle „Objednať sa“.
 *
 * Prečo bublina a nie obyčajný `tel:` odkaz: na počítači `tel:` väčšinou
 * neurobí nič užitočné (nanajvýš otvorí Skype), takže samotná ikona telefónu
 * je tam poloslepá. Tu dostane človek naraz číslo aj adresu, na mobile ich
 * jedným ťuknutím vytočí či otvorí v pošte, na počítači skopíruje.
 *
 * Zámerne NEDUPLUJE sekciu Kontakt — je to skratka, nie druhá kontaktná
 * stránka. Preto sú tu len tri veci: číslo, e-mail a odkaz na formulár.
 */

/** Skopíruje text a povie, či sa to podarilo. */
async function copyText(text: string): Promise<boolean> {
  // Moderná cesta funguje len v zabezpečenom kontexte (https alebo localhost).
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* prepadneme na náhradné riešenie nižšie */
    }
  }
  // Náhradné riešenie pre http — skryté pole a starý príkaz prehliadača.
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:-9999px;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/**
 * Jeden riadok bubliny: veľká klikateľná plocha + samostatné kopírovanie.
 *
 * `to` prepne odkaz na router — treba to pri kotve mimo úvodnej stránky,
 * inak by sa celý dokument natiahol znova.
 *
 * `hoverLabel` je voliteľný text, ktorý pri prejdení myšou vystrieda menovku.
 * Používa ho e-mailový riadok: adresa sa dá skopírovať, ale kliknutie vedie
 * na formulár, a to treba dať najavo skôr, než človek klikne.
 */
function ContactRow({
  icon: IconCmp,
  label,
  value,
  href,
  to,
  hoverLabel,
  onNavigate,
  tone,
}: {
  icon: typeof Phone;
  label: string;
  value: string;
  href?: string;
  to?: string;
  hoverLabel?: string;
  /** Zavrie bublinu — visí na odkaze, nie na celom riadku, aby kopírovanie
   *  bublinu nezhaslo skôr, než človek uvidí potvrdenie. */
  onNavigate?: () => void;
  tone: { fg: string; bg: string };
}) {
  const [copied, setCopied] = useState(false);
  const [hover, setHover] = useState(false);
  const timer = useRef<number>();
  const reduce = useReducedMotion();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    if (!(await copyText(value))) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    // Necháme potvrdenie chvíľu svietiť — bez spätnej väzby človek nevie,
    // či sa kliknutie vôbec podarilo.
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const aktivny = hoverLabel != null && hover;

  const obsah = (
    <>
      <span
        className="w-10 h-10 rounded-xl grid place-items-center flex-shrink-0 transition-transform duration-200 group-hover:scale-105"
        style={{ background: tone.bg }}
      >
        <IconCmp size={17} style={{ color: tone.fg }} />
      </span>

      {/* flex-1 + min-w-0 je nutné, inak dlhá e-mailová adresa roztiahne
          riadok a vytlačí tlačidlo kopírovania mimo bublinu. */}
      <span className="flex-1 min-w-0">
        {/* Menovka sa mení, tak jej držíme pevnú výšku — inak by riadok
            pri prejdení myšou poskočil. */}
        <span className="block relative h-[14px] overflow-hidden">
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              key={aktivny ? "hover" : "label"}
              initial={reduce ? { opacity: 0 } : { y: 14, opacity: 0 }}
              animate={reduce ? { opacity: 1 } : { y: 0, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { y: -14, opacity: 0 }}
              transition={{ duration: reduce ? 0.12 : 0.19, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                "absolute inset-x-0 top-0 flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-[0.13em]",
                aktivny ? "text-brand-700" : "text-ink-muted",
              )}
            >
              {aktivny ? (
                <>
                  {hoverLabel}
                  <ArrowRight size={11} />
                </>
              ) : (
                label
              )}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="block text-[13.5px] font-bold text-ink truncate mt-1">{value}</span>
      </span>
    </>
  );

  const cls =
    "group flex flex-1 items-center gap-3 min-h-[52px] px-3 rounded-2xl hover:bg-brand-50/80 focus-visible:bg-brand-50/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/50 transition-colors";

  // Fokus z klávesnice musí menovku prepnúť rovnako ako myš.
  const sledovanie = {
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    onFocus: () => setHover(true),
    onBlur: () => setHover(false),
  };

  return (
    <div className="flex items-stretch gap-1.5">
      {to ? (
        <Link to={to} className={cls} onClick={onNavigate} {...sledovanie}>
          {obsah}
        </Link>
      ) : (
        <a href={href} className={cls} onClick={onNavigate} {...sledovanie}>
          {obsah}
        </a>
      )}

      <button
        type="button"
        onClick={copy}
        aria-label={copied ? `${label} skopírovaný` : `Skopírovať ${label.toLowerCase()}`}
        title="Kopírovať"
        className={cn(
          "w-11 flex-shrink-0 grid place-items-center rounded-2xl border transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/50",
          copied
            ? "border-brand-300 bg-brand-50 text-brand-700"
            : "border-line text-ink-muted hover:text-brand-700 hover:border-brand-300 hover:bg-brand-50/60",
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={copied ? "ok" : "copy"}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {copied ? <Check size={16} /> : <Copy size={15} />}
          </motion.span>
        </AnimatePresence>
      </button>
    </div>
  );
}

const STATUS_UI: Record<ClinicStatus, { dot: string; ring: string; text: string; label: string }> = {
  open: { dot: "#22C55E", ring: "rgba(34,197,94,0.22)", text: "text-emerald-700", label: "Teraz otvorené" },
  closed: { dot: "#F97316", ring: "rgba(249,115,22,0.2)", text: "text-coral-dark", label: "Teraz zatvorené" },
  vacation: { dot: "#FBBF24", ring: "rgba(251,191,36,0.24)", text: "text-amber-700", label: "Dovolenka" },
};

export function QuickContact({ isHome }: { isHome: boolean }) {
  const { clinic, hours, vacation } = useContent();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<ClinicStatus>("closed");
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // Stav ambulancie sa predtým ukazoval v hornom pruhu. Ten je preč, takže
  // údaj žije tu — je to presne to miesto, kde človek rieši „zavolám im?“.
  useEffect(() => {
    const tick = () => setStatus(getClinicStatus(hours, vacation).status);
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, [hours, vacation]);

  const close = useCallback((vratFokus = false) => {
    setOpen(false);
    if (vratFokus) trigger.current?.focus();
  }, []);

  // Kliknutie mimo, Escape a rolovanie stránky bublinu zatvoria.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", () => close(), { passive: true, once: true });
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  // Po otvorení presunieme fokus dnu, nech sa dá bublina ovládať klávesnicou.
  useEffect(() => {
    if (open) panel.current?.querySelector<HTMLElement>("a,button")?.focus();
  }, [open]);

  const ui = STATUS_UI[status];
  const telefon = clinic.phone.replace(/\s/g, "");
  const podtitul = status === "open" ? "Sme na príjme" : nextOpenLabel(hours, vacation);

  return (
    <div ref={wrap} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Rýchly kontakt – telefón a e-mail"
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(
          "relative hidden sm:flex items-center gap-1 h-10 pl-3 pr-2 rounded-full transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/50",
          open ? "bg-brand-100 text-brand-700" : "bg-brand-50 text-brand-700 hover:bg-brand-100",
        )}
      >
        <Phone size={16} />
        <ChevronDown
          size={13}
          className={cn("transition-transform duration-200", open && "rotate-180")}
        />
        {/* Bodka stavu — nahrádza pruh, ktorý bol nad lištou. */}
        <span
          aria-hidden
          className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white"
          style={{ background: ui.dot }}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            role="dialog"
            aria-label="Rýchly kontakt"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: reduce ? 0.12 : 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 top-full mt-3 w-[min(22.5rem,calc(100vw-2rem))] origin-top-right rounded-3xl border border-line bg-white shadow-hover overflow-hidden z-50"
          >
            {/* Hlavička so stavom ambulancie */}
            <div className="px-4 pt-4 pb-3 bg-gradient-to-br from-brand-50/80 to-transparent border-b border-line">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  {status === "open" && (
                    <span
                      className="absolute inline-flex h-full w-full rounded-full animate-pulse-ring"
                      style={{ background: ui.ring }}
                    />
                  )}
                  <span
                    className="relative inline-flex rounded-full h-2.5 w-2.5"
                    style={{ background: ui.dot }}
                  />
                </span>
                <span className={cn("text-[12.5px] font-extrabold", ui.text)}>{ui.label}</span>
              </div>
              <p className="text-[12px] text-ink-muted mt-0.5">{podtitul}</p>
            </div>

            <div className="p-2 space-y-1">
              <ContactRow
                icon={Phone}
                label="Telefón"
                value={clinic.phone}
                href={`tel:${telefon}`}
                onNavigate={close}
                tone={{ fg: "#4F9D14", bg: "rgba(102,196,28,0.12)" }}
              />
              {/* Kliknutie NEotvára poštový program — na počítači to býva
                  slepá ulička. Vedie rovno na formulár; kto chce písať z
                  vlastnej pošty, adresu si vedľa skopíruje. */}
              <ContactRow
                icon={Mail}
                label="E-mail"
                value={clinic.email}
                hoverLabel="Napíšte nám"
                onNavigate={close}
                {...(isHome ? { href: "#formular" } : { to: "/#formular" })}
                tone={{ fg: "#B7791F", bg: "rgba(251,191,36,0.18)" }}
              />
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
