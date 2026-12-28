import { useEffect, useRef, useState, type ReactNode, type ChangeEvent } from "react";
import { Trash2, ChevronUp, ChevronDown, Plus, Minus, Check, ImagePlus, Loader2, X, Crop, RotateCcw } from "lucide-react";
import { uploadMedia, isOk } from "@/cms/api";
import { cn } from "@/lib/utils";
import { useCms } from "@/cms/store";
import { useReportUnsaved } from "./unsaved";
import { useZverejnenie } from "./zverejnenie";

/* ─── Základné vstupy ─────────────────────────────────────────── */

const inputCls =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[16px] text-ink " +
  "placeholder:text-ink-muted/60 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 outline-none transition";

export function Field({
  label, value, onChange, type = "text", placeholder, hint, className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  hint?: string;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="block text-[14.5px] font-bold text-ink-light mb-1.5">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        className={inputCls}
      />
      {hint && <span className="block text-[13.5px] text-ink-light mt-1">{hint}</span>}
    </label>
  );
}

export function Area({
  label, value, onChange, rows = 4, hint, className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  hint?: string;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="block text-[14.5px] font-bold text-ink-light mb-1.5">{label}</span>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className={cn(inputCls, "resize-y leading-relaxed")}
      />
      {hint && <span className="block text-[13.5px] text-ink-light mt-1">{hint}</span>}
    </label>
  );
}

export function Select({
  label, value, onChange, options, className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="block text-[14.5px] font-bold text-ink-light mb-1.5">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

export function Toggle({
  label, checked, onChange, hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 py-1 group text-left"
      aria-pressed={checked}
    >
      <span
        className={cn(
          "relative inline-flex h-6 w-11 flex-shrink-0 rounded-full transition-colors duration-200",
          checked ? "bg-brand-500" : "bg-ink-muted/30",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200",
            checked ? "translate-x-[22px]" : "translate-x-0.5",
          )}
        />
      </span>
      <span>
        <span className="block text-[15px] font-semibold text-ink">{label}</span>
        {hint && <span className="block text-[13.5px] text-ink-light">{hint}</span>}
      </span>
    </button>
  );
}

/* ─── Karty a zoznamy ─────────────────────────────────────────── */

export function AdminCard({ title, children, aside }: { title?: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-white shadow-soft p-5 sm:p-6">
      {(title || aside) && (
        <div className="flex items-center justify-between gap-3 mb-4">
          {title && <h3 className="font-heading font-extrabold text-ink text-[17px]">{title}</h3>}
          {aside}
        </div>
      )}
      {children}
    </div>
  );
}

/** Riadok položky zoznamu s ovládaním poradia a mazaním. */
export function ListItemCard({
  children, onDelete, onUp, onDown, canUp, canDown,
}: {
  children: ReactNode;
  onDelete: () => void;
  onUp?: () => void;
  onDown?: () => void;
  canUp?: boolean;
  canDown?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-line bg-cream/60 p-4">
      {/* Na mobile sú šípky pod obsahom, aby poliam nebrali šírku. */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-3">
        <div className="flex-1 min-w-0 space-y-3">{children}</div>
        <div className="flex sm:flex-col justify-end gap-1 flex-shrink-0 -mb-2 sm:mb-0">
          {onUp && (
            <button onClick={onUp} disabled={!canUp} aria-label="Posunúť vyššie"
              className="w-10 h-10 rounded-lg grid place-items-center text-ink-light hover:text-brand-700 hover:bg-brand-50 disabled:opacity-30 transition">
              <ChevronUp size={16} />
            </button>
          )}
          {onDown && (
            <button onClick={onDown} disabled={!canDown} aria-label="Posunúť nižšie"
              className="w-10 h-10 rounded-lg grid place-items-center text-ink-light hover:text-brand-700 hover:bg-brand-50 disabled:opacity-30 transition">
              <ChevronDown size={16} />
            </button>
          )}
          <button onClick={() => { if (window.confirm("Naozaj odstrániť túto položku?")) onDelete(); }} aria-label="Odstrániť"
            className="w-10 h-10 rounded-lg grid place-items-center text-ink-light hover:text-red-600 hover:bg-red-50 transition">
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AddButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-2xl border-2 border-dashed border-brand-400/40 text-brand-700 font-semibold text-[15px] py-3.5 hover:bg-brand-50/60 hover:border-brand-400/70 transition flex items-center justify-center gap-2"
    >
      <Plus size={16} /> {label}
    </button>
  );
}

/* ─── Ukladacia lišta ─────────────────────────────────────────── */

/**
 * Lišta s uložením. Hlavné tlačidlo rovno zverejňuje — väčšina zmien je drobná
 * a dva kroky na dvoch miestach mýlili. „Uložiť na neskôr“ nechá zmenu len
 * v tomto prehliadači. Keď nie je čo robiť, lišta sa nezobrazuje.
 */
export function SaveBar({
  dirty, saved, onSave, onDiscard, poznamka,
}: {
  dirty: boolean;
  saved: boolean;
  onSave: () => void;
  onDiscard: () => void;
  /** Upozornenie nad tlačidlami, napr. že článok je zatiaľ rozpísaný. */
  poznamka?: string;
}) {
  const { hasDraft } = useCms();
  const { zverejni, bezi, stav, zavri } = useZverejnenie();
  const [caka, setCaka] = useState(false);

  // Uloženie prejde do obsahu až pri ďalšom prekreslení, zverejňuje sa po ňom.
  useEffect(() => {
    if (!caka || dirty) return;
    setCaka(false);
    void zverejni();
  }, [caka, dirty, zverejni]);

  // Nová úprava skryje hlášku o predošlom zverejnení.
  useEffect(() => { if (dirty) zavri(); }, [dirty]); // eslint-disable-line react-hooks/exhaustive-deps

  const naWeb = () => { if (dirty) { onSave(); setCaka(true); } else void zverejni(); };
  if (!dirty && !hasDraft && !stav && !bezi) return null;

  const hotovo = !dirty && stav?.druh === "ok";
  const text = bezi ? "Zverejňujem…"
    : stav && !dirty ? stav.text
      : dirty ? "Máte neuložené zmeny"
        : saved ? "Uložené. Na webe to zatiaľ nie je." : "Máte uložené zmeny, ktoré ešte nie sú na webe.";

  return (
    <div className="sticky bottom-3 z-10 mt-6" role="status">
      <div className={cn("rounded-3xl border-2 bg-white px-4 sm:px-5 py-4 shadow-hover flex flex-wrap items-center gap-x-4 gap-y-3", hotovo ? "border-brand-600" : stav?.druh === "chyba" ? "border-red-500" : "border-[#FFC93C]")}>
        <p className="flex-1 min-w-[200px] text-[15.5px] font-semibold text-ink leading-snug">
          {hotovo && <Check size={18} className="inline mr-1.5 -mt-0.5 text-brand-700" />}
          {text}
          {poznamka && !hotovo && <span className="block font-normal text-ink-light text-[14.5px]">{poznamka}</span>}
        </p>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {hotovo ? (
            <>
              <a href="/" target="_blank" rel="noopener" className="btn btn-ghost px-5 h-12 text-[15px] flex-1 sm:flex-none">Pozrieť web</a>
              <button onClick={zavri} className="btn btn-brand px-5 h-12 text-[15px] flex-1 sm:flex-none">Dobre</button>
            </>
          ) : (
            <>
              {dirty && (
                <>
                  <button onClick={onDiscard} className="px-4 h-12 rounded-full text-[15px] font-semibold text-ink-light hover:bg-cream transition">Zahodiť</button>
                  <button onClick={onSave} className="btn btn-ghost px-5 h-12 text-[15px] flex-1 sm:flex-none">Uložiť na neskôr</button>
                </>
              )}
              <button
                onClick={() => (stav?.druh === "stret" && !dirty ? void zverejni(true) : naWeb())}
                disabled={bezi || caka}
                className="btn btn-brand px-6 h-12 text-[15.5px] w-full sm:w-auto disabled:opacity-60 disabled:pointer-events-none"
              >
                {bezi && <Loader2 size={17} className="animate-spin" />}
                {stav?.druh === "stret" && !dirty ? "Aj tak zverejniť" : "Zverejniť na webe"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Rozpracované úpravy sekcie ──────────────────────────────── */

export function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
}

/**
 * Držiak rozpracovaných úprav jednej sekcie.
 *
 * Zmeny sa do obsahu webu nezapisujú pri každom písmene, ale až tlačidlom
 * Uložiť. Inak by živý náhľad poskakoval pri každom znaku a Zahodiť by
 * nemalo čo vrátiť.
 */
export function useSection<T>(value: T, commit: (v: T) => void) {
  const [draft, setDraft] = useState<T>(() => clone(value));
  const [saved, setSaved] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(value);
  useReportUnsaved(dirty);
  const save = () => {
    commit(clone(draft));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 4000);
  };
  const discard = () => setDraft(clone(value));
  return { draft, setDraft, dirty, save, discard, saved };
}

/** Vráti predvolené znenie do konceptu. Dá sa to zahodiť, kým neuložíte. */
export function ResetButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} title="Vráti predvolené znenie. Kým neuložíte, dá sa to zahodiť."
      className="inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-ink-muted hover:text-brand-700 transition">
      <RotateCcw size={13} /> Obnoviť pôvodný text
    </button>
  );
}

/** Rozbaľovacia skupina polí. */
export function Group({ title, children, open = false, onReset, web }: {
  title: string; children: ReactNode; open?: boolean; onReset?: () => void;
  /** Adresa miesta na webe, kde sa texty ukážu. */
  web?: string;
}) {
  return (
    <details open={open} className="rounded-2xl border border-line bg-white shadow-soft overflow-hidden group">
      <summary className="cursor-pointer select-none px-5 py-4 font-heading font-extrabold text-ink text-[16.5px] hover:bg-cream/70 transition list-none flex items-center justify-between">
        {title}
        <span className="text-ink-muted text-xs group-open:rotate-180 transition-transform">▾</span>
      </summary>
      <div className="px-5 pb-5 pt-1 space-y-4">
        {(onReset || web) && (
          <div className="flex flex-wrap justify-between gap-x-5 gap-y-1 -mt-1">
            {web ? <a href={web} target="_blank" rel="noopener" className="text-[14.5px] font-semibold text-brand-700 hover:underline underline-offset-4">Pozrieť toto miesto na webe</a> : <span />}
            {onReset && <ResetButton onClick={onReset} />}
          </div>
        )}
        {children}
      </div>
    </details>
  );
}

/* ─── Pomôcky pre zoznamy ─────────────────────────────────────── */

export function moveItem<T>(arr: T[], index: number, delta: number): T[] {
  const next = [...arr];
  const target = index + delta;
  if (target < 0 || target >= next.length) return next;
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}

export function nextId(arr: Array<{ id: number }>): number {
  return arr.length ? Math.max(...arr.map((x) => x.id || 0)) + 1 : 1;
}

/** Výber ikony pre CMS položky. */
export const ICON_OPTIONS = [
  { value: "heart", label: "Srdce" },
  { value: "stethoscope", label: "Stetoskop" },
  { value: "baby", label: "Bábätko" },
  { value: "syringe", label: "Injekcia" },
  { value: "activity", label: "Pulz" },
  { value: "clipboardCheck", label: "Potvrdenie" },
  { value: "fileText", label: "Dokument" },
  { value: "messageHeart", label: "Poradňa" },
  { value: "phone", label: "Telefón" },
  { value: "mail", label: "E-mail" },
  { value: "calendarCheck", label: "Kalendár" },
  { value: "clock", label: "Hodiny" },
  { value: "shieldCheck", label: "Štít" },
  { value: "alertTriangle", label: "Výstraha" },
  { value: "info", label: "Informácia" },
  { value: "sparkles", label: "Iskričky" },
  { value: "smile", label: "Úsmev" },
  { value: "users", label: "Ľudia" },
  { value: "star", label: "Hviezda" },
  { value: "leaf", label: "Lístok" },
];

/* ─── Obrázok ─────────────────────────────────────────────────── */

/**
 * Nahratie obrázka a nastavenie výrezu.
 *
 * Obrázok sa neukladá do obsahu ako dáta, ale nahrá sa na server a v obsahu
 * ostane len adresa. Inak by content.json narástol o megabajty a publikovanie
 * by sa vlieklo.
 *
 * Výrez sa nastavuje ŤAHANÍM obrázka v okne — presne ako v telefóne. Skôr tu
 * boli posuvníky a bolo to neprakticky: človek nevidel, čo robí, a musel
 * hádať. Priblíženie ide kolieskom myši, prstami alebo tlačidlami.
 */

/** Prepočíta ťahanie v pixeloch na posun výrezu v percentách. */
function posunVyrezu(
  obrazok: HTMLImageElement,
  ramik: HTMLElement,
  dx: number,
  dy: number,
): { dX: number; dY: number } {
  /*
   * Pri `object-fit: cover` sa obrázok nafúkne tak, aby rámik zaplnil, a
   * `object-position` vyberá, ktorú časť presahu vidíme. Presah v pixeloch
   * teda zodpovedá celému rozsahu 0–100 %. Meriame ho zo skutočných rozmerov,
   * takže výpočet sedí pri každom pomere strán aj priblížení.
   */
  const r = ramik.getBoundingClientRect();
  const { naturalWidth: nw, naturalHeight: nh } = obrazok;
  if (!nw || !nh) return { dX: 0, dY: 0 };

  const mierka = Math.max(r.width / nw, r.height / nh);
  const presahX = nw * mierka - r.width;
  const presahY = nh * mierka - r.height;

  // Ťah doprava má odkryť ľavú časť obrázka, preto opačné znamienko.
  return {
    dX: presahX > 1 ? (-dx / presahX) * 100 : 0,
    dY: presahY > 1 ? (-dy / presahY) * 100 : 0,
  };
}

const medzi = (v: number, min = 0, max = 100) => Math.min(max, Math.max(min, v));

function VyrezOkno({
  url, x, y, zoom, round, onZavri, onUloz,
}: {
  url: string;
  x: number;
  y: number;
  zoom: number;
  round: boolean;
  onZavri: () => void;
  onUloz: (v: { x: number; y: number; zoom: number }) => void;
}) {
  const [poz, setPoz] = useState({ x, y, zoom });
  const ramik = useRef<HTMLDivElement>(null);
  const obrazok = useRef<HTMLImageElement>(null);
  const tah = useRef<{ x: number; y: number; zx: number; zy: number } | null>(null);
  const [tahame, setTahame] = useState(false);

  // Escape zavrie, aby sa okno nedalo „zaseknúť“.
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onZavri(); };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onZavri]);

  const start = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    tah.current = { x: e.clientX, y: e.clientY, zx: poz.x, zy: poz.y };
    setTahame(true);
  };

  const pohyb = (e: React.PointerEvent) => {
    /*
     * Začiatok ťahu sa MUSÍ prečítať sem, do premennej.
     *
     * Vnútri `setPoz` by to bola chyba: React tú funkciu nespustí hneď, ale
     * až pri prekreslení. Keď človek pustí tlačidlo v tom istom okamihu, ako
     * pohne myšou, React obe udalosti spracuje v jednej dávke — `koniec`
     * medzitým nastaví `tah.current` na null a funkcia by siahala do prázdna.
     * Padalo to na „Cannot read properties of null (reading 'zx')“ a človeka
     * to vyhodilo na záchrannú obrazovku.
     */
    const zaciatok = tah.current;
    if (!zaciatok || !obrazok.current || !ramik.current) return;

    const { dX, dY } = posunVyrezu(
      obrazok.current, ramik.current,
      e.clientX - zaciatok.x, e.clientY - zaciatok.y,
    );
    setPoz((p) => ({ ...p, x: medzi(zaciatok.zx + dX), y: medzi(zaciatok.zy + dY) }));
  };

  const koniec = () => { tah.current = null; setTahame(false); };

  const priblizenie = (delta: number) =>
    setPoz((p) => ({ ...p, zoom: Math.round(medzi(p.zoom + delta, 1, 3) * 100) / 100 }));

  return (
    <div
      className="fixed inset-0 grid place-items-center bg-ink/60 backdrop-blur-sm p-4"
      style={{ zIndex: "var(--z-modal)" }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onZavri(); }}
      role="dialog"
      aria-modal="true"
      aria-label="Nastavenie výrezu"
    >
      <div className="w-full max-w-lg rounded-3xl bg-white shadow-hover overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-line">
          <p className="font-heading font-extrabold text-ink text-[17px]">Nastavenie výrezu</p>
          <button onClick={onZavri} aria-label="Zavrieť"
            className="w-8 h-8 rounded-lg grid place-items-center text-ink-muted hover:text-ink hover:bg-cream transition">
            <X size={17} />
          </button>
        </div>

        <div className="p-5">
          <p className="text-[14.5px] text-ink-light mb-3">
            Chyťte obrázok a posuňte ho tam, kam chcete. Kolieskom myši alebo
            tlačidlami nižšie ho priblížite.
          </p>

          {/* Plocha na ťahanie */}
          <div
            ref={ramik}
            onPointerDown={start}
            onPointerMove={pohyb}
            onPointerUp={koniec}
            onPointerCancel={koniec}
            onWheel={(e) => priblizenie(e.deltaY < 0 ? 0.06 : -0.06)}
            className={cn(
              "relative mx-auto overflow-hidden bg-cream select-none touch-none",
              tahame ? "cursor-grabbing" : "cursor-grab",
              round ? "w-64 h-64 rounded-full" : "w-full aspect-[4/3] rounded-2xl",
            )}
          >
            <img
              ref={obrazok}
              src={url}
              alt=""
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              style={{
                objectPosition: `${poz.x}% ${poz.y}%`,
                transform: `scale(${poz.zoom})`,
                transformOrigin: `${poz.x}% ${poz.y}%`,
              }}
            />
            {/* Tretinová mriežka — pomáha trafiť tvár do stredu. */}
            <span aria-hidden className="absolute inset-0 pointer-events-none opacity-45"
              style={{
                backgroundImage:
                  "linear-gradient(to right, transparent 33.33%, rgba(255,255,255,.6) 33.33%, rgba(255,255,255,.6) 33.5%, transparent 33.5%, transparent 66.66%, rgba(255,255,255,.6) 66.66%, rgba(255,255,255,.6) 66.83%, transparent 66.83%)," +
                  "linear-gradient(to bottom, transparent 33.33%, rgba(255,255,255,.6) 33.33%, rgba(255,255,255,.6) 33.5%, transparent 33.5%, transparent 66.66%, rgba(255,255,255,.6) 66.66%, rgba(255,255,255,.6) 66.83%, transparent 66.83%)",
              }}
            />
          </div>

          <div className="flex items-center justify-center gap-2 mt-4">
            <button onClick={() => priblizenie(-0.1)} aria-label="Oddialiť"
              className="w-9 h-9 rounded-xl border border-line grid place-items-center text-ink-muted hover:text-brand-700 hover:border-brand-400 transition">
              <Minus size={16} />
            </button>
            <span className="w-16 text-center text-[14.5px] tabular-nums text-ink-muted">
              {Math.round(poz.zoom * 100)} %
            </span>
            <button onClick={() => priblizenie(0.1)} aria-label="Priblížiť"
              className="w-9 h-9 rounded-xl border border-line grid place-items-center text-ink-muted hover:text-brand-700 hover:border-brand-400 transition">
              <Plus size={16} />
            </button>
            <button onClick={() => setPoz({ x: 50, y: 50, zoom: 1 })}
              className="ml-2 rounded-xl border border-line px-3 h-9 text-[14.5px] font-semibold text-ink-muted hover:text-ink hover:border-ink-muted transition">
              Na stred
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-2 px-5 py-4 border-t border-line bg-cream/50">
          <button onClick={onZavri}
            className="rounded-xl border border-line bg-white px-4 py-2.5 text-[14.5px] font-semibold text-ink-light hover:text-ink transition">
            Zrušiť
          </button>
          <button onClick={() => { onUloz(poz); onZavri(); }}
            className="rounded-xl bg-brand-600 px-5 py-2.5 text-[14.5px] font-bold text-white hover:bg-brand-700 transition">
            Použiť výrez
          </button>
        </div>
      </div>
    </div>
  );
}

export function ImageField({
  label,
  url,
  x = 50,
  y = 50,
  zoom = 1,
  round = false,
  showPosition = true,
  onChange,
  hint,
}: {
  label: string;
  url?: string;
  x?: number;
  y?: number;
  zoom?: number;
  /** Kruhová ukážka (avatar) namiesto obdĺžnika. */
  round?: boolean;
  showPosition?: boolean;
  onChange: (v: { url?: string; x?: number; y?: number; zoom?: number }) => void;
  hint?: string;
}) {
  const vstup = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [chyba, setChyba] = useState("");
  const [otvorene, setOtvorene] = useState(false);

  const nahraj = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = ""; // aby sa dal ten istý súbor vybrať znova
    if (!f) return;
    setChyba("");
    setBusy(true);
    const r = await uploadMedia(f);
    setBusy(false);
    if (isOk(r)) {
      onChange({ url: r.url, x: 50, y: 50, zoom: 1 });
      setOtvorene(true); // hneď po nahratí ponúkneme nastavenie výrezu
    } else {
      setChyba(r.error);
    }
  };

  return (
    <div>
      <span className="block text-[14.5px] font-bold text-ink-light mb-1.5">{label}</span>
      <div className="flex items-start gap-4">
        {/* Ukážka — kliknutím sa otvorí nastavenie výrezu. */}
        <button
          type="button"
          onClick={() => url && showPosition && setOtvorene(true)}
          disabled={!url || !showPosition}
          title={url && showPosition ? "Kliknutím nastavíte výrez" : undefined}
          className={cn(
            "group relative flex-shrink-0 overflow-hidden bg-cream border border-line grid place-items-center transition",
            round ? "w-24 h-24 rounded-full" : "w-32 h-24 rounded-xl",
            url && showPosition ? "cursor-pointer hover:border-brand-400" : "cursor-default",
          )}
        >
          {url ? (
            <>
              <img
                src={url}
                alt=""
                className="w-full h-full object-cover"
                style={{
                  objectPosition: `${x}% ${y}%`,
                  transform: `scale(${zoom})`,
                  transformOrigin: `${x}% ${y}%`,
                }}
              />
              {showPosition && (
                <span className="absolute inset-0 grid place-items-center bg-ink/45 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Crop size={18} className="text-white" />
                </span>
              )}
            </>
          ) : (
            <ImagePlus size={22} className="text-ink-muted/60" />
          )}
        </button>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => vstup.current?.click()}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-[14.5px] font-semibold text-ink hover:border-brand-400 hover:text-brand-700 disabled:opacity-50 transition"
            >
              {busy ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
              {busy ? "Nahrávam…" : url ? "Zmeniť obrázok" : "Nahrať obrázok"}
            </button>

            {url && showPosition && (
              <button
                type="button"
                onClick={() => setOtvorene(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-[14.5px] font-semibold text-ink hover:border-brand-400 hover:text-brand-700 transition"
              >
                <Crop size={14} /> Nastaviť výrez
              </button>
            )}

            {url && (
              <button
                type="button"
                onClick={() => onChange({ url: "", x: 50, y: 50, zoom: 1 })}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-[14.5px] font-semibold text-ink-muted hover:border-red-300 hover:text-red-600 transition"
              >
                <X size={14} /> Odstrániť
              </button>
            )}
          </div>

          <input ref={vstup} type="file" accept="image/*" onChange={nahraj} className="hidden" />

          {chyba && <p className="text-[14.5px] text-red-600">{chyba}</p>}
          {!chyba && hint && <p className="text-[14.5px] text-ink-light">{hint}</p>}
        </div>
      </div>

      {otvorene && url && (
        <VyrezOkno
          url={url}
          x={x}
          y={y}
          zoom={zoom}
          round={round}
          onZavri={() => setOtvorene(false)}
          onUloz={(v) => onChange(v)}
        />
      )}
    </div>
  );
}
