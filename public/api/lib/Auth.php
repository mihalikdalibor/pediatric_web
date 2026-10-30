<?php
declare(strict_types=1);

/**
 * Prihlasovanie do administrácie.
 *
 * Heslá sú uložené cez password_hash() — teda bcrypt/Argon2id so soľou
 * a nastaviteľnou náročnosťou. Žiadne MD5: to sa dá na bežnej grafickej
 * karte skúšať miliardami za sekundu a heslo by padlo za minúty.
 *
 * Relácia beží na natívnych PHP sessions s natvrdo nastavenou cookie
 * (httpOnly, SameSite=Strict, Secure na HTTPS) a vlastným úložiskom
 * v dátovom priečinku, nie v zdieľanom systémovom /tmp.
 */
final class Auth
{
    private const SESSION_NAME = 'pedia_sess';
    private const SESSION_TTL  = 2700; // 45 minút nečinnosti

    // ── Úložisko používateľov ────────────────────────────────────────────
    private static function usersFile(): string
    {
        $cfg = pedia_config();
        $dir = rtrim((string) $cfg['data_dir'], '/');
        // Prípona .php je zámerná — pozri poznámku pri PEDIA_GUARD.
        // Staršie nasadenie mohlo mať users.json; ak nový ešte nie je, čítame ten.
        $novy = $dir . '/users.php';
        if (is_file($novy) || !is_file($dir . '/users.json')) {
            return $novy;
        }
        return $dir . '/users.json';
    }

    public static function loadUsers(): array
    {
        $data = pedia_read_data(self::usersFile(), ['users' => []]);
        return is_array($data['users'] ?? null) ? $data['users'] : [];
    }

    public static function saveUsers(array $users): bool
    {
        // Zapisujeme vždy pod .php, aj keď sa čítalo zo starého .json.
        $cfg = pedia_config();
        $cesta = rtrim((string) $cfg['data_dir'], '/') . '/users.php';
        return pedia_write_data($cesta, ['users' => array_values($users)]);
    }

    public static function findUser(string $username): ?array
    {
        foreach (self::loadUsers() as $u) {
            if (isset($u['username']) && hash_equals((string) $u['username'], $username)) {
                return $u;
            }
        }
        return null;
    }

    public static function updateUser(string $username, array $patch): void
    {
        $users = self::loadUsers();
        foreach ($users as $i => $u) {
            if (($u['username'] ?? '') === $username) {
                $users[$i] = array_merge($u, $patch);
                self::saveUsers($users);
                return;
            }
        }
    }

    // ── Relácia ──────────────────────────────────────────────────────────
    public static function start(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }
        $dir = pedia_dir('sessions');
        session_save_path($dir);
        session_name(self::SESSION_NAME);
        session_set_cookie_params([
            'lifetime' => 0,
            'path'     => '/',
            'domain'   => '',
            'secure'   => self::isHttps(),
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
        session_start();

        // Vypršanie nečinnosťou.
        $last = (int) ($_SESSION['seen'] ?? 0);
        if ($last > 0 && time() - $last > self::SESSION_TTL) {
            self::logout();
            session_start();
        }
        $_SESSION['seen'] = time();
    }

    public static function isHttps(): bool
    {
        if (($_SERVER['HTTPS'] ?? '') !== '' && strtolower((string) $_SERVER['HTTPS']) !== 'off') {
            return true;
        }
        return (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    }

    /** Má prehliadač vôbec cookie relácie? */
    public static function hasSessionCookie(): bool
    {
        return isset($_COOKIE[self::SESSION_NAME]);
    }

    /**
     * Kto je prihlásený.
     *
     * Ak prehliadač nemá cookie relácie, session vedome NEZAKLADÁME — inak by
     * web posielal cookie každému návštevníkovi len preto, že sa ho spýtame,
     * či je prihlásený. Zbytočná cookie navyše zbytočne ťahá web do povinnosti
     * mať cookie lištu.
     */
    public static function currentUser(): ?string
    {
        if (!self::hasSessionCookie()) {
            return null;
        }
        self::start();
        $u = $_SESSION['uid'] ?? null;
        return is_string($u) && $u !== '' ? $u : null;
    }

    /** Prihlási do relácie — volať až po overení hesla aj druhého faktora. */
    public static function establish(string $username): string
    {
        self::start();
        session_regenerate_id(true);
        $_SESSION['uid']  = $username;
        $_SESSION['seen'] = time();
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
        return (string) $_SESSION['csrf'];
    }

    public static function logout(): void
    {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            self::start();
        }
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $p = session_get_cookie_params();
            setcookie(session_name(), '', [
                'expires'  => time() - 42000,
                'path'     => $p['path'],
                'domain'   => $p['domain'],
                'secure'   => $p['secure'],
                'httponly' => $p['httponly'],
                'samesite' => 'Strict',
            ]);
        }
        session_destroy();
    }

    public static function csrf(): string
    {
        self::start();
        if (empty($_SESSION['csrf'])) {
            $_SESSION['csrf'] = bin2hex(random_bytes(32));
        }
        return (string) $_SESSION['csrf'];
    }

    // ── Stráže ───────────────────────────────────────────────────────────
    /** Vyžaduje prihláseného používateľa; inak ukončí požiadavku. */
    public static function requireUser(): string
    {
        $u = self::currentUser();
        if ($u === null) {
            pedia_fail('Nie ste prihlásený.', 401, 'unauthorized');
        }
        return $u;
    }

    /**
     * Overí CSRF token pri zmenových požiadavkách.
     * Bez toho by cudzia stránka vedela poslať požiadavku s vašou cookie.
     */
    public static function requireCsrf(): void
    {
        self::start();
        $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        $have = (string) ($_SESSION['csrf'] ?? '');
        if (!is_string($sent) || $have === '' || !hash_equals($have, $sent)) {
            pedia_fail('Neplatný bezpečnostný token. Prihláste sa znova.', 403, 'csrf');
        }
    }
}
