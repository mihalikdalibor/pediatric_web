# Inštrukcie k webu

Web MUDr. Patrície Mihalíkovej — všeobecná ambulancia pre deti a dorast, Topoľčany.

Tento dokument je pre toho, kto bude na webe robiť ďalej: pre autora, pre iného
programátora aj pre AI asistenta. Hovorí, **ako sa tu veci robia a prečo** — aby
každý ďalší zásah vyzeral, akoby ho robil ten istý človek.

Tri dokumenty a ich úlohy:

| Súbor | Na čo je |
|---|---|
| `INSTRUKCIE.md` | tento — pravidlá pre web, grafiku a zápis do denníka |
| `changes_log.md` | čo sa kedy zmenilo a prečo |
| `NASADENIE.md` | ako sa web dostane na hosting |

---

## 1 · Orientácia

```
redesigned/
├─ src/
│  ├─ cms/            obsahová vrstva — typy, predvolený obsah, úložisko, API klient
│  ├─ components/
│  │  ├─ layout/      hlavička, pätička, obal stránky, lišty
│  │  ├─ sections/    sekcie úvodnej stránky
│  │  ├─ decor/       dekorácie — ikony na pozadí, vlny, ilustrácie
│  │  └─ ui/          drobné stavebné prvky (Reveal, Icon, Cursor…)
│  ├─ pages/          samostatné routy vrátane administrácie
│  ├─ data/content.ts STATICKÉ konštanty (menu, dni) — nie editovateľný obsah
│  ├─ lib/            čisté pomocné funkcie bez väzby na React
│  └─ index.css       tokeny, písma, spoločné triedy
├─ public/
│  ├─ api/            PHP backend (bez composera)
│  ├─ fonts/          vlastné písma
│  └─ .htaccess       POVOĽUJÚCI — patrí do koreňa webu
├─ server-data/       vzory pre serverový dátový priečinok
└─ tools/             skripty (balík, aktualizácia, og-image, testy)
```

Čo kam patrí:

- **Text, ktorý má vedieť zmeniť doktorka** → `src/cms/` a administrácia. Nikdy
  natvrdo do komponentu.
- **Text, ktorý sa nemení** (názvy položiek menu, dni v týždni) → `src/data/content.ts`.
- **Nová samostatná stránka** → `src/pages/`, routa v `src/App.tsx`, odkaz v
  `NAV_MENU` a `FOOTER_ROUTES`, riadok v `public/sitemap.xml`.

---

## 2 · Grafika

### 2.1 Farby

Paleta je uzavretá. Definícia žije na dvoch miestach a musí sa zhodovať:
`src/index.css` (premenné `--brand-*`) a `tailwind.config.ts` (triedy).

| Rola | Hodnota | Kde |
|---|---|---|
| Značka, hlavná | `#66C41C` `brand-600` | tlačidlá, aktívne stavy, akcenty |
| Značka, tmavá | `#4F9D14` `brand-700` | text na svetlom, hover |
| Značka, najtmavšia | `#3E7A11` `brand-800` | nadpisy v zelenom bloku |
| Limetka | `#A3DB2E` `brand-400` | prechody, žiara |
| Oranžová | `#F97316` `coral` | druhá akcia — objednanie, formulár |
| Zlatá | `#FBBF24` `gold` | drobné ozdoby, hviezdičky |
| Modrá | `#5EC8E8` `sky` | tretia farba — pokojné informácie |
| Text | `#1E2A0F` `ink` | nadpisy a bežný text |
| Text tlmený | `#516233` `ink-light` | odstavce |
| Text najtlmenejší | `#86946A` `ink-muted` | popisky, poznámky |
| Plocha | `#FAFAF5` `cream` | pozadie sekcií |
| Linka | `#E2EFC4` `line` | rámiky |

Pravidlá:

- **Červená je vyhradená.** Používa sa len pre akútne stavy a pohotovosť
  (`#DC2626` a okolie). Nikde inde — inak stratí naliehavosť.
- **Nové farby sa nepridávajú.** Keď treba odlíšiť, siahni po existujúcej
  a zmeň jej sýtosť alebo krytie.
- **Trojica významov je ustálená:** telefón = zelená, objednanie = modrá,
  formulár = oranžová. Platí v kontaktnom pásiku aj kdekoľvek inde.
- Priehľadnosť píš cez `rgba(…)` v `style`, nie cez Tailwind zápis `/97` —
  Tailwind generuje len násobky piatich a `bg-white/97` nevytvorí žiadne CSS.

### 2.2 Písmo

Dve rodiny, obe **premenlivé** (jeden súbor pokrýva celý rozsah hrúbok):

- **Nunito** — nadpisy, trieda `font-heading`. Zvyčajne `font-extrabold`
  alebo `font-black`, `tracking-tight`.
- **Inter** — text, predvolené pre `body`.

Písma sa servírujú **z vlastného servera** (`public/fonts/`). Nikdy nie z
`fonts.googleapis.com` — načítanie z Googlu pošle IP návštevníka do USA
ešte pred súhlasom (rozsudok LG München 3 O 17493/20).

Veľkosti sa píšu v hranatých zátvorkách na pol pixela presne
(`text-[14.5px]`, `text-[16.5px]`). Vyzerá to nezvyčajne, ale je to naprieč
webom dôsledné — drž sa toho. Riadkovanie textu `leading-relaxed`, dĺžka
riadka najviac ~70 znakov.

### 2.3 Tvary, tiene, medzery

- **Rádiusy:** karty `rounded-3xl`, menšie plochy `rounded-2xl`, dlaždice
  ikon `rounded-2xl`, tlačidlá a odznaky **plná guľatosť** (`rounded-full`).
  Ostré rohy sa nepoužívajú nikde.
- **Tiene:** len tri — `shadow-soft`, `shadow-card`, `shadow-hover`. Sú
  tónované do zelenej (`rgba(30,42,15,…)`), nie čierne.
- **Odsadenie sekcií:** `py-16` až `py-24`. Obsahový stĺpec `max-w-3xl` pre
  text, `max-w-[1100px]` pre mriežky, `max-w-[1320px]` pre lištu.

### 2.4 Pohyb

Zdržanlivý. Web má pôsobiť pokojne, nie hravo.

- Trvanie **200–400 ms**, nikdy nad 600 ms okrem dekorácií na pozadí.
- Krivky: `--ease-smooth` `cubic-bezier(0.22,1,0.36,1)` na väčšinu,
  `--ease-spring` len na drobné odrazy ikon.
- Vstup sekcií rieši `<Reveal>` — posun najviac 26 px, aby to čítalo ako
  prelínanie, nie ako šmyk.
- Animuj `opacity` a `transform`. Nikdy nie `width`, `height`, `background-color`
  ani `top/left` — tie prekresľujú stránku.
- Dekoračné ikony na pozadí sa hýbu 26–52 s na cyklus. Zámerne tak pomaly,
  že si toho človek vedome nevšimne.
- Rešpektuj `prefers-reduced-motion`.

### 2.5 Pozadie a prechody medzi sekciami

`<MedicalBackdrop>` rozsype po sekcii zdravotnícke ikony (`components/decor/icons/`,
20 kusov). Parametre: `seed` (rovnaké číslo = rovnaké rozloženie), `count`,
`tone` (`"light"` na zelenom podklade).

Prechody farieb rieši trieda `.blend-y` v `index.css`. Dôležité: **prelína sa
len smerom nadol** — horná sekcia sa stráca do farby tej pod ňou. Keby to
robili obe naraz, v mieste stretnutia by vznikol presne ten pruh, ktorý má
prechod odstrániť.

Neplatí to na hero úvodnej stránky ani na podstránky — tie majú ostať ostré.

### 2.6 Ikony

Výhradne **lucide-react**, cez obal `components/ui/Icon.tsx`. Nová ikona sa
najprv pridá do mapy v tom súbore, a ak ju má vyberať doktorka, aj do
`ICON_OPTIONS` v `pages/admin/AdminUI.tsx`.

Emoji ako ikona = nikdy. Hrúbka ťahu `2` až `2.2`.

### 2.7 Prístupnosť

- Kontrast textu najmenej 4,5 : 1.
- Klikacia plocha najmenej 44 × 44 px.
- Viditeľné `focus-visible` — nikdy `outline: none` bez náhrady.
- Ikonové tlačidlo bez textu musí mať `aria-label`.
- Stav sa nikdy neoznamuje len farbou.

---

## 3 · Kód

**Stack:** React 18 · Vite 5 · TypeScript · Tailwind 3 · framer-motion ·
lucide-react · react-router-dom. Backend PHP 8 bez composera.

Pravidlá:

1. **Nové závislosti len keď sa to inak rozumne nedá.** Celý backend je
   napísaný bez composera zámerne — aby sa dal roky udržiavať bez nástrojov.
   Rovnaký meter platí pre frontend.
2. **Komentáre po slovensky a vysvetľujú PREČO**, nie čo. Riadok
   `// nastaví farbu` je zbytočný; `// bez tohto by sa výrez počítal zo
   zmenšeného obrázka` je to, čo o pol roka zachráni čas.
3. **Názvy premenných v novom kóde po slovensky** tam, kde ide o doménu
   (`vyrez`, `ramik`, `posunVyrezu`). Rozhrania Reactu a knižníc ostávajú anglické.
4. **Žiadne magické čísla** — pomenuj konštantu (`ANCHOR_OFFSET`, `CHROME_H`).
5. **Vrstvenie len cez tokeny** `--z-*` v `index.css`. Nikdy `z-[999]`.
6. Po zmene v komponente: skontroluj 1440 px, 834 px aj 390 px a pozri konzolu.

---

## 4 · Obsah a CMS

Obsah sa skladá z troch vrstiev, neskoršia prebíja skoršiu:

```
DEFAULT_CONTENT (src/cms/defaults.ts)
   └── /content.json (publikované na serveri)
         └── localStorage (rozpracovaný draft v prehliadači)
```

Zlučuje sa hlboko, **polia sa nahrádzajú celé** — zoznamy edituje
administrácia vcelku.

### Ako pridať novú editovateľnú vec

1. Typ do `src/cms/types.ts`.
2. Predvolenú hodnotu do `src/cms/defaults.ts`.
3. Ak je to nový kľúč najvyššej úrovne, dopísať ho do `KNOWN_KEYS`
   v `src/cms/store.tsx` — inak sa draft nerozpozná ako platný obsah.
4. Editor do `src/pages/admin/AdminEditors.tsx` cez `useSection` + `<SaveBar>`.
5. Záložku do `TABS` v `src/pages/admin/Admin.tsx`.
6. Zobrazenie v komponente cez `useContent()`.

### Články (blog)

Články sú jediná časť obsahu, ktorá sa neukladá ako holý text, ale ako **HTML**.
Preto pre ne platia vlastné pravidlá.

**Filter je zákon.** `src/lib/richtext.ts` obsahuje `sanitizujHtml()` —
zoznam POVOLENÉHO. Beží dvakrát: pri ukladaní v editore aj pri vykreslení
článku. Nikdy nevykresľuj telo článku bez neho, ani keď „prišlo z nášho
editora" — do `content.json` sa dá dostať aj načítaním zo súboru, obnovením
zálohy alebo ručne.

**Nová možnosť formátovania** sa pridáva na troch miestach naraz:

1. značka alebo trieda do `ZNACKY` / `TRIEDY` v `src/lib/richtext.ts`,
2. štýl do sekcie `.clanok` v `src/index.css`,
3. tlačidlo do lišty v `src/pages/admin/RichText.tsx`.

Keď sa vynechá ktorékoľvek, výsledok je tichý: doktorka niečo naformátuje,
uloží — a je to preč.

**Farby a veľkosti sú triedy, nie `style`.** Zoznam je uzavretý (`FARBY_TEXTU`,
`VELKOSTI_TEXTU`) a všetky prejdú kontrastom 4,5 : 1 na krémovom podklade.
Voľný výber farby by skôr či neskôr priniesol žltý text na bielom.

**Obrázok len z `/media/`.** Obrázok z cudzieho servera pošle IP adresu
návštevníka tretej strane ešte pred súhlasom s cookies — to isté, čo rieši
vlastné hosťovanie písiem.

**Editor vidí to isté, čo web.** Plocha na písanie má triedu `.clanok`. Keď sa
mení vzhľad článku, mení sa na oboch stranách naraz — a musí to tak zostať.

**Nezverejnený článok nie je tajný.** `content.json` je verejný súbor. Článok
sa neukazuje v zozname, ale kto pozná adresu, otvorí si ho. V administrácii to
hovorí popiska, v článku pás navrchu.

### Režim údržby

O tom, či je web zamknutý, rozhoduje **server**, nie prehliadač.

```
maintenance.active v content.json      ← zdroj pravdy
        ↓ publikovanie / obnovenie zálohy
/web/rezim-udrzby.php                  ← značka, nie stránka; iba existuje
        ↓ .htaccess
/web/udrzba.php                        ← rozhodne, kto uvidí web a kto oznam
```

Prečo takto: aplikácia sa musí najprv stiahnuť a vypýtať si `content.json`,
takže dovtedy kreslí bežný web. Pri údržbe to znamená niekoľko sekúnd, počas
ktorých je vidieť presne to, čo vidieť nemá.

Pravidlo v `.htaccess` musí zostať **pred** prepustením existujúcich súborov.
Za ním by sa adresa „/“ trafila do priečinka, server by sám poslal `index.html`
a úvodná stránka by údržbu obišla.

Cez clonu prejdú: `/admin`, statické súbory a API. Bez toho by sa režim nedal
vypnúť. Prihlásený správca dostane skutočný web.

`udrzba.php` a `udrzba.svg` musia byť v každom balíku — bez nich by
`.htaccess` pri zapnutom režime posielal návštevníkov na neexistujúcu adresu.
Kontroluje to `diagnostika.php`.

### Na čo si dať pozor

- **Publikovanie musí volať `markPublished(content)` PRED `resetLocal()`.**
  Inak sa administrácia po publikovaní vráti na predvolené texty a vyzerá to,
  že sa nič neuložilo.
- **Obrázky nikdy do obsahu ako dáta.** Nahrávajú sa cez `api/media.php`,
  do obsahu ide len adresa.
- Dátumy ISO `RRRR-MM-DD`. Rok v pätičke sa píše ako `{rok}`.

---

## 5 · Denník zmien (`changes_log.md`)

Denník je **rozprávanie o rozhodnutiach**, nie zoznam súborov. Kto ho o pol
roka číta, chce vedieť, prečo to je tak, ako to je.

### Formát

Najnovšie hore. Dni oddelené `## RRRR-MM-DD`, medzi dňami `---`.

```
`značka` **Krátky názov zmeny**
Prečo to bolo treba a čo to robí. Dve až tri vety, nie odsek.
· súbory: `cesta/k/suboru.tsx`, `iny/subor.php`
· overené: čo a ako sa otestovalo
```

Značky:

| | význam |
|---|---|
| `+` | pribudlo |
| `~` | zmenené |
| `−` | odstránené |
| `!` | oprava chyby |
| `#` | bezpečnosť alebo právna povinnosť |

### Pravidlá

1. **Jeden záznam = jedna zmena.** Päť drobností v jednom zázname je päť
   záznamov.
2. **Pri oprave chyby napíš príčinu, nie príznak.** Nie „opravené miznutie
   kurzora", ale „kurzor mal rovnaký `z-index` ako okno, takže ho okno prekrylo".
3. **Riadok `overené:` musí byť konkrétny.** „Otestované" nie je overenie.
   „Člen ostal po publikovaní aj po obnovení stránky" je.
4. **Nepublikované veci sem nepatria.** Až keď to funguje.
5. **Rozhodnutia, ktoré niekoho prekvapia, vysvetli.** Keď si niečo urobil
   inak, než by čakal, napíš prečo — to je hlavná hodnota denníka.
6. **Bez chvály.** Žiadne „elegantné riešenie". Fakty.

---

## 6 · Nasadenie

Podrobne v `NASADENIE.md`. V skratke:

```bash
npm run balik
```

Prvé nasadenie. Vyrobí celý priečinok `nasadenie/web/` vrátane `pedia-data/`.

```bash
npm run aktualizacia
```

Každé ďalšie. Obsahuje **len to, čo sa smie prepísať** — zámerne tam nie je
`content.json`, `media/` ani `pedia-data/`, takže texty doktorky, nahraté
fotky ani účty sa nestratia. Kópia sa odloží do
`~/aktualizacia-mudrmihalikova/RRRR-MM-DD_HHMM/`.

---

## 7 · Známe pasce

Veci, ktoré už raz niečo pokazili. Nešliapni do nich znova.

- **Dva `.htaccess` a nesmú sa zameniť.** `public/.htaccess` je POVOĽUJÚCI
  a patrí do koreňa. `server-data/htaccess-pedia-data` je ZAKAZUJÚCI a patrí
  do `pedia-data/`. Keby sa zakazujúci dostal do koreňa, celý web vráti 403.
- **V `pedia-data/` sa PHP nesmie vypnúť.** Súbory tam začínajú `<?php exit; ?>`
  a to je tretia vrstva ochrany — pri vypnutom PHP by sa vypísali ako text.
- **`bg-white/97` a podobné nevytvoria žiadne CSS.** Tailwind generuje len
  násobky piatich.
- **Kotva nesmie sedieť na prvku s `Reveal`.** Reveal po scrollnutí prvok
  posunie a kotva pristane pod hlavičkou. Daj ju na statický obal s `data-kotva`.
- **Bodka na mape sa riadi súradnicami v `mapUrl`, nie adresou.** Google si
  adresu kladie o desiatky metrov vedľa.
- **`content.json` sa nesmie kešovať.** Načítava sa s časovou pečiatkou,
  inak Cloudflare podrží starú verziu a publikovanie vyzerá neúspešne.
- **`.card-glow` musí zostať absolútne polohovaný.** Ako obyčajný `span` by
  v karte s mriežkou zabral prvú bunku a posunul celý obsah o miesto ďalej.
- **Sekcia s `overflow-hidden` odreže obsah, ktorý z nej vyčnieva.** Karta
  článku sa zámerne dvíha do zeleného pásu — preto ho sekcia detailu nemá.
  Ikony na pozadí si orezanie riešia samy vo vlastnom obale.
- **Farebný blok sa nedá vložiť cez `insertHTML`.** Keď kurzor stojí
  v odrážke, prehliadač obal `<div>` zahodí a zostane holý text. Bloky,
  obrázky a čiary sa preto vkladajú priamo do DOM na úroveň článku.
- **`rezim-udrzby.php` nikdy nepatrí do balíka.** Vzniká publikovaním a leží
  v koreni webu; nahratím by sa zapla údržba, ktorá tam nemá byť — alebo
  naopak vypla tá, ktorá tam byť má.
- **Zmenu v `.htaccess` treba overiť na Apache, nie na `php -S`.** Vstavaný
  PHP server `.htaccess` vôbec nečíta, takže „funguje to lokálne“ o prepisoch
  adries nehovorí nič.
- **Do `setState(prev => …)` nepatrí čítanie z `ref`.** Tá funkcia beží až pri
  prekreslení, dovtedy sa obsah `ref` môže zmeniť. Hodnotu vyber do premennej
  ešte v obsluhe udalosti. Presne na tomto padal výrez fotky.
- **Vypínateľná sekcia sa kontroluje cez `sekciaZapnuta()`.** Jedno miesto pre
  menu, pätičku aj routu — a vypnutá sekcia musí zmiznúť aj z adresy, nielen
  z odkazov.
