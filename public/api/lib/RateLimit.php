<?php
declare(strict_types=1);

/**
 * Jednoduché počítadlá pokusov nad súbormi — bez databázy.
 *
 * Každý „kľúč“ (napr. login:1.2.3.4) má vlastný súbor s počtom pokusov,
 * začiatkom okna a časom, dokedy je zamknutý. Zámok súboru zabráni tomu,
 * aby súbežné požiadavky navzájom prepísali počítadlo — inak by sa dal
 * limit obísť poslaním pokusov naraz.
 */
final class RateLimit
{
    private string $file;

    public function __construct(string $key)
    {
        // Kľúč ide do názvu súboru, takže z neho zostane len bezpečný odtlačok.
        $safe = substr(hash('sha256', $key), 0, 32);
        $this->file = pedia_dir('limits') . '/' . $safe . '.php';
    }

    /**
     * Zaznamená pokus a vráti stav.
     *
     * @return array{allowed:bool,remaining:int,retryAfter:int}
     */
    public function hit(int $max, int $window, int $lockout): array
    {
        $now = time();
        $fh = @fopen($this->file, 'c+');
        if ($fh === false) {
            // Ak sa nedá zapisovať, radšej pustíme ďalej než zablokovať web.
            return ['allowed' => true, 'remaining' => $max, 'retryAfter' => 0];
        }
        @flock($fh, LOCK_EX);

        $raw = stream_get_contents($fh);
        $state = is_string($raw) && $raw !== '' ? json_decode($raw, true) : null;
        if (!is_array($state)) {
            $state = ['count' => 0, 'start' => $now, 'until' => 0];
        }

        // Ešte trvá zámok?
        if (($state['until'] ?? 0) > $now) {
            $retry = (int) $state['until'] - $now;
            @flock($fh, LOCK_UN);
            fclose($fh);
            return ['allowed' => false, 'remaining' => 0, 'retryAfter' => $retry];
        }

        // Okno vypršalo → počítame odznova.
        if ($now - (int) ($state['start'] ?? 0) > $window) {
            $state = ['count' => 0, 'start' => $now, 'until' => 0];
        }

        $state['count'] = (int) $state['count'] + 1;
        $allowed = $state['count'] <= $max;
        if (!$allowed) {
            $state['until'] = $now + $lockout;
            $state['count'] = 0;
            $state['start'] = $now;
        }

        ftruncate($fh, 0);
        rewind($fh);
        // Ochranný riadok — súbor leží vo web roote, pozri PEDIA_GUARD.
        fwrite($fh, PEDIA_GUARD . (json_encode($state) ?: '{}'));
        fflush($fh);
        @flock($fh, LOCK_UN);
        fclose($fh);

        return [
            'allowed'    => $allowed,
            'remaining'  => max(0, $max - (int) $state['count']),
            'retryAfter' => $allowed ? 0 : $lockout,
        ];
    }

    /** Vynuluje počítadlo — voláme po úspešnom prihlásení. */
    public function clear(): void
    {
        @unlink($this->file);
    }

    /** Koľko sekúnd ešte trvá zámok (0 = žiadny). */
    public function lockedFor(): int
    {
        $state = pedia_read_data($this->file);
        $until = (int) ($state['until'] ?? 0);
        return $until > time() ? $until - time() : 0;
    }

    /** Občasné upratanie starých súborov, nech priečinok nerastie donekonečna. */
    public static function sweep(int $olderThan = 86400): void
    {
        if (random_int(1, 50) !== 1) {
            return;
        }
        $dir = pedia_dir('limits');
        foreach (glob($dir . '/*.php') ?: [] as $f) {
            if (@filemtime($f) < time() - $olderThan) {
                @unlink($f);
            }
        }
    }
}
