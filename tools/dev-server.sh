#!/bin/sh
# Lokálny PHP server pre vývoj administrácie.
#
# Vite servíruje .php ako obyčajný text, takže API musí bežať vedľa.
# Spustí sa `npm run dev:api` a Vite naň presmeruje /api aj /content.json.
#
# Dátový priečinok vznikne v .dev-data/ (mimo public/, do buildu sa nedostane).

set -e
cd "$(dirname "$0")/.."

DATA="$PWD/.dev-data"
WEB="$PWD/public"
PORT="${PORT:-8123}"

mkdir -p "$DATA"

if [ ! -f "$DATA/config.php" ]; then
  echo "→ vytváram vývojovú konfiguráciu v $DATA/config.php"
  cat > "$DATA/config.php" <<PHPCFG
<?php
/* Vývojová konfigurácia — na ostro použite server-data/config.sample.php. */
return [
    'data_dir'  => __DIR__,
    'site_root' => '$WEB',
    'backups_keep' => 20,
    // Bez kľúčov sa overovanie Turnstile preskočí — len pre vývoj!
    'turnstile' => ['site_key' => '', 'secret' => ''],
    'smtp' => [],
    'mail' => ['to' => 'dev@localhost', 'notify_login' => false],
    'limits' => [
        'login_attempts' => 20, 'login_window' => 300, 'login_lockout' => 60,
        'contact_per_hour' => 20, 'contact_min_fill' => 0,
    ],
];
PHPCFG
fi

if [ ! -f "$DATA/users.json" ]; then
  if [ -f "$PWD/tools/out/users.json" ]; then
    echo "→ používam účty z tools/out/users.json"
    cp "$PWD/tools/out/users.json" "$DATA/users.json"
  else
    echo "→ žiadne účty. Spustite:  php tools/make-users.php"
  fi
fi

echo "→ PHP API beží na http://127.0.0.1:$PORT  (web root: $WEB)"
echo "→ dátový priečinok: $DATA"

# Vývojový priečinok nie je na žiadnom zo štandardných miest, tak ho
# povieme priamo — bootstrap.php sa najskôr pozerá na túto premennú.
PEDIA_CONFIG="$DATA/config.php"
export PEDIA_CONFIG

exec php -S "127.0.0.1:$PORT" -t "$WEB"
