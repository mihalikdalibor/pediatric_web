#!/bin/sh
# Spustí HOTOVÝ web presne tak, ako pobeží na hostingu — len lokálne.
#
#   npm run serve
#
# Zostaví build, vytvorí dátový priečinok mimo webu a naservíruje dist/
# cez PHP. Otestuješ tak úplne všetko: administráciu, publikovanie,
# zálohy, režim údržby aj podstránky s obnovením (F5).

set -e
cd "$(dirname "$0")/.."

PORT="${PORT:-8080}"
DATA="$PWD/.local-server/pedia-data"
WEB="$PWD/dist"

echo "→ zostavujem build…"
npm run build >/dev/null

mkdir -p "$DATA"

if [ ! -f "$DATA/config.php" ]; then
  if [ -f "$PWD/server-data/config.php" ]; then
    echo "→ používam ostrú konfiguráciu zo server-data/config.php (len iné cesty)"
    cat > "$DATA/config.php" <<PHPCFG
<?php
/* Lokálna skúška — preberá ostrú konfiguráciu, prepíše len cesty a limity. */
\$cfg = require '$PWD/server-data/config.php';
\$cfg['data_dir']  = __DIR__;
\$cfg['site_root'] = '$WEB';
// Lokálne nie sme za Cloudflare, takže skutočnú IP nesie priamo spojenie.
\$cfg['trusted_ip_header'] = '';
/*
 * Ostrý Turnstile widget je viazaný na doménu mudrmihalikova.sk — na
 * localhoste sa nevykreslí a bez tokenu by sa nedalo ani prihlásiť.
 * Použijeme preto oficiálne TESTOVACIE kľúče Cloudflare, ktoré vždy prejdú.
 * Ostrá konfigurácia zostáva nedotknutá.
 */
\$cfg['turnstile']['site_key'] = '1x00000000000000000000AA';
\$cfg['turnstile']['secret']   = '1x0000000000000000000000000000000AA';
\$cfg['turnstile']['hostnames'] = [];
// Testovací token nenesie action ani našu doménu — obe kontroly preto lokálne
// vypíname. Na ostro zostávajú zapnuté.
\$cfg['turnstile']['check_action'] = false;
\$cfg['limits']['contact_min_fill'] = 0;
\$cfg['limits']['login_attempts'] = 10;
return \$cfg;
PHPCFG
  else
    echo "→ vytváram skúšobnú konfiguráciu v $DATA/config.php"
    cat > "$DATA/config.php" <<PHPCFG
<?php
return [
    'data_dir'  => __DIR__,
    'site_root' => '$WEB',
    'backups_keep' => 20,
    'turnstile' => ['site_key' => '', 'secret' => ''],
    'smtp' => [],
    'mail' => ['to' => 'test@localhost', 'notify_login' => false],
    'limits' => [
        'login_attempts' => 10, 'login_window' => 300, 'login_lockout' => 60,
        'contact_per_hour' => 20, 'contact_min_fill' => 0,
    ],
];
PHPCFG
  fi
fi

if [ ! -f "$DATA/users.json" ]; then
  if [ -f "$PWD/tools/out/users.json" ]; then
    cp "$PWD/tools/out/users.json" "$DATA/users.json"
    echo "→ nahral som účty z tools/out/users.json"
  else
    echo "→ POZOR: žiadne účty. Spustite najprv:  npm run users"
  fi
fi

PEDIA_CONFIG="$DATA/config.php"
export PEDIA_CONFIG

echo ""
echo "  ✓ Web beží na  http://localhost:$PORT"
echo "  ✓ Administrácia http://localhost:$PORT/admin"
echo "  ✓ Dáta:         $DATA"
echo ""
echo "  (ukončíte klávesami Ctrl+C)"
echo ""

exec php -S "localhost:$PORT" -t "$WEB" "$PWD/tools/router.php"
