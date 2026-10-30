<?php
declare(strict_types=1);

/**
 * Vypíše aktuálne 2FA kódy pre lokálne testovanie.
 *
 *     npm run code
 *
 * Robí presne to isté, čo overovacia aplikácia v telefóne — počíta kód
 * z kľúča a z aktuálneho času. Hodí sa, kým si účty do telefónu nepridáte,
 * alebo keď testujete na počítači a nechce sa vám siahať po mobile.
 *
 * Na serveri tento súbor nemá čo robiť; číta kľúče, ktoré tam nie sú.
 */

require_once __DIR__ . '/../public/api/lib/Totp.php';

$candidates = [
    __DIR__ . '/out/users.json',
    __DIR__ . '/../.local-server/pedia-data/users.json',
    __DIR__ . '/../.dev-data/users.json',
];

$file = null;
foreach ($candidates as $c) {
    if (is_file($c)) { $file = $c; break; }
}

if ($file === null) {
    fwrite(STDERR, "Nenašiel som users.json. Spustite najprv:  npm run users\n");
    exit(1);
}

$data = json_decode((string) file_get_contents($file), true);
$users = is_array($data['users'] ?? null) ? $data['users'] : [];

$period = 30;
$left = $period - (time() % $period);

echo "\n";
echo "2FA kódy — platné ešte {$left} s\n";
echo str_repeat('─', 46), "\n";

foreach ($users as $u) {
    $name = (string) ($u['username'] ?? '?');
    $secret = (string) ($u['totp'] ?? '');
    if ($secret === '') {
        printf("  %-16s  (2FA nie je zapnuté)\n", $name);
        continue;
    }
    $code = Totp::at($secret, intdiv(time(), $period));
    printf("  %-16s  %s\n", $name, $code);
}

echo str_repeat('─', 46), "\n";
echo "Kód sa mení každých 30 sekúnd — ak vyprší, spustite znova.\n\n";
