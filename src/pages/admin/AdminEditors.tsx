import { useEffect, useRef, useState } from "react";
import { ChevronUp, ChevronDown, Trash2, Lock } from "lucide-react";
import { useCms } from "@/cms/store";
import { DEFAULT_CONTENT } from "@/cms/defaults";
import { MAX_OZNAMOV, cn, formatDateSk } from "@/lib/utils";
import type {
  Announcement, Vacation, HoursRow, DayKey, TeamMember, TeamProfile, Faq, Service, Article, SiteContent,
  SekciaKluc, UvodKluc, Fotka,
} from "@/cms/types";
import { DAY_ORDER, DAY_LABELS, STRANKY, UVOD_SEKCIE, sekciaZapnuta, uvodPrepinac } from "@/data/content";
import {
  Field, Area, Select, Toggle, AdminCard, ListItemCard, AddButton, SaveBar,
  ImageField, moveItem, nextId, ICON_OPTIONS, useSection, Group, ResetButton, clone,
} from "./AdminUI";

/** Farby avatara pre členov tímu — zhodné s paletou webu. */
const TONE_OPTIONS = [
  { value: "brand", label: "Zelená" },
  { value: "coral", label: "Oranžová" },
  { value: "sky", label: "Modrá" },
  { value: "gold", label: "Zlatá" },
  { value: "violet", label: "Fialová" },
  { value: "rose", label: "Ružová" },
  { value: "teal", label: "Tyrkysová" },
  { value: "slate", label: "Sivozelená" },
];

/* ─── Oznamy ──────────────────────────────────────────────────── */

const DRUHY: { value: Announcement["category"]; farba: string }[] = [
  { value: "Informácia", farba: "#A9DD3B" },
  { value: "Dôležité", farba: "#B93A0C" },
  { value: "Novinka", farba: "#FFC93C" },
  { value: "Zmena", farba: "#FF9DB0" },
];

const dnesIso = () => new Date().toLocaleDateString("sv-SE");

/** Čo sa s oznamom práve deje — slovami, nie z troch polí naraz. */
function stavOznamu(a: Announcement): { text: string; zivy: boolean } {
  const dnes = dnesIso();
  if (!a.active) return { text: "Vypnutý, na webe nie je", zivy: false };
  if (a.dateTo && a.dateTo < dnes) return { text: "Skončil, na webe už nie je", zivy: false };
  if (a.dateFrom && a.dateFrom > dnes) return { text: `Ukáže sa od ${formatDateSk(a.dateFrom)}`, zivy: false };
  return { text: a.dateTo ? `Zobrazuje sa do ${formatDateSk(a.dateTo)}` : "Zobrazuje sa rodičom", zivy: true };
}

export function OznamyTab({ novy = false }: { novy?: boolean }) {
  const { content, patch } = useCms();
  const s = useSection([...content.announcements].sort((a, b) => (b.priority || 0) - (a.priority || 0)), (v) => patch({ announcements: v }));
  const list = s.draft;

  // Poradie na webe určuje `priority`; tu sa mení šípkami, číslo netreba poznať.
  const uloz = (v: Announcement[]) => s.setDraft(v.map((a, i) => ({ ...a, priority: v.length - i })));
  const uprav = (i: number, part: Partial<Announcement>) => s.setDraft(list.map((a, idx) => (idx === i ? { ...a, ...part } : a)));
  const pridaj = () => uloz([{
    id: nextId(list), title: "", text: "", category: "Informácia", priority: 0, banner: false, active: true, dateFrom: null, dateTo: null,
  }, ...list]);

  // Poradie oznamov, ktoré by sa dnes ukázali; na web sa zmestí prvých šesť.
  const zive = list.filter((a) => stavOznamu(a).zivy).map((a) => a.id);
  const navyse = new Set(zive.slice(MAX_OZNAMOV));

  const pridane = useRef(false);
  useEffect(() => { if (novy && !pridane.current) { pridane.current = true; pridaj(); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-4">
      <AddButton label="Pridať oznam" onClick={pridaj} />
      {navyse.size > 0 && (
        <p className="rounded-2xl bg-[#FFF1CC] px-5 py-4 text-[16px] text-ink leading-relaxed">
          Zapnutých oznamov je {zive.length}, na webe sa ukáže prvých {MAX_OZNAMOV}. Starší vypnite alebo zmažte, prípadne zmeňte poradie šípkami.
        </p>
      )}
      {!list.length && <p className="text-center text-[17px] text-ink-light py-4">Zatiaľ nemáte žiadny oznam. Na webe sa táto časť neukazuje.</p>}

      {list.map((a, i) => {
        const st = navyse.has(a.id) ? { text: `Nezmestí sa, na webe je najviac ${MAX_OZNAMOV} oznamov`, zivy: false } : stavOznamu(a);
        return (
          <ListItemCard
            key={a.id}
            onDelete={() => uloz(list.filter((_, idx) => idx !== i))}
            onUp={() => uloz(moveItem(list, i, -1))}
            onDown={() => uloz(moveItem(list, i, 1))}
            canUp={i > 0}
            canDown={i < list.length - 1}
          >
            <p className="flex items-center gap-2 text-[16.5px] font-semibold text-ink">
              <span aria-hidden className={cn("w-2.5 h-2.5 rounded-full", st.zivy ? "bg-brand-600" : "bg-ink-muted/50")} /> {st.text}
            </p>
            <Field label="Nadpis" value={a.title} placeholder="napr. Zatvorené v pondelok" onChange={(v) => uprav(i, { title: v })} />
            <Area label="Text" value={a.text} rows={3} onChange={(v) => uprav(i, { text: v })} />
            <fieldset>
              <legend className="block text-[14.5px] font-bold text-ink-light mb-1.5">Druh a farba</legend>
              <div className="flex flex-wrap gap-2">
                {DRUHY.map((d) => (
                  <label key={d.value} className="cursor-pointer">
                    <input type="radio" name={`druh-${a.id}`} checked={a.category === d.value} onChange={() => uprav(i, { category: d.value })} className="peer sr-only" />
                    <span className="inline-flex items-center gap-2 h-11 px-4 rounded-full border-2 border-line bg-white text-[16.5px] font-semibold text-ink peer-checked:border-ink peer-focus-visible:ring-4 peer-focus-visible:ring-brand-400/40">
                      <span aria-hidden className="w-4 h-4 rounded-full" style={{ background: d.farba }} /> {d.value}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Ukázať od (nepovinné)" type="date" value={a.dateFrom ?? ""} onChange={(v) => uprav(i, { dateFrom: v || null })} />
              <Field label="Ukázať do (nepovinné)" type="date" value={a.dateTo ?? ""} onChange={(v) => uprav(i, { dateTo: v || null })} hint="Po tomto dni zmizne sám." />
            </div>
            <div className="flex flex-col gap-1">
              <Toggle label="Zapnutý" checked={a.active} onChange={(v) => uprav(i, { active: v })} />
              <Toggle label="Ukázať aj ako pás hore na každej stránke" checked={a.banner} onChange={(v) => uprav(i, { banner: v })} hint="Pre naliehavé veci, napr. náhle zatvorenie." />
            </div>
          </ListItemCard>
        );
      })}

      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}

/* ─── Dovolenka ───────────────────────────────────────────────── */

export function DovolenkaTab() {
  const { content, patch } = useCms();
  const s = useSection(content.vacation, (v) => patch({ vacation: v }));
  const v = s.draft;
  const set = (part: Partial<Vacation>) => s.setDraft({ ...v, ...part });

  return (
    <div className="space-y-4">
      <AdminCard title="Režim dovolenky">
        <p className="text-[14.5px] text-ink-light leading-relaxed mb-4">
          Na každej stránke sa hore ukáže pás s oznamom a objaví sa aj pri otváracích
          hodinách. S vyplnenými dátumami sa zapne a vypne sama, takže ju pokojne
          nastavte aj mesiac vopred.
        </p>
        <Toggle label="Dovolenka zapnutá" checked={v.active} onChange={(val) => set({ active: val })} />
      </AdminCard>

      <AdminCard title="Termín a text">
        <div className="grid sm:grid-cols-2 gap-3 mb-4">
          <Field label="Od" type="date" value={v.from} onChange={(val) => set({ from: val })} />
          <Field label="Do" type="date" value={v.to} onChange={(val) => set({ to: val })} />
        </div>
        <Area
          label="Text oznamu o dovolenke"
          value={v.text}
          rows={3}
          onChange={(val) => set({ text: val })}
          hint="Odporúčame uviesť zastupujúcu ambulanciu alebo kontakt na LSPP."
        />
      </AdminCard>

      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}

/* ─── Formulár ────────────────────────────────────────────────── */

export function FormularTab() {
  const { content, patch } = useCms();
  const s = useSection(content.contact.form, (v) => {
    // Prázdne možnosti sa zahodia aj z konceptu, inak by lišta stále hlásila neuložené zmeny.
    const cisty = { ...v, topics: v.topics.map((t) => t.trim()).filter(Boolean) };
    patch({ contact: { ...content.contact, form: cisty } });
    s.setDraft(cisty);
  });
  const f = s.draft;
  const set = (part: Partial<typeof f>) => s.setDraft({ ...f, ...part });
  const posun = (i: number, kam: number) => {
    const t = [...f.topics];
    [t[i], t[kam]] = [t[kam], t[i]];
    set({ topics: t });
  };

  const tlacidlo = "w-10 h-11 flex-shrink-0 rounded-lg grid place-items-center text-ink-light hover:text-brand-700 hover:bg-brand-50 disabled:opacity-30 transition";

  return (
    <div className="space-y-4">
      <AdminCard>
        <Toggle label="Zobraziť formulár na webe" hint="Po vypnutí zostanú v kontakte len telefón, e-mail a mapa."
          checked={f.enabled} onChange={(v) => set({ enabled: v })} />
      </AdminCard>

      <AdminCard title="Čo potrebujete?">
        <p className="text-[16px] text-ink-light leading-relaxed mb-4">
          Možnosti, z ktorých si rodič vyberie. Vybraná príde v predmete e-mailu. Keď zmažete všetky, otázka sa vo formulári neukáže.
        </p>
        <div className="space-y-3">
          {f.topics.map((t, i) => (
            <div key={i} className="flex flex-wrap sm:flex-nowrap items-center justify-end gap-1">
              <input
                aria-label={`Možnosť ${i + 1}`}
                value={t}
                placeholder="napr. Predpis liekov"
                maxLength={60}
                onChange={(e) => set({ topics: f.topics.map((x, j) => (j === i ? e.target.value : x)) })}
                className="w-full sm:w-auto sm:flex-1 min-w-0 h-12 rounded-xl border border-line bg-white px-4 text-[17px] text-ink placeholder:text-ink-muted/70 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 outline-none"
              />
              <button type="button" aria-label="Posunúť vyššie" disabled={i === 0} onClick={() => posun(i, i - 1)} className={tlacidlo}><ChevronUp size={18} /></button>
              <button type="button" aria-label="Posunúť nižšie" disabled={i === f.topics.length - 1} onClick={() => posun(i, i + 1)} className={tlacidlo}><ChevronDown size={18} /></button>
              <button type="button" aria-label="Odstrániť" onClick={() => set({ topics: f.topics.filter((_, j) => j !== i) })} className={tlacidlo}><Trash2 size={17} /></button>
            </div>
          ))}
          <AddButton label="Pridať možnosť" onClick={() => set({ topics: [...f.topics, ""] })} />
        </div>
      </AdminCard>

      <Group title="Texty formulára" web="/#formular">
        <Field label="Nadpis" value={f.heading}
          onChange={(v) => set({ heading: v })} />
        <Area label="Úvodná veta" rows={2} value={f.intro}
          onChange={(v) => set({ intro: v })} />
        <Area label="Upozornenie (za ním sa ukáže telefón)" rows={2} value={f.warning}
          onChange={(v) => set({ warning: v })} />
        <Area label="Text súhlasu so spracovaním údajov" rows={2} value={f.consent}
          onChange={(v) => set({ consent: v })} />
        <Field label="Nápis na tlačidle" value={f.submit}
          onChange={(v) => set({ submit: v })} />
        <Field label="Po odoslaní – nadpis" value={f.successTitle}
          onChange={(v) => set({ successTitle: v })} />
        <Area label="Po odoslaní – text" rows={2} value={f.successText}
          onChange={(v) => set({ successText: v })} />
        <Field label="Potvrdzovací e-mail – predmet" value={f.confirmSubject}
          onChange={(v) => set({ confirmSubject: v })} />
        <Area
          label="Potvrdzovací e-mail – text"
          rows={5}
          value={f.confirmText}
          hint="Príde odosielateľovi z adresy no-reply@. Zápis {meno} sa nahradí jeho menom; kópia jeho správy sa pripojí automaticky."
          onChange={(v) => set({ confirmText: v })} />
      </Group>

      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}

/* ─── Hodiny ──────────────────────────────────────────────────── */

/** Časy po štvrťhodine. Vlastný výber namiesto type="time": ten v anglickom prehliadači ukazuje AM/PM. */
const CASY = Array.from({ length: 15 * 4 + 1 }, (_, i) => `${String(6 + Math.floor(i / 4)).padStart(2, "0")}:${String((i % 4) * 15).padStart(2, "0")}`);

function VyberCasu({ popis, value, onChange }: { popis: string; value: string; onChange: (v: string) => void }) {
  const casy = value && !CASY.includes(value) ? [...CASY, value].sort() : CASY;
  return (
    <select aria-label={popis} value={value} onChange={(e) => onChange(e.target.value)}
      className="w-full min-w-0 h-11 rounded-xl border border-line bg-white px-2 text-[17px] text-ink tabular-nums focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 outline-none">
      <option value="">nie je</option>
      {casy.map((c) => <option key={c} value={c}>{c.replace(/^0/, "")}</option>)}
    </select>
  );
}

function Cas({ popis, od, po, onChange }: { popis: string; od: string; po: string; onChange: (od: string, po: string) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="block text-[14.5px] font-bold text-ink-light mb-1.5">{popis}</legend>
      <div className="flex items-center gap-1.5">
        <VyberCasu popis={`${popis} od`} value={od} onChange={(v) => onChange(v, po)} />
        <span aria-hidden>–</span>
        <VyberCasu popis={`${popis} do`} value={po} onChange={(v) => onChange(od, v)} />
      </div>
    </fieldset>
  );
}

export function HodinyTab() {
  const { content, patch } = useCms();
  const s = useSection({ hours: content.hours }, (v) => patch({ hours: v.hours }));
  const h = s.draft.hours;
  const setRow = (day: DayKey, part: Partial<HoursRow>) => s.setDraft({ hours: { ...h, [day]: { ...h[day], ...part } } });
  const podlaPondelka = () => s.setDraft({
    hours: Object.fromEntries(DAY_ORDER.map((d) => [d, d === "sobota" || d === "nedela" ? h[d] : { ...h.pondelok }])) as Record<DayKey, HoursRow>,
  });

  return (
    <div className="space-y-4">
      <AdminCard>
        <p className="text-[17px] text-ink-light leading-relaxed">
          Časy sa samé prepíšu všade: v tabuľke na úvode, v Kontakte aj na stránke Poradenstvo. Ak má byť zatvorené len pár dní, použite radšej Dovolenku.
        </p>
      </AdminCard>

      {DAY_ORDER.map((day) => {
        const row = h[day];
        return (
          <AdminCard key={day}>
            <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
              <h3 className="font-heading font-extrabold text-ink text-[18px]">{DAY_LABELS[day]}</h3>
              <Toggle label={row.open ? "Otvorené" : "Zatvorené"} checked={row.open} onChange={(v) => setRow(day, { open: v, note: v ? (row.note === "Zatvorené" ? "Poradenstvo" : row.note) : row.note })} />
            </div>
            {row.open && (
              <div className="mt-4 grid sm:grid-cols-3 gap-4">
                <Cas popis="Dopoludnia" od={row.mFrom} po={row.mTo} onChange={(mFrom, mTo) => setRow(day, { mFrom, mTo })} />
                <Cas popis="Obed" od={row.lFrom} po={row.lTo} onChange={(lFrom, lTo) => setRow(day, { lFrom, lTo })} />
                <Cas popis="Popoludní" od={row.aFrom} po={row.aTo} onChange={(aFrom, aTo) => setRow(day, { aFrom, aTo })} />
                <Field className="sm:col-span-3" label="Čo je popoludní" value={row.note} onChange={(v) => setRow(day, { note: v })} placeholder="napr. Poradenstvo" />
              </div>
            )}
            {day === "pondelok" && (
              <button type="button" onClick={podlaPondelka} className="mt-4 text-[16.5px] font-bold text-brand-700 hover:underline underline-offset-4">Použiť pondelok pre všetky pracovné dni</button>
            )}
          </AdminCard>
        );
      })}

      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}

/** Nahratie fotky, jej výrez a popis — spoločné pre sekcie na úvode. */
function FotkaPole({ foto, onChange }: { foto: Fotka; onChange: (v: Fotka) => void }) {
  return (
    <>
      <ImageField label="Fotka" url={foto.url || undefined} x={foto.x} y={foto.y} zoom={foto.zoom} onChange={(v) => onChange({ ...foto, ...v })} hint="Najlepšie na šírku, aspoň 1200 px. Bez fotky sa ukáže farebná plocha s ikonou." />
      <Field label="Popis fotky (pre nevidiacich a vyhľadávače)" value={foto.alt} onChange={(v) => onChange({ ...foto, alt: v })} />
    </>
  );
}

/* ─── Texty webu ──────────────────────────────────────────────── */

type TextsDraft = Pick<SiteContent,
  "hero" | "about" | "trust" | "care" | "contact" | "footer" | "hoursSection" | "gallery" | "company" | "cookies" |
  "ages" | "newPatients" | "firstVisit" | "newsletter" | "texty">;

export function TextyTab() {
  const { content, patch } = useCms();
  const s = useSection<TextsDraft>(
    {
      hero: content.hero, about: content.about, trust: content.trust,
      care: content.care, contact: content.contact, footer: content.footer,
      hoursSection: content.hoursSection, gallery: content.gallery, company: content.company, cookies: content.cookies,
      ages: content.ages, newPatients: content.newPatients, firstVisit: content.firstVisit, newsletter: content.newsletter, texty: content.texty,
    },
    (v) => patch(v),
  );
  const d = s.draft;
  const set = (part: Partial<TextsDraft>) => s.setDraft({ ...d, ...part });
  return (
    <div className="space-y-4">
      <Group title="Hlavný nadpis a fotka" web="/" open onReset={() => set({ hero: clone(DEFAULT_CONTENT.hero) })}>
        <div className="grid sm:grid-cols-3 gap-3">
          <Field label="Nadpis – 1. riadok" value={d.hero.headingLead} onChange={(v) => set({ hero: { ...d.hero, headingLead: v } })} />
          <Field label="Nadpis – 2. riadok (farebne)" value={d.hero.headingHighlight} onChange={(v) => set({ hero: { ...d.hero, headingHighlight: v } })} />
          <Field label="Nadpis – 3. riadok" value={d.hero.headingTail} onChange={(v) => set({ hero: { ...d.hero, headingTail: v } })} />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Hlavné tlačidlo" value={d.hero.cta1} onChange={(v) => set({ hero: { ...d.hero, cta1: v } })} />
          <Field label="Vedľajšie tlačidlo" value={d.hero.cta2} onChange={(v) => set({ hero: { ...d.hero, cta2: v } })} />
        </div>
        <ImageField
          label="Fotka v bubline"
          url={d.hero.photo.url || undefined}
          x={d.hero.photo.x}
          y={d.hero.photo.y}
          zoom={d.hero.photo.zoom}
          onChange={(v) => set({ hero: { ...d.hero, photo: { ...d.hero.photo, ...v } } })}
          hint="Najlepšie fotka na výšku alebo štvorec, aspoň 1200 × 1300 px, s tvárou okolo stredu – okraje orezáva tvar bubliny."
        />
        <Field label="Popis fotky (pre nevidiacich a vyhľadávače)" value={d.hero.photo.alt} onChange={(v) => set({ hero: { ...d.hero, photo: { ...d.hero.photo, alt: v } } })} />
      </Group>

      <Group title="Nadpisy ostatných častí" onReset={() => set({ texty: { ...d.texty, oznamy: DEFAULT_CONTENT.texty.oznamy, faq: DEFAULT_CONTENT.texty.faq, poistovne: DEFAULT_CONTENT.texty.poistovne, ozvite: DEFAULT_CONTENT.texty.ozvite } })}>
        <Field label="Oznamy" value={d.texty.oznamy} onChange={(v) => set({ texty: { ...d.texty, oznamy: v } })} />
        <Field label="Časté otázky" value={d.texty.faq} onChange={(v) => set({ texty: { ...d.texty, faq: v } })} />
        <Field label="Poisťovne" value={d.texty.poistovne} onChange={(v) => set({ texty: { ...d.texty, poistovne: v } })} />
        <Field label="Záver podstránok" value={d.texty.ozvite} onChange={(v) => set({ texty: { ...d.texty, ozvite: v } })} />
      </Group>

      <Group title="Otváracie hodiny – nadpis" web="/#hodiny" onReset={() => set({ hoursSection: clone(DEFAULT_CONTENT.hoursSection) })}>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Nadpis" value={d.hoursSection.heading} onChange={(v) => set({ hoursSection: { ...d.hoursSection, heading: v } })} />
          <Field label="Nadpis – pokračovanie" value={d.hoursSection.highlight} onChange={(v) => set({ hoursSection: { ...d.hoursSection, highlight: v } })} />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Víkendový riadok – popis" value={d.hoursSection.weekendLabel} onChange={(v) => set({ hoursSection: { ...d.hoursSection, weekendLabel: v } })} />
          <Field label="Víkendový riadok – hodnota" value={d.hoursSection.weekendValue} onChange={(v) => set({ hoursSection: { ...d.hoursSection, weekendValue: v } })} />
        </div>
      </Group>

      <Group title="Starostlivosť v každom veku" web="/#vek" onReset={() => set({ ages: { ...clone(DEFAULT_CONTENT.ages), items: DEFAULT_CONTENT.ages.items.map((x, i) => ({ ...clone(x), photo: d.ages.items[i]?.photo ?? x.photo })) } })}>
        <Field label="Nadpis" value={d.ages.heading} onChange={(v) => set({ ages: { ...d.ages, heading: v } })} />
        {d.ages.items.map((it, i) => {
          const zmen = (z: Partial<typeof it>) => set({ ages: { ...d.ages, items: d.ages.items.map((x, xi) => xi === i ? { ...x, ...z } : x) } });
          return (
            <div key={i} className="rounded-xl border border-line bg-cream/50 p-3 space-y-3">
              <Field label="Nadpis karty" value={it.title} onChange={(v) => zmen({ title: v })} />
              <Area label="Body (každý na nový riadok)" value={it.points} rows={3} onChange={(v) => zmen({ points: v })} />
              <FotkaPole foto={it.photo} onChange={(photo) => zmen({ photo })} />
            </div>
          );
        })}
      </Group>

      <Group title="O ambulancii (zelená bublina)" web="/#o-nas" onReset={() => set({ about: clone(DEFAULT_CONTENT.about) })}>
        <div className="grid sm:grid-cols-3 gap-3">
          <Field label="Nadpis – začiatok" value={d.about.headingLead} onChange={(v) => set({ about: { ...d.about, headingLead: v } })} />
          <Field label="Zvýraznené slovo" value={d.about.headingHighlight} onChange={(v) => set({ about: { ...d.about, headingHighlight: v } })} />
          <Field label="Nadpis – koniec" value={d.about.headingTail} onChange={(v) => set({ about: { ...d.about, headingTail: v } })} />
        </div>
        <Area label="Prvý odsek" value={d.about.p1} rows={4} onChange={(v) => set({ about: { ...d.about, p1: v } })} />
        <Area label="Druhý odsek" value={d.about.p2} rows={3} onChange={(v) => set({ about: { ...d.about, p2: v } })} />
        <div className="grid sm:grid-cols-3 gap-3">
          {d.about.stats.map((st, i) => (
            <div key={i} className="rounded-xl border border-line bg-cream/50 p-3 space-y-2">
              <Field label={`Číslo ${i + 1}`} value={st.number} onChange={(v) =>
                set({ about: { ...d.about, stats: d.about.stats.map((x, xi) => xi === i ? { ...x, number: v } : x) } })} />
              <Field label="Popis" value={st.label} onChange={(v) =>
                set({ about: { ...d.about, stats: d.about.stats.map((x, xi) => xi === i ? { ...x, label: v } : x) } })} />
            </div>
          ))}
        </div>
      </Group>

      <Group title="Prijímame nových pacientov" web="/#novi-pacienti" onReset={() => set({ newPatients: { ...clone(DEFAULT_CONTENT.newPatients), photo: d.newPatients.photo } })}>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Nadpis" value={d.newPatients.heading} onChange={(v) => set({ newPatients: { ...d.newPatients, heading: v } })} />
          <Field label="Tlačidlo (vytočí telefón)" value={d.newPatients.button} onChange={(v) => set({ newPatients: { ...d.newPatients, button: v } })} />
        </div>
        {d.newPatients.points.map((b, i) => {
          const zmen = (z: Partial<typeof b>) => set({ newPatients: { ...d.newPatients, points: d.newPatients.points.map((x, xi) => xi === i ? { ...x, ...z } : x) } });
          return (
            <div key={i} className="grid sm:grid-cols-2 gap-3">
              <Field label={`Bod ${i + 1} – tučne`} value={b.strong} onChange={(v) => zmen({ strong: v })} />
              <Field label="Pokračovanie" value={b.text} onChange={(v) => zmen({ text: v })} />
            </div>
          );
        })}
        <FotkaPole foto={d.newPatients.photo} onChange={(photo) => set({ newPatients: { ...d.newPatients, photo } })} />
      </Group>

      <Group title="Prvá návšteva" web="/prva-navsteva" onReset={() => set({ firstVisit: clone(DEFAULT_CONTENT.firstVisit) })}>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Pás na úvode – nadpis" value={d.firstVisit.cardTitle} onChange={(v) => set({ firstVisit: { ...d.firstVisit, cardTitle: v } })} />
          <Field label="Pás na úvode – tlačidlo" value={d.firstVisit.cardButton} onChange={(v) => set({ firstVisit: { ...d.firstVisit, cardButton: v } })} />
        </div>
        <Area label="Pás na úvode – text" value={d.firstVisit.cardText} rows={2} onChange={(v) => set({ firstVisit: { ...d.firstVisit, cardText: v } })} />
        <Field label="Stránka – nadpis" value={d.firstVisit.title} onChange={(v) => set({ firstVisit: { ...d.firstVisit, title: v } })} />
        <Area label="Stránka – úvod" value={d.firstVisit.intro} rows={2} onChange={(v) => set({ firstVisit: { ...d.firstVisit, intro: v } })} />
        {d.firstVisit.steps.map((k, i) => {
          const zmen = (z: Partial<typeof k>) => set({ firstVisit: { ...d.firstVisit, steps: d.firstVisit.steps.map((x, xi) => xi === i ? { ...x, ...z } : x) } });
          return (
            <div key={i} className="rounded-xl border border-line bg-cream/50 p-3 space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label={`Zastávka ${i + 1} – nadpis`} value={k.title} onChange={(v) => zmen({ title: v })} />
                <Select label="Ikona" value={k.icon} onChange={(v) => zmen({ icon: v })} options={ICON_OPTIONS} />
              </div>
              <Area label="Text" value={k.text} rows={2} onChange={(v) => zmen({ text: v })} />
              <Area label="Body (každý na nový riadok)" value={k.points} rows={3} onChange={(v) => zmen({ points: v })} />
            </div>
          );
        })}
        <Field label="Konečná – nadpis" value={d.firstVisit.endTitle} onChange={(v) => set({ firstVisit: { ...d.firstVisit, endTitle: v } })} />
        <Area label="Konečná – text" value={d.firstVisit.endText} rows={2} onChange={(v) => set({ firstVisit: { ...d.firstVisit, endText: v } })} />
      </Group>

      <Group title="S čím k nám môžete prísť" web="/#starostlivost" onReset={() => set({ care: clone(DEFAULT_CONTENT.care) })}>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Nadpis" value={d.care.heading} onChange={(v) => set({ care: { ...d.care, heading: v } })} />
        </div>
        <Area label="Podnadpis" value={d.care.subheading} rows={2} onChange={(v) => set({ care: { ...d.care, subheading: v } })} />
        {d.care.areas.map((a, i) => (
          <div key={i} className="rounded-xl border border-line bg-cream/50 p-3 space-y-2">
            <div className="grid sm:grid-cols-2 gap-2">
              <Select label="Ikona" value={a.icon} onChange={(v) =>
                set({ care: { ...d.care, areas: d.care.areas.map((x, xi) => xi === i ? { ...x, icon: v } : x) } })} options={ICON_OPTIONS} />
              <Field label="Nadpis" value={a.title} onChange={(v) =>
                set({ care: { ...d.care, areas: d.care.areas.map((x, xi) => xi === i ? { ...x, title: v } : x) } })} />
            </div>
            <Area label="Text" value={a.text} rows={2} onChange={(v) =>
              set({ care: { ...d.care, areas: d.care.areas.map((x, xi) => xi === i ? { ...x, text: v } : x) } })} />
          </div>
        ))}
      </Group>

      <Group title="Novinky do e-mailu (odber zatiaľ nefunguje)" web="/#newsletter" onReset={() => set({ newsletter: clone(DEFAULT_CONTENT.newsletter) })}>
        <Field label="Nadpis" value={d.newsletter.heading} onChange={(v) => set({ newsletter: { ...d.newsletter, heading: v } })} />
        <Area label="Text" value={d.newsletter.text} rows={2} onChange={(v) => set({ newsletter: { ...d.newsletter, text: v } })} />
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Popis poľa" value={d.newsletter.label} onChange={(v) => set({ newsletter: { ...d.newsletter, label: v } })} />
          <Field label="Tlačidlo" value={d.newsletter.button} onChange={(v) => set({ newsletter: { ...d.newsletter, button: v } })} />
        </div>
        <Area label="Správa po odoslaní" value={d.newsletter.soon} rows={2} onChange={(v) => set({ newsletter: { ...d.newsletter, soon: v } })} />
      </Group>

      <Group title="Stránka O nás" web="/o-nas" onReset={() => set({ texty: { ...d.texty, onasIntro: DEFAULT_CONTENT.texty.onasIntro, zasadyNadpis: DEFAULT_CONTENT.texty.zasadyNadpis, zasady: clone(DEFAULT_CONTENT.texty.zasady) } })}>
        <Area label="Úvodná veta" rows={2} value={d.texty.onasIntro} onChange={(v) => set({ texty: { ...d.texty, onasIntro: v } })} />
        <Field label="Nadpis troch bublín" value={d.texty.zasadyNadpis} onChange={(v) => set({ texty: { ...d.texty, zasadyNadpis: v } })} />
        {d.texty.zasady.map((z, i) => {
          const zmen = (part: Partial<typeof z>) => set({ texty: { ...d.texty, zasady: d.texty.zasady.map((x, xi) => (xi === i ? { ...x, ...part } : x)) } });
          return (
            <div key={i} className="rounded-xl border border-line bg-cream/50 p-3 space-y-3">
              <Field label={`Bublina ${i + 1} – nadpis`} value={z.title} onChange={(v) => zmen({ title: v })} />
              <Area label="Text" rows={2} value={z.text} onChange={(v) => zmen({ text: v })} />
            </div>
          );
        })}
      </Group>

      <Group title="Stránka Cenník – úvod a poisťovne" web="/cennik" onReset={() => set({ texty: { ...d.texty, cennikIntro: DEFAULT_CONTENT.texty.cennikIntro, cennikPoistovna: DEFAULT_CONTENT.texty.cennikPoistovna, cennikPoistovnaText: DEFAULT_CONTENT.texty.cennikPoistovnaText } })}>
        <Area label="Úvodná veta" rows={2} value={d.texty.cennikIntro} onChange={(v) => set({ texty: { ...d.texty, cennikIntro: v } })} />
        <Field label="Zelený blok – nadpis" value={d.texty.cennikPoistovna} onChange={(v) => set({ texty: { ...d.texty, cennikPoistovna: v } })} />
        <Area label="Zelený blok – text" rows={2} value={d.texty.cennikPoistovnaText} onChange={(v) => set({ texty: { ...d.texty, cennikPoistovnaText: v } })} />
      </Group>

      <Group title="Pätička" onReset={() => set({ footer: clone(DEFAULT_CONTENT.footer) })}>
        <Area label="Krátky popis ambulancie" value={d.footer.blurb} rows={2} onChange={(v) => set({ footer: { blurb: v } })} />
      </Group>

      <Group title="Lišta so súhlasom (cookies)" onReset={() => set({ cookies: { ...clone(DEFAULT_CONTENT.cookies), enabled: d.cookies.enabled } })}>
        <Toggle label="Zobrazovať lištu návštevníkom" checked={d.cookies.enabled}
          hint="Po vypnutí sa mapa načíta rovno, bez pýtania sa. Vypínajte len po porade."
          onChange={(v) => set({ cookies: { ...d.cookies, enabled: v } })} />
        <Field label="Nadpis" value={d.cookies.title} onChange={(v) => set({ cookies: { ...d.cookies, title: v } })} />
        <Area label="Text" rows={3} value={d.cookies.text} onChange={(v) => set({ cookies: { ...d.cookies, text: v } })} />
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Tlačidlo – prijať" value={d.cookies.acceptAll} onChange={(v) => set({ cookies: { ...d.cookies, acceptAll: v } })} />
          <Field label="Tlačidlo – odmietnuť" value={d.cookies.rejectAll} onChange={(v) => set({ cookies: { ...d.cookies, rejectAll: v } })} />
        </div>
        <Area label="Nevyhnutné – popis" rows={2} value={d.cookies.necessaryText} onChange={(v) => set({ cookies: { ...d.cookies, necessaryText: v } })} />
        <Area label="Mapa – popis" rows={2} value={d.cookies.mapText} onChange={(v) => set({ cookies: { ...d.cookies, mapText: v } })} />
        <Field label="Zástupná plocha mapy – nadpis" value={d.cookies.mapBlockedTitle} onChange={(v) => set({ cookies: { ...d.cookies, mapBlockedTitle: v } })} />
        <Area label="Zástupná plocha mapy – text" rows={2} value={d.cookies.mapBlockedText} onChange={(v) => set({ cookies: { ...d.cookies, mapBlockedText: v } })} />
      </Group>

      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}

/* ─── Tím ─────────────────────────────────────────────────────── */

export function TimTab() {
  const { content, patch } = useCms();
  const s = useSection(content.team, (v) => patch({ team: v }));
  const t = s.draft;
  const setMembers = (members: TeamMember[]) => s.setDraft({ ...t, members });

  return (
    <div className="space-y-4">
      <AdminCard title="Sekcia Náš tím" aside={
        <ResetButton onClick={() => s.setDraft({ ...t, heading: DEFAULT_CONTENT.team.heading, subheading: DEFAULT_CONTENT.team.subheading })} />
      }>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Nadpis" value={t.heading} onChange={(v) => s.setDraft({ ...t, heading: v })} />
          <Field label="Podnadpis" value={t.subheading} onChange={(v) => s.setDraft({ ...t, subheading: v })} />
        </div>
      </AdminCard>

      {t.members.map((m, i) => (
        <ListItemCard
          key={m.id}
          onDelete={() => setMembers(t.members.filter((_, idx) => idx !== i))}
          onUp={() => setMembers(moveItem(t.members, i, -1))}
          onDown={() => setMembers(moveItem(t.members, i, 1))}
          canUp={i > 0}
          canDown={i < t.members.length - 1}
        >
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Meno" value={m.name} onChange={(v) => setMembers(t.members.map((x, xi) => xi === i ? { ...x, name: v } : x))} />
            <Field label="Pozícia" value={m.role} onChange={(v) => setMembers(t.members.map((x, xi) => xi === i ? { ...x, role: v } : x))} />
            <Field label="Iniciály (na avatare)" value={m.initials} onChange={(v) => setMembers(t.members.map((x, xi) => xi === i ? { ...x, initials: v.slice(0, 3) } : x))} />
            <Select
              label="Farba avatara"
              value={m.tone}
              onChange={(v) => setMembers(t.members.map((x, xi) => xi === i ? { ...x, tone: v as TeamMember["tone"] } : x))}
              options={TONE_OPTIONS}
            />
          </div>

          <div className="pt-1">
            <ImageField
              label="Fotografia"
              round
              url={m.photo}
              x={m.photoX ?? 50}
              y={m.photoY ?? 50}
              zoom={m.photoZoom ?? 1}
              hint="Bez fotky sa zobrazia iniciály na farebnom podklade. Najlepšie vyzerá štvorcová fotka s tvárou v strede."
              onChange={(v) => setMembers(t.members.map((x, xi) => xi === i ? {
                ...x,
                ...(v.url !== undefined ? { photo: v.url } : {}),
                ...(v.x !== undefined ? { photoX: v.x } : {}),
                ...(v.y !== undefined ? { photoY: v.y } : {}),
                ...(v.zoom !== undefined ? { photoZoom: v.zoom } : {}),
              } : x))}
            />
          </div>
        </ListItemCard>
      ))}

      <AddButton
        label="Pridať člena tímu"
        onClick={() => setMembers([...t.members, { id: nextId(t.members), name: "Nový člen", role: "", initials: "NN", tone: "brand" }])}
      />

      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}

/* ─── Kolektív ────────────────────────────────────────────────── */

type KolektivDraft = { page: SiteContent["kolektiv"]; profiles: Record<string, TeamProfile | null> };

export function KolektivTab() {
  const { content, patch } = useCms();
  const value: KolektivDraft = {
    page: content.kolektiv,
    profiles: Object.fromEntries(content.team.members.map((m) => [String(m.id), m.profile ?? null])),
  };
  // profily idú do aktuálneho tímu — mená, pozície, fotky a poradie členov ostanú
  const s = useSection(value, (v) => patch({
    kolektiv: v.page,
    team: {
      ...content.team,
      members: content.team.members.map((m) => {
        const p = v.profiles[String(m.id)];
        if (p) return { ...m, profile: p };
        // bez profilu kľúč profile vôbec nezostane
        const { profile: _drop, ...rest } = m;
        return rest;
      }),
    },
  }));
  const d = s.draft;
  const setPage = (part: Partial<SiteContent["kolektiv"]>) => s.setDraft({ ...d, page: { ...d.page, ...part } });
  const setProfile = (id: number, p: TeamProfile | null) =>
    s.setDraft({ ...d, profiles: { ...d.profiles, [String(id)]: p } });
  const updProfile = (id: number, part: Partial<TeamProfile>) => {
    const p = d.profiles[String(id)];
    if (p) setProfile(id, { ...p, ...part });
  };

  return (
    <div className="space-y-4">
      <AdminCard title="Stránka Kolektív" aside={
        <ResetButton onClick={() => s.setDraft({ ...d, page: clone(DEFAULT_CONTENT.kolektiv) })} />
      }>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Malý nadpis (nad titulkom)" value={d.page.eyebrow} onChange={(v) => setPage({ eyebrow: v })} />
          <Field label="Nadpis" value={d.page.title} onChange={(v) => setPage({ title: v })} />
          <Field
            label="Text odkazu z úvodu"
            value={d.page.moreLabel}
            hint="Zobrazí sa pod členom tímu, ktorý má profil."
            onChange={(v) => setPage({ moreLabel: v })}
          />
          <Area label="Podnadpis" rows={2} value={d.page.subtitle} className="sm:col-span-2" onChange={(v) => setPage({ subtitle: v })} />
        </div>
        <p className="text-[14.5px] text-ink-muted mt-3">Členov tímu pridávate, mažete a zoraďujete v záložke Náš tím. Tu k nim dopĺňate profil.</p>
      </AdminCard>

      {content.team.members.map((m) => {
        const p = d.profiles[String(m.id)];
        const milestones = p?.milestones ?? [];
        const preset = DEFAULT_CONTENT.team.members.find((x) => x.id === m.id && x.name === m.name)?.profile;
        return (
          <AdminCard
            key={m.id}
            title={m.name || "Bez mena"}
            aside={<span className="text-[14.5px] text-ink-muted">{m.role}</span>}
          >
            {!p ? (
              <div className="space-y-3">
                <p className="text-[14.5px] text-ink-light leading-relaxed">
                  Tento člen zatiaľ nemá profil – na stránke Kolektív sa ukáže len s menom a pozíciou.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    onClick={() => setProfile(m.id, { enabled: true, intro: "", bio: "", milestones: [] })}
                    className="btn btn-brand px-5 py-2 text-[14.5px]"
                  >
                    Vytvoriť profil
                  </button>
                  {preset && (
                    <button
                      onClick={() => setProfile(m.id, JSON.parse(JSON.stringify(preset)))}
                      className="btn btn-ghost px-5 py-2 text-[14.5px]"
                    >
                      Doplniť pripravený text
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <Toggle
                  label="Zobraziť profil na webe"
                  hint="Vypnutý profil ostane uložený, na webe sa člen ukáže len s menom a pozíciou."
                  checked={p.enabled}
                  onChange={(v) => updProfile(m.id, { enabled: v })}
                />

                <ImageField
                  label="Fotografia na profil"
                  url={p.photo}
                  x={p.photoX ?? 50}
                  y={p.photoY ?? 50}
                  zoom={p.photoZoom ?? 1}
                  hint="Nepovinné. Bez nej sa použije fotka z Náš tím. Najlepšie vyzerá fotka na výšku."
                  onChange={(v) => updProfile(m.id, {
                    ...(v.url !== undefined ? { photo: v.url } : {}),
                    ...(v.x !== undefined ? { photoX: v.x } : {}),
                    ...(v.y !== undefined ? { photoY: v.y } : {}),
                    ...(v.zoom !== undefined ? { photoZoom: v.zoom } : {}),
                  })}
                />

                <Area
                  label="Krátky úvod"
                  rows={2}
                  value={p.intro ?? ""}
                  hint="1–2 vety, zobrazia sa zvýraznene nad míľnikmi."
                  onChange={(v) => updProfile(m.id, { intro: v })}
                />
                <Area
                  label="Text"
                  rows={10}
                  value={p.bio ?? ""}
                  hint="Obyčajný text. Prázdny riadok = nový odsek."
                  onChange={(v) => updProfile(m.id, { bio: v })}
                />

                <p className="text-[14.5px] font-bold text-ink-light mt-2">Míľniky</p>
                {milestones.map((ms, i) => (
                  <ListItemCard
                    key={ms.id}
                    onDelete={() => updProfile(m.id, { milestones: milestones.filter((_, idx) => idx !== i) })}
                    onUp={() => updProfile(m.id, { milestones: moveItem(milestones, i, -1) })}
                    onDown={() => updProfile(m.id, { milestones: moveItem(milestones, i, 1) })}
                    canUp={i > 0}
                    canDown={i < milestones.length - 1}
                  >
                    <div className="grid sm:grid-cols-[160px_1fr] gap-3">
                      <Field
                        label="Obdobie"
                        placeholder="napr. 1996, od 2006, dodnes"
                        value={ms.period ?? ""}
                        onChange={(v) => updProfile(m.id, { milestones: milestones.map((x, xi) => xi === i ? { ...x, period: v } : x) })}
                      />
                      <Field
                        label="Text"
                        value={ms.text ?? ""}
                        onChange={(v) => updProfile(m.id, { milestones: milestones.map((x, xi) => xi === i ? { ...x, text: v } : x) })}
                      />
                    </div>
                  </ListItemCard>
                ))}
                <AddButton
                  label="Pridať míľnik"
                  onClick={() => updProfile(m.id, { milestones: [...milestones, { id: nextId(milestones), period: "", text: "" }] })}
                />

                <button
                  onClick={() => setProfile(m.id, null)}
                  className="text-[14.5px] font-semibold text-ink-muted hover:text-red-600 transition"
                >
                  Odstrániť profil
                </button>
              </div>
            )}
          </AdminCard>
        );
      })}

      {content.team.members.length === 0 && (
        <AdminCard>
          <p className="text-[14.5px] text-ink-light">V záložke Náš tím zatiaľ nie je žiadny člen.</p>
        </AdminCard>
      )}

      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}

/* ─── FAQ ─────────────────────────────────────────────────────── */

export function FaqTab() {
  const { content, patch } = useCms();
  const s = useSection(content.faq, (v) => patch({ faq: v }));
  const list = s.draft;
  const setList = (v: Faq[]) => s.setDraft(v);

  return (
    <div className="space-y-4">
      {list.map((f, i) => (
        <ListItemCard
          key={f.id}
          onDelete={() => setList(list.filter((_, idx) => idx !== i))}
          onUp={() => setList(moveItem(list, i, -1))}
          onDown={() => setList(moveItem(list, i, 1))}
          canUp={i > 0}
          canDown={i < list.length - 1}
        >
          <Field label={`Otázka ${i + 1}`} value={f.question} onChange={(v) => setList(list.map((x, xi) => xi === i ? { ...x, question: v } : x))} />
          <Area label="Odpoveď" value={f.answer} rows={3} onChange={(v) => setList(list.map((x, xi) => xi === i ? { ...x, answer: v } : x))} />
        </ListItemCard>
      ))}

      <AddButton label="Pridať otázku" onClick={() => setList([...list, { id: nextId(list), question: "Nová otázka?", answer: "" }])} />
      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}

/* ─── Cenník ──────────────────────────────────────────────────── */

/**
 * Cenník je v obsahu PLOCHÝ zoznam výkonov; kategória je len text pri každom
 * z nich. Na webe sa podľa nej zoskupujú, takže rovnako to musí vyzerať aj tu.
 *
 * Predtým tu boli všetky výkony pod sebou naraz a pri dvadsiatich položkách
 * sa v tom nedalo vyznať. Teraz sú kategórie zabalené a otvára sa vždy len tá,
 * v ktorej sa práve pracuje.
 *
 * Prevod tam a späť robia dve funkcie nižšie. Vďaka nim je každá operácia
 * (premenovať, presunúť, zmazať) obyčajná úprava poľa skupín — nie počítanie
 * indexov v plochom zozname, kde sa dá ľahko pomýliť.
 */
type Skupina = { nazov: string; polozky: Service[] };

function naSkupiny(list: Service[]): Skupina[] {
  const out: Skupina[] = [];
  for (const sv of list) {
    const nazov = sv.category || "Ostatné";
    let sk = out.find((x) => x.nazov === nazov);
    if (!sk) { sk = { nazov, polozky: [] }; out.push(sk); }
    sk.polozky.push(sv);
  }
  return out;
}

/** Späť na plochý zoznam. Názov skupiny sa prepíše do každej jej položky. */
function zoSkupin(skupiny: Skupina[]): Service[] {
  return skupiny.flatMap((g) => g.polozky.map((sv) => ({ ...sv, category: g.nazov })));
}

function Kategoria({
  skupina, prva, posledna, otvorena, onPrepni, onZmena, onPresun, onZmaz, dalsieId,
}: {
  skupina: Skupina;
  prva: boolean;
  posledna: boolean;
  otvorena: boolean;
  onPrepni: () => void;
  onZmena: (v: Skupina) => void;
  onPresun: (delta: number) => void;
  onZmaz: () => void;
  dalsieId: () => number;
}) {
  const { nazov, polozky } = skupina;
  const setPolozky = (v: Service[]) => onZmena({ ...skupina, polozky: v });
  const uprav = (i: number, part: Partial<Service>) =>
    setPolozky(polozky.map((x, xi) => (xi === i ? { ...x, ...part } : x)));

  return (
    <div className="rounded-2xl border border-line bg-white shadow-soft overflow-hidden">
      <div className={cn("flex items-center gap-2 px-4 sm:px-5 py-3.5", otvorena && "border-b border-line bg-cream/60")}>
        <button
          onClick={onPrepni}
          aria-expanded={otvorena}
          className="flex-1 min-w-0 flex items-center gap-3 text-left group"
        >
          <span className={cn(
            "text-ink-muted text-xs transition-transform flex-shrink-0",
            otvorena && "rotate-180",
          )}>▾</span>
          <span className="min-w-0">
            <span className="block font-heading font-extrabold text-ink text-[16.5px] truncate group-hover:text-brand-700 transition-colors">
              {nazov}
            </span>
            <span className="block text-[14.5px] text-ink-muted">
              {polozky.length} {polozky.length === 1 ? "položka" : polozky.length < 5 ? "položky" : "položiek"}
            </span>
          </span>
        </button>

        <div className="flex items-center gap-0.5 flex-shrink-0">
          <button onClick={() => onPresun(-1)} disabled={prva} aria-label={`Posunúť kategóriu ${nazov} vyššie`}
            className="w-8 h-8 rounded-lg grid place-items-center text-ink-muted hover:text-brand-700 hover:bg-brand-50 disabled:opacity-30 transition">
            <ChevronUp size={16} />
          </button>
          <button onClick={() => onPresun(1)} disabled={posledna} aria-label={`Posunúť kategóriu ${nazov} nižšie`}
            className="w-8 h-8 rounded-lg grid place-items-center text-ink-muted hover:text-brand-700 hover:bg-brand-50 disabled:opacity-30 transition">
            <ChevronDown size={16} />
          </button>
          <button onClick={onZmaz} aria-label={`Odstrániť kategóriu ${nazov}`}
            className="w-8 h-8 rounded-lg grid place-items-center text-ink-muted hover:text-red-600 hover:bg-red-50 transition">
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {otvorena && (
        <div className="p-4 sm:p-5 space-y-3">
          <Field
            label="Názov kategórie"
            value={nazov}
            onChange={(v) => onZmena({ ...skupina, nazov: v })}
            hint="Premenovanie sa prepíše do všetkých výkonov v tejto kategórii."
          />

          {polozky.map((sv, i) => (
            <ListItemCard
              key={sv.id}
              onDelete={() => setPolozky(polozky.filter((_, xi) => xi !== i))}
              onUp={() => setPolozky(moveItem(polozky, i, -1))}
              onDown={() => setPolozky(moveItem(polozky, i, 1))}
              canUp={i > 0}
              canDown={i < polozky.length - 1}
            >
              <div className="grid sm:grid-cols-[1fr_150px] gap-3">
                <Field label="Názov výkonu" value={sv.name} onChange={(v) => uprav(i, { name: v })} />
                <Field label="Cena (€)" type="number" value={String(sv.price)}
                  onChange={(v) => uprav(i, { price: parseFloat(v.replace(",", ".")) || 0 })}
                  hint="0 = podľa dohody" />
              </div>
              <Area label="Popis (voliteľný)" value={sv.description} rows={2}
                onChange={(v) => uprav(i, { description: v })} />
            </ListItemCard>
          ))}

          <AddButton
            label={`Pridať výkon do „${nazov}“`}
            onClick={() => setPolozky([...polozky, {
              id: dalsieId(), name: "Nový výkon", category: nazov, price: 0, unit: "€", description: "",
            }])}
          />
        </div>
      )}
    </div>
  );
}

export function CennikTab() {
  const { content, patch } = useCms();
  const s = useSection(
    { services: content.services, servicesNote: content.servicesNote },
    (v) => patch(v),
  );
  const list = s.draft.services;
  const setList = (services: Service[]) => s.setDraft({ ...s.draft, services });

  const skupiny = naSkupiny(list);
  /*
   * Otvorená je vždy najviac jedna kategória. Pri viacerých naraz by sa
   * vrátil presne ten neprehľadný zoznam, kvôli ktorému toto vzniklo.
   */
  const [otvorena, setOtvorena] = useState<string | null>(null);

  // Nové číslo sa musí brať z CELÉHO cenníka, nie z jednej kategórie —
  // inak by dva výkony v rôznych kategóriách dostali rovnaké id.
  const dalsieId = () => nextId(list);

  const setSkupiny = (v: Skupina[]) => setList(zoSkupin(v));

  return (
    <div className="space-y-4">
      <AdminCard title="Cenník samoplatných výkonov">
        <p className="text-[14.5px] text-ink-light leading-relaxed">
          Výkony sú zoradené do kategórií – rovnako, ako ich uvidí rodič na stránke
          Cenník. Kliknutím na kategóriu ju otvoríte a doplníte do nej výkon.
          Cena <strong>0</strong> sa zobrazí ako „podľa dohody“, popis je voliteľný.
        </p>
      </AdminCard>

      {skupiny.length === 0 && (
        <p className="text-[15px] text-ink-muted text-center py-6">
          Cenník je zatiaľ prázdny. Začnite pridaním kategórie.
        </p>
      )}

      {skupiny.map((g, i) => (
        <Kategoria
          key={g.nazov + i}
          skupina={g}
          prva={i === 0}
          posledna={i === skupiny.length - 1}
          otvorena={otvorena === g.nazov}
          dalsieId={dalsieId}
          onPrepni={() => setOtvorena(otvorena === g.nazov ? null : g.nazov)}
          onZmena={(v) => {
            // Pri premenovaní musí otvorená zostať tá istá kategória,
            // inak by sa po prvom písmene zabalila.
            if (v.nazov !== g.nazov && otvorena === g.nazov) setOtvorena(v.nazov);
            setSkupiny(skupiny.map((x, xi) => (xi === i ? v : x)));
          }}
          onPresun={(delta) => setSkupiny(moveItem(skupiny, i, delta))}
          onZmaz={() => {
            if (window.confirm(
              `Naozaj odstrániť kategóriu „${g.nazov}“ aj s ${g.polozky.length} výkonmi?`,
            )) {
              setSkupiny(skupiny.filter((_, xi) => xi !== i));
              setOtvorena(null);
            }
          }}
        />
      ))}

      {/*
        Kategória vzniká rovno s jedným výkonom. Prázdna by sa po uložení
        stratila — v obsahu totiž existuje len ako údaj pri výkone.
      */}
      <AddButton
        label="Pridať kategóriu"
        onClick={() => {
          const zaklad = "Nová kategória";
          let nazov = zaklad;
          let n = 2;
          while (skupiny.some((g) => g.nazov === nazov)) nazov = `${zaklad} ${n++}`;
          setSkupiny([...skupiny, {
            nazov,
            polozky: [{ id: dalsieId(), name: "Nový výkon", category: nazov, price: 0, unit: "€", description: "" }],
          }]);
          setOtvorena(nazov);
        }}
      />

      <AdminCard title="Poznámka o platbe">
        <Area label="Text" value={s.draft.servicesNote} rows={2} onChange={(v) => s.setDraft({ ...s.draft, servicesNote: v })} />
      </AdminCard>

      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}

/* ─── Stránky pre rodičov ─────────────────────────────────────── */

function ArticlesEditor({
  articles, onChange,
}: {
  articles: Article[];
  onChange: (v: Article[]) => void;
}) {
  return (
    <div className="space-y-3">
      {articles.map((a, i) => (
        <ListItemCard
          key={a.id}
          onDelete={() => onChange(articles.filter((_, idx) => idx !== i))}
          onUp={() => onChange(moveItem(articles, i, -1))}
          onDown={() => onChange(moveItem(articles, i, 1))}
          canUp={i > 0}
          canDown={i < articles.length - 1}
        >
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Nadpis" value={a.title} onChange={(v) => onChange(articles.map((x, xi) => xi === i ? { ...x, title: v } : x))} />
            <Select label="Ikona" value={a.icon} onChange={(v) => onChange(articles.map((x, xi) => xi === i ? { ...x, icon: v } : x))} options={ICON_OPTIONS} />
          </div>
          <Field label="Krátky popis (perex)" value={a.perex} onChange={(v) => onChange(articles.map((x, xi) => xi === i ? { ...x, perex: v } : x))} />
          <Area label="Obsah článku" value={a.body} rows={5} onChange={(v) => onChange(articles.map((x, xi) => xi === i ? { ...x, body: v } : x))} hint="Odseky oddeľte prázdnym riadkom. Odrážky začnite znakom •" />
        </ListItemCard>
      ))}
      <AddButton label="Pridať článok" onClick={() => onChange([...articles, { id: nextId(articles), icon: "info", title: "Nový článok", perex: "", body: "" }])} />
    </div>
  );
}

export function StrankyTab() {
  const { content, patch } = useCms();
  const s = useSection(content.pages, (v) => patch({ pages: v }));
  const p = s.draft;

  return (
    <div className="space-y-4">
      <AdminCard>
        <p className="text-[14.5px] text-ink-light leading-relaxed">
          Každú stránku sa dá vypnúť. Vypnutá zmizne z menu, z pätičky
          <strong> aj z adresy</strong> – kto si ju má v záložkách, uvidí
          stránku „nenašlo sa“. Texty zostanú uložené a po zapnutí sa vrátia.
        </p>
      </AdminCard>

      <Group title={`Stránka: Služby${p.sluzby.enabled === false ? " · vypnutá" : ""}`} open>
        <Toggle
          label="Zobraziť stránku na webe"
          checked={p.sluzby.enabled !== false}
          onChange={(v) => s.setDraft({ ...p, sluzby: { ...p.sluzby, enabled: v } })}
        />
        <Area label="Úvodný text" value={p.sluzby.intro} rows={2} onChange={(v) => s.setDraft({ ...p, sluzby: { ...p.sluzby, intro: v } })} />
        <div className="space-y-3">
          {p.sluzby.items.map((item, i) => (
            <ListItemCard
              key={i}
              onDelete={() => s.setDraft({ ...p, sluzby: { ...p.sluzby, items: p.sluzby.items.filter((_, xi) => xi !== i) } })}
              onUp={() => s.setDraft({ ...p, sluzby: { ...p.sluzby, items: moveItem(p.sluzby.items, i, -1) } })}
              onDown={() => s.setDraft({ ...p, sluzby: { ...p.sluzby, items: moveItem(p.sluzby.items, i, 1) } })}
              canUp={i > 0}
              canDown={i < p.sluzby.items.length - 1}
            >
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Nadpis" value={item.title} onChange={(v) => s.setDraft({ ...p, sluzby: { ...p.sluzby, items: p.sluzby.items.map((x, xi) => xi === i ? { ...x, title: v } : x) } })} />
                <Select label="Ikona" value={item.icon} onChange={(v) => s.setDraft({ ...p, sluzby: { ...p.sluzby, items: p.sluzby.items.map((x, xi) => xi === i ? { ...x, icon: v } : x) } })} options={ICON_OPTIONS} />
              </div>
              <Area label="Text" value={item.text} rows={3} onChange={(v) => s.setDraft({ ...p, sluzby: { ...p.sluzby, items: p.sluzby.items.map((x, xi) => xi === i ? { ...x, text: v } : x) } })} />
            </ListItemCard>
          ))}
          <AddButton label="Pridať službu" onClick={() => s.setDraft({ ...p, sluzby: { ...p.sluzby, items: [...p.sluzby.items, { icon: "stethoscope", title: "Nová služba", text: "" }] } })} />
        </div>
      </Group>

      <Group title={`Stránka: Poradenstvo${p.poradenstvo.enabled === false ? " · vypnutá" : ""}`}>
        <Toggle
          label="Zobraziť stránku na webe"
          checked={p.poradenstvo.enabled !== false}
          onChange={(v) => s.setDraft({ ...p, poradenstvo: { ...p.poradenstvo, enabled: v } })}
        />
        <Area label="Úvodný text" value={p.poradenstvo.intro} rows={2} onChange={(v) => s.setDraft({ ...p, poradenstvo: { ...p.poradenstvo, intro: v } })} />
        <Field label="Témy – nadpis" value={p.poradenstvo.temyNadpis} onChange={(v) => s.setDraft({ ...p, poradenstvo: { ...p.poradenstvo, temyNadpis: v } })}
          hint="Žltá časť s kartami. Keď zmažete všetky témy, na stránke sa neukáže." />
        <div className="space-y-3">
          {p.poradenstvo.temy.map((t, i) => {
            const temy = p.poradenstvo.temy;
            const setTemy = (v: typeof temy) => s.setDraft({ ...p, poradenstvo: { ...p.poradenstvo, temy: v } });
            return (
              <ListItemCard key={i} onDelete={() => setTemy(temy.filter((_, x) => x !== i))}
                onUp={() => setTemy(moveItem(temy, i, -1))} onDown={() => setTemy(moveItem(temy, i, 1))} canUp={i > 0} canDown={i < temy.length - 1}>
                <Field label={`Téma ${i + 1}`} value={t.title} onChange={(v) => setTemy(temy.map((x, xi) => (xi === i ? { ...x, title: v } : x)))} />
                <Area label="Text" value={t.text} rows={3} onChange={(v) => setTemy(temy.map((x, xi) => (xi === i ? { ...x, text: v } : x)))} />
              </ListItemCard>
            );
          })}
          <AddButton label="Pridať tému" onClick={() => s.setDraft({ ...p, poradenstvo: { ...p.poradenstvo, temy: [...p.poradenstvo.temy, { title: "", text: "" }] } })} />
        </div>
        <p className="pt-3 font-heading font-extrabold text-ink text-[17px]">Bloky s obrázkom</p>
        <ArticlesEditor articles={p.poradenstvo.articles} onChange={(v) => s.setDraft({ ...p, poradenstvo: { ...p.poradenstvo, articles: v } })} />
      </Group>

      <Group title={`Stránka: Návody & Rady${p.navody.enabled === false ? " · vypnutá" : ""}`}>
        <Toggle
          label="Zobraziť stránku na webe"
          checked={p.navody.enabled !== false}
          onChange={(v) => s.setDraft({ ...p, navody: { ...p.navody, enabled: v } })}
        />
        <Area label="Úvodný text" value={p.navody.intro} rows={2} onChange={(v) => s.setDraft({ ...p, navody: { ...p.navody, intro: v } })} />
        <ArticlesEditor articles={p.navody.articles} onChange={(v) => s.setDraft({ ...p, navody: { ...p.navody, articles: v } })} />
      </Group>

      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}

/* ─── Kontakt ─────────────────────────────────────────────────── */

export function KontaktTab() {
  const { content, patch } = useCms();
  const s = useSection({ clinic: content.clinic, company: content.company }, (v) => patch(v));
  const { clinic: c, company: f } = s.draft;
  const set = (part: Partial<typeof c>) => s.setDraft({ ...s.draft, clinic: { ...c, ...part } });
  const setFirma = (part: Partial<typeof f>) => s.setDraft({ ...s.draft, company: { ...f, ...part } });

  return (
    <div className="space-y-4">
      <AdminCard title="Základné údaje">
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Meno lekára" value={c.doctor} onChange={(v) => set({ doctor: v })} />
          <Field label="Podtitul (typ ambulancie)" value={c.tagline} onChange={(v) => set({ tagline: v })} />
          <Field label="Telefón" value={c.phone} onChange={(v) => set({ phone: v })} />
          <Field label="E-mail" type="email" value={c.email} onChange={(v) => set({ email: v })} />
          <Field label="Ulica a číslo" value={c.address1} onChange={(v) => set({ address1: v })} />
          <Field label="PSČ a mesto" value={c.address2} onChange={(v) => set({ address2: v })} />
        </div>
      </AdminCard>

      <Group title="Firemné údaje (spodok každej stránky)">
        <p className="text-[14.5px] text-ink-light leading-relaxed">
          Tieto údaje musí ambulancia zverejniť zo zákona. Ukazujú sa úplne dole na každej stránke.
        </p>
        <Field label="Obchodné meno" value={f.name} onChange={(v) => setFirma({  name: v })} />
        <Field label="Popis (napr. držiteľ povolenia)" value={f.role} onChange={(v) => setFirma({  role: v })} />
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Ulica a číslo" value={f.street} onChange={(v) => setFirma({  street: v })} />
          <Field label="PSČ a mesto" value={f.city} onChange={(v) => setFirma({  city: v })} />
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <Field label="IČO" value={f.ico} onChange={(v) => setFirma({  ico: v })} />
          <Field label="DIČ" value={f.dic} onChange={(v) => setFirma({  dic: v })} />
          <Field label="IČ DPH" value={f.icDph} onChange={(v) => setFirma({  icDph: v })} />
        </div>
        <Field label="Poznámka k DPH" value={f.vatNote} onChange={(v) => setFirma({  vatNote: v })} />
        <Area label="Orgán dozoru" rows={2} value={f.supervisor} onChange={(v) => setFirma({  supervisor: v })} />
      </Group>

      <Group title="Odkazy a mapa (mení sa málokedy)">
        <div className="space-y-3">
          <Field label="Objednávanie (eCasenka URL)" value={c.bookingUrl} onChange={(v) => set({ bookingUrl: v })} />
          <Area label="Google Maps – adresa mapy" value={c.mapUrl} rows={3} onChange={(v) => set({ mapUrl: v })}
            hint="Bodku určujú súradnice v odkaze (48.5595187,18.1764293). Presnejšie ako adresa – tú si Google kladie o pár desiatok metrov vedľa. Nové súradnice získate kliknutím pravým tlačidlom na mieste v Google Maps." />
          <Field label="Text copyright v pätičke" value={c.copyright} onChange={(v) => set({ copyright: v })}
            hint="Napíšte {rok} tam, kde má byť rok – doplní sa sám a nebude treba nič meniť." />
        </div>
      </Group>

      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}

/* ─── Galéria ─────────────────────────────────────────────────── */

/**
 * Prehliadka ambulancie.
 *
 * Bez nahratej fotky sa pri kroku zobrazí kreslená scéna — tie sú štyri
 * a priraďujú sa podľa poradia. Piaty a ďalší krok teda fotku potrebuje,
 * inak by nemal čo ukázať; hovorí to aj popiska pri poli.
 */
export function GaleriaTab() {
  const { content, patch } = useCms();
  const s = useSection(content.gallery, (v) => patch({ gallery: v }));
  const g = s.draft;
  const setSteps = (steps: SiteContent["gallery"]["steps"]) => s.setDraft({ ...g, steps });

  return (
    <div className="space-y-4">
      <AdminCard title="Sekcia Prehliadka">
        <Toggle
          label="Zobraziť sekciu na webe"
          checked={g.enabled}
          onChange={(v) => s.setDraft({ ...g, enabled: v })}
        />
        <div className="grid sm:grid-cols-2 gap-3 my-4">
          <Field label="Nadpis" value={g.heading} onChange={(v) => s.setDraft({ ...g, heading: v })} />
          <Field label="Nadpis – pokračovanie" value={g.highlight} onChange={(v) => s.setDraft({ ...g, highlight: v })} />
        </div>
        <Area label="Podnadpis" value={g.subheading} rows={2} onChange={(v) => s.setDraft({ ...g, subheading: v })} />
        <div className="h-4" />
        <Area label="Poznámka pod galériou" value={g.footnote} rows={2} onChange={(v) => s.setDraft({ ...g, footnote: v })}
          hint="Kým sú v galérii kreslené scény, patrí sem, že nejde o fotografie ambulancie. Po nahratí vlastných fotiek to už neplatí." />
      </AdminCard>

      {g.steps.map((k, i) => (
        <ListItemCard
          key={k.id ?? i}
          onDelete={() => setSteps(g.steps.filter((_, idx) => idx !== i))}
          onUp={() => setSteps(moveItem(g.steps, i, -1))}
          onDown={() => setSteps(moveItem(g.steps, i, 1))}
          canUp={i > 0}
          canDown={i < g.steps.length - 1}
        >
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Nadpis" value={k.title}
              onChange={(v) => setSteps(g.steps.map((x, xi) => xi === i ? { ...x, title: v } : x))} />
          </div>
          <Area label="Text" value={k.text} rows={2}
            onChange={(v) => setSteps(g.steps.map((x, xi) => xi === i ? { ...x, text: v } : x))} />
          <ImageField
            label="Fotografia"
            url={k.image}
            x={k.imageX ?? 50}
            y={k.imageY ?? 50}
            hint={i < 4
              ? "Bez fotky sa zobrazí kreslená scéna."
              : "Tento krok kreslenú scénu nemá – bez fotky ostane prázdny."}
            onChange={(v) => setSteps(g.steps.map((x, xi) => xi === i ? {
              ...x,
              ...(v.url !== undefined ? { image: v.url } : {}),
              ...(v.x !== undefined ? { imageX: v.x } : {}),
              ...(v.y !== undefined ? { imageY: v.y } : {}),
            } : x))}
          />
        </ListItemCard>
      ))}

      <AddButton
        label="Pridať krok do galérie"
        onClick={() => setSteps([...g.steps, {
          id: nextId(g.steps), step: "Nový krok", title: "Nadpis", text: "",
        }])}
      />

      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}

/* ─── Sekcie webu ─────────────────────────────────────────────── */

type SekcieDraft = { uvod: Record<UvodKluc, boolean>; formular: boolean; stranky: Record<SekciaKluc, boolean> };

/**
 * Zapnutie sekcií úvodu a stránok na jednom mieste.
 *
 * Prehliadka, Služby, Poradenstvo, Návody a Články zapisujú tie isté polia
 * ako ich vlastné záložky, preto sa zápis berie z aktuálneho obsahu.
 */
export function SekcieTab() {
  const { content, patch } = useCms();
  const value: SekcieDraft = {
    uvod: Object.fromEntries(
      UVOD_SEKCIE.filter((x) => x.kluc).map((x) => [x.kluc, uvodPrepinac(content, x.kluc!)]),
    ) as Record<UvodKluc, boolean>,
    formular: content.contact.form.enabled,
    stranky: Object.fromEntries(STRANKY.map((x) => [x.kluc, sekciaZapnuta(content, x.kluc)])) as Record<SekciaKluc, boolean>,
  };
  const s = useSection(value, (v) => {
    // Zapisuje sa len to, čo sa zmenilo – koncept má držať len upravené časti (pozri patch v store.tsx).
    // Prehliadka sa riadi gallery.enabled, nie sekcie.uvod
    const { galeria, ...uvod } = v.uvod;
    const p = v.stranky;
    const zmena: Partial<SiteContent> = {
      sekcie: { uvod, stranky: { onas: p.onas, kolektiv: p.kolektiv, cennik: p.cennik, prvaNavsteva: p.prvaNavsteva } },
    };
    if (galeria !== value.uvod.galeria) zmena.gallery = { ...content.gallery, enabled: galeria };
    if (p.sluzby !== value.stranky.sluzby || p.poradenstvo !== value.stranky.poradenstvo || p.navody !== value.stranky.navody) {
      zmena.pages = {
        ...content.pages,
        sluzby: { ...content.pages.sluzby, enabled: p.sluzby },
        poradenstvo: { ...content.pages.poradenstvo, enabled: p.poradenstvo },
        navody: { ...content.pages.navody, enabled: p.navody },
      };
    }
    if (v.formular !== value.formular) zmena.contact = { ...content.contact, form: { ...content.contact.form, enabled: v.formular } };
    if (p.blog !== value.stranky.blog) zmena.blog = { ...content.blog, enabled: p.blog };
    patch(zmena);
  });
  const d = s.draft;
  const setUvod = (kluc: UvodKluc, on: boolean) => s.setDraft({ ...d, uvod: { ...d.uvod, [kluc]: on } });
  const setStranky = (kluc: SekciaKluc, on: boolean) => s.setDraft({ ...d, stranky: { ...d.stranky, [kluc]: on } });

  return (
    <div className="space-y-4">
      <AdminCard title="Sekcie úvodnej stránky">
        <div className="divide-y divide-line">
          {UVOD_SEKCIE.map((x) => (
            <div key={x.label} className="py-2.5">
              {x.kluc ? (
                <Toggle label={x.label} hint={x.hint} checked={d.uvod[x.kluc]} onChange={(on) => setUvod(x.kluc, on)} />
              ) : (
                <>
                  <div className="flex items-center gap-3 py-1">
                    <Lock size={15} className="text-ink-muted" />
                    <span className="text-[15px] font-semibold text-ink">{x.label}</span>
                    <span className="ml-auto text-[13.5px] font-bold uppercase tracking-[0.06em] text-ink-muted">vždy zobrazené</span>
                  </div>
                  <p className="text-[13.5px] text-ink-muted">{x.hint}</p>
                </>
              )}
            </div>
          ))}
          <div className="py-2.5">
            <Toggle label="Kontaktný formulár" hint="Po vypnutí ostane v kontakte telefón, e-mail a mapa." checked={d.formular} onChange={(on) => s.setDraft({ ...d, formular: on })} />
          </div>
        </div>
      </AdminCard>

      <AdminCard title="Stránky">
        <div className="divide-y divide-line">
          {STRANKY.map((x) => (
            <div key={x.kluc} className="py-2.5">
              <Toggle label={x.label} hint={x.to} checked={d.stranky[x.kluc]} onChange={(on) => setStranky(x.kluc, on)} />
            </div>
          ))}
        </div>
      </AdminCard>

      <p className="text-[14.5px] text-ink-muted">Vypnutá sekcia alebo stránka zmizne z webu, z menu aj z pätičky. Obsah ostane uložený – po zapnutí sa vráti.</p>

      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}
