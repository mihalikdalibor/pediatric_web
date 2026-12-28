/**
 * Statické konštanty webu (navigácia, dni). Všetok EDITOVATEĽNÝ obsah
 * žije v CMS vrstve: src/cms/defaults.ts + useContent().
 */
import { visibleAnnouncements } from "@/lib/oznamy";
import type { DayKey, SekciaKluc, SiteContent, UvodKluc } from "@/cms/types";

export type { DayKey };

/**
 * Hlavné menu. Osem plochých položiek sa nezmestilo do jedného riadku bez
 * tlačenia, preto sú príbuzné odkazy zoskupené do dvoch rozbaľovacích
 * panelov — v lište tak zostane päť pokojných položiek.
 *
 * `href` = kotva na úvodnej stránke, `to` = samostatná routa.
 */
export type NavLeaf = {
  label: string;
  desc: string;
  icon: string;
  href?: string;
  to?: string;
  /**
   * Odkaz na sekciu, ktorá sa dá v administrácii vypnúť. Keď je vypnutá,
   * položka z menu aj z pätičky zmizne — inak by odkaz viedol na stránku,
   * ktorá o sebe tvrdí, že neexistuje.
   */
  sekcia?: SekciaKluc;
  /** Kotva na sekciu úvodu, ktorú sa dá vypnúť (pozri `UvodKluc`). */
  uvod?: UvodKluc;
};

/**
 * Je časť webu zapnutá?
 *
 * Jedno miesto pre menu, pätičku aj routy. Keby si to každé z nich riešilo
 * samo, skôr či neskôr by sa niekde na novú vypínateľnú sekciu zabudlo
 * a odkaz by viedol na stránku „nenašlo sa“.
 */
export function sekciaZapnuta(content: SiteContent, kluc?: SekciaKluc): boolean {
  if (!kluc) return true;
  if (kluc === "blog") return content.blog.enabled !== false;
  if (kluc === "onas" || kluc === "kolektiv" || kluc === "cennik" || kluc === "prvaNavsteva") return content.sekcie?.stranky?.[kluc] !== false;
  return content.pages[kluc]?.enabled !== false;
}

/** Je sekcia úvodu zapnutá? Prehliadka sa riadi `gallery.enabled`. */
export function uvodZapnuta(content: SiteContent, kluc?: UvodKluc): boolean {
  if (!kluc) return true;
  if (kluc === "galeria") return content.gallery?.enabled !== false;
  // Bez aktuálneho oznamu sekcia na stránke nie je, tak na ňu nesmie viesť ani odkaz.
  if (kluc === "oznamy" && !visibleAnnouncements(content.announcements).length) return false;
  return content.sekcie?.uvod?.[kluc] !== false;
}

/** Poloha prepínača v administrácii — bez ohľadu na to, či má sekcia práve čo ukázať. */
export function uvodPrepinac(content: SiteContent, kluc: UvodKluc): boolean {
  return kluc === "galeria" ? content.gallery?.enabled !== false : content.sekcie?.uvod?.[kluc] !== false;
}

/** Sekcie úvodu v poradí na stránke – popisky pre admin. Poradie musí sedieť s tabuľkou `bloky` v Home.tsx. null = nedá sa vypnúť. */
export const UVOD_SEKCIE: { kluc: UvodKluc | null; label: string; hint: string }[] = [
  { kluc: null,            label: "Hlavný pás",                   hint: "Vždy zobrazený." },
  { kluc: "oznamy",        label: "Oznamy",                        hint: "Aktuálne oznamy pre pacientov." },
  { kluc: "hodiny",        label: "Ordinačné hodiny",              hint: "Farebná tabuľka hodín." },
  { kluc: "vek",           label: "Starostlivosť v každom veku",   hint: "Tri karty s fotkami podľa veku." },
  { kluc: "oAmbulancii",   label: "O ambulancii",                  hint: "Text o ambulancii a čísla." },
  { kluc: "novi",          label: "Prijímame nových pacientov",    hint: "Fotka a krátke pokyny. Vypnite, keď je kapacita plná." },
  { kluc: "prvaNavsteva",  label: "Prvá návšteva (pás)",           hint: "Pás s odkazom na stránku Prvá návšteva." },
  { kluc: "starostlivost", label: "Starostlivosť",                 hint: "Karty s tým, čo u nás vybavíte." },
  { kluc: "galeria",       label: "Prehliadka návštevy",           hint: "Kreslená prehliadka krok za krokom." },
  { kluc: "tim",           label: "Náš tím",                       hint: "Karty lekárky a sestry." },
  { kluc: "faq",           label: "Časté otázky",                  hint: "Otázky a odpovede." },
  { kluc: "poistovne",     label: "Zdravotné poisťovne",           hint: "Logá zazmluvnených poisťovní." },
  { kluc: "vyzva",         label: "Výzva na objednanie",           hint: "Zelený pás s tlačidlom na objednanie." },
  { kluc: null,            label: "Kontakt",                       hint: "Vždy zobrazený – vedie naň veľa odkazov." },
  { kluc: "newsletter",    label: "Newsletter",                    hint: "Pás nad formulárom. Prihlasovanie ešte nie je zapojené." },
];

/** Stránky, ktoré sa dajú vypnúť – pre admin. */
export const STRANKY: { kluc: SekciaKluc; label: string; to: string }[] = [
  { kluc: "onas", label: "O nás", to: "/o-nas" },
  { kluc: "kolektiv", label: "Kolektív", to: "/kolektiv" },
  { kluc: "prvaNavsteva", label: "Prvá návšteva", to: "/prva-navsteva" },
  { kluc: "cennik", label: "Cenník", to: "/cennik" },
  { kluc: "sluzby", label: "Služby", to: "/sluzby" },
  { kluc: "poradenstvo", label: "Poradenstvo", to: "/poradenstvo" },
  { kluc: "navody", label: "Návody & Rady", to: "/navody" },
  { kluc: "blog", label: "Články", to: "/clanky" },
];

export type NavEntry =
  | { kind: "link"; label: string; href?: string; to?: string; uvod?: UvodKluc }
  | { kind: "group"; label: string; items: NavLeaf[] };

export const NAV_MENU: NavEntry[] = [
  { kind: "link", label: "Úvod", href: "#uvod" },
  {
    kind: "group",
    label: "Ambulancia",
    items: [
      { label: "O nás", to: "/o-nas", icon: "hospital", desc: "Kto sme a ako pracujeme", sekcia: "onas" },
      { label: "Starostlivosť", href: "#starostlivost", icon: "stethoscope", desc: "Čo u nás vybavíte", uvod: "starostlivost" },
      { label: "Galéria", href: "#galeria", icon: "sparkles", desc: "Pozrite sa k nám dovnútra", uvod: "galeria" },
      { label: "Náš tím", href: "#tim", icon: "users", desc: "Lekárka a sestrička", uvod: "tim" },
      { label: "Kolektív", to: "/kolektiv", icon: "award", desc: "Vzdelanie a prax nášho tímu", sekcia: "kolektiv" },
      { label: "Oznamy", href: "#oznamy", icon: "bell", desc: "Aktuálne informácie", uvod: "oznamy" },
    ],
  },
  {
    kind: "group",
    label: "Pre rodičov",
    items: [
      { label: "Prvá návšteva", to: "/prva-navsteva", icon: "heartHandshake", desc: "Čo si priniesť a ako to prebieha", sekcia: "prvaNavsteva" },
      { label: "Články", to: "/clanky", icon: "bookOpen", desc: "Príznaky, postupy a návody od nás", sekcia: "blog" },
      { label: "Služby", to: "/sluzby", icon: "clipboardCheck", desc: "Prehľad výkonov", sekcia: "sluzby" },
      { label: "Poradenstvo", to: "/poradenstvo", icon: "messageHeart", desc: "Odpovede na časté otázky", sekcia: "poradenstvo" },
      { label: "Návody & Rady", to: "/navody", icon: "fileText", desc: "Praktické postupy krok za krokom", sekcia: "navody" },
      { label: "Cenník", to: "/cennik", icon: "creditCard", desc: "Samoplatné výkony a ceny", sekcia: "cennik" },
    ],
  },
  { kind: "link", label: "Hodiny", href: "#hodiny", uvod: "hodiny" },
  { kind: "link", label: "Kontakt", href: "#kontakt" },
];

/** Kotvy sledované scroll-spy zvýrazňovaním v menu. */
export const NAV_ANCHORS = [
  { label: "Úvod", href: "#uvod" },
  { label: "Oznamy", href: "#oznamy" },
  { label: "Starostlivosť", href: "#starostlivost" },
  { label: "Galéria", href: "#galeria" },
  { label: "Hodiny", href: "#hodiny" },
  { label: "Kontakt", href: "#kontakt" },
];

/** Samostatné stránky (pätička, mapa stránok). */
export const NAV_ROUTES = [
  { label: "O nás", to: "/o-nas" },
  { label: "Cenník", to: "/cennik" },
];

/** Rozbaľovacie menu „Pre rodičov“. */
export const NAV_PARENTS = {
  label: "Pre rodičov",
  items: [
    { label: "Služby", to: "/sluzby" },
    { label: "Poradenstvo", to: "/poradenstvo" },
    { label: "Návody & Rady", to: "/navody" },
  ],
};

/** Odkazy v pätičke. */
type OdkazPaticky = { label: string; to: string; sekcia?: SekciaKluc; uvod?: UvodKluc };

export const FOOTER_STLPCE: { nadpis: string; odkazy: OdkazPaticky[] }[] = [
  {
    nadpis: "Ambulancia",
    odkazy: [
      { label: "O nás", to: "/o-nas", sekcia: "onas" },
      { label: "Kolektív", to: "/kolektiv", sekcia: "kolektiv" },
      { label: "Služby", to: "/sluzby", sekcia: "sluzby" },
      { label: "Cenník", to: "/cennik", sekcia: "cennik" },
      { label: "Otváracie hodiny", to: "/#hodiny", uvod: "hodiny" },
      { label: "Kontakt", to: "/#kontakt" },
    ],
  },
  {
    nadpis: "Pre rodičov",
    odkazy: [
      { label: "Prvá návšteva", to: "/prva-navsteva", sekcia: "prvaNavsteva" },
      { label: "Poradenstvo", to: "/poradenstvo", sekcia: "poradenstvo" },
      { label: "Návody a rady", to: "/navody", sekcia: "navody" },
      { label: "Články", to: "/clanky", sekcia: "blog" },
      { label: "Časté otázky", to: "/#faq", uvod: "faq" },
    ],
  },
];

export const DAY_ORDER: DayKey[] = [
  "pondelok", "utorok", "streda", "stvrtok", "piatok", "sobota", "nedela",
];

export const DAY_LABELS: Record<DayKey, string> = {
  pondelok: "Pondelok",
  utorok: "Utorok",
  streda: "Streda",
  stvrtok: "Štvrtok",
  piatok: "Piatok",
  sobota: "Sobota",
  nedela: "Nedeľa",
};

/** JS getDay() → kľúč dňa. */
export const DAY_TO_JS: Record<DayKey, number> = {
  pondelok: 1, utorok: 2, streda: 3, stvrtok: 4, piatok: 5, sobota: 6, nedela: 0,
};

export const JS_TO_DAY: Record<number, DayKey> = {
  0: "nedela", 1: "pondelok", 2: "utorok", 3: "streda",
  4: "stvrtok", 5: "piatok", 6: "sobota",
};
