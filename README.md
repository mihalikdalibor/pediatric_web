# MUDr. Patrícia Mihalíková — Detská ambulancia (redesign + CMS)

Prémiový, plne responzívny web detskej ambulancie v Topoľčanoch **s vlastným CMS** —
všetok obsah webu sa dá upravovať bez zásahu do kódu.

Žije výhradne v priečinku `redesigned/`. **Pôvodný web je nedotknutý.**

---

## 🚀 Spustenie

Projekt zdieľa nainštalované závislosti s pôvodným projektom
(`redesigned/node_modules` je symlink na `../node_modules`), takže beží okamžite:

```bash
cd redesigned
npm run dev        # → http://localhost:5188
```

Produkčný build / náhľad:

```bash
npm run build      # výstup v dist/
npm run preview
```

> Ak priečinok osamostatníte, zmažte symlink `node_modules` a spustite `npm install`.

**Nasadenie na hosting:** web používa klientský routing, preto nastavte na serveri
presmerovanie všetkých ciest na `index.html` (Apache `.htaccess` s
`FallbackResource /index.html`, na Netlify/Vercel redirect `/* → /index.html 200`).
Bez toho fungujú priame odkazy na `/cennik`, `/admin` a pod. len z úvodnej stránky.

---

## 🔐 CMS — administrácia obsahu

**Adresa:** `/admin` (odkaz „Administrácia“ je aj v pätičke webu)
**Predvolené heslo:** `ambulancia2025` — **zmeňte si ho hneď** v CMS → Nastavenia.

### Čo sa dá upravovať (všetko)

| Sekcia CMS | Obsah |
|---|---|
| **Oznamy** | pridávanie/mazanie, kategórie, dátum od–do, priorita, **pás cez celý web** |
| **Dovolenka** | zapnutie/vypnutie, termín, text — automaticky zobrazí žltý pás na celom webe, zmení stav na „Dovolenka“ a upozorní v sekcii hodín; s dátumami sa aktivuje/ukončí sama |
| **Ordinačné hodiny** | pre každý deň: otvorené/zatvorené, dopoludnia/obed/popoludní, poznámka (Poradňa) |
| **Texty webu** | hero, o ambulancii + štatistiky, piliere dôvery, karty starostlivosti, sekcia pre deti, pohotovostná karta, pätička |
| **Náš tím** | členovia, pozície, iniciály, farba avatara |
| **Časté otázky** | otázky a odpovede, poradie |
| **Cenník** | položky, kategórie, ceny (0 = „podľa dohody“), popisy, poznámka o platbe |
| **Stránky pre rodičov** | Služby, Poradenstvo, Návody & Rady — úvody aj články |
| **Kontakt a údaje** | telefón, e-mail, adresa, eCasenka odkaz, mapa, copyright |
| **Nastavenia** | zmena hesla, publikovanie, import, obnovenie |

### Ako sa zmeny dostanú na web (dôležité!)

Web je **statický** (bez databázy), preto publikovanie funguje takto:

1. **Upravte a uložte** — zmeny okamžite vidíte na webe *vo svojom prehliadači* (živý náhľad).
2. **Publikujte** — v CMS → Nastavenia stiahnite **`content.json`**.
3. **Nahrajte** `content.json` na server do rovnakého priečinka ako `index.html`
   (FTP / administrácia hostingu). Web si ho automaticky načíta — od tej chvíle
   zmeny vidia **všetci návštevníci**.

Priorita obsahu: predvolené texty ← publikovaný `content.json` ← lokálne úpravy z CMS.

### Bezpečnosť — úprimne

- Heslo sa ukladá ako SHA-256 odtlačok, prihlásenie má **limit pokusov**
  (5 pokusov → 5 min blokácia) a **reláciu s expiráciou** (45 min).
- `/admin` je vylúčené z indexovania (robots.txt).
- Keďže web nemá server, prihlásenie je ochranou rozhrania v prehliadači —
  **skutočný obsah webu zmení až nahratie `content.json` na hosting**, na čo treba
  prístupové údaje k hostingu. Nič citlivé sa teda cez CMS zneužiť nedá.

---

## 🗂 Štruktúra

```
redesigned/
├── index.html · vite/tailwind/postcss/tsconfig konfigurácia
├── public/                     # favicon.svg, robots.txt (+ sem patrí content.json)
└── src/
    ├── main.tsx · App.tsx      # vstup, routing (verejný web + /admin)
    ├── index.css               # dizajn systém (tokeny, komponenty, animácie)
    ├── cms/                    # 🔸 CMS jadro
    │   ├── types.ts            #   typový model všetkého obsahu
    │   ├── defaults.ts         #   predvolený obsah (jediný zdroj textov)
    │   ├── store.tsx           #   reaktívna vrstva: defaults ← content.json ← draft
    │   └── auth.ts             #   heslo, limit pokusov, relácia
    ├── pages/
    │   ├── Home / ONas / Cennik / ParentPages (Služby·Poradenstvo·Návody) / NotFound
    │   └── admin/              #   Admin.tsx + AdminEditors.tsx + AdminUI.tsx
    ├── components/
    │   ├── layout/             #   TopBar (živý stav), Navbar (dropdown), NoticeBanner,
    │   │                       #   Footer, SiteShell (JSON-LD, skip-link), PageHero
    │   ├── sections/           #   Hero, TrustBar, Announcements, About, Care, Kids,
    │   │                       #   Team, Hours, Faq, Contact, Insurance, CtaBand
    │   ├── decor/              #   ilustrácie, vlnky, plávajúce motívy
    │   └── ui/                 #   Reveal, SectionHeading, CountUp, Icon
    ├── data/content.ts         # statická navigácia + dni
    └── lib/utils.ts            # živý stav otvorenia, dovolenka, formátovanie
```

---

## 🧭 Stránky

| Cesta | Stránka |
|---|---|
| `/` | Úvod (hero → dôvera → **oznamy** → o nás → starostlivosť → deti → tím → hodiny → FAQ → kontakt + pohotovosť → poisťovne → CTA) |
| `/o-nas` | O nás |
| `/cennik` | Cenník (zoskupený podľa kategórií) |
| `/sluzby` · `/poradenstvo` · `/navody` | Stránky pre rodičov (plný obsah, editovateľné v CMS) |
| `/admin` | CMS |

Ďalšie vlastnosti: živý stav Otvorené/Zatvorené/Dovolenka v hlavičke,
JSON-LD štruktúrované dáta (MedicalClinic) pre vyhľadávače, titulky stránok,
error boundary, skip-link, `prefers-reduced-motion`, plná responzivita.

---

## 📝 Na manuálnu kontrolu

- **Fotky:** v pôvodnom repozitári neboli žiadne reálne fotografie (len logá poisťovní),
  preto hero/O nás/tím používajú vlastné ilustrácie a avatary s iniciálami.
  Po dodaní fotografií ich vymeňte v `HeroScene.tsx`, `AboutScene.tsx`, `sections/Team.tsx`.
- **Overte** telefón, e-mail, adresu a polohu mapy pred spustením (prevzaté z pôvodného webu).
- **Zmeňte heslo CMS** pri prvom prihlásení.
- Obsah stránok pre rodičov je zostavený výhradne z faktov pôvodného webu
  (objednávanie, poradňa, recepty, poisťovne, LSPP/155) — žiadne vymyslené
  medicínske tvrdenia. Pred spustením ho skontrolujte a doplňte podľa seba v CMS.
