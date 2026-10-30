<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

/**
 * Publikovanie obsahu.
 *
 * Zapíše nový content.json do koreňa webu a zároveň odloží zálohu.
 * Zápis je atomický, takže návštevník nikdy nedostane polovičný súbor.
 */

$cfg = pedia_config();
$target = rtrim((string) $cfg['site_root'], '/') . '/content.json';

/** Odtlačok aktuálne publikovaného obsahu — na rozpoznanie cudzej zmeny. */
function publish_revision(string $target): string
{
    if (!is_file($target)) {
        return 'none';
    }
    return substr(hash_file('sha256', $target) ?: '', 0, 16);
}

// Aktuálna revízia — CMS si ju vypýta pri otvorení, aby vedela, z čoho vychádza.
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
    Auth::requireUser();
    pedia_ok([
        'revision'    => publish_revision($target),
        'publishedAt' => is_file($target) ? date('c', (int) filemtime($target)) : null,
        // Skutočný stav clony na serveri, nie to, čo si myslí prehliadač.
        'maintenance' => ['guarded' => is_file(pedia_udrzba_subor())],
    ]);
}

pedia_require_method('POST');
$me = Auth::requireUser();
Auth::requireCsrf();

$in = pedia_input();
$content = $in['content'] ?? null;

/*
 * Dvaja ľudia s prístupom znamenajú, že si vedia navzájom prepísať prácu.
 * CMS pošle revíziu, z ktorej vychádzala; ak sa medzitým zmenila, radšej
 * odmietneme a necháme rozhodnúť človeka, než ticho zahodiť cudzie zmeny.
 */
$base = pedia_str($in, 'baseRevision', 32);
$currentRev = publish_revision($target);
if ($base !== '' && $base !== $currentRev && empty($in['force'])) {
    pedia_fail(
        'Medzitým publikoval zmeny niekto iný. Načítajte si najnovšiu verziu, '
        . 'alebo publikovanie potvrďte znova a prepíšete ju.',
        409,
        'conflict',
        ['currentRevision' => $currentRev]
    );
}

if (!is_array($content)) {
    pedia_fail('Chýba obsah na publikovanie.', 422, 'no_content');
}

// Hrubá kontrola tvaru — nechceme si prepísať web čímkoľvek, čo príde.
$required = ['clinic', 'hero', 'hours'];
foreach ($required as $key) {
    if (!isset($content[$key]) || !is_array($content[$key])) {
        // Zátvorky okolo premennej sú nutné: bez nich by PHP pohltilo do názvu
        // premennej aj zatváraciu úvodzovku „ “ (je to viacbajtový znak).
        pedia_fail("Obsah nemá očakávanú štruktúru (chýba „{$key}“).", 422, 'bad_shape');
    }
}

$json = json_encode($content, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
if ($json === false) {
    pedia_fail('Obsah sa nepodarilo zakódovať.', 422, 'encode');
}



// ── Záloha PRED prepísaním ───────────────────────────────────────────────
$backupDir = pedia_dir('backups');
$indexFile = $backupDir . '/index.php';
$index = pedia_read_data($indexFile, ['items' => []]);
$items = is_array($index['items'] ?? null) ? $index['items'] : [];

$stamp = date('Y-m-d_His');
$name = $stamp . '_' . bin2hex(random_bytes(3)) . '.php';

// Zálohujeme to, čo ide von — teda novú verziu. Vždy tak vieme obnoviť
// ktorékoľvek publikované znenie vrátane toho súčasného.
if (!pedia_write_atomic($backupDir . '/' . $name, PEDIA_GUARD . $json)) {
    pedia_fail('Zálohu sa nepodarilo uložiť, publikovanie zrušené.', 500, 'backup_failed');
}

array_unshift($items, [
    'file'    => $name,
    'created' => date('c'),
    'author'  => $me,
    'size'    => strlen($json),
    'note'    => pedia_str($in, 'note', 120),
]);

// ── Držíme len posledných N; najstaršia sa zmaže ─────────────────────────
$keep = max(1, (int) $cfg['backups_keep']);
$dropped = array_slice($items, $keep);
$items = array_slice($items, 0, $keep);
foreach ($dropped as $old) {
    if (!empty($old['file'])) {
        @unlink($backupDir . '/' . basename((string) $old['file']));
    }
}
pedia_write_data($indexFile, ['items' => $items]);

// ── Publikovanie ─────────────────────────────────────────────────────────
if (!pedia_write_atomic($target, $json)) {
    pedia_fail(
        'Obsah sa nepodarilo zapísať. Skontrolujte práva na zápis do koreňa webu.',
        500,
        'write_failed'
    );
}

/*
 * Značka údržby sa prepína AŽ TERAZ, po úspešnom zápise obsahu.
 *
 * Keby sa prepla skôr a zápis obsahu potom zlyhal, návštevníci by videli oznam
 * o údržbe, hoci publikovanie skončilo chybou — alebo naopak by web ostal
 * odomknutý s obsahom, ktorý tam ešte nemá byť.
 */
$udrzbaZapnuta = !empty($content['maintenance']['active']);
$znacka = pedia_sync_udrzba($content);

pedia_log('publish', "publikoval $me (" . strlen($json) . ' B, záloha ' . $name . ')'
    . ($udrzbaZapnuta ? ' — režim údržby ZAPNUTÝ' : ''));

pedia_ok([
    'publishedAt' => date('c'),
    'backup'      => $name,
    'kept'        => count($items),
    'removed'     => count($dropped),
    // Frontend musí vedieť, či serverová clona naozaj sadla. Keby sa značka
    // nedala zapísať, oznam by chytila až aplikácia v prehliadači a web by
    // na okamih preblikol — presne to, čomu sa celý tento mechanizmus vyhýba.
    'maintenance' => ['active' => $udrzbaZapnuta, 'guarded' => $znacka],
]);
