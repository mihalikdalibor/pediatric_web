<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

/**
 * Zálohy publikovaného obsahu.
 *
 * GET                      — zoznam (najnovšia hore)
 * POST {action:"preview"}  — obsah konkrétnej zálohy (na náhľad v CMS)
 * POST {action:"restore"}  — obnoví zálohu ako živý content.json
 * POST {action:"delete"}   — zmaže konkrétnu zálohu
 *
 * Súbory ležia mimo web rootu, takže sa nedajú stiahnuť priamo z adresy.
 */

$cfg = pedia_config();
$me = Auth::requireUser();

$backupDir = pedia_dir('backups');
$indexFile = $backupDir . '/index.php';

/** Načíta zoznam a odstráni záznamy, ktorých súbor už neexistuje. */
function backups_index(string $backupDir, string $indexFile): array
{
    $index = pedia_read_data($indexFile, ['items' => []]);
    $items = is_array($index['items'] ?? null) ? $index['items'] : [];
    $clean = [];
    foreach ($items as $it) {
        $file = basename((string) ($it['file'] ?? ''));
        if ($file !== '' && is_file($backupDir . '/' . $file)) {
            $clean[] = $it;
        }
    }
    if (count($clean) !== count($items)) {
        pedia_write_data($indexFile, ['items' => $clean]);
    }
    return $clean;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
    pedia_ok([
        'items' => backups_index($backupDir, $indexFile),
        'keep'  => (int) $cfg['backups_keep'],
    ]);
}

pedia_require_method('POST');
Auth::requireCsrf();

$in = pedia_input();
$action = pedia_str($in, 'action', 32);
// basename() — bez neho by sa dalo cez „../“ siahnuť mimo priečinka záloh.
$file = basename(pedia_str($in, 'file', 128));

// `.php` sú nové zálohy (chránené pred stiahnutím), `.json` staršie —
// obe musia ísť obnoviť, inak by po prechode zmizla história.
if ($file === '' || !preg_match('/^[0-9]{4}-[0-9]{2}-[0-9]{2}_[0-9]{6}_[0-9a-f]{6}\.(php|json)$/', $file)) {
    pedia_fail('Neplatný názov zálohy.', 422, 'bad_file');
}
$path = $backupDir . '/' . $file;
if (!is_file($path)) {
    pedia_fail('Záloha sa nenašla.', 404, 'not_found');
}

if ($action === 'preview') {
    pedia_ok(['content' => pedia_read_data($path)]);
}

if ($action === 'restore') {
    $data = pedia_read_data($path);
    if ($data === []) {
        pedia_fail('Záloha je prázdna alebo poškodená.', 422, 'bad_backup');
    }
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    if ($json === false) {
        pedia_fail('Zálohu sa nepodarilo spracovať.', 500, 'encode');
    }

    $target = rtrim((string) $cfg['site_root'], '/') . '/content.json';
    if (!pedia_write_atomic($target, $json)) {
        pedia_fail('Obnovenie zlyhalo — skontrolujte práva na zápis.', 500, 'write_failed');
    }

    // Záloha mohla vzniknúť v čase, keď bola údržba zapnutá alebo vypnutá.
    // Značka musí sadnúť na obnovený stav, inak by sa rozišla s obsahom.
    pedia_sync_udrzba($data);

    pedia_log('publish', "obnovil $me zo zálohy $file");
    pedia_ok([
        'restoredAt'  => date('c'),
        'file'        => $file,
        'maintenance' => ['active' => !empty($data['maintenance']['active'])],
    ]);
}

if ($action === 'delete') {
    @unlink($path);
    $items = array_values(array_filter(
        backups_index($backupDir, $indexFile),
        static fn ($it) => basename((string) ($it['file'] ?? '')) !== $file
    ));
    pedia_write_data($indexFile, ['items' => $items]);
    pedia_log('publish', "zmazal $me zálohu $file");
    pedia_ok(['items' => $items]);
}

pedia_fail('Neznáma akcia.', 400, 'unknown_action');
