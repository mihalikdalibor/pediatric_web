# Nasadenie a lokálne spustenie

Web je statická aplikácia (React + Vite) doplnená malým PHP API, ktoré rieši
prihlásenie, publikovanie obsahu, zálohy a kontaktný formulár. Netreba databázu
ani composer — stačí hosting s PHP 8, teda napríklad Websupport.

---

## 1 · Vyskúšanie u seba, bez hostingu

Potrebné je iba PHP 8 a Node. Na macOS:

```bash
brew install php
```

Potom v priečinku `redesigned/`:

```bash
npm run users     # raz — vytvorí prihlasovacie účty
npm run serve     # zostaví web a spustí ho cez PHP
```

Otvorí sa na `http://localhost:8080`, administrácia na `http://localhost:8080/admin`.

Toto je **presne to isté prostredie ako na hostingu** — vrátane podstránok,
obnovenia klávesom F5, prihlásenia s 2FA, publikovania, záloh aj režimu údržby.
Dáta si odkladá do `.local-server/`, takže sa nič nemieša s ostrou prevádzkou.

### Vývoj so živým prekreslovaním

Pri úpravách kódu sa hodí druhý režim — dve okná terminálu:

```bash
npm run dev:api   # PHP API na porte 8123
npm run dev       # Vite na porte 5188
```

---

## 2 · Príprava účtov

```bash
npm run users
```

Vypíše prihlasovacie údaje a vytvorí dva súbory v `tools/out/`:

| Súbor | Kam patrí |
|---|---|
| `users.php` | na server do `pedia-data/` (balík ho vezme sám) |
| `users.txt` | **len pre vás** — heslá a 2FA kľúče; po uložení do správcu hesiel zmazať |

Na server ide z hesla len bcrypt odtlačok. Pôvodné heslo sa z neho získať nedá.

---

## 3 · Nasadenie na Websupport

Všetko je v **jednom priečinku**. Nič sa neukladá nad `/web`.

```bash
npm run balik
```

Vyrobí `nasadenie/web/`. Jeho **obsah** nakopíruj do `/web` na hostingu — to je
web root domény mudrmihalikova.sk.

### Čo v tom balíku je

```
/web/
    index.html  assets/  fonts/  og-image.jpg  favicon.svg
    robots.txt  sitemap.xml  .htaccess
    api/                  PHP: prihlásenie, publikovanie, zálohy, formulár
    pedia-data/           NEDOSTUPNÉ z internetu
        .htaccess         zakazuje celý priečinok
        config.php        heslá k pošte, kľúč k Turnstile
        users.php         účty — hashe hesiel a kľúče k 2FA
        backups/ limits/ sessions/ log/     (vzniknú samé pri prvom použití)
    content.json          vznikne až pri prvom publikovaní
```

### Prečo je dátový priečinok bezpečný aj vnútri /web

Bežne patrí `pedia-data/` nad web root. Keď to hosting nedovolí, chráni ho
**trojitá poistka** — a každá funguje samostatne:

1. `pedia-data/.htaccess` zakazuje celý priečinok (`Require all denied`).
2. Hlavný `.htaccess` má hneď v prvom pravidle `RewriteRule ^pedia-data(/|$) - [F,L]`.
3. Všetky súbory vnútri sa volajú `*.php` a začínajú `<?php exit;`. Server ich
   pri priamom volaní **spustí** a `exit` ich zastaví — von nejde ani bajt.
   Platí to aj keby oba `.htaccess` prestali fungovať.

Overené: priame volanie `/pedia-data/users.php` vráti **0 bajtov** aj na servri,
ktorý `.htaccess` vôbec nečíta.

⚠️ V `pedia-data/` sa **nesmie vypnúť PHP**. Tretia poistka stojí práve na tom,
že sa tie súbory spustia. S vypnutým PHP by sa servírovali ako obyčajný text.

### Postup

1. `npm run users` — raz, ak účty ešte nemáš
2. `npm run balik`
3. Nahraj **obsah** `nasadenie/web/` do `/web`. Zapni si vo FTP klientovi
   zobrazenie skrytých súborov, inak vynechá oba `.htaccess`.
4. Nastav priečinku `pedia-data/` práva na zápis (`755`, na niektorých
   hostingoch `775`). Zapisovateľný musí byť aj `/web` — kvôli `content.json`.
5. Prihlás sa na `/admin` a raz **publikuj**. Tým vznikne `content.json`.

### Kontrola po nahratí

| Skúška | Očakávaný výsledok |
|---|---|
| otvor `/cennik` a daj **F5** | stránka sa načíta, nie 404 |
| `/pedia-data/users.php` | 403, alebo prázdna odpoveď |
| `/pedia-data/` | 403, žiadny výpis súborov |
| prihlásenie do `/admin` | vyžiada heslo aj kód z aplikácie |
| odoslanie formulára | príde e-mail na `ambulancia@` a potvrdenie odosielateľovi |

---

## 4 · Nasadenie novej verzie na už bežiaci web

```bash
npm run aktualizacia
```

Vyrobí `nasadenie/aktualizacia/`. Obsah nakopíruj do `/web` a nechaj prepísať.

**Prečo nie `npm run balik`.** Ten je pre PRVÉ nasadenie a obsahuje aj
`pedia-data/`. Na bežiacom webe by prepísal `users.php` — a s ním zmenené
heslá, dokončené 2FA aj nové účty. Balík pre aktualizáciu preto zámerne
neobsahuje nič, čo na servri vzniklo prevádzkou:

| Zostáva nedotknuté | Čo by sa stratilo |
|---|---|
| `content.json` | všetky texty, ceny a oznamy od doktorky |
| `media/` | nahraté fotky členov a galérie |
| `pedia-data/users.php` | heslá, 2FA, účty |
| `pedia-data/backups/` | história publikovaní |
| `pedia-data/config.php` | nastavenie, ak sa menilo na servri |

Postup je aj v `_AKO-NAHRAT.txt` priamo v priečinku.

### Po nahratí

1. Otvor web a stlač **Ctrl+Shift+R** (Mac: Cmd+Shift+R) — bez toho môže
   prehliadač držať starú verziu.
2. Otvor podstránku a daj F5 — nesmie hodiť 404.
3. Skontroluj, že texty a oznamy sú tie, ktoré tam boli.

### Keď nechceš, aby návštevníci videli rozrobený stav

1. Administrácia → **Režim údržby** → zapnúť → **Publikovať**
2. Skontroluj štítok hore na tej istej obrazovke — musí hlásiť *Web je
   v režime údržby*. Ten údaj sa číta zo servera, takže je to skutočnosť,
   nie zámer.
3. Nahrať aktualizáciu
4. Ako prihlásený uvidíš skutočnú stránku so štítkom v rohu; návštevníci
   zatiaľ oznam s bagríkom
5. Keď je všetko v poriadku, režim vypnúť a znova publikovať

Oznam vracia priamo server (`udrzba.php`), takže sa bežná stránka nestihne
zobraziť ani na okamih. Zapína ho súbor `rezim-udrzby.php` v koreni webu,
ktorý vzniká a mizne publikovaním — **do FTP ho nenahrávaj ani nemaž ručne**,
inak sa rozíde s tým, čo je nastavené v administrácii.

Ak by po zapnutí režimu web napriek tomu bežal ďalej, otvor
`/diagnostika.php` — povie, či je `udrzba.php` nahratý a či server číta
`.htaccess`.

### Staré súbory v `assets/`

Každý build má v názve iný odtlačok, takže staré súbory na servri ostanú
ležať. Nevadia a nič nerozbijú — dajú sa raz za čas zmazať, ale až keď je
nová verzia overená, a nechaj tie, ktoré sú uvedené v `index.html`.

---

## 5 · Čo kam patrí (rýchly prehľad)

| | |
|---|---|
| `nasadenie/web/` | to, čo sa nahráva na hosting (`npm run balik`) |
| `dist/` | samotný web bez dátového priečinka |
| `public/api/` | zdroj PHP API; build ho skopíruje do `dist/api/` |
| `server-data/config.sample.php` | vzor konfigurácie pre `pedia-data/config.php` |
| `tools/make-users.php` | generátor účtov |
| `tools/out/users.php` | účty pre server — balík si ich berie sám |
| `tools/out/users.txt` | heslá a kľúče **pre teba** — na server nikdy |

---

## 6 · Bezpečnosť — čo je hotové a čo ešte treba

Hotové: heslá cez `password_hash` (bcrypt), dvojfázové overenie, obmedzenie
pokusov o prihlásenie so zámkom, CSRF token, relácia v httpOnly cookie,
upozornenie e-mailom pri prihlásení, atomické zápisy, zálohy chránené pred stiahnutím,
honeypot a limit odosielaní vo formulári.

Ešte treba doplniť do konfigurácie:

- **Kľúče Turnstile** — `dash.cloudflare.com` → Turnstile → Add site (zadarmo).
  Kým sú prázdne, overovanie sa preskakuje.
- **SMTP údaje** — bez nich formulár slušne oznámi, že odosielanie zatiaľ
  nefunguje, a odkáže na telefón.

Adresu administrácie odporúčam po nasadení zmeniť z `/admin` na ťažšie
uhádnuteľnú (v `src/App.tsx`) a odstrániť odkaz z pätičky.
