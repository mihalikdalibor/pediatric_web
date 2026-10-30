<?php
declare(strict_types=1);

/**
 * Overenie Cloudflare Turnstile.
 *
 * Overuje sa VŽDY na serveri — token z prehliadača sám o sebe nič nedokazuje.
 * Tajný kľúč sa preto nikdy nesmie dostať do kódu stránky.
 */
final class Turnstile
{
    private const ENDPOINT = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

    /** Je overovanie vôbec nastavené? Bez kľúčov ho preskočíme (napr. v testoch). */
    public static function enabled(): bool
    {
        $cfg = pedia_config();
        return !empty($cfg['turnstile']['secret']);
    }

    /**
     * Overí token u Cloudflare.
     *
     * Nestačí `success` — podľa dokumentácie treba skontrolovať aj `action`
     * a `hostname`. Inak by sa dal token získaný na inom formulári (alebo
     * na podvrhnutej doméne s tým istým site key) použiť tu.
     *
     * Token je jednorazový; opakované odoslanie toho istého Cloudflare odmietne.
     */
    public static function verify(string $token, string $ip, string $expectedAction = ''): bool
    {
        if (!self::enabled()) {
            return true;
        }
        if ($token === '') {
            return false;
        }

        $cfg = pedia_config();
        $payload = http_build_query([
            'secret'   => (string) $cfg['turnstile']['secret'],
            'response' => $token,
            'remoteip' => $ip,
        ]);

        $body = self::post(self::ENDPOINT, $payload);
        if ($body === null) {
            // Cloudflare je nedostupná. Radšej odmietneme, než pustiť čokoľvek —
            // pri prihlásení aj pri formulári je to bezpečnejšia strana.
            pedia_log('auth', 'Turnstile nedostupná');
            return false;
        }

        $data = json_decode($body, true);
        if (!is_array($data) || ($data['success'] ?? false) !== true) {
            $codes = implode(',', (array) ($data['error-codes'] ?? []));
            pedia_log('auth', 'Turnstile odmietla token: ' . ($codes !== '' ? $codes : 'bez kódu'));
            return false;
        }

        /*
         * Kontrolu `action` sa dá vypnúť len pre lokálne testovanie: oficiálne
         * testovacie kľúče Cloudflare vracajú prázdnu action a doménu
         * example.com, takže by cez ňu neprešiel ani platný dummy token.
         * Na ostro musí zostať zapnutá.
         */
        $checkAction = ($cfg['turnstile']['check_action'] ?? true) !== false;
        if ($checkAction && $expectedAction !== '' && ($data['action'] ?? '') !== $expectedAction) {
            pedia_log('auth', 'Turnstile: nesúhlasí action (' . (string) ($data['action'] ?? '') . ')');
            return false;
        }

        $allowed = array_filter(array_map('strval', (array) ($cfg['turnstile']['hostnames'] ?? [])));
        if ($allowed !== []) {
            $host = (string) ($data['hostname'] ?? '');
            if (!in_array($host, $allowed, true)) {
                pedia_log('auth', "Turnstile: neočakávaná doména ($host)");
                return false;
            }
        }

        return true;
    }

    /** POST cez cURL, s núdzovým riešením cez stream, ak cURL nie je. */
    private static function post(string $url, string $payload): ?string
    {
        if (function_exists('curl_init')) {
            $ch = curl_init($url);
            curl_setopt_array($ch, [
                CURLOPT_POST           => true,
                CURLOPT_POSTFIELDS     => $payload,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_TIMEOUT        => 8,
                CURLOPT_CONNECTTIMEOUT => 5,
                CURLOPT_SSL_VERIFYPEER => true,
                CURLOPT_SSL_VERIFYHOST => 2,
            ]);
            $res = curl_exec($ch);
            $err = curl_errno($ch);
            // curl_close() sa od PHP 8.0 nerobí nič a v 8.5 už hlási zastaranosť —
            // spojenie sa zavrie samo, keď premenná zanikne.
            unset($ch);
            return ($err === 0 && is_string($res)) ? $res : null;
        }

        $ctx = stream_context_create([
            'http' => [
                'method'  => 'POST',
                'header'  => "Content-Type: application/x-www-form-urlencoded\r\n",
                'content' => $payload,
                'timeout' => 8,
            ],
            'ssl' => ['verify_peer' => true, 'verify_peer_name' => true],
        ]);
        $res = @file_get_contents($url, false, $ctx);
        return is_string($res) ? $res : null;
    }
}
