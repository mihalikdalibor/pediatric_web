<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

/**
 * Vytvorenie PRVÉHO účtu do administrácie.
 *
 * Funguje len dovtedy, kým neexistuje žiadny používateľ. Hneď ako vznikne
 * prvý účet, endpoint sa navždy uzamkne — takže ho netreba mazať ručne,
 * hoci pokojne môžete.
 *
 * Použitie (raz, hneď po nasadení):
 *   POST /api/setup.php   {"username":"doktorka","password":"…aspoň 10 znakov…"}
 */

pedia_require_method('POST');

if (count(Auth::loadUsers()) > 0) {
    pedia_fail('Účet už existuje — tento krok sa dá spraviť len raz.', 409, 'already_setup');
}

// Aj tak limitujeme, nech sa cez tento endpoint nedá búšiť.
$limiter = new RateLimit('setup:' . pedia_client_ip());
if (!$limiter->hit(5, 3600, 3600)['allowed']) {
    pedia_fail('Priveľa pokusov.', 429, 'locked');
}

$in = pedia_input();
$username = pedia_str($in, 'username', 64);
$password = (string) ($in['password'] ?? '');

if (!preg_match('/^[a-zA-Z0-9._-]{3,64}$/', $username)) {
    pedia_fail('Meno môže obsahovať len písmená, číslice, bodku, pomlčku a podčiarkovník (3–64 znakov).', 422, 'bad_username');
}
if (mb_strlen($password) < 10) {
    pedia_fail('Heslo musí mať aspoň 10 znakov.', 422, 'weak');
}

$ok = Auth::saveUsers([[
    'username'  => $username,
    'hash'      => password_hash($password, PASSWORD_DEFAULT),
    'totp'      => null,
    'totpPending' => null,
    'created'   => date('c'),
    'lastLogin' => null,
]]);

if (!$ok) {
    pedia_fail('Účet sa nepodarilo uložiť — skontrolujte práva na zápis do dátového priečinka.', 500, 'fs');
}

pedia_log('auth', "vytvorený prvý účet: $username");
pedia_ok(['username' => $username]);
