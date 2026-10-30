<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';
require_once __DIR__ . '/lib/Smtp.php';

/**
 * Prihlasovanie do administrácie.
 *
 * GET  ?action=state     — kto je prihlásený, CSRF token, kľúč Turnstile
 * POST {action:"login"}  — meno + heslo + captcha (+ 2FA kód)
 * POST {action:"logout"}
 * POST {action:"totp-init"} / {action:"totp-enable"} / {action:"totp-disable"}
 * POST {action:"password"} — zmena hesla
 */

RateLimit::sweep();
$cfg = pedia_config();
$ip = pedia_client_ip();

// ── Stav ─────────────────────────────────────────────────────────────────
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
    $user = Auth::currentUser();
    pedia_ok([
        'user'         => $user,
        'csrf'         => $user !== null ? Auth::csrf() : null,
        'turnstileKey' => (string) ($cfg['turnstile']['site_key'] ?? ''),
        'hasUsers'     => count(Auth::loadUsers()) > 0,
        'totpEnabled'  => $user !== null && !empty((Auth::findUser($user) ?? [])['totp']),
    ]);
}

pedia_require_method('POST');
$in = pedia_input();
$action = pedia_str($in, 'action', 32);

// ── Prihlásenie ──────────────────────────────────────────────────────────
if ($action === 'login') {
    $username = pedia_str($in, 'username', 64);
    $password = (string) ($in['password'] ?? '');
    $code     = pedia_str($in, 'totp', 10);
    $token    = pedia_str($in, 'turnstile', 4096);

    // Limit sa počíta na IP aj na meno — inak by sa dal obísť striedaním mien.
    $byIp   = new RateLimit('login:ip:' . $ip);
    $byUser = new RateLimit('login:user:' . strtolower($username));

    foreach ([$byIp, $byUser] as $limiter) {
        $left = $limiter->lockedFor();
        if ($left > 0) {
            pedia_fail(
                'Príliš veľa pokusov. Skúste o ' . ceil($left / 60) . ' min.',
                429,
                'locked',
                ['retryAfter' => $left]
            );
        }
    }

    if (!Turnstile::verify($token, $ip, 'prihlasenie')) {
        pedia_fail('Overenie, že nie ste robot, zlyhalo.', 400, 'captcha');
    }

    $hitIp = $byIp->hit(
        (int) $cfg['limits']['login_attempts'],
        (int) $cfg['limits']['login_window'],
        (int) $cfg['limits']['login_lockout']
    );
    $hitUser = $byUser->hit(
        (int) $cfg['limits']['login_attempts'],
        (int) $cfg['limits']['login_window'],
        (int) $cfg['limits']['login_lockout']
    );
    if (!$hitIp['allowed'] || !$hitUser['allowed']) {
        pedia_log('auth', "zamknuté po pokusoch: $username");
        pedia_fail('Príliš veľa pokusov. Skúste to neskôr.', 429, 'locked', [
            'retryAfter' => max($hitIp['retryAfter'], $hitUser['retryAfter']),
        ]);
    }

    $user = Auth::findUser($username);
    // Aj pri neexistujúcom mene overíme fiktívny hash — trvanie odpovede tak
    // neprezradí, či konto existuje.
    $hash = (string) ($user['hash'] ?? '$2y$12$e0000000000000000000000000000000000000000000000000000');
    $passOk = password_verify($password, $hash);

    if ($user === null || !$passOk) {
        pedia_log('auth', "neúspešné prihlásenie: $username");
        pedia_fail('Nesprávne meno alebo heslo.', 401, 'bad_credentials', [
            'remaining' => min($hitIp['remaining'], $hitUser['remaining']),
        ]);
    }

    // Druhý faktor, ak je zapnutý.
    if (!empty($user['totp'])) {
        if ($code === '') {
            pedia_fail('Zadajte kód z overovacej aplikácie.', 401, 'totp_required');
        }
        if (!Totp::verify((string) $user['totp'], $code)) {
            pedia_log('auth', "zlý 2FA kód: $username");
            pedia_fail('Kód z aplikácie nesedí.', 401, 'totp_bad');
        }
    }

    // Prihlásené — vyčistíme počítadlá a obnovíme reláciu.
    $byIp->clear();
    $byUser->clear();
    $csrf = Auth::establish($username);
    Auth::updateUser($username, ['lastLogin' => date('c'), 'lastIp' => $ip]);
    pedia_log('auth', "prihlásenie OK: $username");

    // Upozornenie na e-mail — nech je vidieť, ak sa prihlási niekto cudzí.
    // Ide na adresu konkrétneho účtu; ak ju nemá, na schránku ambulancie.
    if (!empty($cfg['mail']['notify_login'])) {
        $notifyTo = (string) ($user['email'] ?? '');
        Smtp::notify(
            'Prihlásenie do administrácie webu',
            "Do administrácie sa práve niekto prihlásil.\n\n"
            . "Používateľ: $username\n"
            . 'Čas: ' . date('d.m.Y H:i:s') . "\n"
            . "IP adresa: $ip\n\n"
            . "Ak ste to neboli vy, ihneď si zmeňte heslo v administrácii.",
            [],
            $notifyTo !== '' ? $notifyTo : null
        );
    }

    pedia_ok([
        'user' => $username,
        'csrf' => $csrf,
        'totpEnabled' => !empty($user['totp']),
    ]);
}

// ── Odhlásenie ───────────────────────────────────────────────────────────
if ($action === 'logout') {
    Auth::logout();
    pedia_ok();
}

// ── Ďalej už len pre prihlásených ────────────────────────────────────────
$me = Auth::requireUser();
Auth::requireCsrf();

// ── Zmena hesla ──────────────────────────────────────────────────────────
if ($action === 'password') {
    $current = (string) ($in['current'] ?? '');
    $next    = (string) ($in['next'] ?? '');
    $user = Auth::findUser($me);
    if ($user === null || !password_verify($current, (string) $user['hash'])) {
        pedia_fail('Súčasné heslo nesedí.', 401, 'bad_credentials');
    }
    if (mb_strlen($next) < 10) {
        pedia_fail('Nové heslo musí mať aspoň 10 znakov.', 422, 'weak');
    }
    Auth::updateUser($me, ['hash' => password_hash($next, PASSWORD_DEFAULT)]);
    pedia_log('auth', "zmena hesla: $me");
    pedia_ok();
}

// ── Správa účtov ─────────────────────────────────────────────────────────
if ($action === 'users') {
    $list = array_map(static fn ($u) => [
        'username'  => $u['username'] ?? '',
        'label'     => $u['label'] ?? '',
        'email'     => $u['email'] ?? '',
        'totp'      => !empty($u['totp']),
        'lastLogin' => $u['lastLogin'] ?? null,
    ], Auth::loadUsers());
    pedia_ok(['users' => $list, 'me' => $me]);
}

if ($action === 'user-create') {
    $username = pedia_str($in, 'username', 64);
    $password = (string) ($in['password'] ?? '');
    $email    = pedia_str($in, 'email', 160);
    $label    = pedia_str($in, 'label', 80);

    if (!preg_match('/^[a-zA-Z0-9._-]{3,64}$/', $username)) {
        pedia_fail('Meno môže obsahovať len písmená, číslice, bodku, pomlčku a podčiarkovník (3–64 znakov).', 422, 'bad_username');
    }
    if (Auth::findUser($username) !== null) {
        pedia_fail('Účet s týmto menom už existuje.', 409, 'exists');
    }
    if (mb_strlen($password) < 10) {
        pedia_fail('Heslo musí mať aspoň 10 znakov.', 422, 'weak');
    }
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        pedia_fail('E-mail nie je platný.', 422, 'bad_email');
    }

    $users = Auth::loadUsers();
    $users[] = [
        'username' => $username,
        'email'    => $email,
        'label'    => $label,
        'hash'     => password_hash($password, PASSWORD_DEFAULT),
        'totp'     => null,
        'totpPending' => null,
        'created'  => date('c'),
        'lastLogin' => null,
    ];
    Auth::saveUsers($users);
    pedia_log('auth', "$me vytvoril účet $username");
    pedia_ok(['username' => $username]);
}

if ($action === 'user-delete') {
    $target = pedia_str($in, 'username', 64);
    if ($target === $me) {
        pedia_fail('Vlastný účet zmazať nemôžete.', 422, 'self');
    }
    $users = Auth::loadUsers();
    if (count($users) <= 1) {
        pedia_fail('Posledný účet sa zmazať nedá — zostali by ste bez prístupu.', 422, 'last_user');
    }
    $left = array_values(array_filter($users, static fn ($u) => ($u['username'] ?? '') !== $target));
    if (count($left) === count($users)) {
        pedia_fail('Účet sa nenašiel.', 404, 'not_found');
    }
    Auth::saveUsers($left);
    pedia_log('auth', "$me zmazal účet $target");
    pedia_ok();
}

// ── Dvojfázové overenie ──────────────────────────────────────────────────
if ($action === 'totp-init') {
    $secret = Totp::secret();
    Auth::updateUser($me, ['totpPending' => $secret]);
    pedia_ok([
        'secret' => $secret,
        'uri'    => Totp::uri($secret, $me, (string) ($cfg['mail']['from_name'] ?? 'Ambulancia')),
    ]);
}

if ($action === 'totp-enable') {
    $user = Auth::findUser($me);
    $pending = (string) ($user['totpPending'] ?? '');
    if ($pending === '') {
        pedia_fail('Najprv si nechajte vygenerovať kľúč.', 400, 'no_pending');
    }
    if (!Totp::verify($pending, pedia_str($in, 'code', 10))) {
        pedia_fail('Kód nesedí. Skontrolujte čas v telefóne a skúste znova.', 400, 'totp_bad');
    }
    Auth::updateUser($me, ['totp' => $pending, 'totpPending' => null]);
    pedia_log('auth', "2FA zapnuté: $me");
    pedia_ok();
}

if ($action === 'totp-disable') {
    $user = Auth::findUser($me);
    // Vypnutie druhého faktora si vyžiada heslo — inak by stačila ukradnutá relácia.
    if ($user === null || !password_verify((string) ($in['password'] ?? ''), (string) $user['hash'])) {
        pedia_fail('Heslo nesedí.', 401, 'bad_credentials');
    }
    Auth::updateUser($me, ['totp' => null, 'totpPending' => null]);
    pedia_log('auth', "2FA vypnuté: $me");
    pedia_ok();
}

pedia_fail('Neznáma akcia.', 400, 'unknown_action');
