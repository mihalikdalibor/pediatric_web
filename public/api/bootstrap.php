<?php
declare(strict_types=1);

/**
 * Spoločný základ pre všetky endpointy API.
 *
 * Zásady:
 *  - Konfigurácia (heslá, kľúče) žije v dátovom priečinku `pedia-data/`.
 *    Ak ho hosting dovolí umiestniť nad web root, je to lepšie; pri tomto
 *    nasadení je vnútri /web, preto je zamknutý dvojmo — cez `.htaccess`
 *    a cez ochranu priamo v súboroch (pozri PEDIA_GUARD nižšie).
 *  - Odpovede sú vždy JSON, chyby nikdy neprezradia detaily servera.
 *  - Zápisy sú atomické (dočasný súbor + rename), aby sa web nikdy nechytil
 *    do polovične zapísaného content.json.
 */

/*
 * Chyby a varovania NIKDY nesmú ísť do výstupu.
 *
 * API vracia JSON; keby sa pred neho vypísalo čo i len jedno varovanie PHP,
 * prehliadač by odpoveď nevedel prečítať a používateľ by videl „server nie je
 * dostupný“ namiesto skutočnej hlášky. Všetko preto ide do záznamu.
 */
@ini_set('display_errors', '0');
@ini_set('log_errors', '1');
error_reporting(E_ALL);

// ── Načítanie konfigurácie ───────────────────────────────────────────────
/** Vyskúša známe umiestnenia konfigurácie a vráti prvé existujúce. */
function pedia_find_config(): ?string
{
    $candidates = [];

    $env = getenv('PEDIA_CONFIG');
    if (is_string($env) && $env !== '') {
        $candidates[] = $env;
    }

    $docRoot = $_SERVER['DOCUMENT_ROOT'] ?? '';
    if ($docRoot !== '') {
        // Odporúčané: dátový priečinok o úroveň nad web rootom.
        $candidates[] = dirname($docRoot) . '/pedia-data/config.php';
    }

    // Relatívne k tomuto súboru (api/ je v koreni webu).
    $candidates[] = __DIR__ . '/../../pedia-data/config.php';
    $candidates[] = __DIR__ . '/../pedia-data/config.php';

    foreach ($candidates as $path) {
        if (is_string($path) && $path !== '' && is_file($path)) {
            return $path;
        }
    }
    return null;
}

function pedia_config(): array
{
    static $cfg = null;
    if ($cfg !== null) {
        return $cfg;
    }

    $path = pedia_find_config();
    if ($path === null) {
        pedia_fail('Konfigurácia servera sa nenašla.', 500, 'config_missing');
    }

    /** @var array $loaded */
    $loaded = require $path;
    if (!is_array($loaded)) {
        pedia_fail('Konfigurácia servera je poškodená.', 500, 'config_invalid');
    }

    $defaults = [
        'data_dir'      => dirname($path),
        'site_root'     => $_SERVER['DOCUMENT_ROOT'] ?? dirname(__DIR__),
        'backups_keep'  => 20,
        'turnstile'     => ['site_key' => '', 'secret' => ''],
        'smtp'          => [],
        'mail'          => [],
        'trusted_ip_header' => '',
        'limits'        => [],
    ];
    $cfg = array_replace_recursive($defaults, $loaded);

    $cfg['limits'] = array_replace([
        // prihlásenie
        'login_attempts'   => 5,
        'login_window'     => 900,    // 15 min
        'login_lockout'    => 900,    // 15 min
        // kontaktný formulár
        'contact_per_hour' => 5,
        'contact_min_fill' => 3,      // sekundy — rýchlejšie vyplní len bot
    ], $cfg['limits']);

    return $cfg;
}

// ── Odpovede ─────────────────────────────────────────────────────────────
function pedia_json(array $data, int $status = 200): void
{
    if (!headers_sent()) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        header('X-Content-Type-Options: nosniff');
        header('Referrer-Policy: same-origin');
    }
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** Ukončí požiadavku chybou. `code` je strojový kľúč pre frontend. */
function pedia_fail(string $message, int $status = 400, string $code = 'error', array $extra = []): void
{
    pedia_json(array_merge(['ok' => false, 'code' => $code, 'error' => $message], $extra), $status);
}

function pedia_ok(array $data = []): void
{
    pedia_json(array_merge(['ok' => true], $data));
}

// ── Vstup ────────────────────────────────────────────────────────────────
function pedia_require_method(string $method): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== $method) {
        pedia_fail('Nepodporovaná metóda.', 405, 'method');
    }
}

function pedia_input(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return [];
    }
    // 2 MB strop — content.json býva rádovo desiatky kB.
    if (strlen($raw) > 2 * 1024 * 1024) {
        pedia_fail('Požiadavka je príliš veľká.', 413, 'too_large');
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function pedia_str(array $src, string $key, int $max = 500): string
{
    $v = $src[$key] ?? '';
    if (!is_string($v)) {
        return '';
    }
    $v = trim($v);
    // Odstráni riadiace znaky okrem nového riadka a tabulátora.
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v) ?? '';
    return mb_substr($v, 0, $max);
}

// ── Klient ───────────────────────────────────────────────────────────────
function pedia_client_ip(): string
{
    $cfg = pedia_config();
    $header = $cfg['trusted_ip_header'] ?? '';
    if (is_string($header) && $header !== '') {
        // Napr. „CF-Connecting-IP“ → HTTP_CF_CONNECTING_IP
        $key = 'HTTP_' . strtoupper(str_replace('-', '_', $header));
        $v = $_SERVER[$key] ?? '';
        if (is_string($v) && filter_var(explode(',', $v)[0], FILTER_VALIDATE_IP)) {
            return trim(explode(',', $v)[0]);
        }
    }
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    return is_string($ip) && $ip !== '' ? $ip : '0.0.0.0';
}

// ── Súbory ───────────────────────────────────────────────────────────────
function pedia_dir(string $name): string
{
    $cfg = pedia_config();
    $dir = rtrim((string) $cfg['data_dir'], '/') . '/' . $name;
    if (!is_dir($dir) && !@mkdir($dir, 0770, true) && !is_dir($dir)) {
        pedia_fail('Na serveri sa nedá zapisovať.', 500, 'fs');
    }
    return $dir;
}

/** Atomický zápis — čitatelia nikdy neuvidia polovičný súbor. */
function pedia_write_atomic(string $path, string $contents): bool
{
    $dir = dirname($path);
    if (!is_dir($dir) && !@mkdir($dir, 0770, true) && !is_dir($dir)) {
        return false;
    }
    $tmp = $path . '.tmp' . bin2hex(random_bytes(4));
    if (@file_put_contents($tmp, $contents, LOCK_EX) === false) {
        return false;
    }
    @chmod($tmp, 0640);
    if (!@rename($tmp, $path)) {
        @unlink($tmp);
        return false;
    }
    return true;
}

function pedia_read_json(string $path, array $fallback = []): array
{
    if (!is_file($path)) {
        return $fallback;
    }
    $raw = @file_get_contents($path);
    if ($raw === false) {
        return $fallback;
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : $fallback;
}

function pedia_write_json(string $path, array $data): bool
{
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    return $json !== false && pedia_write_atomic($path, $json);
}

/*
 * ── Ochrana dátových súborov ─────────────────────────────────────────────
 *
 * Dátový priečinok leží pri tomto nasadení VNÚTRI web rootu, lebo hosting
 * nedovolí nič nad ním. Súbory sú preto teoreticky dosiahnuteľné adresou.
 *
 * Riešime to dvojmo. Prvá vrstva je `.htaccess`, ktorý priečinok zakáže.
 * Druhá je tento predsadený riadok: dátové súbory sa volajú `*.php`, takže
 * ich server pri priamom volaní SPUSTÍ, `exit` ich hneď zastaví a von
 * nepôjde ani bajt. Aj keby `.htaccess` prestal fungovať, hashe hesiel ani
 * kľúče k 2FA sa nedajú stiahnuť.
 *
 * Súboru `content.json` sa to netýka — ten si číta samotná stránka a musí
 * zostať verejný. Preto naň slúžia `pedia_read_json` / `pedia_write_json`.
 */
const PEDIA_GUARD = "<?php exit; ?>\n";

/** Zapíše dátový súbor aj s ochranou proti stiahnutiu. */
function pedia_write_data(string $path, array $data): bool
{
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    return $json !== false && pedia_write_atomic($path, PEDIA_GUARD . $json);
}

/** Prečíta dátový súbor; ochranný riadok odreže, ak tam je. */
function pedia_read_data(string $path, array $fallback = []): array
{
    if (!is_file($path)) {
        return $fallback;
    }
    $raw = @file_get_contents($path);
    if ($raw === false) {
        return $fallback;
    }
    // Staršie súbory ochranu nemajú — po prvom zápise ju dostanú.
    if (str_starts_with($raw, '<?php')) {
        $raw = substr($raw, (int) strpos($raw, "\n") + 1);
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : $fallback;
}

/*
 * ── Značka režimu údržby ─────────────────────────────────────────────────
 *
 * O tom, či je údržba zapnutá, rozhoduje obsah (`maintenance.active`). Server
 * ho však čítať nestíha dosť skoro — `.htaccess` sa rozhoduje ešte pred PHP
 * a vie len jedno: či nejaký súbor existuje.
 *
 * Preto pri každom zápise obsahu vzniká alebo mizne prázdny súbor
 * `rezim-udrzby.php` v koreni webu. Jeho JEDINÁ úloha je existovať; obsah
 * je len ochranný riadok, aby priame otvorenie adresy nič nevypísalo.
 *
 * Zdrojom pravdy zostáva content.json. Značka je z neho odvodená, takže sa
 * nedá dostať do stavu, keď oznam svieti, ale v administrácii je vypnutý.
 */
function pedia_udrzba_subor(): string
{
    $cfg = pedia_config();
    return rtrim((string) $cfg['site_root'], '/') . '/rezim-udrzby.php';
}

/** Zosúladí značku so stavom v obsahu. Vráti `false`, keď sa to nepodarilo. */
function pedia_sync_udrzba(array $content): bool
{
    $file = pedia_udrzba_subor();
    $zapnuta = !empty($content['maintenance']['active']);

    if ($zapnuta) {
        if (is_file($file)) {
            return true;
        }
        return pedia_write_atomic(
            $file,
            PEDIA_GUARD . '# Značka režimu údržby. Vzniká a mizne publikovaním. '
            . date('c') . "\n"
        );
    }

    if (is_file($file) && !@unlink($file)) {
        return false;
    }
    return true;
}

// ── Záznam udalostí ──────────────────────────────────────────────────────
function pedia_log(string $channel, string $message): void
{
    $dir = pedia_dir('log');
    $line = sprintf(
        "[%s] %s %s\n",
        date('Y-m-d H:i:s'),
        pedia_client_ip(),
        $message
    );
    /*
     * Záznamy sú tiež `.php` — sú v nich IP adresy a e-maily, teda osobné
     * údaje, a priečinok leží vo web roote. Ochranný riadok vznikne pri
     * založení súboru; ďalšie riadky sa už len pripájajú za neho.
     */
    $file = $dir . '/' . $channel . '.php';
    if (!is_file($file)) {
        @file_put_contents($file, PEDIA_GUARD, LOCK_EX);
    }
    @file_put_contents($file, $line, FILE_APPEND | LOCK_EX);
}

require_once __DIR__ . '/lib/RateLimit.php';
require_once __DIR__ . '/lib/Turnstile.php';
require_once __DIR__ . '/lib/Totp.php';
require_once __DIR__ . '/lib/Auth.php';
