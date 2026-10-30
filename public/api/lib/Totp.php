<?php
declare(strict_types=1);

/**
 * Dvojfázové overenie kódom z aplikácie (TOTP, RFC 6238).
 *
 * Kompatibilné s Google Authenticator, Microsoft Authenticator, 1Password,
 * Aegis a spol. — 6 číslic, 30-sekundové okno, HMAC-SHA1.
 */
final class Totp
{
    private const PERIOD = 30;
    private const DIGITS = 6;
    /** Koľko okien dozadu/dopredu tolerujeme (nepresné hodiny v telefóne). */
    private const WINDOW = 1;

    /** Nový náhodný tajný kľúč v Base32 (160 bitov). */
    public static function secret(): string
    {
        return self::base32encode(random_bytes(20));
    }

    /** Adresa pre QR kód / priame pridanie do aplikácie. */
    public static function uri(string $secret, string $account, string $issuer): string
    {
        return 'otpauth://totp/' . rawurlencode($issuer) . ':' . rawurlencode($account)
            . '?secret=' . $secret
            . '&issuer=' . rawurlencode($issuer)
            . '&algorithm=SHA1&digits=' . self::DIGITS . '&period=' . self::PERIOD;
    }

    /** Kód pre konkrétne časové okno. */
    public static function at(string $secret, int $counter): string
    {
        $key = self::base32decode($secret);
        if ($key === '') {
            return '';
        }
        $bin = pack('N*', 0, $counter);              // 64-bit big-endian
        $hash = hash_hmac('sha1', $bin, $key, true);
        $offset = ord($hash[19]) & 0x0F;
        $part = substr($hash, $offset, 4);
        $value = unpack('N', $part)[1] & 0x7FFFFFFF;
        return str_pad((string) ($value % (10 ** self::DIGITS)), self::DIGITS, '0', STR_PAD_LEFT);
    }

    /** Overí kód proti aktuálnemu času s malou toleranciou. */
    public static function verify(string $secret, string $code): bool
    {
        $code = preg_replace('/\D/', '', $code) ?? '';
        if (strlen($code) !== self::DIGITS) {
            return false;
        }
        $counter = intdiv(time(), self::PERIOD);
        for ($i = -self::WINDOW; $i <= self::WINDOW; $i++) {
            // hash_equals — porovnanie odolné voči meraniu času.
            if (hash_equals(self::at($secret, $counter + $i), $code)) {
                return true;
            }
        }
        return false;
    }

    // ── Base32 (RFC 4648, bez výplne) ────────────────────────────────────
    private const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

    private static function base32encode(string $bytes): string
    {
        $bits = '';
        foreach (str_split($bytes) as $b) {
            $bits .= str_pad(decbin(ord($b)), 8, '0', STR_PAD_LEFT);
        }
        $out = '';
        foreach (str_split($bits, 5) as $chunk) {
            $out .= self::ALPHABET[bindec(str_pad($chunk, 5, '0', STR_PAD_RIGHT))];
        }
        return $out;
    }

    private static function base32decode(string $s): string
    {
        $s = strtoupper(preg_replace('/[^A-Z2-7]/i', '', $s) ?? '');
        if ($s === '') {
            return '';
        }
        $bits = '';
        foreach (str_split($s) as $c) {
            $pos = strpos(self::ALPHABET, $c);
            if ($pos === false) {
                return '';
            }
            $bits .= str_pad(decbin($pos), 5, '0', STR_PAD_LEFT);
        }
        $out = '';
        foreach (str_split($bits, 8) as $byte) {
            if (strlen($byte) === 8) {
                $out .= chr(bindec($byte));
            }
        }
        return $out;
    }
}
