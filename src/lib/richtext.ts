/**
 * Formátovaný text článkov.
 *
 * Telo článku sa ukladá ako HTML. To znamená, že sa musí PRECHÁDZAŤ CEZ FILTER —
 * a to nielen pri vykreslení, ale aj pri zápise. Obsah totiž nemusí prísť z
 * editora: dá sa načítať zo súboru v Nastaveniach, obnoviť zo zálohy alebo
 * dopísať do content.json ručne. Jedno miesto, jeden zoznam povoleného.
 *
 * Filter je ZOZNAM POVOLENÉHO, nie zakázaného. Čokoľvek, čo tu nie je
 * vymenované, vypadne — nové značky ani atribúty sa tak nedostanú dnu
 * omylom.
 */

/* ── Čo sa smie ──────────────────────────────────────────────────────── */

/** Značky, ktoré prežijú. Ostatné sa rozbalia (obsah zostane, obal zmizne). */
const ZNACKY = new Set([
  "P", "BR", "STRONG", "EM", "U", "S", "MARK",
  "H2", "H3", "UL", "OL", "LI", "BLOCKQUOTE",
  "FIGURE", "FIGCAPTION", "IMG", "HR",
  "A", "SPAN", "DIV",
]);

/** Staré zápisy z prehliadačov a z Wordu — prepíšu sa na dnešný ekvivalent. */
const PREMENOVANIE: Record<string, string> = {
  B: "STRONG", I: "EM", STRIKE: "S", DEL: "S", INS: "U",
  H1: "H2", H4: "H3", H5: "H3", H6: "H3",
  FONT: "SPAN", SMALL: "SPAN", BIG: "SPAN", CENTER: "P",
};

/**
 * Triedy, ktoré sa smú v obsahu vyskytnúť.
 *
 * Farby a veľkosti sú zámerne TRIEDY, nie voľné `style`. Vzhľad tak zostáva
 * v rukách webu — nikto omylom nenapíše žltý text na bielom pozadí. Zoznam
 * sedí so štýlmi `.clanok` v `index.css`.
 */
const TRIEDY = new Set([
  // farebné bloky („jednoduchá grafika“)
  "blok", "blok-info", "blok-varovanie", "blok-tip", "blok-krok",
  // farba písma
  "farba-ink", "farba-zelena", "farba-oranzova", "farba-modra",
  "farba-cervena", "farba-hneda", "farba-siva",
  // veľkosť písma
  "txt-s", "txt-l", "txt-xl",
  // obrázky
  "obrazok", "obrazok-uzky",
]);

/** Farby písma ponúkané v editore. `hex` sa posiela prehliadaču pri formátovaní. */
export const FARBY_TEXTU = [
  { trieda: "farba-ink", nazov: "Základná", hex: "#1E2A0F" },
  { trieda: "farba-zelena", nazov: "Zelená", hex: "#4F9D14" },
  { trieda: "farba-modra", nazov: "Modrá", hex: "#2C90B5" },
  { trieda: "farba-oranzova", nazov: "Oranžová", hex: "#EA6A0A" },
  { trieda: "farba-cervena", nazov: "Červená", hex: "#DC2626" },
  { trieda: "farba-hneda", nazov: "Hnedá", hex: "#B45309" },
  { trieda: "farba-siva", nazov: "Sivá", hex: "#7A8A5E" },
] as const;

/**
 * Veľkosti písma.
 *
 * `prikaz` je číslo 1–7 pre `document.execCommand("fontSize")` — jediný
 * spôsob, ako prehliadač spoľahlivo obalí ľubovoľný výber vrátane výberu
 * cez viac odstavcov. Výsledný `style` sa hneď prepíše na triedu.
 */
export const VELKOSTI_TEXTU = [
  { trieda: "txt-s", nazov: "Malé", prikaz: "2" },
  { trieda: "", nazov: "Normálne", prikaz: "3" },
  { trieda: "txt-l", nazov: "Väčšie", prikaz: "5" },
  { trieda: "txt-xl", nazov: "Veľké", prikaz: "6" },
] as const;

/** Farebné bloky, ktoré vie editor vložiť. */
export const BLOKY = [
  { trieda: "blok-info", nazov: "Informácia", popis: "Pokojné doplnenie k textu" },
  { trieda: "blok-varovanie", nazov: "Upozornenie", popis: "Kedy volať alebo prísť hneď" },
  { trieda: "blok-tip", nazov: "Tip", popis: "Praktická rada pre rodiča" },
  { trieda: "blok-krok", nazov: "Postup", popis: "Kroky za sebou" },
] as const;

/* ── Prevod inline štýlov na triedy ──────────────────────────────────── */

/** `rgb(79, 157, 20)` aj `#4F9D14` → `4f9d14`. */
function normalizujFarbu(v: string): string {
  const rgb = v.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgb) {
    return [rgb[1], rgb[2], rgb[3]]
      .map((n) => Number(n).toString(16).padStart(2, "0"))
      .join("");
  }
  const hex = v.trim().replace(/^#/, "").toLowerCase();
  return /^[0-9a-f]{6}$/.test(hex) ? hex : "";
}

const FARBA_PODLA_HEX = new Map(
  FARBY_TEXTU.map((f) => [f.hex.replace("#", "").toLowerCase(), f.trieda]),
);

/**
 * `font-size` z execCommand → trieda.
 *
 * Prehliadače podľa nastavenia `styleWithCSS` vracajú raz kľúčové slovo
 * (`large`), raz jednotky (`1.25em`, `18px`). Pokryté sú obe cesty.
 */
function velkostNaTriedu(v: string): string {
  const s = v.trim().toLowerCase();
  if (s === "x-small" || s === "small" || s.startsWith("0.8") || s === "13px") return "txt-s";
  if (s === "large" || s === "x-large" || s.startsWith("1.2") || s === "18px") return "txt-l";
  if (s === "xx-large" || s.startsWith("1.5") || s === "22px") return "txt-xl";
  return "";
}

const SKUPINY_TRIED = [
  ["farba-ink", "farba-zelena", "farba-oranzova", "farba-modra", "farba-cervena", "farba-hneda", "farba-siva"],
  ["txt-s", "txt-l", "txt-xl"],
];

/** Vnútri prvku s farbou/veľkosťou zmaže tú istú vlastnosť u potomkov. */
function zrusKonflikty(el: Element) {
  for (const skupina of SKUPINY_TRIED) {
    const moja = skupina.find((t) => el.classList.contains(t));
    if (!moja) continue;
    el.querySelectorAll(skupina.map((t) => "." + t).join(",")).forEach((p) => {
      p.classList.remove(...skupina);
      if (!p.getAttribute("class") && p.tagName === "SPAN") rozbal(p);
    });
  }
}

/* ── Filter ──────────────────────────────────────────────────────────── */

/** Nahradí prvok jeho obsahom — obal zmizne, text zostane. */
function rozbal(el: Element) {
  const rodic = el.parentNode;
  if (!rodic) return;
  while (el.firstChild) rodic.insertBefore(el.firstChild, el);
  rodic.removeChild(el);
}

/** Odkaz smie viesť len tam, kam sa dá bezpečne kliknúť. */
function bezpecnyOdkaz(href: string): string {
  const v = href.trim();
  if (!v) return "";
  // Relatívna adresa v rámci webu alebo kotva.
  if (v.startsWith("/") || v.startsWith("#")) return v;
  if (/^(https?:|mailto:|tel:)/i.test(v)) return v;
  // Všetko ostatné vrátane `javascript:` a `data:` vypadne.
  return "";
}

/**
 * Obrázok smie byť len z vlastného servera.
 *
 * Nie je to len o bezpečnosti — obrázok z cudzieho servera odošle IP adresu
 * návštevníka tretej strane ešte pred súhlasom s cookies, čo je presne to,
 * čomu sa web vyhýba aj pri písmach.
 */
function bezpecnyObrazok(src: string): string {
  const v = src.trim();
  return v.startsWith("/media/") ? v : "";
}

function ocistiPrvok(el: Element) {
  // 1. Značka
  const nove = PREMENOVANIE[el.tagName];
  if (nove) {
    const nahrada = el.ownerDocument.createElement(nove);
    while (el.firstChild) nahrada.appendChild(el.firstChild);
    // `color` z <font color="…"> sa nesmie stratiť skôr, než ho prečítame.
    const farba = el.getAttribute("color");
    if (farba) nahrada.setAttribute("style", `color:${farba}`);
    el.parentNode?.replaceChild(nahrada, el);
    ocistiPrvok(nahrada);
    return;
  }

  if (!ZNACKY.has(el.tagName)) {
    // `script`, `style`, `iframe` a spol. sa nerozbaľujú — ich obsah nie je
    // text článku, ale kód. Musia zmiznúť aj s ním.
    if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "LINK", "META", "FORM", "INPUT", "BUTTON"].includes(el.tagName)) {
      el.remove();
    } else {
      rozbal(el);
    }
    return;
  }

  // 2. Inline štýly → triedy
  const triedy = new Set<string>();
  for (const t of Array.from(el.classList)) if (TRIEDY.has(t)) triedy.add(t);

  const style = el.getAttribute("style") || "";
  if (style) {
    const farba = style.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
    if (farba) {
      const trieda = FARBA_PODLA_HEX.get(normalizujFarbu(farba[1]));
      if (trieda) triedy.add(trieda);
    }
    const velkost = style.match(/(?:^|;)\s*font-size\s*:\s*([^;]+)/i);
    if (velkost) {
      const trieda = velkostNaTriedu(velkost[1]);
      if (trieda) triedy.add(trieda);
    }
    if (/font-weight\s*:\s*(bold|[6-9]00)/i.test(style)) triedy.add("__tucne");
    if (/font-style\s*:\s*italic/i.test(style)) triedy.add("__kurziva");
  }

  // 3. Atribúty — všetko dole, späť len povolené
  const href = el.tagName === "A" ? bezpecnyOdkaz(el.getAttribute("href") || "") : "";
  const src = el.tagName === "IMG" ? bezpecnyObrazok(el.getAttribute("src") || "") : "";
  const alt = el.tagName === "IMG" ? (el.getAttribute("alt") || "") : "";
  for (const a of Array.from(el.attributes)) el.removeAttribute(a.name);

  // Tučné a kurzíva zapísané štýlom sa prenesú na skutočnú značku.
  const tucne = triedy.delete("__tucne");
  const kurziva = triedy.delete("__kurziva");

  if (triedy.size) el.setAttribute("class", Array.from(triedy).join(" "));

  if (el.tagName === "A") {
    if (!href) { rozbal(el); return; }
    el.setAttribute("href", href);
    // Cudzí web sa otvára vedľa, aby človek neprišiel o rozčítaný článok.
    if (/^https?:/i.test(href)) {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    }
  }

  if (el.tagName === "IMG") {
    if (!src) { el.remove(); return; }
    el.setAttribute("src", src);
    el.setAttribute("alt", alt.slice(0, 200));
    el.setAttribute("loading", "lazy");
  }

  /*
   * Odstavec so zoznamom alebo nadpisom vnútri je neplatné HTML — vzniká
   * pri formátovaní cez viac riadkov. Prehliadač by ho pri vykreslení
   * rozsekol a nechal po ňom prázdne odstavce, preto obal padá už tu.
   */
  if (el.tagName === "P" && el.querySelector("p,ul,ol,h2,h3,blockquote,figure,div,hr")) {
    ocistiDeti(el);
    rozbal(el);
    return;
  }

  // `div` má zmysel len ako farebný blok; inak je to zvyšok po kopírovaní.
  if (el.tagName === "DIV" && !el.classList.contains("blok")) {
    // Odstavec nesmie obsahovať ďalšie bloky — s takým obsahom sa `div`
    // len rozbalí, inak by prehliadač pri vykreslení odstavec rozsekol.
    const maBloky = el.querySelector("p,ul,ol,h2,h3,blockquote,figure,div,hr");
    if (maBloky) {
      ocistiDeti(el);
      rozbal(el);
      return;
    }
    const p = el.ownerDocument.createElement("p");
    while (el.firstChild) p.appendChild(el.firstChild);
    el.parentNode?.replaceChild(p, el);
    ocistiDeti(p);
    return;
  }

  if (tucne || kurziva) {
    let obal: Element = el;
    for (const znacka of [tucne ? "strong" : "", kurziva ? "em" : ""].filter(Boolean)) {
      const novy = el.ownerDocument.createElement(znacka);
      while (obal.firstChild) novy.appendChild(obal.firstChild);
      obal.appendChild(novy);
      obal = novy;
    }
  }

  ocistiDeti(el);
  zrusKonflikty(el);
}

function ocistiDeti(el: Element) {
  for (const dieta of Array.from(el.children)) ocistiPrvok(dieta);
}

/**
 * Prefiltruje HTML článku.
 *
 * `DOMParser` je tu zámerne: vytvorí NEČINNÝ dokument. Skripty sa v ňom
 * nespustia a obrázky sa nesťahujú, takže filter beží skôr, než by čokoľvek
 * z obsahu mohlo niečo urobiť.
 */
export function sanitizujHtml(html: string): string {
  if (!html) return "";
  if (typeof DOMParser === "undefined") return ""; // vykresľovanie mimo prehliadača
  const doc = new DOMParser().parseFromString(`<div id="k">${html}</div>`, "text/html");
  const koren = doc.getElementById("k");
  if (!koren) return "";

  // Komentáre nesú zvyšky z Wordu a nikomu nič nehovoria.
  const chodec = doc.createTreeWalker(koren, NodeFilter.SHOW_COMMENT);
  const komentare: Node[] = [];
  while (chodec.nextNode()) komentare.push(chodec.currentNode);
  komentare.forEach((k) => k.parentNode?.removeChild(k));

  ocistiDeti(koren);
  return koren.innerHTML.trim();
}

/**
 * Prepíše inline štýly na triedy PRIAMO v editore.
 *
 * Prehliadač po formátovaní vyrobí `<span style="color: rgb(…)">`. Nechať to
 * tak sa nedá — filter by to pri ukladaní premenil na triedu a obsah editora
 * by sa rozišiel s uloženým.
 *
 * Kľúčové je, že sa tu MENIA LEN ATRIBÚTY, nikdy sa neprepisuje `innerHTML`.
 * Uzly zostávajú tie isté, takže kurzor ani označenie textu neodskočia.
 */
export function normalizujVEditore(koren: HTMLElement) {
  /*
   * Staré `<font color>` vyrobí prehliadač vtedy, keď sa píše na mieste,
   * kde už farba platí. Značka sa premenovať nedá — presunutie uzla by
   * odhodilo kurzor — ale trieda na nej funguje rovnako a atribút môže
   * odísť. Pri ukladaní sa `<font>` zmení na `<span>` aj s triedou.
   */
  koren.querySelectorAll<HTMLElement>("font[color]").forEach((el) => {
    const trieda = FARBA_PODLA_HEX.get(normalizujFarbu(el.getAttribute("color") || ""));
    if (trieda) {
      el.classList.remove(...SKUPINY_TRIED[0]);
      el.classList.add(trieda);
    }
    el.removeAttribute("color");
  });

  koren.querySelectorAll<HTMLElement>("[style]").forEach((el) => {
    const style = el.getAttribute("style") || "";

    const farba = style.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
    if (farba) {
      const trieda = FARBA_PODLA_HEX.get(normalizujFarbu(farba[1]));
      if (trieda) {
        el.classList.remove(...SKUPINY_TRIED[0]);
        el.classList.add(trieda);
      }
    }

    const velkost = style.match(/(?:^|;)\s*font-size\s*:\s*([^;]+)/i);
    if (velkost) {
      const trieda = velkostNaTriedu(velkost[1]);
      el.classList.remove(...SKUPINY_TRIED[1]);
      if (trieda) el.classList.add(trieda);
    }

    /*
     * Štýl padá CELÝ, nielen prevzaté farby a veľkosti.
     *
     * Filter pri ukladaní ho aj tak zahodí, takže ponechať ho v editore
     * by znamenalo len jedno: doktorka by videla iné písmo než rodič.
     * Presne to sa dialo pri prilepení z Wordu — `font-family: Inter`
     * ostalo visieť aj v nadpise, kde má byť Nunito.
     */
    el.removeAttribute("style");
    zrusKonflikty(el);
  });
}

/** Zistí, ktorá farba/veľkosť je na mieste kurzora — pre stav tlačidiel. */
export function triedaVOkoli(uzol: Node | null, skupina: readonly string[]): string {
  let el: HTMLElement | null =
    uzol instanceof HTMLElement ? uzol : (uzol?.parentElement ?? null);
  while (el) {
    const najdena = skupina.find((t) => el!.classList?.contains(t));
    if (najdena) return najdena;
    el = el.parentElement;
  }
  return "";
}

export const SKUPINA_FARBA = SKUPINY_TRIED[0];
export const SKUPINA_VELKOST = SKUPINY_TRIED[1];

/* ── Odvodené údaje ──────────────────────────────────────────────────── */

/** Holý text bez značiek — na počítanie slov a na popis pre vyhľadávače. */
export function cistyText(html: string): string {
  if (typeof DOMParser === "undefined") return html.replace(/<[^>]*>/g, " ");
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
}

/**
 * Odhad času čítania v minútach.
 *
 * 180 slov za minútu je pomalšie než bežných 200–250 — text o zdraví dieťaťa
 * si rodič číta pozornejšie a radšej podhodnotíme, než sľúbiť tri minúty
 * a zabrať šesť.
 */
export function casCitania(html: string): number {
  const slova = cistyText(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(slova / 180));
}

/** Nadpis → adresa. Diakritika sa prepíše, nie zahodí. */
export function naAdresu(text: string): string {
  return text
    .normalize("NFD")
    // Rozklad NFD oddelí od písmena diakritické znamienko; zahodí sa len ono,
    // takže „ž“ skončí ako „z“ a nie ako prázdno.
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70) || "clanok";
}

/** Zaistí, že adresa je v rámci článkov jedinečná. */
export function jedinecnaAdresa(zaklad: string, obsadene: string[]): string {
  const s = naAdresu(zaklad);
  if (!obsadene.includes(s)) return s;
  let i = 2;
  while (obsadene.includes(`${s}-${i}`)) i++;
  return `${s}-${i}`;
}
