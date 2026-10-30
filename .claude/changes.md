# Changes log

Written by `/implement` and `/fix`, one entry per run; details in `.claude/changes/C-NNN.md`. Reviewed by `/review-changes`, which sets each entry's status.

## C-001 — Stránka Kolektív s profilmi členov tímu
- **Status:** reviewed (2026-10-29)
- **Review:** plan-auditor (všetkých 10 kritérií splnených, texty z defaults doslovne) + vlastný záznam bug-hunter/app-tester z behu; follow-up LOW: profil na ostrom webe až po „Doplniť pripravený text“ + publikovanie
- **Date:** 2026-10-29 · **Type:** feature · **Grade:** M
- **Source:** free-text ask (chat): „samostatná sekcia Kolektív s popisom ku každému členovi, plne editovateľná v admine“
- **Detail:** `.claude/changes/C-001.md`
- **Summary:** Nová stránka `/kolektiv` s profilmi (úvod, míľniky, text), odkaz „Viac o mne“ z tímu, menu/pätička/sitemap, admin záložka „Kolektív“; predvyplnený profil MUDr. Mihalíkovej.

## C-002 — Klikateľná karta tímu, centrovaná pozícia v Kolektíve
- **Status:** reviewed (2026-10-29)
- **Review:** plan-auditor + bug-hunter (0 blocking) + app-tester (mobil 390/844, klávesnica: OK); follow-ups LOW: `after:rounded-[inherit]` bez efektu, prázdny `moreLabel` → aria-label „ – meno“
- **Date:** 2026-10-29 · **Type:** feature · **Grade:** S
- **Source:** free-text ask: „na hlavnej page klikateľný celý rámik na Viac o mne; v Kolektíve vycentruj názov pozície“
- **Detail:** `.claude/changes/C-002.md`
- **Summary:** Odkaz „Viac o mne“ v `Team.tsx` roztiahnutý cez celú kartu (stretched link `::after`); `text-center` na pozícii v profile `Kolektiv.tsx`.

## C-003 — Texty bez AI vzorov, menej opakovania, pomlčky – namiesto —
- **Status:** reviewed (2026-10-29)
- **Review:** plan-auditor (texty doslovne, rozsah čistý) + bug-hunter (výmena pomlčiek, 0 nálezov) + app-tester (mobil 5 stránok, admin 19 záložiek, Hours sentinel: OK); follow-ups LOW: názvy skupín v `zmena_popisu.md` („Úvodná sekcia (hero)“, „Prečo nám rodičia dôverujú“), admin skupina `AdminEditors.tsx:251` má starý názov
- **Date:** 2026-10-29 · **Type:** feature · **Grade:** M
- **Source:** free-text ask: „odstráň AI vzory (viac než len ambulancia…), bod 4 opakovanie online objednávania, bod 5 pomlčky; texty na prepísanie do zmena_popisu.md; pozri meta tagy“
- **Detail:** `.claude/changes/C-003.md`
- **Summary:** Dočasné neutrálne texty v `defaults.ts`, CtaBand, FAQ nadpis, meta popisy v `index.html`; „—“ → „–“ vo všetkých viditeľných textoch (20 súborov); nový `zmena_popisu.md` so zoznamom textov a SEO nálezov.

## C-004 — Kurzor bez chvosta
- **Status:** unreviewed
- **Date:** 2026-10-29 · **Type:** feature · **Grade:** S
- **Source:** free-text ask: „daj preč históriu kurzora, ktorá lieta za ním (chvost), ponechaj iba samotný kurzor“
- **Detail:** `.claude/changes/C-004.md`
- **Summary:** Z `Cursor.tsx` odstránený chvost 5 krížikov a jeho výpočet rýchlosti; z `index.css` pravidlá `.cursor-trail`. Guľôčka a obrys krížika (s pôvodným oneskorením) ostávajú.

## C-005 — Admin balík 1: Sekcie webu, ochrana neuložených zmien, prehľadné menu
- **Status:** unreviewed
- **Date:** 2026-10-30 · **Type:** feature · **Grade:** M
- **Source:** `.claude/plans/2026-10-30-0008-admin-balik-1.md` + TODO.md › Backlog › tri položky „[Balík 1]“
- **Detail:** `.claude/changes/C-005.md`
- **Summary:** Nová záložka Sekcie webu (vypínanie 10 sekcií úvodu a 7 stránok, prechody farieb podľa susedov, skryté odkazy/routy); varovanie pri odchode s neuloženými zmenami, stavový štítok, bodka; „Obnoviť pôvodný text“ na 10 miestach; menu adminu v 3 skupinách s odkazom „Kde sa to zobrazí“.
