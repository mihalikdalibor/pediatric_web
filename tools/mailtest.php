<?php
declare(strict_types=1);

/**
 * Skúška SMTP prihlásenia.
 *
 *     npm run mailtest
 *
 * Pripojí sa na server, nadviaže šifrovanie a prihlási sa — a potom sa
 * slušne rozlúči. ZÁMERNE NEODOSIELA ŽIADNU SPRÁVU, takže sa ním dá
 * overiť správnosť údajov bez toho, aby komukoľvek prišiel e-mail.
 */

$root = dirname(__DIR__);
$cfg = null;
foreach ([$root . '/server-data/config.php', $root . '/.local-server/pedia-data/config.php'] as $p) {
    if (is_file($p)) { $cfg = require $p; break; }
}
if (!is_array($cfg)) {
    fwrite(STDERR, "Nenašiel som konfiguráciu (server-data/config.php).\n");
    exit(1);
}

/** Vyskúša jedno spojenie a vráti, ako dopadlo. */
function try_smtp(array $s): array
{
    $log = [];
    $host = (string) ($s['host'] ?? '');
    $port = (int) ($s['port'] ?? 587);
    $secure = (string) ($s['secure'] ?? 'tls');

    if ($host === '') return ['ok' => false, 'why' => 'nie je vyplnený server', 'log' => $log];

    $prefix = $secure === 'ssl' ? 'ssl://' : '';
    $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true]]);
    $errno = 0; $errstr = '';
    $fh = @stream_socket_client("{$prefix}{$host}:{$port}", $errno, $errstr, 12, STREAM_CLIENT_CONNECT, $ctx);
    if ($fh === false) return ['ok' => false, 'why' => "spojenie zlyhalo ($errno $errstr)", 'log' => $log];
    stream_set_timeout($fh, 12);

    $read = function () use ($fh, &$log): string {
        $out = '';
        while (($line = fgets($fh, 1024)) !== false) {
            $out .= $line;
            if (strlen($line) >= 4 && $line[3] === ' ') break;
        }
        $log[] = '< ' . trim($out);
        return $out;
    };
    $send = function (string $cmd, bool $secret = false) use ($fh, &$log): void {
        $log[] = '> ' . ($secret ? '[skryté]' : $cmd);
        fwrite($fh, $cmd . "\r\n");
    };

    $code = fn (string $r): int => (int) substr(trim($r), 0, 3);

    if ($code($read()) !== 220) return ['ok' => false, 'why' => 'server nepozdravil', 'log' => $log];

    $send('EHLO localhost');
    if ($code($read()) !== 250) return ['ok' => false, 'why' => 'EHLO odmietnuté', 'log' => $log];

    if ($secure === 'tls') {
        $send('STARTTLS');
        if ($code($read()) !== 220) return ['ok' => false, 'why' => 'STARTTLS odmietnuté', 'log' => $log];
        if (@stream_socket_enable_crypto($fh, true, STREAM_CRYPTO_METHOD_TLS_CLIENT) !== true) {
            return ['ok' => false, 'why' => 'šifrovanie sa nepodarilo nadviazať', 'log' => $log];
        }
        $send('EHLO localhost');
        if ($code($read()) !== 250) return ['ok' => false, 'why' => 'EHLO po STARTTLS odmietnuté', 'log' => $log];
    }

    $send('AUTH LOGIN');
    if ($code($read()) !== 334) return ['ok' => false, 'why' => 'server neponúka AUTH LOGIN', 'log' => $log];
    $send(base64_encode((string) $s['username']), true);
    if ($code($read()) !== 334) return ['ok' => false, 'why' => 'meno odmietnuté', 'log' => $log];
    $send(base64_encode((string) $s['password']), true);
    if ($code($read()) !== 235) return ['ok' => false, 'why' => 'PRIHLÁSENIE ODMIETNUTÉ — skontrolujte heslo', 'log' => $log];

    $send('QUIT');
    $read();
    fclose($fh);
    return ['ok' => true, 'why' => 'prihlásenie prebehlo', 'log' => $log];
}

$accounts = [
    // Menovky berieme z konfigurácie, nie natvrdo — inak by po zmene
    // schránky výpis tvrdil niečo iné, než čo sa naozaj skúšalo.
    'schránka pre správy'    => $cfg['smtp'] ?? [],
    'schránka pre potvrdenia' => $cfg['smtp_noreply'] ?? [],
];

echo "\nSkúška SMTP — žiadny e-mail sa neodosiela\n";
echo str_repeat('═', 60), "\n";

$allOk = true;
foreach ($accounts as $label => $s) {
    printf("\n%s\n  %s:%s (%s), účet %s\n",
        $label,
        (string) ($s['host'] ?? '—'),
        (string) ($s['port'] ?? '—'),
        (string) ($s['secure'] ?? '—'),
        (string) ($s['username'] ?? '—'));

    $r = try_smtp($s);
    $allOk = $allOk && $r['ok'];
    echo '  ', $r['ok'] ? '✓ ' : '✗ ', $r['why'], "\n";
    if (!$r['ok']) {
        foreach (array_slice($r['log'], -4) as $l) echo '      ', $l, "\n";
    }
}

echo "\n", str_repeat('═', 60), "\n";
echo $allOk
    ? "Obe schránky sú v poriadku.\n\n"
    : "Niektorá schránka nefunguje — pozrite hlášku vyššie.\nAk port 465/ssl zlyhá, skúste 587 a 'secure' => 'tls'.\n\n";

exit($allOk ? 0 : 1);
