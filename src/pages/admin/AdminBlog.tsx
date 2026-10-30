import { useMemo, useState } from "react";
import { ArrowLeft, Eye, EyeOff, Pencil, Star, Trash2, ChevronUp, ChevronDown, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { useCms } from "@/cms/store";
import type { BlogPost, BlogCategory, BlogTone, SiteContent } from "@/cms/types";
import {
  Field, Area, Select, Toggle, AdminCard, AddButton, SaveBar, ImageField,
  moveItem, nextId, ICON_OPTIONS, useSection, Group,
} from "./AdminUI";
import { RichText } from "./RichText";
import { naAdresu, jedinecnaAdresa, casCitania, cistyText } from "@/lib/richtext";
import { formatDateSk, cn } from "@/lib/utils";

const TONE_RUBRIKY: { value: BlogTone; label: string; hex: string }[] = [
  { value: "brand", label: "Zelená", hex: "#66C41C" },
  { value: "sky", label: "Modrá", hex: "#2C90B5" },
  { value: "coral", label: "Oranžová", hex: "#F97316" },
  { value: "gold", label: "Zlatá", hex: "#D97706" },
  { value: "teal", label: "Tyrkysová", hex: "#0D9488" },
  { value: "violet", label: "Fialová", hex: "#7C3AED" },
  { value: "rose", label: "Ružová", hex: "#DB2777" },
];

const dnes = () => new Date().toISOString().slice(0, 10);

/* ─── Zoznam článkov ──────────────────────────────────────────── */

function RiadokClanku({
  post, rubrika, prvy, posledny, onUprav, onHore, onDole, onZmaz, onPrepni,
}: {
  post: BlogPost;
  rubrika?: BlogCategory;
  prvy: boolean;
  posledny: boolean;
  onUprav: () => void;
  onHore: () => void;
  onDole: () => void;
  onZmaz: () => void;
  onPrepni: () => void;
}) {
  const ton = TONE_RUBRIKY.find((t) => t.value === rubrika?.tone);
  return (
    <div className={cn(
      "rounded-2xl border bg-white p-4 flex items-start gap-3 transition",
      post.published ? "border-line" : "border-dashed border-ink-muted/40 bg-cream/50",
    )}>
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          {rubrika && (
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              style={{ background: `${ton?.hex ?? "#66C41C"}22`, color: ton?.hex ?? "#4F9D14" }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: ton?.hex ?? "#66C41C" }} />
              {rubrika.name}
            </span>
          )}
          {post.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold/20 px-2.5 py-0.5 text-[11px] font-bold text-[#92500E]">
              <Star size={11} /> Odporúčané
            </span>
          )}
          {!post.published && (
            <span className="inline-flex items-center gap-1 rounded-full bg-ink-muted/15 px-2.5 py-0.5 text-[11px] font-bold text-ink-light">
              <EyeOff size={11} /> Nezverejnené
            </span>
          )}
        </div>

        <p className="font-heading font-extrabold text-ink text-[15px] leading-snug truncate">
          {post.title || "Bez názvu"}
        </p>
        <p className="text-[12.5px] text-ink-muted mt-1 truncate">
          {formatDateSk(post.date)} · {casCitania(post.body)} min čítania · /clanky/{post.slug}
        </p>
      </div>

      <div className="flex items-center gap-1 flex-shrink-0">
        <button onClick={onUprav} title="Upraviť článok"
          className="h-9 px-3 rounded-xl bg-brand-50 text-brand-800 text-[13px] font-bold inline-flex items-center gap-1.5 hover:bg-brand-100 transition">
          <Pencil size={14} /> Upraviť
        </button>
        <button onClick={onPrepni} title={post.published ? "Skryť z webu" : "Zverejniť"}
          className="w-9 h-9 rounded-lg grid place-items-center text-ink-muted hover:text-brand-700 hover:bg-brand-50 transition">
          {post.published ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
        <div className="flex flex-col">
          <button onClick={onHore} disabled={prvy} aria-label="Posunúť vyššie"
            className="w-8 h-6 rounded grid place-items-center text-ink-muted hover:text-brand-700 disabled:opacity-30 transition">
            <ChevronUp size={15} />
          </button>
          <button onClick={onDole} disabled={posledny} aria-label="Posunúť nižšie"
            className="w-8 h-6 rounded grid place-items-center text-ink-muted hover:text-brand-700 disabled:opacity-30 transition">
            <ChevronDown size={15} />
          </button>
        </div>
        <button onClick={onZmaz} aria-label="Odstrániť článok"
          className="w-9 h-9 rounded-lg grid place-items-center text-ink-muted hover:text-red-600 hover:bg-red-50 transition">
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}

/* ─── Úprava jedného článku ───────────────────────────────────── */

function EditorClanku({
  post, rubriky, ostatne, onZmena, onSpat,
}: {
  post: BlogPost;
  rubriky: BlogCategory[];
  ostatne: BlogPost[];
  onZmena: (v: BlogPost) => void;
  onSpat: () => void;
}) {
  const set = (part: Partial<BlogPost>) => onZmena({ ...post, ...part });

  /*
   * Adresa sa ťahá z nadpisu, ale len kým ju nikto neprepísal ručne.
   * Poznáme to podľa toho, či zodpovedá doterajšiemu nadpisu — ak áno,
   * doktorka ju nemenila a smie sa prepísať. Inak by sa jej ručná adresa
   * pri každej oprave preklepu v nadpise stratila.
   */
  const zmenNadpis = (nazov: string) => {
    const automat = post.slug === "" || post.slug === naAdresu(post.title);
    set({
      title: nazov,
      slug: automat ? jedinecnaAdresa(nazov, ostatne.map((p) => p.slug)) : post.slug,
    });
  };

  const odkazyNaClanky = useMemo(
    () => ostatne
      .filter((p) => p.slug)
      .map((p) => ({ nazov: p.title || p.slug, adresa: `/clanky/${p.slug}` })),
    [ostatne],
  );

  const dlzka = cistyText(post.body).split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onSpat}
          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-[13px] font-semibold text-ink-light hover:text-ink hover:border-ink-muted transition">
          <ArrowLeft size={15} /> Späť na zoznam
        </button>
        {post.slug && (
          <Link to={`/clanky/${post.slug}`} target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-[13px] font-semibold text-ink-light hover:text-brand-700 hover:border-brand-400 transition">
            <ExternalLink size={14} /> Pozrieť na webe
          </Link>
        )}
        <span className="text-[12.5px] text-ink-muted ml-auto">
          {dlzka} slov · {casCitania(post.body)} min čítania
        </span>
      </div>

      <AdminCard title="O čom článok je">
        <Field label="Nadpis" value={post.title} onChange={zmenNadpis} />
        <Area label="Krátky súhrn (perex)" value={post.perex} rows={2} onChange={(v) => set({ perex: v })}
          hint="Zobrazí sa na karte v zozname a v náhľade odkazu. Dve vety stačia." />
        <div className="grid sm:grid-cols-2 gap-3">
          <Select
            label="Rubrika"
            value={String(post.categoryId)}
            onChange={(v) => set({ categoryId: Number(v) })}
            options={rubriky.map((c) => ({ value: String(c.id), label: c.name }))}
          />
          <Select label="Ikona (keď článok nemá fotku)" value={post.icon} onChange={(v) => set({ icon: v })} options={ICON_OPTIONS} />
          <Field label="Autor" value={post.author} onChange={(v) => set({ author: v })} />
          <Field label="Dátum uverejnenia" type="date" value={post.date} onChange={(v) => set({ date: v })} />
        </div>
        <Field label="Adresa článku" value={post.slug} onChange={(v) => set({ slug: naAdresu(v) })}
          hint={`Článok bude na adrese /clanky/${post.slug || "…"}. Kým článok nikomu neposielate, môžete ju meniť.`} />
      </AdminCard>

      <AdminCard title="Úvodná fotografia">
        <ImageField
          label="Fotografia na karte a v záhlaví článku"
          url={post.cover}
          x={post.coverX ?? 50}
          y={post.coverY ?? 50}
          hint="Nepovinné. Bez fotky sa použije farba rubriky a ikona – vyzerá to zámerne, nie prázdno."
          onChange={(v) => set({
            ...(v.url !== undefined ? { cover: v.url } : {}),
            ...(v.x !== undefined ? { coverX: v.x } : {}),
            ...(v.y !== undefined ? { coverY: v.y } : {}),
          })}
        />
      </AdminCard>

      <AdminCard title="Zverejnenie">
        <Toggle
          label="Zverejniť článok"
          checked={post.published}
          onChange={(v) => set({ published: v })}
          hint="Nezverejnený článok sa nezobrazí v zozname. Kto pozná jeho adresu, otvorí si ho – nepíšte doň nič, čo nemá ísť von."
        />
        <Toggle
          label="Odporúčaný článok"
          checked={post.featured}
          onChange={(v) => set({ featured: v })}
          hint="Zobrazí sa hore vo veľkej karte. Odporúčaný má zmysel jeden – pri viacerých sa použije ten prvý."
        />
      </AdminCard>

      <div>
        <p className="text-[12px] font-bold text-ink-light mb-1.5">Text článku</p>
        <RichText value={post.body} onChange={(v) => set({ body: v })} clanky={odkazyNaClanky} />
        <p className="text-[11.5px] text-ink-muted mt-2 leading-relaxed">
          Text sa píše priamo do plochy tak, ako ho uvidí rodič. Označte slovo a použite
          tlačidlá v lište – tučné, kurzíva, farba, veľkosť. Obrázky sa vkladajú na miesto kurzora.
        </p>
      </div>
    </div>
  );
}

/* ─── Záložka ─────────────────────────────────────────────────── */

export function BlogTab() {
  const { content, patch } = useCms();
  const s = useSection(content.blog, (v) => patch({ blog: v }));
  const b = s.draft;
  const [upravovany, setUpravovany] = useState<number | null>(null);

  const setPosts = (posts: SiteContent["blog"]["posts"]) => s.setDraft({ ...b, posts });
  const setKat = (categories: BlogCategory[]) => s.setDraft({ ...b, categories });

  const clanok = b.posts.find((p) => p.id === upravovany) ?? null;

  const pridaj = () => {
    const id = nextId(b.posts);
    const novy: BlogPost = {
      id,
      slug: jedinecnaAdresa("novy-clanok", b.posts.map((p) => p.slug)),
      title: "Nový článok",
      perex: "",
      categoryId: b.categories[0]?.id ?? 1,
      icon: "fileText",
      author: content.clinic.doctor,
      date: dnes(),
      featured: false,
      published: false,
      body: "",
    };
    setPosts([novy, ...b.posts]);
    setUpravovany(id);
  };

  /*
   * Zmazanie rubriky nesmie osirotiť články. Presunú sa do prvej zvyšnej —
   * a keby žiadna nezostala, rubrika sa nezmaže vôbec, lebo článok bez
   * rubriky by sa v zozname nedal nájsť.
   */
  const zmazRubriku = (id: number) => {
    if (b.categories.length <= 1) {
      window.alert("Poslednú rubriku sa zmazať nedá – články by nemali kam patriť.");
      return;
    }
    const pocet = b.posts.filter((p) => p.categoryId === id).length;
    const nahradna = b.categories.find((c) => c.id !== id)!;
    if (pocet > 0 && !window.confirm(
      `V rubrike sú ${pocet} články. Presunú sa do rubriky „${nahradna.name}“. Pokračovať?`,
    )) return;

    s.setDraft({
      ...b,
      categories: b.categories.filter((c) => c.id !== id),
      posts: b.posts.map((p) => (p.categoryId === id ? { ...p, categoryId: nahradna.id } : p)),
    });
  };

  if (clanok) {
    return (
      <div className="space-y-4">
        <EditorClanku
          post={clanok}
          rubriky={b.categories}
          ostatne={b.posts.filter((p) => p.id !== clanok.id)}
          onZmena={(v) => setPosts(b.posts.map((p) => (p.id === v.id ? v : p)))}
          onSpat={() => setUpravovany(null)}
        />
        <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <AdminCard title="Sekcia Články">
        <Toggle
          label="Zobraziť články na webe"
          checked={b.enabled}
          onChange={(v) => s.setDraft({ ...b, enabled: v })}
          hint="Po vypnutí zmizne aj odkaz v menu a v pätičke."
        />
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Názov sekcie" value={b.title} onChange={(v) => s.setDraft({ ...b, title: v })} />
        </div>
        <Area label="Úvodný text" value={b.intro} rows={2} onChange={(v) => s.setDraft({ ...b, intro: v })} />
        <Area label="Text pri prázdnej rubrike" value={b.emptyText} rows={2} onChange={(v) => s.setDraft({ ...b, emptyText: v })} />
        <Area label="Upozornenie pod každým článkom" value={b.disclaimer} rows={2} onChange={(v) => s.setDraft({ ...b, disclaimer: v })}
          hint="Články nenahrádzajú vyšetrenie. Toto upozornenie sa pripojí na koniec každého článku." />
      </AdminCard>

      <Group title={`Rubriky (${b.categories.length})`}>
        <div className="space-y-3">
          {b.categories.map((c, i) => (
            <div key={c.id} className="rounded-2xl border border-line bg-cream/60 p-4">
              <div className="grid sm:grid-cols-[1fr_180px_auto] gap-3 items-end">
                <Field label="Názov rubriky" value={c.name}
                  onChange={(v) => setKat(b.categories.map((x, xi) => (xi === i ? { ...x, name: v } : x)))} />
                <Select label="Farba" value={c.tone}
                  onChange={(v) => setKat(b.categories.map((x, xi) => (xi === i ? { ...x, tone: v as BlogTone } : x)))}
                  options={TONE_RUBRIKY.map((t) => ({ value: t.value, label: t.label }))} />
                <div className="flex items-center gap-2 pb-1">
                  <span className="w-7 h-7 rounded-lg flex-shrink-0"
                    style={{ background: TONE_RUBRIKY.find((t) => t.value === c.tone)?.hex }} />
                  <button onClick={() => zmazRubriku(c.id)} aria-label={`Odstrániť rubriku ${c.name}`}
                    className="w-9 h-9 rounded-lg grid place-items-center text-ink-muted hover:text-red-600 hover:bg-red-50 transition">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <p className="text-[11.5px] text-ink-muted mt-2">
                {b.posts.filter((p) => p.categoryId === c.id).length} článkov
              </p>
            </div>
          ))}
          <AddButton
            label="Pridať rubriku"
            onClick={() => setKat([...b.categories, { id: nextId(b.categories), name: "Nová rubrika", tone: "brand" }])}
          />
        </div>
      </Group>

      <AdminCard
        title={`Články (${b.posts.length})`}
        aside={
          <span className="text-[12px] text-ink-muted">
            {b.posts.filter((p) => p.published).length} zverejnených
          </span>
        }
      >
        <div className="space-y-3">
          {b.posts.length === 0 && (
            <p className="text-[13.5px] text-ink-muted py-4 text-center">
              Zatiaľ tu nie je žiadny článok. Začnite tlačidlom nižšie.
            </p>
          )}
          {b.posts.map((p, i) => (
            <RiadokClanku
              key={p.id}
              post={p}
              rubrika={b.categories.find((c) => c.id === p.categoryId)}
              prvy={i === 0}
              posledny={i === b.posts.length - 1}
              onUprav={() => setUpravovany(p.id)}
              onHore={() => setPosts(moveItem(b.posts, i, -1))}
              onDole={() => setPosts(moveItem(b.posts, i, 1))}
              onPrepni={() => setPosts(b.posts.map((x, xi) => (xi === i ? { ...x, published: !x.published } : x)))}
              onZmaz={() => {
                if (window.confirm(`Naozaj odstrániť článok „${p.title}“? Vrátiť sa dá len obnovením zálohy.`)) {
                  setPosts(b.posts.filter((_, xi) => xi !== i));
                }
              }}
            />
          ))}
          <AddButton label="Napísať nový článok" onClick={pridaj} />
        </div>
      </AdminCard>

      <SaveBar dirty={s.dirty} saved={s.saved} onSave={s.save} onDiscard={s.discard} />
    </div>
  );
}
