import clanokObr from "@/assets/predmety/clanok.webp";
import { sekciaZapnuta } from "@/data/content";
import kniha from "@/assets/predmety/kniha.webp";
import poradna from "@/assets/kufrik/poradna.webp";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, EyeOff, User } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { HelpStrip } from "@/components/layout/HelpStrip";
import { Reveal, RevealGroup, revealItem, motion } from "@/components/ui/Reveal";
import type { IconName } from "@/components/ui/Icon";
import { useContent } from "@/cms/store";
import { usePageTitle, useMetaDescription } from "@/hooks/useUi";
import { formatDateSk, cn } from "@/lib/utils";
import { sanitizujHtml, casCitania } from "@/lib/richtext";
import type { BlogPost, BlogCategory, BlogTone } from "@/cms/types";

/**
 * Články.
 *
 * Rubriky majú farbu, aby sa dali v zozname rozoznať jediným pohľadom —
 * rodič hľadajúci „čo robiť pri teplote“ nechce čítať názvy všetkých kariet.
 * Paleta je tá istá ako na zvyšku webu; žiadna nová farba tu nepribudla.
 */
const TONE: Record<BlogTone, string> = {
  brand: "#A9DD3B",
  sky: "#8FD8EF",
  coral: "#FF9457",
  gold: "#FFC93C",
  violet: "#CDBBFF",
  rose: "#FF9DB0",
  teal: "#86DCCB",
};

/* ─── Drobné diely ────────────────────────────────────────────── */

function Meta({ post, svetle = false }: { post: BlogPost; svetle?: boolean }) {
  const cls = svetle ? "text-white/90" : "text-ink-muted";
  return (
    <div className={cn(
      "flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[15px]",
      cls,
    )}>
      <span className="inline-flex items-center gap-1.5">
        <CalendarDays size={14} /> {formatDateSk(post.date)}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Clock3 size={14} /> {casCitania(post.body)} min čítania
      </span>
      {post.author && (
        <span className="inline-flex items-center gap-1.5">
          <User size={14} /> {post.author}
        </span>
      )}
    </div>
  );
}

/**
 * Obálka článku.
 *
 * Bez nahratej fotky sa nekreslí prázdne miesto ani zástupný obrázok —
 * plocha dostane farbu rubriky a jej ikonu. Zoznam tak vyzerá zámerne
 * aj vtedy, keď doktorka fotku nepridá, a nič nevyzerá pokazene.
 */
function Obalka({ post }: { post: BlogPost }) {
  return (
    <div className="relative overflow-hidden h-full min-h-[220px] bg-[#8FD8EF]">
      {post.cover ? (
        <img
          src={post.cover}
          alt=""
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          style={{ objectPosition: `${post.coverX ?? 50}% ${post.coverY ?? 50}%` }}
        />
      ) : (
        <span className="absolute inset-0 grid place-items-center transition-transform duration-700 group-hover:scale-110">
          <img src={clanokObr} alt="" className="h-[170px] lg:h-[230px] w-auto" />
        </span>
      )}
    </div>
  );
}

function Karta({ post, cat, siroka }: { post: BlogPost; cat?: BlogCategory; siroka?: boolean }) {
  return (
    <Link
      to={`/clanky/${post.slug}`}
      className={cn("group h-full overflow-hidden rounded-[2.5rem] text-ink flex flex-col", siroka && "md:grid md:grid-cols-[minmax(0,30%)_1fr]")}
      style={{ background: TONE[cat?.tone ?? "brand"] ?? TONE.brand }}
    >
      {post.cover ? (
        <div className={cn("overflow-hidden flex-shrink-0", siroka ? "h-52 md:h-full" : "h-52")}>
          <img
            src={post.cover}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            style={{ objectPosition: `${post.coverX ?? 50}% ${post.coverY ?? 50}%` }}
          />
        </div>
      ) : (
        <img
          src={clanokObr}
          alt=""
          loading="lazy"
          className={cn("w-auto h-[104px] mt-8 ml-7 self-start transition-transform duration-500 ease-spring group-hover:-rotate-6 group-hover:scale-105", siroka && "md:h-[150px] md:my-8 md:mx-auto md:self-center")}
        />
      )}
      <div className={cn("flex-1 flex flex-col p-7", siroka && "justify-center md:pl-4")}>
        {cat && <p className="text-[15px] font-bold">{cat.name}</p>}
        <h3 className="font-heading font-extrabold text-[1.5rem] leading-[1.15] mt-1.5 text-balance group-hover:underline underline-offset-4 decoration-2">{post.title}</h3>
        <p className={cn("text-[16.5px] leading-relaxed mt-2.5 line-clamp-3", !siroka && "flex-1")}>{post.perex}</p>
        <p className="mt-5 text-[15px] font-semibold">{formatDateSk(post.date)}</p>
      </div>
    </Link>
  );
}

/* ─── Zoznam ──────────────────────────────────────────────────── */

export function Clanky() {
  const content = useContent();
  const { blog } = content;
  usePageTitle(blog.title);
  useMetaDescription(blog.intro);

  const [rubrika, setRubrika] = useState<number | null>(null);

  const zverejnene = useMemo(
    () =>
      blog.posts
        .filter((p) => p.published)
        // Najnovšie hore. Články bez dátumu spadnú na koniec, nie navrch.
        .sort((a, b) => (b.date || "").localeCompare(a.date || "")),
    [blog.posts],
  );

  const katPodlaId = useMemo(
    () => new Map(blog.categories.map((c) => [c.id, c])),
    [blog.categories],
  );

  // Prázdna rubrika sa medzi filtre nedostane — kliknutie na ňu by viedlo
  // do prázdna a človek by mal pocit, že sa web pokazil.
  const pouziteRubriky = useMemo(
    () => blog.categories.filter((c) => zverejnene.some((p) => p.categoryId === c.id)),
    [blog.categories, zverejnene],
  );

  const vybrane = rubrika === null ? zverejnene : zverejnene.filter((p) => p.categoryId === rubrika);
  const hlavny = vybrane.find((p) => p.featured) ?? null;
  const ostatne = hlavny ? vybrane.filter((p) => p.id !== hlavny.id) : vybrane;

  return (
    <>
      <PageHero eyebrow="Pre rodičov" eyebrowIcon="fileText" title={blog.title} subtitle={blog.intro} ton="zelena" obrazok={clanokObr} />

      <section className="relative bg-cream pt-24 pb-14 lg:pt-28 lg:pb-20">
        <div className="relative mx-auto w-full max-w-[1100px] px-5 lg:px-8">
          {pouziteRubriky.length > 1 && (
            <Reveal className="flex flex-wrap justify-center gap-2 mb-10" direction="none">
              <FiltrTlacidlo aktivne={rubrika === null} onClick={() => setRubrika(null)}>
                Všetky články
              </FiltrTlacidlo>
              {pouziteRubriky.map((c) => (
                <FiltrTlacidlo key={c.id} aktivne={rubrika === c.id} onClick={() => setRubrika(c.id)}>
                  {c.name}
                </FiltrTlacidlo>
              ))}
            </Reveal>
          )}

          {vybrane.length === 0 ? (
            <Reveal className="text-center py-14">
              <p className="text-ink-light text-[15.5px]">{blog.emptyText}</p>
            </Reveal>
          ) : (
            <>
              {hlavny && <HlavnaKarta post={hlavny} cat={katPodlaId.get(hlavny.categoryId)} />}

              {ostatne.length > 0 && (
                <RevealGroup
                  className={cn("grid grid-cols-1 gap-5 lg:gap-7", ostatne.length > 1 && "sm:grid-cols-2", ostatne.length % 3 === 0 && "lg:grid-cols-3", hlavny && "mt-5 lg:mt-7")}
                  stagger={0.07}
                >
                  {ostatne.map((p) => (
                    <motion.div key={p.id} variants={revealItem} className="h-full">
                      <Karta post={p} cat={katPodlaId.get(p.categoryId)} siroka={ostatne.length === 1} />
                    </motion.div>
                  ))}
                </RevealGroup>
              )}
            </>
          )}
        </div>
      </section>

      <section className="relative bg-cream pb-20 lg:pb-28">
        <div className="mx-auto w-full max-w-[1100px] px-5 lg:px-8 grid sm:grid-cols-2 gap-5 lg:gap-7">
          {([["navody", "/navody", "Návody a rady", "Objednanie, prvá návšteva, recepty", "#8FD8EF", kniha], ["poradenstvo", "/poradenstvo", "Poradenstvo", "Kedy volať a kedy prísť do poradne", "#FF9DB0", poradna]] as const)
            .filter(([k]) => sekciaZapnuta(content, k))
            .map(([k, to, nadpis, text, farba, obr]) => (
              <Reveal key={k} direction="up">
                <Link to={to} className="group flex items-center gap-5 rounded-[2.5rem] px-7 py-6 text-ink" style={{ background: farba }}>
                  <img src={obr} alt="" loading="lazy" className="w-[104px] h-[104px] object-contain transition-transform duration-500 ease-spring group-hover:scale-110 group-hover:-rotate-6" />
                  <span className="flex-1">
                    <span className="block font-heading font-extrabold text-[1.45rem] leading-tight">{nadpis}</span>
                    <span className="block mt-1 text-[16px] leading-snug">{text}</span>
                  </span>
                  <ArrowRight size={24} aria-hidden className="flex-shrink-0 transition-transform duration-300 group-hover:translate-x-1.5" />
                </Link>
              </Reveal>
            ))}
        </div>
      </section>

      <HelpStrip />
    </>
  );
}

function FiltrTlacidlo({
  children, aktivne, onClick,
}: {
  children: React.ReactNode;
  aktivne: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={aktivne}
      className={cn(
        "rounded-full px-5 min-h-[46px] text-[16px] font-bold border-2 transition-colors",
        aktivne
          ? "border-[#24500B] bg-[#24500B] text-white"
          : "border-ink/20 bg-white text-ink hover:border-ink/50",
      )}
    >
      {children}
    </button>
  );
}

/** Vyzdvihnutý článok — na šírku, aby sa v mriežke nestratil. */
function HlavnaKarta({ post, cat }: { post: BlogPost; cat?: BlogCategory }) {
  return (
    <Reveal>
      <Link to={`/clanky/${post.slug}`} className="relative group grid md:grid-cols-[minmax(0,44%)_1fr] overflow-hidden rounded-[2.5rem] lg:rounded-[3.5rem] bg-[#FFC93C]">
        <Obalka post={post} />
        <div className="relative p-7 lg:p-12 flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2">
            {cat && <p className="text-[16px] font-bold text-ink">{cat.name}</p>}
          </div>
          <h2 className="font-heading font-black text-ink text-[clamp(1.7rem,3vw,2.5rem)] leading-[1.08] tracking-[-0.015em] text-balance mt-4 mb-3">
            {post.title}
          </h2>
          <p className="text-ink text-[17px] leading-relaxed line-clamp-3">{post.perex}</p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="[&_*]:!text-ink"><Meta post={post} /></div>
            <span className="inline-flex items-center gap-1.5 text-[16px] font-bold text-ink group-hover:gap-2.5 transition-all">
              Čítať článok <ArrowRight size={16} />
            </span>
          </div>
        </div>
      </Link>
    </Reveal>
  );
}

/* ─── Detail ──────────────────────────────────────────────────── */

export function Clanok() {
  const { slug } = useParams<{ slug: string }>();
  const { blog } = useContent();

  const post = blog.posts.find((p) => p.slug === slug);
  const cat = post ? blog.categories.find((c) => c.id === post.categoryId) : undefined;

  usePageTitle(post ? post.title : "Článok sa nenašiel");
  useMetaDescription(post?.perex);

  // Filter beží ZNOVA aj tu, nielen pri ukladaní v administrácii. Obsah sa
  // dá do content.json dostať aj mimo editora — importom, obnovením zálohy
  // alebo ručne — a vtedy by nikým neprefiltrovaný nikdy nemal vyjsť von.
  const telo = useMemo(() => (post ? sanitizujHtml(post.body) : ""), [post]);

  const dalsie = useMemo(() => {
    if (!post) return [];
    const ine = blog.posts.filter((p) => p.published && p.id !== post.id);
    // Najprv tá istá rubrika — rodič, ktorý dočítal o príznakoch, chce
    // pravdepodobne ďalší článok o príznakoch, nie o tlačivách.
    const rovnaka = ine.filter((p) => p.categoryId === post.categoryId);
    const zvysok = ine.filter((p) => p.categoryId !== post.categoryId);
    // Dva stačia. Tri by v stĺpci článku vyšli na úzke karty, v ktorých sa
    // dátum aj meno autorky zalamujú do troch riadkov.
    return [...rovnaka, ...zvysok]
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
      .slice(0, 2);
  }, [blog.posts, post]);

  if (!post) {
    return (
      <>
        <PageHero eyebrow="Články" eyebrowIcon="fileText" title="Článok sa nenašiel" parent={{ label: "Články", to: "/clanky" }}
          subtitle="Adresa možno už neplatí alebo bol článok stiahnutý." />
        <section className="relative bg-cream py-20 text-center">
          <Link to="/clanky" className="btn btn-brand px-7 py-3.5 text-sm">
            <ArrowLeft size={16} /> Späť na články
          </Link>
        </section>
        <HelpStrip />
      </>
    );
  }

  return (
    <>
      <PageHero
        compact
        parent={{ label: blog.title, to: "/clanky" }}
        eyebrow={cat?.name}
        eyebrowIcon={(post.icon || "fileText") as IconName}
        title={post.title}
        subtitle={post.perex}
      >
        <div className="flex">
          <Meta post={post} svetle />
        </div>
      </PageHero>

      {/* Bez `overflow-hidden`: karta článku sa zámerne dvíha do zeleného
          pásu a orezanie by jej na mobile ukroji­lo prvý riadok. Ikony na
          pozadí si orezanie riešia samy vo vlastnom obale. */}
      <section className="relative bg-cream pt-24 pb-16">

        <div className="relative mx-auto w-full max-w-3xl px-5 lg:px-8">
          {!post.published && (
            <div className="mb-8 rounded-2xl border border-gold/50 bg-gold/12 px-5 py-4 flex items-start gap-3">
              <EyeOff size={18} className="text-[#92500E] flex-shrink-0 mt-0.5" />
              <p className="text-[13.5px] text-[#7A430C] leading-relaxed">
                <strong>Nezverejnený článok.</strong> V zozname článkov sa neukazuje, ale kto pozná
                túto adresu, otvorí si ho. Kým nie je hotový, nepíšte doň nič, čo nemá ísť von.
              </p>
            </div>
          )}

          {/* Obálka sadá do zeleného pásu, aby článok začínal obrazom a nie
              prázdnym miestom. Bez fotky sa nekreslí nič — prázdny rámik by
              vyzeral ako chyba načítania. */}
          {post.cover && (
            <Reveal className={post.published ? "-mt-20" : "mb-2"} direction="scale">
              <img
                src={post.cover}
                alt=""
                className="w-full aspect-[16/9] object-cover rounded-3xl shadow-hover"
                style={{ objectPosition: `${post.coverX ?? 50}% ${post.coverY ?? 50}%` }}
              />
            </Reveal>
          )}

          <Reveal className={cn("rounded-3xl bg-white border border-line shadow-card p-6 sm:p-9 lg:p-11", post.cover ? "mt-8" : post.published ? "-mt-10" : "")}>
            <div className="clanok" dangerouslySetInnerHTML={{ __html: telo }} />

            {blog.disclaimer && (
              <p className="mt-10 pt-6 border-t border-line text-[13px] text-ink-muted leading-relaxed">
                {blog.disclaimer}
              </p>
            )}
          </Reveal>

          <Reveal className="mt-8">
            <Link to="/clanky" className="btn btn-ghost px-6 py-3 text-[13.5px]">
              <ArrowLeft size={16} /> Všetky články
            </Link>
          </Reveal>
        </div>

        {/* Zámerne v tom istom stĺpci ako článok. Širší pás by začínal viac
            vľavo než text nad ním a vyzeralo by to ako nedotiahnutá sadzba. */}
        {dalsie.length > 0 && (
          <div className="relative mx-auto w-full max-w-3xl px-5 lg:px-8 mt-16">
            <Reveal>
              <h2 className="font-heading font-extrabold text-ink text-[1.8rem] mb-6">Prečítajte si aj</h2>
            </Reveal>
            <RevealGroup className={cn("grid grid-cols-1 gap-6", dalsie.length > 1 && "sm:grid-cols-2")} stagger={0.07}>
              {dalsie.map((p) => (
                <motion.div key={p.id} variants={revealItem} className="h-full">
                  <Karta post={p} cat={blog.categories.find((c) => c.id === p.categoryId)} siroka={dalsie.length === 1} />
                </motion.div>
              ))}
            </RevealGroup>
          </div>
        )}
      </section>

      <HelpStrip />
    </>
  );
}
