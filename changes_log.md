# Denník zmien

Web MUDr. Patrície Mihalíkovej — všeobecná ambulancia pre deti a dorast, Topoľčany.
Najnovšie hore. Každý záznam má povedať **čo sa zmenilo, prečo a kde** — bez toho
posledného sa v tom o pol roka nikto nevyzná.

### Ako sem písať

Jeden záznam = jedna zmena. Formát:

```
`značka` **Krátky názov zmeny**
Prečo to bolo treba a čo to robí. Dve–tri vety, nie odsek.
· súbory: cesta/k/suboru.tsx, iny/subor.php
· overené: čo a ako sa otestovalo (ak sa dalo)
```

Značky: `+` pribudlo · `~` zmenené · `−` odstránené · `!` oprava chyby · `#` bezpečnosť/právne

Dátum vo formáte RRRR-MM-DD. Nepublikované veci sem nepatria — až keď fungujú.

---

## 2026-08-25

`!` **Pád pri posúvaní obrázka vo výreze**
Nahratie obálky článku fungovalo, ale keď sa obrázkom pohlo, občas vyskočila
záchranná obrazovka „Niečo sa pokazilo“ a človeka to vyhodilo na úvod.

Príčina: začiatok ťahu sa čítal až vnútri funkcie, ktorú React nespúšťa hneď,
ale až pri prekreslení. Keď človek pustil tlačidlo v tom istom okamihu, ako
pohol myšou, React obe udalosti spracoval v jednej dávke — koniec ťahu
medzitým vynuloval odkaz a funkcia siahla do prázdna
(`Cannot read properties of null (reading 'zx')`). Hodnota sa teraz vyberie
do premennej ešte v obsluhe udalosti.
· súbory: `src/pages/admin/AdminUI.tsx`
· overené: pád reprodukovaný poslaním `pointermove` a `pointerup` v jednej
  úlohe (predtým spoľahlivo spadlo, teraz prejde bez chyby v konzole)

`!` **Rozbalené menu miznulo pod oznamovacím pásom**
Panely „Ambulancia“ a „Pre rodičov“ vyčnievajú z lišty nadol, cez prilepené
oznamy. Oznamy sú v dokumente neskôr a obe vrstvy mali rovnaké poradie, takže
sa kreslili navrch. Lišta dostala `z-20`, pásy `z-0`.
· súbory: `src/components/layout/Navbar.tsx`
· overené: `elementFromPoint` v mieste prekryvu vracia panel menu, nie pás

`−` **Blok „Pohotovosť mimo ordinačných hodín“**
Preč z kontaktu aj z administrácie. Doktorka zmazala text, ale červená karta
s ikonou zostala — okolitá grafika sa vykresľovala bez ohľadu na to, či je
v nej čo napísané.
· súbory: `src/components/sections/Contact.tsx`, `src/cms/types.ts`,
  `src/cms/defaults.ts`, `src/pages/admin/AdminEditors.tsx`

`~` **Cenník v administrácii po kategóriách**
Dvadsať výkonov pod sebou naraz sa nedalo prehliadnuť. Teraz sú kategórie
zbalené s počtom položiek a otvára sa vždy len jedna. Pribudlo premenovanie
kategórie (prepíše sa do všetkých jej výkonov), presúvanie celých kategórií
a mazanie s potvrdením.

V obsahu zostáva cenník PLOCHÝM zoznamom — kategória je naďalej len text pri
výkone, rovnako ako to číta verejná stránka. Prevod na skupiny a späť robia
dve funkcie, takže každá operácia je úprava poľa a nie počítanie indexov.
Nová kategória vzniká rovno s jedným výkonom; prázdna by sa po uložení
stratila, lebo v obsahu existuje len ako údaj pri výkone.
· súbory: `src/pages/admin/AdminEditors.tsx`
· overené: zbalený cenník neukazuje ani jedno pole výkonu, otvorenie kategórie
  ich ukáže, pridanie výkonu aj kategórie, premenovanie nezabalí panel

`+` **Zapnutie a vypnutie stránok pre rodičov**
Služby, Poradenstvo aj Návody sa dajú vypnúť rovnako ako Články. Vypnutá
stránka zmizne z menu, z pätičky aj z adresy — skryť len odkaz nestačí, ľudia
si adresy posielajú a majú ich v záložkách.

Kontrola sa pritom zjednotila do jednej funkcie `sekciaZapnuta()`. Predtým si
každé miesto riešilo blog po svojom a pri ďalšej vypínateľnej sekcii by sa
niekde zaručene zabudlo.
· súbory: `src/cms/types.ts`, `src/cms/defaults.ts`, `src/data/content.ts`,
  `src/App.tsx`, `src/components/layout/Navbar.tsx`,
  `src/components/layout/Footer.tsx`, `src/pages/admin/AdminEditors.tsx`
· overené: vypnuté Poradenstvo nie je v pätičke a jeho adresa vracia
  „nenašlo sa“; ostatné stránky fungujú ďalej

---

## 2026-08-24

`!` **Režim údržby prebliksol bežným webom**
Po zapnutí režimu sa návštevníkovi na pár sekúnd načítal celý web a až potom
sa prepol na oznam. Príčina: o režime rozhodovala až aplikácia v prehliadači.
Tá sa musí najprv stiahnuť, potom si vypýtať `content.json` a až z neho sa
dozvie, že má ukázať oznam. Dovtedy kreslí web.

Rozhoduje o tom teraz SERVER. Publikovaním so zapnutou údržbou vznikne
v koreni webu súbor `rezim-udrzby.php` — značka, nie stránka. `.htaccess`
pri jej existencii pošle každú požiadavku na stránku do `udrzba.php`, a to
ešte pred prepisom na `index.html`. Oznam je teda hotový na prvý bajt
a bežná stránka sa nestihne zobraziť ani na okamih.

Pravidlo je zámerne PRED prepustením existujúcich súborov. Keby bolo za ním,
adresa „/“ by sa trafila do priečinka, server by sám poslal `index.html`
a úvodná stránka by údržbu obišla.

Dostupné zostáva: `/admin` (inak by sa režim nedal vypnúť), statické súbory
(potrebuje ich administrácia) a celý web pre prihláseného správcu. Relácia sa
návštevníkom nezakladá — `currentUser()` sa na ňu pýta len vtedy, keď
prehliadač cookie naozaj pošle.

Zdrojom pravdy zostáva `content.json`; značka je z neho odvodená pri každom
publikovaní aj pri obnovení zálohy, takže sa nemôžu rozísť. Administrácia
štítok číta zo servera, nie z prehliadača, a keby sa značku nepodarilo
zapísať, publikovanie to povie nahlas.

Aplikácia si režim kontroluje aj naďalej — ostáva ako druhá vrstva pre
prípad, že by hosting prestal čítať `.htaccess`.
· súbory: `public/.htaccess`, `public/udrzba.php`, `public/api/bootstrap.php`,
  `public/api/publish.php`, `public/api/backups.php`, `public/diagnostika.php`,
  `src/pages/admin/AdminMaintenance.tsx`, `src/pages/admin/AdminServer.tsx`,
  `src/cms/api.ts`, `tools/aktualizacia.sh`, `vite.config.ts`
· overené: na skutočnom Apache s ostrým `.htaccess` (nie na vstavanom PHP
  serveri) — úvod aj podstránky vracajú 503 s oznamom, `/admin`, statické
  súbory a API prechádzajú, `pedia-data` zostáva 403, prihlásený správca vidí
  web a návštevník súčasne oznam; celý kolobeh cez administráciu:
  zapnúť → publikovať → 503 → vypnúť → publikovať → 200

`~` **Ilustrácia údržby je jeden súbor**
Bagrík bol nakreslený v React komponente, ale ten istý obrázok potrebuje aj
serverový oznam. Dve kópie tej istej kresby by sa skôr či neskôr rozišli,
takže je teraz v `public/udrzba.svg` aj s animáciami vnútri — tie bežia aj
cez `<img>`. Majáčik na bagri navyše konečne bliká: mal `box-shadow`, ktorý
na tvare SVG neurobí nič, teraz pulzuje krytím.
· súbory: `public/udrzba.svg`, `src/components/decor/MaintenanceScene.tsx`

`+` **Sekcia Články**
Nová časť webu pre texty lekárky a sestry — príznaky, postupy, tlačivá,
návody. Adresy `/clanky` (prehľad s filtrom podľa rubrík) a `/clanky/<adresa>`
(samotný článok). Rubriky sa dajú v administrácii pridávať a farebne odlíšiť;
článok sa na rubriku odkazuje číslom, nie názvom, takže premenovanie rubriky
článok neosirotí.

Bez nahratej fotky sa nekreslí prázdny rámik ani zástupný obrázok — obálka
dostane farbu rubriky a jej ikonu. Zoznam tak vyzerá zámerne aj vtedy, keď
doktorka fotku nepridá.

Nezverejnený článok sa v zozname neukazuje, ale kto pozná adresu, otvorí si
ho — `content.json` je verejný súbor. Hovorí to popiska pri prepínači aj pás
priamo v článku, aby nikto nepísal do rozpracovaného textu citlivé veci.
· súbory: `src/pages/Clanky.tsx`, `src/cms/types.ts`, `src/cms/defaults.ts`,
  `src/cms/store.tsx`, `src/App.tsx`, `src/data/content.ts`, `public/sitemap.xml`
· overené: 10 adries × 3 šírky (1440/834/390) — žiadne vodorovné pretekanie,
  žiadna chyba v konzole; vypnutie sekcie skryje odkaz v menu aj v pätičke

`+` **Editor článku s formátovaním**
Písanie priamo do plochy, ktorá má rovnaké štýly ako hotový článok — doktorka
vidí presne to, čo uvidí rodič. Tučné, kurzíva, podčiarknutie, prečiarknutie,
nadpisy, zoznamy, citácia, odkazy (aj na iné články zo zoznamu), obrázky,
vodorovná čiara a štyri farebné bloky (informácia, upozornenie, tip, postup).

Farba a veľkosť písma sa vyberajú z UZAVRETÉHO zoznamu a ukladajú sa ako
trieda, nie ako `style`. Voľný výber farby by skôr či neskôr priniesol žltý
text na bielom podklade; sedem farieb v zozname prejde kontrastom 4,5 : 1.

Formátovanie robí `document.execCommand`. Je označené za zastarané, ale ako
jediné si vo všetkých prehliadačoch poradí s výberom cez viac odstavcov,
s vnáraním a s krokom späť. Knižnica by pridala stovky kilobajtov kvôli
niekoľkým tlačidlám.
· súbory: `src/pages/admin/RichText.tsx`, `src/pages/admin/AdminBlog.tsx`,
  `src/pages/admin/Admin.tsx`, `src/pages/admin/AdminUI.tsx`, `src/index.css`
· overené: písanie, všetky tlačidlá lišty, nahratie obrázka na server,
  odkaz na iný článok, presúvanie a mazanie článkov, správa rubrík

`#` **Filter HTML článkov**
Telo článku je HTML, takže musí prechádzať filtrom. Ten je zoznamom
POVOLENÉHO, nie zakázaného — nová značka sa dnu nedostane omylom. Beží
dvakrát: pri ukladaní aj pri vykreslení. Obsah sa totiž dá do `content.json`
dostať aj mimo editora — načítaním zo súboru, obnovením zálohy alebo ručne.

Obrázok smie byť len z `/media/` na vlastnom serveri. Nie je to len
o bezpečnosti: obrázok z cudzieho servera pošle IP adresu návštevníka tretej
strane ešte pred súhlasom s cookies — presne to, čomu sa web vyhýba aj pri
písmach. Odkaz `javascript:` a `data:` vypadne, `script` a `iframe` sa mažú
aj s obsahom.
· súbory: `src/lib/richtext.ts`
· overené: prilepenie `<script>`, `<img onerror>` a `javascript:` odkazu do
  editora — nič z toho neprežije ani v editore, ani v uloženom obsahu,
  a `window.__hack` sa nenastavilo

`!` **Karta s mriežkou mala obsah posunutý o jednu bunku**
`.card-glow` (žiara okolo karty pri prejdení myšou) bol obyčajný `span`, takže
v karte s mriežkou zabral celú prvú bunku a obrázok s textom sa posunuli
o miesto ďalej. Je teraz absolútne polohovaný, čím z mriežky vypadne.
· súbory: `src/index.css`
· overené: vyzdvihnutý článok má obrázok vľavo a text vpravo, ako má

`~` **Kontaktný pásik má vlastný súbor**
`HelpStrip` sedel v `ParentPages.tsx` a potrebovali ho aj Články. Presunutý
bez zmeny vzhľadu.
· súbory: `src/components/layout/HelpStrip.tsx`, `src/pages/ParentPages.tsx`

`+` **INSTRUKCIE.md**
Pravidlá pre web a grafiku na jednom mieste: paleta, písma, tvary, pohyb,
konvencie kódu, ako pridať editovateľnú vec do CMS, predpis pre zápis do
tohto denníka a zoznam pascí, do ktorých sa tu už raz šliaplo.
· súbory: `INSTRUKCIE.md`

---

## 2026-08-21

`!` **Kurzor miznul nad oknom výrezu**
Vlastný kurzor mal rovnaký `z-index` ako vyskakovacie okno (oboje 200), takže
ho okno prekrylo — a keďže natívny kurzor je vypnutý, nad tlačidlami nebolo
vidieť vôbec nič a klikalo sa naslepo. Vrstvenie má teraz `--z-modal: 300`
a `--z-cursor: 400`; kurzor je zámerne úplne navrchu.

Nad samotným obrázkom sa pritom ukazoval natívny kurzor, lebo triedy
`cursor-grab` / `cursor-grabbing` prebíjajú `cursor: none`. Kým beží vlastný
kurzor, potláčame ich — inak by boli vidieť oba naraz.
· súbory: `src/index.css`, `src/pages/admin/AdminUI.tsx`
· overené: kurzor viditeľný nad tlačidlami aj nad obrázkom, nikde nie sú dva naraz

---

## 2026-08-20

`!` **Publikovanie sa tvárilo, že sa nič neuložilo**
Po kliknutí na Publikovať vznikla záloha, obsah sa na server zapísal správne —
ale administrácia sa vzápätí vrátila do pôvodného stavu: zmazané oznamy sa
objavili späť, nový člen zmizol.

Príčina: `content.json` sa načítava len RAZ pri otvorení stránky. Publikovanie
si po odoslaní zmaže lokálny draft, no stav publikovaného obsahu v pamäti
ostal starý — takže zobrazenie spadlo späť na predvolený obsah. Na servri
pritom už boli nové dáta.

Pribudlo `markPublished()`, ktoré si publikovaný obsah zapamätá; volá sa
ešte PRED zmazaním draftu, inak by obrazovka na okamih blikla predvolenými
textami. Adresa `content.json` dostala aj časovú pečiatku, aby ju nemohla
podržať proxy pred webom (Cloudflare si .json rád odloží).
· súbory: `src/cms/store.tsx`, `AdminServer.tsx`, `EditToolbar.tsx`
· overené: člen ostal po publikovaní, po obnovení administrácie aj na verejnom webe

`+` **Fotky členov tímu a galérie**
Nový endpoint `api/media.php` a ovládací prvok v administrácii. Obrázok sa
nahrá na server, do obsahu ide len adresa — inak by `content.json` narástol
o megabajty a publikovanie by sa vlieklo.

Bezpečnosť: typ sa určuje z OBSAHU súboru (`getimagesize`), nie z prípony ani
z toho, čo tvrdí prehliadač — inak by sa dal pod názvom „fotka.jpg" prepašovať
skript. Názov od používateľa sa zahodí a vyrobí sa vlastný, takže sa nedá
siahnuť mimo priečinka ani prepísať cudzí súbor. Strop 6 MB; fotky nad 2400 px
sa zmenšia (mobil ich robí aj 4000 px).

Výrez sa nastavuje ŤAHANÍM obrázka vo väčšom okne — chytí sa a posunie tam,
kam treba, priblíženie ide kolieskom, prstami alebo tlačidlami. Okno má tvar
cieľa (kruh pri avatare) a tretinovú mriežku, takže je hneď vidieť výsledok.
Prvá verzia mala posuvníky; boli neprehľadné, človek nevidel, čo robí, a musel
hádať. Prepočet ťahania na posun výrezu vychádza zo skutočného presahu obrázka,
takže obrázok ide presne za kurzorom pri každom pomere strán aj priblížení.
· súbory: `public/api/media.php`, `src/cms/api.ts`, `AdminUI.tsx` (`ImageField`), `AdminEditors.tsx`, `Team.tsx`, `Gallery.tsx`, `types.ts`
· `media/` je zámerne verejný — obrázky zobrazuje stránka; `balik.sh` ho ani `content.json` nepribaľuje, patria serveru

`+` **Záložka Galéria a viac farieb avatara**
Galéria bola napevno na štyroch krokoch a dala sa meniť len textami. Teraz je
plnohodnotná: pridávanie, mazanie, presúvanie aj vlastné fotky. Kreslené scény
ostávajú ako náhrada pri prvých štyroch krokoch.
Farieb avatara je osem namiesto dvoch — zelená, oranžová, modrá, zlatá,
fialová, ružová, tyrkysová a sivozelená.
· súbory: `AdminEditors.tsx` (`GaleriaTab`), `Admin.tsx`, `Team.tsx`, `defaults.ts`

`✓` **Komplexný test administrácie**
Prešiel som pridávanie, úpravu, presúvanie aj mazanie vo všetkých zoznamoch
(Oznamy, Tím, FAQ, Cenník) — všetko funguje a zapisuje sa do obsahu správne.
Jediná skutočná chyba bola tá s publikovaním, vyššie.

`+` **`diagnostika.php` — nástroj na overenie nasadenia**
Po prvom nahratí hádzali podstránky po F5 chybu 404 a nešla ani `/admin`.
Príznak vždy znamená jedno: hlavný `.htaccess` nie je v koreni alebo ho server
nečíta. Nahrá sa do koreňa, otvorí v prehliadači a rovno povie, čo chýba —
kontroluje `.htaccess`, či ho server naozaj spracúva, mod_rewrite, oba
priečinky a práva na zápis. Po vyriešení sa maže.
· súbory: `public/diagnostika.php`, `public/.htaccess` (značka `SetEnv PEDIA_HTACCESS`)

`~` **Rozlíšenie dvoch `.htaccess` a núdzové riešenie bez mod_rewrite**
Na serveri musia byť DVA a majú opačnú úlohu: koreňový povoľuje a prepisuje
adresy, ten v `pedia-data/` všetko zakazuje. Zámena je nebezpečná — zakazujúci
v koreni by zhodil celý web na 403. Oba teraz začínajú výrazným upozornením,
ktorý je ktorý. Pribudlo aj `ErrorDocument 404 /index.html`: keby na hostingu
chýbal mod_rewrite, podstránky budú fungovať aj tak.
· súbory: `public/.htaccess`, `server-data/htaccess-pedia-data`

`#` **Nasadenie do jedného priečinka — dátový priečinok je teraz vo web roote**
Hosting nedovolí nič nad `/web`, takže `pedia-data/` (heslá, kľúče k 2FA,
relácie, zálohy, záznamy) musí ležať vnútri. Chránia ho tri poistky a každá
funguje samostatne:

1. `pedia-data/.htaccess` — `Require all denied`
2. hlavný `.htaccess` — `RewriteRule ^pedia-data(/|$) - [F,L]` ako úplne prvé pravidlo
3. **súbory samy** — všetky sa volajú `*.php` a začínajú `<?php exit;`, takže
   ich server pri priamom volaní spustí a `exit` ich zastaví

Tretia vrstva je tá podstatná: overil som ju na serveri, ktorý `.htaccess`
vôbec nečíta, a `/pedia-data/users.php` vrátil **0 bajtov**. Týka sa účtov,
záloh, počítadiel limitov aj záznamov (sú v nich IP adresy a e-maily).
`content.json` ochranu zámerne NEMÁ — číta si ho samotná stránka.
· súbory: `bootstrap.php` (`PEDIA_GUARD`, `pedia_read_data`/`pedia_write_data`), `Auth.php`, `publish.php`, `backups.php`, `RateLimit.php`, `make-users.php`, `public/.htaccess`, `server-data/htaccess-pedia-data`
· ⚠ v `pedia-data/` sa NESMIE vypnúť PHP — tretia poistka stojí práve na tom, že sa tie súbory spustia
· staré `users.json` sa ešte prečíta, zapisuje sa už len `users.php`

`+` **`npm run aktualizacia` — balík pre už bežiaci web**
`npm run balik` je pre PRVÉ nasadenie a obsahuje aj `pedia-data/`. Na bežiacom
webe by prepísal `users.php` a s ním zmenené heslá, dokončené 2FA aj nové účty.
Nový skript obsahuje len to, čo sa smie prepísať — aplikáciu, `api/` a
`.htaccess`. Zámerne v ňom NIE JE `content.json` (texty a oznamy od doktorky),
`media/` (nahraté fotky) ani `pedia-data/`. Skript si to na konci sám overí
a keby sa tam niečo z toho dostalo, zmaže to. V priečinku je aj `_AKO-NAHRAT.txt`.
· súbory: `tools/aktualizacia.sh`, `package.json`, `NASADENIE.md`
· každý beh odloží kópiu do `~/aktualizacia-mudrmihalikova/RRRR-MM-DD_HHMM/` aj ako zip; `posledna` vždy ukazuje na najnovšiu
· Desktop chráni macOS a FTP klient sa tam bez povolenia nedostane — preto domovský priečinok

`+` **`npm run balik` — hotový priečinok na nahratie**
Zloží `nasadenie/web/` so všetkým vrátane konfigurácie, účtov a oboch
`.htaccess`. Obsah sa nakopíruje do `/web` a nič iné netreba. Skript sám
kontroluje, že sa doň nedostal `users.txt`, zdrojové mapy ani `content.json`.
· súbory: `tools/balik.sh`, `package.json`, `.gitignore`, `NASADENIE.md`
· overené: celý balík spustený v presne takej štruktúre — 7 adries, prihlásenie s 2FA, publikovanie, obnova zo zálohy, `content.json` vzniklo v `/web`

`!` **Obnova zo zálohy odmietala nové názvy**
Overovanie názvu ešte čakalo `.json`, takže po prechode na `.php` hlásilo
„Neplatný názov zálohy". Prijíma teraz obe prípony, aby staršie zálohy
zostali obnoviteľné.
· súbory: `public/api/backups.php`

`!` **`site_root` v konfigurácii mieril vedľa**
Náhradné riešenie počítalo so starým rozložením (`pedia-data` vedľa `/web`)
a vrátilo by `/web/web`. Teraz rozozná obe rozloženia podľa toho, či je
v nadradenom priečinku `index.html`.
· súbory: `server-data/config.php`, `config.sample.php`

`+` **Dvadsať zdravotníckych ikon ako pozadie celého webu**
Nový priečinok `src/components/decor/icons/` — 20 ikon v jednotnom rukopise
(plátno 48 × 48, ťah 2.2, zaoblené konce), vrátane tých, ktoré dovtedy žili
roztrúsené v `FloatingMedical`: stetoskop, srdce s krivkou, kríž, náplasť,
teplomer, hviezda, medvedík, EKG, DNA, fajka, krížik, striekačka, kapsula,
lekárnička, dojčenská fľaša, zúbok, kvapka, karta pacienta, štít, molekula.
Farbu nedrží ikona, dedí ju cez `currentColor`.

`MedicalBackdrop` ich rozsype pod obsah každej svetlej sekcie — priesvitná
tmavá zeleň (#2C5A0E, krytie 5–9 %) a veľmi pomalé unášanie, cykly 26–52 s.
Rozloženie sa počíta z čísla `seed`, nie náhodne: tá istá sekcia vyzerá po
obnovení rovnako a susedné sekcie sa nezhodujú. Ikony sadajú do jemnej mriežky
s rozhodením — čisto náhodné súradnice sa zhlukovali a inde nechávali holé miesta.
Nasadené na úvode aj na všetkých podstránkach.
· súbory: `src/components/decor/icons/*` (21 nových), `MedicalBackdrop.tsx`, `src/index.css`, 10 sekcií, `Cennik.tsx`, `ParentPages.tsx`, `ONas.tsx`
· overené: úvod 108 ikon v 10 vrstvách, všetky animujú; podstránky po 10; bez chýb v konzole
· pozn.: v Hodinách a Tíme nahradil starý `FloatingMedical variant="onLight"` — inak by tam bola výzdoba dvakrát
· pozn.: obsahové obaly museli dostať `relative`, inak by ich absolútne pozadie prekrylo

`~` **Zlievanie susedných sekcií**
Sekcie sa striedajú v odtieňoch cream / mint / mist a na styku bola ostrá čiara.
Trieda `.blend-y` položí cez sekciu vrstvu, ktorá pri okraji začína farbou
suseda a do 130 px sa stratí. Je to `::before`, teda prvý potomok, takže obsah
sekcie sa kreslí nad ním.

⚠ Zlievanie robí VŽDY len sekcia NAD švom, svojou spodnou hranou. Keď blednú
obe strany, farby sa na styku prekrížia (spodok hornej je už cream, vrch dolnej
ešte mint) a vznikne presne ten pásik, ktorý mal prechod odstrániť. Preto
existuje len `blend-b-*`; triedy `blend-t-*` sú v CSS pre úplnosť, ale
nepoužívajú sa.
· súbory: `src/index.css`, 10 sekcií
· pozn.: `TrustBar` a `Team` majú na `/o-nas` iných susedov než na úvode, preto berú zlievanie cez vlastnosť `blend`, nie natvrdo
· overené: rozborom pixelov cez šev — najväčší skok medzi susednými riadkami je 1 z 255 (nevnímateľné)

`!` **Sekcie vyzerali zhora osekané, hoci farba prechádzala plynule**
Zlievať farbu nestačilo. Sekcie majú cez seba ešte textúry (`cross-grid`,
`aurora`, `dot-grid`) a vrstvu s ikonami — tie sú orezané presne na okraj
sekcie, takže na švíku vznikol ostrý stupeň aj tam, kde pozadie prechádzalo
hladko. Najviac to bilo do očí pri Starostlivosti, Tíme a Poisťovniach.
Textúry aj ikony teraz dostávajú rovnaké blednutie ako farba — masku
130 px hore aj dole.
· súbory: `src/index.css`
· overené: rozborom pixelov cez všetkých 25 švov — vo vnútri hlavnej stránky je najväčší skok 1 z 255

`~` **Zlievanie sa NEvzťahuje na úvodnú sekciu ani na podstránky**
Hero má opäť pôvodnú ostrú hranu aj pôvodný diagonálny predel medzi textom
a ilustráciou — žiadne prelínanie. `PageHero` dostal späť vlnu, takže Cenník,
Služby, Poradenstvo aj Návody vyzerajú ako predtým.
· súbory: `Hero.tsx`, `PageHero.tsx`
· zlievanie tak zostáva len tam, kam patrí — medzi sekciami hlavnej rolovacej stránky

`−` **Vlny medzi svetlými sekciami a zelená vlásočnica v TrustBare**
`WaveDivider` kreslil tvar v pevnej farbe, čo bola sama osebe viditeľná hrana;
TrustBar mal navyše `-mt-px` a 1 px zelený prúžok navrchu — to bola tá linka
medzi „Sme tu pre vaše deti“ a „Bezpečie a dôvera“. Prechody teraz robí výhradne
zlievanie. Vlna zostala len v `PageHero`, kde ide zo sýtej zelene do takmer
bielej; tam ju nahradil mäkký zostup, rovnako ako na spodku Hero.
· súbory: 6 sekcií, `TrustBar.tsx`, `PageHero.tsx`, `Hero.tsx`

`~` **Ikony sú výraznejšie a farebnejšie**
Krytie zdvihnuté z 5–9 % na 9–15 % (na zelenom podklade 14–22 %). Väčšina
zostáva tmavozelená, aby celok držal pokojný tón; zvyšok berie akcenty
z palety — koralovú, zlatú a modrú.
· súbory: `MedicalBackdrop.tsx`

`+` **Ikony aj do zvyšku webu**
Hero (pravý panel), PageHero, CtaBand, pätička a samotná karta formulára.
Karta je biela a nepriehľadná, takže pozadie sekcie cez ňu nevidno — dostala
vlastnú vrstvu. Spolu 333 ikon na siedmich adresách.
· súbory: `Hero.tsx`, `PageHero.tsx`, `CtaBand.tsx`, `Footer.tsx`, `ContactForm.tsx`
· pozn.: prechod pätička ↔ obsah zostáva ostrý zámerne — je to samostatný tmavý blok a mäkký prechod by z neho spravil kalný olivový pás

`~` **Kotvy sekcií mieria o 8 vh nižšie**
Po kliknutí na Hodiny, Starostlivosť, Tím, Oznamy či Galériu ostával nad
nadpisom pás prázdna — odsadenie sekcie (py-24). Kotvy teraz zachádzajú o 8 %
výšky okna nižšie, takže odsadenie zmizne za lištou a text začína hneď pod ňou.
Nadpis sa posunul z ~223 px na ~151 px od vrchu okna.
· súbory: `src/index.css`, `src/components/layout/SiteShell.tsx`
· netýka sa `data-kotva` (formulár) — tá mieri na kartu bez odsadenia a schovala by sa pod lištu
· overené: rovnaký výsledok z úvodu (natívne rolovanie) aj z podstránky (skok cez JavaScript)

`!` **Bodka na mape stála o 38 m vedľa**
Mapa bola zadaná adresou a Google si „Pribinova 4727/1A“ geokóduje na druhú
stranu Obchodnej. Bodka je teraz na súradniciach **48.5595187, 18.1764293** —
to sú tie, ktoré Google Maps sám vracia pri hľadaní ambulancie podľa mena
lekárky; OpenStreetMap má budovu s číslom 4727/1A 16 m od nich, čiže tá istá
budova. Posun oproti pôvodnému stavu: 34 m na západ, 17 m na sever.
Rovnaké súradnice sa teraz čítajú aj do tlačidiel „Navigovať“ a „Otvoriť
v mapách“, aby neviedli inam než vložená mapa.
· súbory: `src/cms/defaults.ts`, `src/components/sections/Contact.tsx`, `src/pages/admin/AdminEditors.tsx`
· pozn.: adresa **4727/1A je správna**, chybu má mapový podklad — preto súradnice, nie adresa
· formát odkazu: `maps.google.com/maps?q=<šírka>,<dĺžka>(menovka)&z=18&output=embed`

`−` **Sekcia „Miesto, kde sa deti necítia ako u lekára“**
Odstránená celá — sekcia z úvodnej stránky, jej obsah, typ aj editor
v administrácii. Prekrývala sa s blokom „Naša starostlivosť“ tesne nad ňou.
· súbory: `src/components/sections/Kids.tsx` (zmazaný), `Home.tsx`, `src/cms/defaults.ts`, `types.ts`, `store.tsx`, `AdminEditors.tsx`
· pozn.: `kids` vypadlo aj z `KNOWN_KEYS`, inak by publikovanie hlásilo neznámy kľúč

`+` **Kontaktný pásik cez celú šírku, nalícovaný na pätičku**
Spodný blok mal len telefón a objednanie. Pribudlo „Kontaktujte nás“ vedúce na
formulár — tri rovnocenné možnosti, každá pre iného človeka: kto chce odpoveď
hneď volá, kto plánuje návštevu sa objedná, kto sa pýta na niečo nesúrne napíše.
Telefón zelený, objednanie modré, formulár oranžový; pri prejdení myšou sa diel
zaleje sýtou farbou a text zbelie.

Pásik ide cez celé okno a sadá tesne na pätičku — nie je to obsah stránky, ale
spoločný záver. Tým je aj všade rovnako veľký; kým sedel v obsahovom stĺpci,
na Službách bol širší (1100 px) než na Poradenstve a Návodoch (768 px).
Vykresľuje sa až za `</section>` ako posledný prvok stránky.
· súbory: `src/pages/ParentPages.tsx`
· overené: 1440/834/390 px × 3 stránky — všade 109 px vysoký, 0 px medzera k pätičke, na mobile tri riadky pod sebou
· pozn.: `Reveal` má `direction="none"`; zvislý posun by pásik pri vstupe odlepil od pätičky a bolo by to vidieť ako preskok

`~` **Cenník: platba kartou a vyrovnané karty**
Poznámka o platbe uvádza aj kartu. Karta „Potrebujete poradiť?“ bola zarovnaná
k vrchu a text sedel pri ľavom okraji — dvojica pôsobila krivo. Teraz je obsah
vycentrovaný vodorovne aj zvislo a odkaz vedie priamo na formulár.
· súbory: `src/pages/Cennik.tsx`, `src/cms/defaults.ts`
· opravené pri tom: odkaz bol obyčajné `<a href="/#kontakt">`, ktoré z podstránky natiahlo celý dokument znova

`~` **Bublina kontaktu: e-mail vedie na formulár**
Popisky „Ťuknutím zavoláte“ a „Otvorí poštový program“ sú preč — riadky sú
kratšie a čitateľnejšie. E-mailový riadok pri prejdení myšou vystrieda menovku
za „Napíšte nám →“ a kliknutie vedie rovno na formulár, nie do poštového
programu; ten na počítači býva slepá ulička. Adresa sa dá naďalej skopírovať
tlačidlom vedľa. Spodný riadok „Napíšte nám cez formulár“ tým stratil zmysel
a zanikol.
· súbory: `src/components/layout/QuickContact.tsx`
· overené: prepnutie menovky pri myši aj pri fokuse z klávesnice; kopírovanie bublinu nezhasne

`!` **Odkaz na formulár končil na začiatku sekcie Kontakt**
Formulár dostal vlastnú kotvu `#formular`. Musela sadnúť na nehybný obal —
na `Reveal` by nefungovala, lebo ten sa po doskrolovaní ešte vysunie o 34 px
a formulár by sa schoval pod lištu.
· súbory: `src/components/sections/Contact.tsx`, `src/components/ui/Reveal.tsx`, `src/index.css`

`!` **Kotvy pristávali inde podľa toho, odkiaľ človek prišiel**
Z úvodnej stránky ich rieši prehliadač cez `scroll-margin-top` (76 px), mimo nej
ich počítal JavaScript (64 px) — rozdiel bol vidieť ako pár pixelov obsahu pod
lištou. Zjednotené do `ANCHOR_OFFSET`, obe cesty teraz pristávajú na 76 px.
· súbory: `src/components/layout/SiteShell.tsx`, `src/index.css`

`~` **Upozornenie pri formulári zladené s Pohotovosťou**
Bolo žlté a dlhšie; teraz je v tej istej červenej ako blok Pohotovosť vyššie —
obe hovoria to isté, že akútny stav sa rieši telefónom. Text skrátený na dve vety.
· súbory: `src/cms/defaults.ts`, `src/components/sections/ContactForm.tsx`

`+` **Bublina rýchleho kontaktu v lište**
Ikona telefónu pri „Objednať sa“ bola na počítači poloslepá — `tel:` odkaz tam
väčšinou neurobí nič. Teraz otvára bublinu s číslom, e-mailom a stavom
ambulancie; na mobile ťuknutie volá, na počítači sa dá obsah skopírovať.
Klávesnica: Escape zatvára a vracia fokus na tlačidlo.
· pozri aj neskorší záznam o presmerovaní e-mailu na formulár
· súbory: `src/components/layout/QuickContact.tsx` (nový), `src/components/layout/Navbar.tsx`
· overené: otvorenie, kopírovanie s potvrdením, Escape + návrat fokusu, 1440/834/390 px, bez chýb v konzole

`−` **Zelený pruh nad lištou**
Číslo, e-mail a stav ambulancie sa presunuli do bubliny vyššie — údaje sú tam,
kde ich človek hľadá, a hlavička je o 31 px nižšia (100 → 69 px). Na mobile
pribudlo tlačidlo e-mailu do vysúvacieho menu, aby adresa nezmizla.
· súbory: `src/components/layout/TopBar.tsx` (zmazaný), `SiteShell.tsx`, `Navbar.tsx`, `Hero.tsx`, `src/index.css`
· pozn.: odsadenia naviazané na výšku lišty sa museli prepočítať — `CHROME_H`, `scroll-margin-top` kotiev, výška hrdinskej sekcie, strop vysúvacieho menu

`#` **Písma sa už neťahajú z Googlu**
Načítanie z `fonts.googleapis.com` posielalo IP adresu návštevníka Googlu ešte
pred súhlasom s cookies — presne to, za čo padol rozsudok LG München 3 O 17493/20.
Nunito aj Inter teraz ležia v `public/fonts`. Sú to premenlivé fonty, takže štyri
súbory (208 kB) pokryjú všetky hrúbky namiesto dvadsiatich dvoch.
· súbory: `index.html`, `src/index.css`, `public/fonts/*`, `public/.htaccess`
· overené: pri načítaní stránky neodíde na Google ani jedna požiadavka; obe rodiny sa vykreslia

`~` **Kontaktná schránka → `ambulancia@mudrmihalikova.sk`**
Web na všetkých miestach zobrazoval `ambulancia@`, ale formulár posielal na
`info@`. Kto klikol na e-mail v pätičke, písal inam, než kam chodili správy.
Zosúladené na `ambulancia@`; potvrdenia odosielateľom naďalej chodia z `no-reply@`.
· súbory: `server-data/config.php`
· overené: prihlásenie na smtp.websupport.sk:465 (SSL) prešlo

`+` **Náhľadový obrázok pre sociálne siete (og:image)**
Pri zdieľaní odkazu sa neukazoval žiadny obrázok. Pribudol v štýle webu —
medvedík v plášti, značka, kontakt. Predloha je bežná HTML stránka, takže sa dá
upraviť a prekresliť jedným príkazom.
· súbory: `public/og-image.jpg` (1200 × 630, 134 kB), `tools/og-image.html`, `tools/og-image.mjs`, `index.html`, `package.json`
· príkaz: `npm run ogimage`

`!` **Rok v pätičke zamrznutý na 2025**
Namiesto pevného roku sa píše `{rok}` a doplní sa pri vykreslení. Text ostáva
upraviteľný v administrácii, len už nezostarne.
· súbory: `src/cms/defaults.ts`, `src/components/layout/Footer.tsx`, `src/pages/admin/AdminEditors.tsx`

`+` **Kanonická adresa a doplnené meta údaje**
`canonical`, `og:url`, `og:site_name`, `twitter:card` — chýbali.
· súbory: `index.html`

---

## Východiskový stav (k 2026-08-19)

Nie je to záznam o zmene, ale zhrnutie toho, čo už bolo hotové, keď denník
vznikol. Podrobnosti k nasadeniu sú v `NASADENIE.md`.

**Web** — React 18 + Vite 5 + TypeScript + Tailwind 3 + framer-motion.
Sedem verejných adries, vlastné kreslené ilustrácie (žiadne fotobanky),
vlastný kurzor, oznamovacie pásy fixované pod lištou, režim údržby s bagrom.

**Administrácia** (`/admin`) — 15 záložiek, úprava každého textu na webe,
úpravy priamo na stránke, publikovanie naživo, zálohy s obnovou (posledných 20),
správa účtov, ochrana proti prepísaniu pri dvoch redaktoroch naraz.

**Server** — PHP 8 bez composeru: prihlásenie (bcrypt cost 12 + povinné 2FA),
CSRF, limity pokusov, vlastný SMTP klient, Cloudflare Turnstile na formulári
aj prihlásení. Návštevník nedostane žiadnu cookie, kým sám neklikne.

**Overené 2026-08-19** — Turnstile odmieta neplatné tokeny (Cloudflare hlási
`invalid-input-response`, teda tajný kľúč je prijatý); obe poštové schránky sa
prihlásia; publikovanie, zálohy aj obnova fungujú; nikde nepretečie vodorovné
rolovanie; konzola je čistá.

**Čo ešte chýba** — zásady ochrany osobných údajov (odložené na neskôr),
úplný zoznam zdravotných výkonov vrátane hradených z poistenia (§ 79 písm. zp),
skrytá adresa administrácie, potvrdenie orgánu dozoru.
