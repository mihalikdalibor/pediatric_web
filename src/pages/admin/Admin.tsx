import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard, Bell, Palmtree, Clock, Type, Users, HelpCircle, CreditCard, BookOpen, MapPin, Settings, LogOut,
  ExternalLink, Download, Upload, RotateCcw, UploadCloud, History, ShieldCheck, HardHat, Images, Newspaper, Contact,
  ToggleRight, Footprints, Mail, Menu, X,
} from "lucide-react";
import { Logo } from "@/components/decor/Logo";
import { useCms } from "@/cms/store";
import { looksLikeContent } from "@/cms/store";
import * as api from "@/cms/api";
import { getClinicStatus, visibleAnnouncements, MAX_OZNAMOV, vacationActive, formatDateSk } from "@/lib/utils";
import { AdminCard, SaveBar } from "./AdminUI";
import { FotkyTab, miestaFotiek } from "./AdminFotky";
import { ZverejnenieProvider } from "./zverejnenie";
import { LoginView } from "./LoginView";
import { PublishCard, ZalohyTab, BezpecnostTab } from "./AdminServer";
import { UdrzbaTab } from "./AdminMaintenance";
import { UnsavedProvider, LEAVE_MSG } from "./unsaved";
import {
  OznamyTab, DovolenkaTab, HodinyTab, FormularTab, TextyTab, TimTab, KolektivTab, GaleriaTab, FaqTab, CennikTab,
  StrankyTab, KontaktTab, SekcieTab,
} from "./AdminEditors";
import { BlogTab } from "./AdminBlog";
import { cn } from "@/lib/utils";

/* ─── Prehľad ─────────────────────────────────────────────────── */

const ULOHY = [
  { tab: "oznamy", novy: true, nadpis: "Pridať oznam", text: "Zmena hodín, epidémia, novinka", farba: "#FFC93C" },
  { tab: "clanky", novy: true, nadpis: "Napísať článok", text: "Rady a postupy pre rodičov", farba: "#A9DD3B" },
  { tab: "dovolenka", nadpis: "Nastaviť dovolenku", text: "Zapne sa a vypne sama", farba: "#8FD8EF" },
  { tab: "hodiny", nadpis: "Zmeniť hodiny", text: "Prepíšu sa všade naraz", farba: "#FF9DB0" },
  { tab: "fotky", nadpis: "Vymeniť fotky", text: "Všetky na jednom mieste", farba: "#FF9457" },
];

function PrehladTab({ goTo }: { goTo: (tab: string, novy?: boolean) => void }) {
  const { content } = useCms();
  const { status } = getClinicStatus(content.hours, content.vacation);
  const oznamy = visibleAnnouncements(content.announcements).slice(0, MAX_OZNAMOV);
  const vac = vacationActive(content.vacation);
  const fotky = miestaFotiek(content, () => {}).slice(0, 2).flatMap((g) => g.miesta);
  const chyba = fotky.filter((m) => !m.foto.url);
  const karta = "text-left rounded-[1.75rem] p-5 lg:p-6 text-ink transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ink/40";

  return (
    <div className="space-y-6">
      <h2 className="font-heading font-black text-ink text-[clamp(1.8rem,4vw,2.6rem)] leading-tight tracking-[-0.02em]">Čo chcete urobiť?</h2>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
        {ULOHY.map((u) => (
          <button key={u.nadpis} onClick={() => goTo(u.tab, u.novy)} className={karta} style={{ background: u.farba }}>
            <span className="block font-heading font-extrabold text-[1.15rem] lg:text-[1.35rem] leading-tight">{u.nadpis}</span>
            <span className="block mt-1.5 text-[14.5px] leading-snug">{u.text}</span>
          </button>
        ))}
        <a href="/?upravit=1" className={cn(karta, "bg-[#24500B] text-white")}>
          <span className="block font-heading font-extrabold text-[1.15rem] lg:text-[1.35rem] leading-tight">Upraviť texty priamo na webe</span>
          <span className="block mt-1.5 text-[14.5px] leading-snug">Kliknete na text a prepíšete ho</span>
        </a>
      </div>

      <AdminCard title="Čo práve vidia rodičia">
        <ul className="space-y-2.5 text-[15.5px] text-ink leading-relaxed">
          <li><strong>Ambulancia:</strong> {status === "open" ? "otvorená" : status === "vacation" ? "dovolenka" : "zatvorená"}{vac && content.vacation.to && ` do ${formatDateSk(content.vacation.to)}`}</li>
          <li><strong>Oznamy:</strong> {oznamy.length ? oznamy.map((o) => o.title || "Bez názvu").join(", ") : "žiadne"}</li>
          <li><strong>Články:</strong> {content.blog.posts.filter((p) => p.published).length} na webe{content.blog.posts.some((p) => !p.published) && `, ${content.blog.posts.filter((p) => !p.published).length} rozpísané`}</li>
          {chyba.length > 0 && (
            <li>
              <strong>Chýbajú fotky:</strong> {chyba.map((m) => m.nazov).join(", ")}.{" "}
              <button onClick={() => goTo("fotky")} className="font-bold text-brand-700 underline underline-offset-4 hover:no-underline">Doplniť</button>
            </li>
          )}
        </ul>
      </AdminCard>

      <SaveBar dirty={false} saved={false} onSave={() => {}} onDiscard={() => {}} />
    </div>
  );
}

/* ─── Publikovanie a nastavenia ───────────────────────────────── */

function PublikovanieTab() {
  return (
    <div className="space-y-4">
      <PublishCard />
    </div>
  );
}

function NastaveniaTab() {
  const { exportJson, replaceAll, resetLocal, hasDraft } = useCms();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const download = () => {
    const blob = new Blob([exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "content.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const onImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const json = JSON.parse(String(reader.result));
        if (!looksLikeContent(json)) throw new Error("shape");
        replaceAll(json);
        setImportMsg({ ok: true, text: "Obsah bol načítaný. Skontrolujte web a zverejnite ho." });
      } catch {
        setImportMsg({ ok: false, text: "Súbor sa nepodarilo načítať – nie je to platný content.json." });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4">
      <AdminCard title="Záloha do súboru">
        <p className="text-[13.5px] text-ink-light leading-relaxed mb-4">
          Zverejnenie aj zálohy sa ukladajú na serveri, toto je navyše – stiahnutie obsahu
          do súboru k sebe na počítač, prípadne načítanie obsahu zo súboru späť.
          Hodí sa pri sťahovaní webu inam.
        </p>
        <div className="flex flex-wrap gap-3">
          <button onClick={download} className="btn btn-ghost px-5 py-2.5 text-[13px]">
            <Download size={15} /> Stiahnuť content.json
          </button>
          <button onClick={() => fileRef.current?.click()} className="btn btn-ghost px-5 py-2.5 text-[13px]">
            <Upload size={15} /> Načítať zo súboru
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImport(f);
              e.target.value = "";
            }}
          />
        </div>
        {importMsg && (
          <p className={cn(
            "mt-3 text-[13px] rounded-xl px-3.5 py-2.5 border",
            importMsg.ok ? "text-brand-800 bg-brand-50 border-brand-200" : "text-red-600 bg-red-50 border-red-200",
          )}>
            {importMsg.text}
          </p>
        )}
      </AdminCard>

      <AdminCard title="Zahodenie rozpracovaných úprav">
        <p className="text-[13.5px] text-ink-light leading-relaxed mb-4">
          Zmaže úpravy, ktoré ste zatiaľ nezverejnili, a vráti obsah do stavu,
          v akom je práve na webe. Zverejnená verzia zostane nedotknutá.
        </p>
        <button
          onClick={() => {
            if (window.confirm("Naozaj zahodiť všetky nezverejnené úpravy?")) resetLocal();
          }}
          disabled={!hasDraft}
          className="btn px-5 py-2.5 text-[13px] bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 disabled:opacity-40 disabled:pointer-events-none"
        >
          <RotateCcw size={15} /> Zahodiť nezverejnené úpravy
        </button>
      </AdminCard>
    </div>
  );
}

/* ─── Shell ───────────────────────────────────────────────────── */

/* group = skupina v menu; web = kam sa záložka zobrazí na webe (odkaz v hlavičke) */
const TABS = [
  { id: "prehlad", label: "Prehľad", icon: LayoutDashboard, group: "bezne" },
  { id: "oznamy", label: "Oznamy", icon: Bell, group: "bezne", web: "/#oznamy" },
  { id: "clanky", label: "Články", icon: Newspaper, group: "bezne", web: "/clanky" },
  { id: "dovolenka", label: "Dovolenka", icon: Palmtree, group: "bezne", web: "/" },
  { id: "hodiny", label: "Otváracie hodiny", icon: Clock, group: "bezne", web: "/#hodiny" },
  { id: "fotky", label: "Fotky", icon: Images, group: "bezne", web: "/" },
  { id: "texty", label: "Texty na úvode", icon: Type, group: "obsah", web: "/" },
  { id: "faq", label: "Časté otázky", icon: HelpCircle, group: "obsah", web: "/#faq" },
  { id: "formular", label: "Kontaktný formulár", icon: Mail, group: "obsah", web: "/#formular" },
  { id: "cennik", label: "Cenník", icon: CreditCard, group: "obsah", web: "/cennik" },
  { id: "tim", label: "Náš tím", icon: Users, group: "obsah", web: "/#tim" },
  { id: "kolektiv", label: "Životopisy", icon: Contact, group: "obsah", web: "/kolektiv" },
  { id: "stranky", label: "Služby, poradenstvo, návody", icon: BookOpen, group: "obsah", web: "/sluzby" },
  { id: "galeria", label: "Prehliadka ambulancie", icon: Footprints, group: "obsah", web: "/#galeria" },
  { id: "kontakt", label: "Kontakt a firma", icon: MapPin, group: "obsah", web: "/#kontakt" },
  { id: "sekcie", label: "Čo sa na webe ukazuje", icon: ToggleRight, group: "obsah", web: "/" },
  { id: "zalohy", label: "Vrátiť staršiu verziu", icon: History, group: "nastavenia" },
  { id: "publikovanie", label: "Zverejnenie", icon: UploadCloud, group: "nastavenia" },
  { id: "udrzba", label: "Režim údržby", icon: HardHat, group: "nastavenia" },
  { id: "bezpecnost", label: "Heslo a bezpečnosť", icon: ShieldCheck, group: "nastavenia" },
  { id: "nastavenia", label: "Záloha do súboru", icon: Settings, group: "nastavenia" },
];

const SKUPINY = [
  { id: "bezne", nazov: "Bežné veci" },
  { id: "obsah", nazov: "Obsah webu" },
  { id: "nastavenia", nazov: "Pokročilé" },
];

export default function Admin() {
  const [user, setUser] = useState<string | null>(null);
  const [tab, setTab] = useState("prehlad");
  /** Záložka sa má otvoriť rovno s novou položkou (tlačidlá na Prehľade). */
  const [novy, setNovy] = useState(false);
  const [ponuka, setPonuka] = useState(false);

  /*
   * Platnosť relácie posudzuje SERVER — v prehliadači nie je nič, čím by sa
   * dala predĺžiť alebo predstierať. Priebežne sa pýtame, či ešte platí;
   * po vypršaní nečinnosťou používateľa vrátime na prihlásenie.
   */
  useEffect(() => {
    if (!user) return;
    const check = window.setInterval(async () => {
      const r = await api.authState();
      if (api.isOk(r) && !r.user) setUser(null);
    }, 60_000);
    return () => window.clearInterval(check);
  }, [user]);

  /* Neuložené zmeny nahlasujú časti, ktoré ich majú (useSection, údržba). */
  const [dirtyIds, setDirtyIds] = useState<Set<string>>(() => new Set());
  const report = useCallback((id: string, dirty: boolean) => {
    setDirtyIds((prev) => {
      if (prev.has(id) === dirty) return prev;
      const next = new Set(prev);
      if (dirty) next.add(id); else next.delete(id);
      return next;
    });
  }, []);
  const dirtyAny = dirtyIds.size > 0;
  const { hasDraft } = useCms();

  const confirmLeave = () => !dirtyAny || window.confirm(LEAVE_MSG);
  const goTab = (id: string, sNovym = false) => {
    setPonuka(false);
    if (id === tab || !confirmLeave()) return;
    setNovy(sNovym);
    setTab(id);
    window.scrollTo(0, 0);
  };

  /* Zatvorenie alebo obnovenie okna s neuloženými zmenami. */
  useEffect(() => {
    if (!dirtyAny) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirtyAny]);

  const signOut = async () => {
    await api.logout();
    setUser(null);
  };

  if (!user) return <LoginView onSuccess={setUser} />;

  const current = TABS.find((t) => t.id === tab);

  const stav = dirtyAny
    ? { label: "Neuložené zmeny", bodka: "bg-[#B93A0C]" }
    : hasDraft
      ? { label: "Ešte nie je na webe", bodka: "bg-[#FFC93C]" }
      : { label: "Všetko je na webe", bodka: "bg-brand-600" };

  const zoznam = (
    <nav aria-label="Časti administrácie" className="p-3">
      {SKUPINY.map((g) => {
        const polozky = TABS.filter((t) => t.group === g.id).map((t) => (
          <button
            key={t.id}
            onClick={() => goTab(t.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3.5 min-h-[44px] py-2 rounded-xl text-[15px] font-semibold text-left leading-tight transition-colors",
              tab === t.id ? "bg-[#24500B] text-white" : "text-ink hover:bg-cream",
            )}
            aria-current={tab === t.id ? "page" : undefined}
          >
            <t.icon size={18} aria-hidden className="flex-shrink-0" />
            {t.label}
          </button>
        ));
        // Pokročilé veci treba raz za čas, preto sú zbalené.
        return g.id === "nastavenia" ? (
          <details key={g.id} open={current?.group === g.id || undefined} className="mt-3 border-t border-line pt-3">
            <summary className="px-3.5 py-2 text-[14px] font-bold text-ink-light cursor-pointer">{g.nazov}</summary>
            {polozky}
          </details>
        ) : (
          <div key={g.id} className={g.id === "obsah" ? "mt-3 border-t border-line pt-3" : ""}>
            {g.id === "obsah" && <p className="px-3.5 py-2 text-[14px] font-bold text-ink-light">{g.nazov}</p>}
            {polozky}
          </div>
        );
      })}
      <div className="mt-3 border-t border-line pt-3">
        <Link to="/" onClick={(e) => { if (!confirmLeave()) e.preventDefault(); }} className="flex items-center gap-3 px-3.5 min-h-[44px] rounded-xl text-[15px] font-semibold text-ink hover:bg-cream">
          <ExternalLink size={18} aria-hidden /> Pozrieť web
        </Link>
        <button onClick={() => { if (confirmLeave()) void signOut(); }} className="w-full flex items-center gap-3 px-3.5 min-h-[44px] rounded-xl text-[15px] font-semibold text-ink hover:bg-cream">
          <LogOut size={18} aria-hidden /> Odhlásiť sa
        </button>
      </div>
    </nav>
  );

  return (
    <ZverejnenieProvider>
    <div className="min-h-screen bg-cream lg:flex">
      {/* Počítač: ponuka vľavo */}
      <aside className="hidden lg:block w-[290px] flex-shrink-0 bg-white border-r border-line">
        <div className="sticky top-0 max-h-screen overflow-y-auto">
          <div className="px-6 py-5 flex items-center gap-3 border-b border-line">
            <Logo className="h-[42px] w-auto flex-shrink-0" />
            <p className="min-w-0 leading-tight">
              <span className="block font-heading font-extrabold text-ink text-[16px]">Správa webu</span>
              <span className="block text-[13.5px] text-ink-light truncate">{user}</span>
            </p>
          </div>
          {zoznam}
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-20 bg-white border-b border-line px-4 sm:px-8 h-[64px] flex items-center gap-3">
          <button onClick={() => setPonuka((v) => !v)} aria-expanded={ponuka} className="lg:hidden inline-flex items-center gap-2 h-11 px-4 -ml-1 rounded-full bg-[#24500B] text-white text-[15px] font-bold flex-shrink-0">
            {ponuka ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />} Ponuka
          </button>
          <h1 className="font-heading font-extrabold text-ink text-[17px] sm:text-[20px] leading-tight min-w-0">{current?.label}</h1>
          {current?.web && (
            <a href={current.web} target="_blank" rel="noopener" className="hidden sm:inline text-[14.5px] font-semibold text-brand-700 hover:underline underline-offset-4 whitespace-nowrap">Pozrieť na webe</a>
          )}
          <span title={stav.label} className="ml-auto inline-flex items-center gap-2 text-[14.5px] font-semibold text-ink whitespace-nowrap">
            <span aria-hidden className={cn("w-3 h-3 rounded-full", stav.bodka)} />
            <span className="sr-only sm:not-sr-only">{stav.label}</span>
          </span>
        </header>
        {ponuka && <div className="lg:hidden fixed inset-x-0 top-[64px] bottom-0 z-30 overflow-y-auto bg-white">{zoznam}</div>}

        {/* Písanie článku potrebuje širší stĺpec než formuláre — inak sa
            lišta editora zalomí do dvoch riadkov a text sa píše do úzkeho
            prúžka, v ktorom sa dĺžka odstavcov odhaduje ťažko. */}
        <UnsavedProvider value={report}>
          <main className={cn("px-4 sm:px-8 py-6", tab === "clanky" ? "max-w-5xl" : "max-w-4xl")}>
            {tab === "prehlad" && <PrehladTab goTo={goTab} />}
            {tab === "oznamy" && <OznamyTab key="oznamy" novy={novy} />}
            {tab === "dovolenka" && <DovolenkaTab key="dovolenka" />}
            {tab === "hodiny" && <HodinyTab key="hodiny" />}
            {tab === "sekcie" && <SekcieTab key="sekcie" />}
            {tab === "fotky" && <FotkyTab key="fotky" />}
            {tab === "formular" && <FormularTab key="formular" />}
            {tab === "texty" && <TextyTab key="texty" />}
            {tab === "tim" && <TimTab key="tim" />}
            {tab === "kolektiv" && <KolektivTab key="kolektiv" />}
            {tab === "galeria" && <GaleriaTab key="galeria" />}
            {tab === "faq" && <FaqTab key="faq" />}
            {tab === "cennik" && <CennikTab key="cennik" />}
            {tab === "stranky" && <StrankyTab key="stranky" />}
            {tab === "clanky" && <BlogTab key="clanky" novy={novy} />}
            {tab === "kontakt" && <KontaktTab key="kontakt" />}
            {tab === "udrzba" && <UdrzbaTab key="udrzba" />}
            {tab === "publikovanie" && <PublikovanieTab />}
            {tab === "zalohy" && <ZalohyTab key="zalohy" />}
            {tab === "bezpecnost" && <BezpecnostTab key="bezpecnost" me={user} />}
            {tab === "nastavenia" && <NastaveniaTab />}
          </main>
        </UnsavedProvider>
      </div>
    </div>
    </ZverejnenieProvider>
  );
}
