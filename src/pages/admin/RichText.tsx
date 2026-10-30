import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  Bold, Italic, Underline, Strikethrough, List, ListOrdered, Quote, Link2, Unlink,
  ImagePlus, Minus, Undo2, Redo2, Eraser, Palette, Type, LayoutTemplate, Loader2,
  X, Check, ChevronDown, Heading,
} from "lucide-react";
import { uploadMedia, isOk } from "@/cms/api";
import { cn } from "@/lib/utils";
import {
  sanitizujHtml, normalizujVEditore, triedaVOkoli,
  FARBY_TEXTU, VELKOSTI_TEXTU, BLOKY, SKUPINA_FARBA, SKUPINA_VELKOST,
} from "@/lib/richtext";

/**
 * Editor článku.
 *
 * Píše sa priamo do plochy, ktorá má rovnaké štýly ako hotový článok na webe —
 * doktorka teda vidí presne to, čo uvidí rodič, nie približnú náhradu.
 *
 * Formátovanie robí `document.execCommand`. Je označené za zastarané, ale je
 * to jediná vec, ktorú vedia všetky prehliadače rovnako a ktorá si sama poradí
 * s výberom cez viac odstavcov, s vnáraním a s krokom späť. Náhradou by bola
 * niekoľkostokilobajtová knižnica; pri štyroch tlačidlách formátovania sa to
 * neoplatí a zvyšok webu je tiež postavený bez zbytočných závislostí.
 *
 * Bezpečnosť nestojí na tom, čo editor vyrobí. Obsah ide von cez `sanitizujHtml`
 * a rovnaký filter beží ešte raz pri vykreslení článku.
 */

/* ─── Tlačidlá lišty ──────────────────────────────────────────── */

function Tl({
  onClick, title, aktivne, children, sirka,
}: {
  onClick: () => void;
  title: string;
  aktivne?: boolean;
  children: ReactNode;
  sirka?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={aktivne}
      // Bez tohto by kliknutie na tlačidlo najprv zobralo označenie textu
      // v ploche a príkaz by nemal na čom pracovať.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "h-9 rounded-lg grid place-items-center transition-colors flex-shrink-0",
        sirka ? "px-2 gap-1 grid-flow-col" : "w-8",
        aktivne
          ? "bg-brand-100 text-brand-800"
          : "text-ink-light hover:bg-cream hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

function Oddelovac() {
  return <span className="w-px h-6 bg-line flex-shrink-0" aria-hidden />;
}

/** Rozbaľovacia ponuka v lište. Zatvára sa klikom mimo aj Escapom. */
function Ponuka({
  ikona, title, sirka = 220, children,
}: {
  ikona: ReactNode;
  title: string;
  sirka?: number;
  children: (zavri: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const obal = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const mimo = (e: MouseEvent) => {
      if (obal.current && !obal.current.contains(e.target as Node)) setOpen(false);
    };
    const klaves = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", mimo);
    document.addEventListener("keydown", klaves);
    return () => {
      document.removeEventListener("mousedown", mimo);
      document.removeEventListener("keydown", klaves);
    };
  }, [open]);

  return (
    <div className="relative" ref={obal}>
      <Tl title={title} aktivne={open} sirka onClick={() => setOpen((v) => !v)}>
        {ikona}
        <ChevronDown size={13} />
      </Tl>
      {open && (
        <div
          className="absolute left-0 top-full mt-1.5 rounded-2xl border border-line bg-white shadow-hover p-2"
          style={{ width: sirka, zIndex: "var(--z-sticky)" }}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

/* ─── Okno na odkaz ───────────────────────────────────────────── */

function OdkazOkno({
  clanky, onZavri, onUloz,
}: {
  clanky: { nazov: string; adresa: string }[];
  onZavri: () => void;
  onUloz: (href: string) => void;
}) {
  const [adresa, setAdresa] = useState("");

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onZavri(); };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onZavri]);

  return (
    <div
      className="fixed inset-0 grid place-items-center bg-ink/60 backdrop-blur-sm p-4"
      style={{ zIndex: "var(--z-modal)" }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onZavri(); }}
      role="dialog"
      aria-modal="true"
      aria-label="Vloženie odkazu"
    >
      <div className="w-full max-w-md rounded-3xl bg-white shadow-hover overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-line">
          <p className="font-heading font-extrabold text-ink text-[15px]">Kam má odkaz viesť?</p>
          <button onClick={onZavri} aria-label="Zavrieť"
            className="w-8 h-8 rounded-lg grid place-items-center text-ink-muted hover:text-ink hover:bg-cream transition">
            <X size={17} />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
          {clanky.length > 0 && (
            <div>
              <p className="text-[12px] font-bold text-ink-light mb-2">Na iný článok</p>
              <div className="space-y-1">
                {clanky.map((c) => (
                  <button
                    key={c.adresa}
                    onClick={() => { onUloz(c.adresa); onZavri(); }}
                    className="w-full text-left rounded-xl px-3 py-2.5 text-[13.5px] text-ink hover:bg-brand-50 transition"
                  >
                    {c.nazov}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-[12px] font-bold text-ink-light mb-2">Na stránku webu alebo inam</p>
            <div className="flex gap-2">
              <input
                autoFocus
                value={adresa}
                onChange={(e) => setAdresa(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && adresa.trim()) { onUloz(adresa.trim()); onZavri(); }
                }}
                placeholder="/cennik alebo https://…"
                className="flex-1 rounded-xl border border-line bg-white px-3.5 py-2.5 text-[14px] text-ink placeholder:text-ink-muted/60 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 outline-none transition"
              />
              <button
                onClick={() => { if (adresa.trim()) { onUloz(adresa.trim()); onZavri(); } }}
                disabled={!adresa.trim()}
                className="rounded-xl bg-brand-600 px-4 text-[13px] font-bold text-white hover:bg-brand-700 disabled:opacity-40 transition"
              >
                <Check size={16} />
              </button>
            </div>
            <p className="text-[11.5px] text-ink-muted mt-2">
              Odkaz na cudzí web sa otvorí v novom okne, aby rodič neprišiel o rozčítaný článok.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Editor ──────────────────────────────────────────────────── */

/**
 * Zaistí, že v ploche je vždy aspoň jeden odstavec.
 *
 * Prázdny `contenteditable` nemá blok a prvý napísaný riadok potom skončí ako
 * holý text priamo v ploche. Všetko, čo pracuje s odstavcami — nadpisy,
 * zoznamy, farebné bloky — sa na takom texte správa nepredvídateľne.
 *
 * Zároveň sa nastavuje, aby Enter vyrábal `<p>`, nie `<div>`. Prehliadače
 * majú predvolený `<div>`, ale článok je text, nie mriežka.
 */
function priprav(el: HTMLElement) {
  try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch { /* Safari */ }
  if (!el.firstChild) el.innerHTML = "<p><br></p>";
}

/** `<p><br></p>` je pre prehliadač obsah, pre článok prázdno. */
function prazdny(html: string): boolean {
  return html.replace(/<[^>]*>/g, "").replace(/&nbsp;|\s/g, "") === ""
    && !/<(img|hr)\b/i.test(html);
}

export function RichText({
  value, onChange, clanky = [],
}: {
  value: string;
  onChange: (html: string) => void;
  /** Ostatné články — ponúknu sa pri vkladaní odkazu. */
  clanky?: { nazov: string; adresa: string }[];
}) {
  const plocha = useRef<HTMLDivElement>(null);
  /*
   * `null`, nie `""` — prázdny článok má hodnotu `""` a pri zhode by sa
   * do plochy nikdy nezapísal začiatočný odstavec. Prvý napísaný riadok
   * by potom ostal ako holý text bez obalu.
   */
  const posledne = useRef<string | null>(null);
  const [nahravam, setNahravam] = useState(false);
  const [chyba, setChyba] = useState("");
  const [odkazOkno, setOdkazOkno] = useState(false);
  const [stav, setStav] = useState({ bold: false, italic: false, underline: false, strike: false, farba: "", velkost: "" });
  const subor = useRef<HTMLInputElement>(null);

  /*
   * Označený text pred otvorením okna alebo výberom súboru.
   *
   * Kým je otvorené okno na odkaz alebo systémový výber súboru, označenie
   * v ploche zanikne. Bez tohto by sa odkaz vytvoril z ničoho a obrázok by
   * pristál na začiatku článku namiesto na mieste kurzora.
   */
  const vyber = useRef<Range | null>(null);

  const zapamatajVyber = () => {
    const s = document.getSelection();
    if (s && s.rangeCount && plocha.current?.contains(s.anchorNode)) {
      vyber.current = s.getRangeAt(0).cloneRange();
    }
  };

  const obnovVyber = () => {
    const s = document.getSelection();
    if (!s || !vyber.current) return;
    s.removeAllRanges();
    s.addRange(vyber.current);
  };

  /*
   * Obsah sa do plochy zapisuje LEN keď prišiel zvonku (iný článok, zahodenie
   * zmien). Zapisovať ho pri každom písmene by po každom znaku presunulo
   * kurzor na začiatok.
   */
  useEffect(() => {
    const el = plocha.current;
    if (!el) return;
    if (value !== posledne.current) {
      el.innerHTML = value || "<p><br></p>";
      posledne.current = value;
    }
  }, [value]);

  const posli = useCallback(() => {
    const el = plocha.current;
    if (!el) return;
    normalizujVEditore(el);
    const html = el.innerHTML;
    // Prázdna plocha musí hlásiť prázdno, nie `<p><br></p>`. Inak by článok
    // bez textu vyzeral ako rozpísaný a Uložiť by svietilo hneď po kliknutí.
    const cisty = prazdny(html) ? "" : sanitizujHtml(html);
    posledne.current = cisty;
    onChange(cisty);
  }, [onChange]);

  /** Spustí príkaz prehliadača a hneď zosúladí výsledok s naším zápisom. */
  const prikaz = useCallback((meno: string, hodnota?: string) => {
    const el = plocha.current;
    if (!el) return;
    el.focus();
    priprav(el);
    /*
     * `styleWithCSS` sa prepína podľa príkazu, nie raz navždy.
     *
     * Farba a veľkosť sa MUSIA zapísať štýlom — z neho ich vieme prečítať
     * a prepísať na triedu. Tučné a kurzíva naopak majú vzniknúť ako `<b>`
     * a `<i>`; so zapnutým `styleWithCSS` by z nich bolo `font-weight: bold`
     * v atribúte a to sa na značku späť premení až pri ukladaní. Obsah
     * editora by sa rozišiel s tým, čo je uložené.
     */
    const cezStyl = meno === "foreColor" || meno === "fontSize";
    try { document.execCommand("styleWithCSS", false, cezStyl ? "true" : "false"); } catch { /* staršie prehliadače */ }
    document.execCommand(meno, false, hodnota);
    posli();
    obnovStav();
  }, [posli]);

  const obnovStav = useCallback(() => {
    const el = plocha.current;
    if (!el || !el.contains(document.getSelection()?.anchorNode ?? null)) return;
    const uzol = document.getSelection()?.anchorNode ?? null;
    try {
      setStav({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        strike: document.queryCommandState("strikeThrough"),
        farba: triedaVOkoli(uzol, SKUPINA_FARBA),
        velkost: triedaVOkoli(uzol, SKUPINA_VELKOST),
      });
    } catch { /* prehliadač príkaz nepozná */ }
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", obnovStav);
    return () => document.removeEventListener("selectionchange", obnovStav);
  }, [obnovStav]);

  /**
   * Vloženie hotového kúska HTML.
   *
   * Prechádza filtrom ešte pred vložením — inak by sa do plochy dostalo
   * čokoľvek, čo sa práve kopírovalo z Wordu alebo z internetu.
   */
  const vloz = useCallback((html: string) => {
    prikaz("insertHTML", sanitizujHtml(html));
  }, [prikaz]);

  const nahrajObrazok = async (f: File) => {
    setChyba("");
    setNahravam(true);
    const r = await uploadMedia(f);
    setNahravam(false);
    if (!isOk(r)) { setChyba(r.error); return; }
    plocha.current?.focus();
    obnovVyber();
    // Prázdny odstavec za obrázkom je zámerný: bez neho by sa pod posledný
    // obrázok v článku nedalo kliknúť a písať ďalej.
    vlozNaUroven(`<img src="${r.url}" alt=""><p><br></p>`);
  };

  /**
   * Vloží celý blok (farebný blok, obrázok, čiaru) NA ÚROVEŇ ČLÁNKU.
   *
   * Prečo nie cez `insertHTML` ako všetko ostatné: keď kurzor stojí
   * v odrážke, prehliadač pri vkladaní zahodí obal `<div>` a z farebného
   * bloku zostane holý text v odrážke. Skúšané, presne to sa deje.
   * Preto sa uzly vkladajú priamo za ten blok článku, v ktorom kurzor stojí.
   *
   * Daňou je, že takéto vloženie nevidí `Ctrl+Z` prehliadača. Blok sa však
   * dá označiť a zmazať, takže sa nedá nič nenávratne pokaziť.
   */
  const vlozNaUroven = (html: string): Element[] => {
    const el = plocha.current;
    if (!el) return [];
    const sablona = document.createElement("template");
    sablona.innerHTML = sanitizujHtml(html);
    const uzly = Array.from(sablona.content.childNodes);

    let za: Node | null = null;
    const s = document.getSelection();
    if (s && s.rangeCount && el.contains(s.getRangeAt(0).endContainer)) {
      let u: Node | null = s.getRangeAt(0).endContainer;
      while (u && u.parentNode !== el) u = u.parentNode;
      za = u;
    }
    const kam = za ? za.nextSibling : null;
    uzly.forEach((u) => el.insertBefore(u, kam));
    posli();
    return uzly.filter((u): u is Element => u.nodeType === 1);
  };

  const vlozBlok = (trieda: string) => {
    const oznacene = document.getSelection()?.toString() || "";
    const text = (oznacene || "Sem napíšte text").replace(/[<>&]/g, "");
    const vlozene = vlozNaUroven(`<div class="blok ${trieda}"><p>${text}</p></div><p><br></p>`);

    // Text v bloku sa rovno označí, aby sa doň dalo písať bez ďalšieho kliku.
    const blok = vlozene.find((u) => u.classList?.contains("blok"));
    if (blok) {
      const r = document.createRange();
      r.selectNodeContents(blok);
      const s = document.getSelection();
      s?.removeAllRanges();
      s?.addRange(r);
      plocha.current?.focus();
    }
  };

  /** Prilepený text sa nikdy nevloží tak, ako prišiel. */
  const prilep = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const html = e.clipboardData.getData("text/html");
    const text = e.clipboardData.getData("text/plain");
    if (html) {
      vloz(html);
    } else if (text) {
      // Prázdny riadok = nový odstavec; jeden zlom riadka zostáva zlomom.
      const odstavce = text.split(/\n{2,}/).map((o) => `<p>${o.replace(/[<>&]/g, "").replace(/\n/g, "<br>")}</p>`);
      vloz(odstavce.join(""));
    }
  };

  const farbaTeraz = FARBY_TEXTU.find((f) => f.trieda === stav.farba);
  const velkostTeraz = VELKOSTI_TEXTU.find((v) => v.trieda === stav.velkost) ?? VELKOSTI_TEXTU[1];

  return (
    <div className="rounded-2xl border border-line bg-white overflow-hidden">
      {/* Lišta zostáva na očiach aj pri dlhom článku. */}
      <div
        className="sticky top-[68px] flex flex-wrap items-center gap-1 px-2.5 py-2 border-b border-line bg-white/95 backdrop-blur-md"
        style={{ zIndex: "var(--z-sticky)" }}
      >
        <Tl title="Krok späť (Ctrl+Z)" onClick={() => prikaz("undo")}><Undo2 size={16} /></Tl>
        <Tl title="Krok vpred (Ctrl+Shift+Z)" onClick={() => prikaz("redo")}><Redo2 size={16} /></Tl>
        <Oddelovac />

        <Tl title="Tučné (Ctrl+B)" aktivne={stav.bold} onClick={() => prikaz("bold")}><Bold size={16} /></Tl>
        <Tl title="Kurzíva (Ctrl+I)" aktivne={stav.italic} onClick={() => prikaz("italic")}><Italic size={16} /></Tl>
        <Tl title="Podčiarknuté (Ctrl+U)" aktivne={stav.underline} onClick={() => prikaz("underline")}><Underline size={16} /></Tl>
        <Tl title="Prečiarknuté" aktivne={stav.strike} onClick={() => prikaz("strikeThrough")}><Strikethrough size={16} /></Tl>
        <Oddelovac />

        {/* Nadpisy */}
        <Ponuka title="Nadpis" ikona={<Heading size={16} />} sirka={210}>
          {(zavri) => (
            <div className="space-y-0.5">
              {[
                { p: "p", n: "Bežný text", cls: "text-[14px]" },
                { p: "h2", n: "Nadpis kapitoly", cls: "text-[18px] font-heading font-extrabold" },
                { p: "h3", n: "Nadpis podkapitoly", cls: "text-[15.5px] font-heading font-bold" },
              ].map((o) => (
                <button
                  key={o.p}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { prikaz("formatBlock", `<${o.p}>`); zavri(); }}
                  className={cn("w-full text-left rounded-xl px-3 py-2 text-ink hover:bg-brand-50 transition", o.cls)}
                >
                  {o.n}
                </button>
              ))}
            </div>
          )}
        </Ponuka>

        {/* Veľkosť */}
        <Ponuka title="Veľkosť písma" ikona={<Type size={16} />} sirka={190}>
          {(zavri) => (
            <div className="space-y-0.5">
              {VELKOSTI_TEXTU.map((v) => (
                <button
                  key={v.nazov}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { prikaz("fontSize", v.prikaz); zavri(); }}
                  className={cn(
                    "w-full text-left rounded-xl px-3 py-2 text-ink hover:bg-brand-50 transition flex items-center justify-between",
                    velkostTeraz.nazov === v.nazov && "bg-brand-50 font-semibold",
                  )}
                >
                  <span style={{ fontSize: [13, 15, 17.5, 20][VELKOSTI_TEXTU.indexOf(v)] }}>{v.nazov}</span>
                  {velkostTeraz.nazov === v.nazov && <Check size={14} className="text-brand-600" />}
                </button>
              ))}
            </div>
          )}
        </Ponuka>

        {/* Farba */}
        <Ponuka
          title="Farba písma"
          sirka={210}
          ikona={
            <span className="flex items-center gap-1.5">
              <Palette size={16} />
              <span className="w-3.5 h-3.5 rounded-full border border-line" style={{ background: farbaTeraz?.hex ?? "#1E2A0F" }} />
            </span>
          }
        >
          {(zavri) => (
            <div className="grid grid-cols-1 gap-0.5">
              {FARBY_TEXTU.map((f) => (
                <button
                  key={f.trieda}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { prikaz("foreColor", f.hex); zavri(); }}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] hover:bg-brand-50 transition"
                  style={{ color: f.hex }}
                >
                  <span className="w-4 h-4 rounded-full flex-shrink-0 border border-black/10" style={{ background: f.hex }} />
                  <span className="font-semibold">{f.nazov}</span>
                  {stav.farba === f.trieda && <Check size={14} className="ml-auto" />}
                </button>
              ))}
            </div>
          )}
        </Ponuka>
        <Oddelovac />

        <Tl title="Odrážky" onClick={() => prikaz("insertUnorderedList")}><List size={16} /></Tl>
        <Tl title="Číslovaný zoznam" onClick={() => prikaz("insertOrderedList")}><ListOrdered size={16} /></Tl>
        <Tl title="Citácia" onClick={() => prikaz("formatBlock", "<blockquote>")}><Quote size={16} /></Tl>
        <Oddelovac />

        <Tl title="Vložiť odkaz" onClick={() => { zapamatajVyber(); setOdkazOkno(true); }}><Link2 size={16} /></Tl>
        <Tl title="Zrušiť odkaz" onClick={() => prikaz("unlink")}><Unlink size={16} /></Tl>
        <Tl title="Vložiť obrázok" onClick={() => { zapamatajVyber(); subor.current?.click(); }}>
          {nahravam ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
        </Tl>
        <Oddelovac />

        {/* Farebné bloky */}
        <Ponuka title="Farebný blok" ikona={<LayoutTemplate size={16} />} sirka={260}>
          {(zavri) => (
            <div className="space-y-0.5">
              {BLOKY.map((b) => (
                <button
                  key={b.trieda}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { vlozBlok(b.trieda); zavri(); }}
                  className="w-full text-left rounded-xl px-3 py-2 hover:bg-cream transition"
                >
                  <span className="block text-[13.5px] font-bold text-ink">{b.nazov}</span>
                  <span className="block text-[11.5px] text-ink-muted">{b.popis}</span>
                </button>
              ))}
            </div>
          )}
        </Ponuka>
        <Tl title="Vodorovná čiara" onClick={() => vlozNaUroven("<hr><p><br></p>")}><Minus size={16} /></Tl>
        <Tl title="Zrušiť formátovanie" onClick={() => prikaz("removeFormat")}><Eraser size={16} /></Tl>
      </div>

      <input
        ref={subor}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void nahrajObrazok(f);
        }}
      />

      {chyba && <p className="px-5 pt-3 text-[12.5px] text-red-600">{chyba}</p>}

      {/* Plocha na písanie. Trieda `clanok` je tá istá, akú má hotový článok
          na webe — preto tu vzhľad sedí bez ďalšieho nastavovania. */}
      <div
        ref={plocha}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Text článku"
        data-vyzva="Začnite písať článok…"
        data-prazdne={value ? undefined : "1"}
        onInput={posli}
        onFocus={(e) => priprav(e.currentTarget)}
        onBlur={posli}
        onPaste={prilep}
        onKeyUp={obnovStav}
        onMouseUp={obnovStav}
        className="clanok editor-plocha px-5 sm:px-7 py-6 focus:bg-brand-50/20 transition-colors"
      />

      {odkazOkno && (
        <OdkazOkno
          clanky={clanky}
          onZavri={() => setOdkazOkno(false)}
          onUloz={(href) => {
            plocha.current?.focus();
            obnovVyber();
            prikaz("createLink", href);
          }}
        />
      )}
    </div>
  );
}
