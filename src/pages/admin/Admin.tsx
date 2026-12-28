import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard, Bell, Palmtree, Clock, Type, Users, HelpCircle, CreditCard,
  BookOpen, MapPin, Settings, LogOut, ExternalLink, Download, Upload, RotateCcw,
  ShieldAlert, UploadCloud, History, ShieldCheck, HardHat, Images, Newspaper, Contact,
  ToggleRight, ArrowUpRight,
} from "lucide-react";
import { Logo } from "@/components/decor/Logo";
import { useCms } from "@/cms/store";
import { looksLikeContent } from "@/cms/store";
import * as api from "@/cms/api";
import { getClinicStatus, visibleAnnouncements, vacationActive, formatDateSk } from "@/lib/utils";
import { AdminCard } from "./AdminUI";
import { LoginView } from "./LoginView";
import { PublishCard, ZalohyTab, BezpecnostTab } from "./AdminServer";
import { UdrzbaTab } from "./AdminMaintenance";
import { UnsavedProvider, LEAVE_MSG } from "./unsaved";
import {
  OznamyTab, DovolenkaTab, HodinyTab, TextyTab, TimTab, KolektivTab, GaleriaTab, FaqTab, CennikTab,
  StrankyTab, KontaktTab, SekcieTab,
} from "./AdminEditors";
import { BlogTab } from "./AdminBlog";
import { cn } from "@/lib/utils";

/* ─── Prehľad ─────────────────────────────────────────────────── */

function PrehladTab({ goTo }: { goTo: (tab: string) => void }) {
  const { content, hasDraft } = useCms();
  const { status } = getClinicStatus(content.hours, content.vacation);
  const visible = visibleAnnouncements(content.announcements);
  const vac = vacationActive(content.vacation);

  const statusUi = {
    open: { label: "Otvorené", cls: "bg-emerald-100 text-emerald-800 border-emerald-300" },
    closed: { label: "Zatvorené", cls: "bg-rose-100 text-rose-700 border-rose-300" },
    vacation: { label: "Dovolenka", cls: "bg-amber-100 text-amber-800 border-amber-300" },
  }[status];

  const stats = [
    { n: visible.length, label: "aktívne oznamy", tab: "oznamy" },
    { n: content.blog.posts.filter((p) => p.published).length, label: "články na webe", tab: "clanky" },
    { n: content.faq.length, label: "otázky vo FAQ", tab: "faq" },
    { n: content.services.length, label: "položky cenníka", tab: "cennik" },
    { n: content.team.members.length, label: "členovia tímu", tab: "tim" },
  ];

  return (
    <div className="space-y-4">
      <AdminCard title="Stav ambulancie">
        <div className="flex flex-wrap items-center gap-3">
          <span className={cn("inline-flex items-center gap-2 px-4 py-2 rounded-full border text-[13.5px] font-bold", statusUi.cls)}>
            <span className="w-2 h-2 rounded-full bg-current opacity-70" />
            Práve teraz: {statusUi.label}
          </span>
          {vac && content.vacation.to && (
            <span className="text-[13px] text-ink-light">Dovolenka do {formatDateSk(content.vacation.to)}</span>
          )}
          <button onClick={() => goTo("dovolenka")} className="btn btn-ghost px-4 py-2 text-[12.5px] ml-auto">
            <Palmtree size={14} /> {vac ? "Upraviť dovolenku" : "Nastaviť dovolenku"}
          </button>
        </div>
      </AdminCard>

      {hasDraft && (
        <AdminCard>
          <div className="flex items-start gap-3">
            <ShieldAlert size={20} className="text-coral flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-ink text-[14px] mb-1">Máte nepublikované zmeny</p>
              <p className="text-[13px] text-ink-light leading-relaxed">
                Uložené úpravy zatiaľ vidíte len vy v tomto prehliadači. Publikovaním
                ich zapíšeme na server a uvidia ich všetci návštevníci.
              </p>
            </div>
            <button onClick={() => goTo("publikovanie")} className="btn btn-coral px-4 py-2 text-[12.5px] flex-shrink-0">
              <UploadCloud size={14} /> Publikovať
            </button>
          </div>
        </AdminCard>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-4">
        {stats.map((st) => (
          <button
            key={st.label}
            onClick={() => goTo(st.tab)}
            className="rounded-2xl border border-line bg-white shadow-soft p-5 text-left hover:border-brand-400/50 hover:shadow-card transition group"
          >
            <span className="block font-heading font-black text-3xl text-brand-600 group-hover:scale-105 origin-left transition-transform">{st.n}</span>
            <span className="block text-[12px] text-ink-muted font-semibold mt-1">{st.label}</span>
          </button>
        ))}
      </div>

      <AdminCard title="Ako to funguje">
        <ol className="space-y-2.5 text-[13.5px] text-ink-light leading-relaxed list-decimal pl-5">
          <li><strong className="text-ink">Upravte obsah</strong> v ľavom menu – texty, hodiny, oznamy, cenník…</li>
          <li><strong className="text-ink">Uložte zmeny</strong> – okamžite ich uvidíte na webe v tomto prehliadači (živý náhľad).</li>
          <li><strong className="text-ink">Publikujte</strong> – jedným tlačidlom v sekcii Publikovanie. Zmeny sú hneď na webe a automaticky sa uloží záloha, ku ktorej sa dá vrátiť.</li>
        </ol>
      </AdminCard>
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
        setImportMsg({ ok: true, text: "Obsah bol načítaný. Skontrolujte web a publikujte." });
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
          Publikovanie aj zálohy riešime na serveri, toto je navyše – stiahnutie obsahu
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
          Zmaže úpravy, ktoré ste zatiaľ nepublikovali, a vráti obsah do stavu,
          v akom je práve na webe. Publikovaná verzia zostane nedotknutá.
        </p>
        <button
          onClick={() => {
            if (window.confirm("Naozaj zahodiť všetky nepublikované úpravy?")) resetLocal();
          }}
          disabled={!hasDraft}
          className="btn px-5 py-2.5 text-[13px] bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 disabled:opacity-40 disabled:pointer-events-none"
        >
          <RotateCcw size={15} /> Zahodiť nepublikované úpravy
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
  { id: "dovolenka", label: "Dovolenka", icon: Palmtree, group: "bezne", web: "/" },
  { id: "hodiny", label: "Ordinačné hodiny", icon: Clock, group: "bezne", web: "/#hodiny" },
  { id: "sekcie", label: "Sekcie webu", icon: ToggleRight, group: "obsah", web: "/" },
  { id: "texty", label: "Texty webu", icon: Type, group: "obsah", web: "/" },
  { id: "tim", label: "Náš tím", icon: Users, group: "obsah", web: "/#tim" },
  { id: "kolektiv", label: "Kolektív", icon: Contact, group: "obsah", web: "/kolektiv" },
  { id: "galeria", label: "Galéria", icon: Images, group: "obsah", web: "/#galeria" },
  { id: "faq", label: "Časté otázky", icon: HelpCircle, group: "obsah", web: "/#faq" },
  { id: "cennik", label: "Cenník", icon: CreditCard, group: "obsah", web: "/cennik" },
  { id: "stranky", label: "Stránky pre rodičov", icon: BookOpen, group: "obsah", web: "/sluzby" },
  { id: "clanky", label: "Články (blog)", icon: Newspaper, group: "obsah", web: "/clanky" },
  { id: "kontakt", label: "Kontakt a údaje", icon: MapPin, group: "nastavenia", web: "/#kontakt" },
  { id: "udrzba", label: "Režim údržby", icon: HardHat, group: "nastavenia" },
  { id: "publikovanie", label: "Publikovanie", icon: UploadCloud, group: "nastavenia" },
  { id: "zalohy", label: "Zálohy", icon: History, group: "nastavenia" },
  { id: "bezpecnost", label: "Bezpečnosť", icon: ShieldCheck, group: "nastavenia" },
  { id: "nastavenia", label: "Nastavenia", icon: Settings, group: "nastavenia" },
];

const GROUP_LABELS: Record<string, string> = { bezne: "Bežné veci", obsah: "Obsah webu", nastavenia: "Nastavenia" };

export default function Admin() {
  const [user, setUser] = useState<string | null>(null);
  const [tab, setTab] = useState("prehlad");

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
  const goTab = (id: string) => {
    if (id !== tab && confirmLeave()) setTab(id);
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
  const ActiveIcon = current?.icon ?? LayoutDashboard;

  const stav = dirtyAny
    ? { label: "Neuložené zmeny", cls: "bg-coral/10 text-coral-dark border-coral/30" }
    : hasDraft
      ? { label: "Uložené, nezverejnené", cls: "bg-amber-100 text-amber-800 border-amber-300" }
      : { label: "Všetko zverejnené", cls: "bg-emerald-100 text-emerald-800 border-emerald-300" };
  const stavObsah = (
    <>
      <span className="w-2 h-2 rounded-full bg-current" />
      <span className="hidden sm:inline">{stav.label}</span>
    </>
  );
  const stavCls = cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[12px] font-bold", stav.cls);

  return (
    <div className="min-h-screen bg-cream flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 lg:min-h-screen bg-white border-b lg:border-b-0 lg:border-r border-line flex-shrink-0">
        <div className="p-5 flex items-center gap-3 border-b border-line">
          <Logo className="h-[36px] w-auto flex-shrink-0" />
          <div className="leading-tight min-w-0">
            <p className="font-heading font-extrabold text-ink text-[13.5px] truncate">Administrácia</p>
            <p className="text-[11px] text-ink-muted truncate">Prihlásený: {user}</p>
          </div>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar" aria-label="Sekcie administrácie">
          {TABS.map((t, i) => (
            <Fragment key={t.id}>
              {(i === 0 || TABS[i - 1].group !== t.group) && (
                <p className="hidden lg:block px-3.5 pt-4 pb-1 text-[11px] font-bold uppercase tracking-[0.08em] text-ink-muted">
                  {GROUP_LABELS[t.group]}
                </p>
              )}
              <button
                onClick={() => goTab(t.id)}
                className={cn(
                  "flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold whitespace-nowrap transition text-left",
                  tab === t.id
                    ? "bg-brand-50 text-brand-800"
                    : "text-ink-light hover:bg-cream hover:text-ink",
                )}
                aria-current={tab === t.id ? "page" : undefined}
              >
                <t.icon size={16} className={tab === t.id ? "text-brand-600" : "text-ink-muted"} />
                {t.label}
                {tab === t.id && dirtyAny && (
                  <span className="ml-auto w-2 h-2 rounded-full bg-coral" title="Neuložené zmeny" />
                )}
              </button>
            </Fragment>
          ))}
        </nav>

        <div className="p-3 lg:mt-auto border-t border-line hidden lg:block">
          <Link
            to="/"
            onClick={(e) => { if (!confirmLeave()) e.preventDefault(); }}
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-ink-light hover:bg-cream transition"
          >
            <ExternalLink size={15} /> Zobraziť web
          </Link>
          <button
            onClick={() => { if (confirmLeave()) void signOut(); }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-ink-light hover:bg-red-50 hover:text-red-600 transition"
          >
            <LogOut size={15} /> Odhlásiť sa
          </button>
        </div>
      </aside>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-20 bg-cream/90 backdrop-blur-md border-b border-line px-5 sm:px-8 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-wrap">
            <h1 className="font-heading font-extrabold text-ink text-lg flex items-center gap-2.5">
              <ActiveIcon size={19} className="text-brand-600" />
              {current?.label}
            </h1>
            {current?.web && (
              <a
                href={current.web}
                target="_blank"
                rel="noopener"
                className="hidden sm:inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand-700 hover:text-brand-800"
              >
                Kde sa to zobrazí <ArrowUpRight size={14} />
              </a>
            )}
          </div>
          <div className="flex items-center gap-2">
            {hasDraft && !dirtyAny ? (
              <button onClick={() => goTab("publikovanie")} title={stav.label} className={stavCls}>
                {stavObsah}
              </button>
            ) : (
              <span title={stav.label} className={stavCls}>{stavObsah}</span>
            )}
            <Link
              to="/"
              onClick={(e) => { if (!confirmLeave()) e.preventDefault(); }}
              className="btn btn-ghost px-4 py-2 text-[12.5px] lg:hidden"
            >
              <ExternalLink size={13} /> Web
            </Link>
            <button
              onClick={() => { if (confirmLeave()) void signOut(); }}
              className="btn px-4 py-2 text-[12.5px] bg-white border border-line text-ink-light hover:text-red-600 hover:border-red-200 lg:hidden"
            >
              <LogOut size={13} />
            </button>
          </div>
        </header>

        {/* Písanie článku potrebuje širší stĺpec než formuláre — inak sa
            lišta editora zalomí do dvoch riadkov a text sa píše do úzkeho
            prúžka, v ktorom sa dĺžka odstavcov odhaduje ťažko. */}
        <UnsavedProvider value={report}>
          <main className={cn("px-5 sm:px-8 py-6", tab === "clanky" ? "max-w-5xl" : "max-w-4xl")}>
            {tab === "prehlad" && <PrehladTab goTo={goTab} />}
            {tab === "oznamy" && <OznamyTab key="oznamy" />}
            {tab === "dovolenka" && <DovolenkaTab key="dovolenka" />}
            {tab === "hodiny" && <HodinyTab key="hodiny" />}
            {tab === "sekcie" && <SekcieTab key="sekcie" />}
            {tab === "texty" && <TextyTab key="texty" />}
            {tab === "tim" && <TimTab key="tim" />}
            {tab === "kolektiv" && <KolektivTab key="kolektiv" />}
            {tab === "galeria" && <GaleriaTab key="galeria" />}
            {tab === "faq" && <FaqTab key="faq" />}
            {tab === "cennik" && <CennikTab key="cennik" />}
            {tab === "stranky" && <StrankyTab key="stranky" />}
            {tab === "clanky" && <BlogTab key="clanky" />}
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
  );
}
