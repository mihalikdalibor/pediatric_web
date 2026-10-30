#!/bin/sh
# Balík pre web, ktorý UŽ BEŽÍ.
#
#     npm run aktualizacia
#
# Rozdiel oproti `npm run balik`: obsahuje LEN to, čo sa smie prepísať.
# Nechýba tu nič, čo by web potreboval — chýba tu všetko, čo na servri
# vzniklo prevádzkou a čo by sa prepísaním stratilo:
#
#   pedia-data/users.php    zmenené heslá, dokončené 2FA, nové účty
#   pedia-data/config.php   ak sa nastavenie menilo priamo na servri
#   pedia-data/backups/     história publikovaní
#   content.json            všetky texty, ceny a oznamy od doktorky
#   media/                  nahraté fotky
#
# Prvé nasadenie robí `npm run balik`. Tento skript je pre všetky ďalšie.

set -e
cd "$(dirname "$0")/.."

VON="$PWD/nasadenie"
AKT="$VON/aktualizacia"

echo "→ zostavujem build…"
npm run build >/dev/null

rm -rf "$AKT"
mkdir -p "$AKT"

# Aplikácia a serverový kód — tie sa prepisujú vždy.
cp -a dist/index.html "$AKT/"
cp -a dist/assets "$AKT/"
cp -a dist/api "$AKT/"
cp -a dist/.htaccess "$AKT/"
for f in favicon.svg robots.txt sitemap.xml og-image.jpg diagnostika.php udrzba.php udrzba.svg; do
  [ -f "dist/$f" ] && cp -a "dist/$f" "$AKT/"
done
[ -d dist/fonts ] && cp -a dist/fonts "$AKT/"

find "$AKT" -name ".DS_Store" -delete 2>/dev/null || true

# Poistka: nič z toho sa sem nesmie dostať.
# `rezim-udrzby.php` je značka režimu údržby — vzniká publikovaním
# a leží v koreni webu. Do balíka nesmie ani zapnutá, ani vypnutá.
for zakazane in content.json media pedia-data rezim-udrzby.php; do
  if [ -e "$AKT/$zakazane" ]; then
    echo "!! CHYBA: v aktualizácii je $zakazane — mažem, prepísalo by ostré dáta."
    rm -rf "${AKT:?}/$zakazane"
  fi
done

cat > "$AKT/_AKO-NAHRAT.txt" <<'TXT'
AKTUALIZÁCIA UŽ BEŽIACEHO WEBU
==============================================================

Obsah tohto priečinka nakopíruj do /web na hostingu a nechaj
existujúce súbory prepísať.

BEZPEČNÉ. Zámerne tu NIE JE:
  • content.json   → texty, ceny a oznamy zostanú tak, ako ich
                     doktorka naposledy publikovala
  • media/         → nahraté fotky zostanú
  • pedia-data/    → účty, heslá, 2FA a zálohy zostanú
  • rezim-udrzby.php → zapnutá údržba zostane zapnutá aj počas
                     nahrávania, čo je presne to, čo chceme

Nezabudni na .htaccess — začína bodkou, FTP klienti ho
štandardne nezobrazujú. Vo FileZille:
  Server → Vynútiť zobrazenie skrytých súborov

PO NAHRATÍ
  1. Otvor web a stlač Ctrl+Shift+R (Mac: Cmd+Shift+R).
     Bez toho môže prehliadač držať starú verziu.
  2. Otvor podstránku (napr. /cennik) a daj F5 — nesmie hodiť 404.
  3. Skontroluj, že texty a oznamy sú tie, ktoré tam boli.

STARÉ SÚBORY V assets/
  Každý build má v názve iný odtlačok, takže staré súbory na
  servri ostanú ležať. Nevadia a nič nerozbijú. Raz za čas sa
  dajú zmazať — ale až keď je nová verzia overená, a nechaj tie,
  ktoré sú uvedené v index.html.
TXT

# ── Odloženie do domovského priečinka ────────────────────────────────────
# Desktop, Dokumenty a Stiahnuté chráni macOS a FTP klient sa tam bez
# povolenia nedostane. Domovský priečinok chránený nie je, preto kópia
# smeruje sem. Každá aktualizácia má v názve dátum a čas, takže sa staršie
# neprepisujú a dá sa kedykoľvek vrátiť k predošlej.
PECIATKA=$(date '+%Y-%m-%d_%H%M')
ZAKLAD="$HOME/aktualizacia-mudrmihalikova"
KOPIA="$ZAKLAD/$PECIATKA"
mkdir -p "$KOPIA"
cp -a "$AKT/." "$KOPIA/"
find "$KOPIA" -name ".DS_Store" -delete 2>/dev/null || true

# Zip sa hodí pre File Manager vo Websupporte — zachová aj .htaccess,
# ktorý FTP klienti radi preskočia.
if command -v zip >/dev/null 2>&1; then
  (cd "$ZAKLAD" && rm -f "$PECIATKA.zip" && zip -qr "$PECIATKA.zip" "$PECIATKA" -x "*.DS_Store")
fi

# Odkaz „posledna“ vždy ukazuje na najnovšiu — netreba hľadať podľa dátumu.
ln -sfn "$KOPIA" "$ZAKLAD/posledna"

echo ""
echo "  ✓ hotovo — nahraj OBSAH tohto priečinka do /web:"
echo ""
echo "     $KOPIA"
echo ""
echo "     (rovnaká cesta vždy aj tu: ~/aktualizacia-mudrmihalikova/posledna)"
[ -f "$ZAKLAD/$PECIATKA.zip" ] && echo "     zip:  $ZAKLAD/$PECIATKA.zip"
echo ""
echo "  súborov: $(find "$AKT" -type f | wc -l | tr -d ' '),  veľkosť: $(du -sh "$AKT" | cut -f1)"
echo ""
echo "  Zostáva nedotknuté na servri:  content.json · media/ · pedia-data/"
echo "  (postup je aj v _AKO-NAHRAT.txt priamo v priečinku)"
echo ""
echo "  Staršie aktualizácie:"
ls -1dt "$ZAKLAD"/*/ 2>/dev/null | grep -v posledna | head -5 | sed "s|$HOME|  ~|"
echo ""
