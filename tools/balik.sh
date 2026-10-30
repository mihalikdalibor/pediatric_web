#!/bin/sh
# Zloží JEDEN priečinok na nahratie — presne to, čo ide do /web na hostingu.
#
#     npm run balik
#
# Výsledok je `nasadenie/web/`. Jeho obsah sa nakopíruje do /web na Websupporte
# a nič iné netreba; nad /web sa nič neukladá.
#
#     nasadenie/web/
#       ├── index.html, assets/, fonts/, og-image.jpg, favicon.svg
#       ├── robots.txt, sitemap.xml, .htaccess
#       ├── api/            ← PHP: prihlásenie, publikovanie, zálohy, formulár
#       └── pedia-data/     ← NEDOSTUPNÉ z webu
#             ├── .htaccess     zakazuje celý priečinok
#             ├── config.php    heslá a kľúče
#             └── users.php     účty (hashe + kľúče k 2FA)

set -e
cd "$(dirname "$0")/.."

VON="$PWD/nasadenie"
WEB="$VON/web"
DATA="$WEB/pedia-data"

echo "→ zostavujem build…"
npm run build >/dev/null

rm -rf "$VON"
mkdir -p "$DATA"

# ── Web ────────────────────────────────────────────────────────────────────
# `cp -a dist/.` berie aj skryté súbory — bez bodky by .htaccess vypadol
# a podstránky by po obnovení (F5) hádzali 404.
cp -a dist/. "$WEB/"

# `media/` a `content.json` patria SERVERU, nie balíku. Vznikajú prevádzkou
# (nahraté fotky, publikovaný obsah) a pri nahrávaní cez FTP sa súbory len
# dopĺňajú, takže na servri ostanú nedotknuté. Keby sme sem pribalili tie
# lokálne, prepísali by ostré dáta skúšobnými.
rm -rf "$WEB/media" "$WEB/content.json"

# ── Dáta ───────────────────────────────────────────────────────────────────
cp server-data/htaccess-pedia-data "$DATA/.htaccess"

if [ -f server-data/config.php ]; then
  cp server-data/config.php "$DATA/config.php"
  echo "→ pribalená ostrá konfigurácia"
else
  echo "!! server-data/config.php neexistuje — konfiguráciu doplň ručne"
fi

if [ -f tools/out/users.php ]; then
  cp tools/out/users.php "$DATA/users.php"
  echo "→ pribalené účty"
elif [ -f tools/out/users.json ]; then
  # Staršie vygenerovanie: doplníme ochranný riadok a premenujeme.
  printf '<?php exit; ?>\n' > "$DATA/users.php"
  cat tools/out/users.json >> "$DATA/users.php"
  echo "→ účty prevzaté zo starého users.json a zabezpečené"
else
  echo "!! účty chýbajú — spusti najprv:  npm run users"
fi

chmod 640 "$DATA"/* 2>/dev/null || true

# Finder si do priečinkov odkladá .DS_Store. Na server nepatrí — prezrádza
# názvy súborov a mená priečinkov, ktoré tam kedysi boli.
find "$WEB" -name ".DS_Store" -delete 2>/dev/null || true

# ── Poistka: do balíka nesmie preniknúť nič, čo tam nepatrí ───────────────
NEZIADUCE=$(find "$WEB" \( -name "users.txt" -o -name "*.map" -o -name "config.sample.php" \) 2>/dev/null || true)
if [ -n "$NEZIADUCE" ]; then
  echo "!! POZOR, v balíku je niečo navyše:"; echo "$NEZIADUCE"
fi
if [ -f "$WEB/content.json" ]; then
  echo "!! POZOR: content.json je v balíku — pri nahratí by prepísal obsah. Mažem."
  rm -f "$WEB/content.json"
fi

echo ""
echo "  ✓ hotovo — nahraj OBSAH tohto priečinka do /web:"
echo "    $WEB"
echo ""
echo "  veľkosť: $(du -sh "$WEB" | cut -f1),  súborov: $(find "$WEB" -type f | wc -l | tr -d ' ')"
echo ""
echo "  Po nahratí:"
echo "    1. otvor podstránku (napr. /cennik) a daj F5 — nesmie hodiť 404"
echo "    2. skús https://mudrmihalikova.sk/pedia-data/users.php — musí byť 403 alebo prázdne"
echo "    3. prihlás sa do administrácie a raz publikuj (vytvorí content.json)"
echo ""
