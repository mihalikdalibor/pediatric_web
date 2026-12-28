<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

/**
 * Obrázky nahrané cez administráciu — fotky členov tímu a galéria.
 *
 *   POST (multipart, pole „file“)      nahrá obrázok, vráti jeho adresu
 *   POST {action:"delete", file:"…"}   zmaže obrázok
 *   GET                                vypíše, čo je nahrané
 *
 * Súbory idú do `media/` v koreni webu — na rozdiel od `pedia-data/` musia
 * byť verejne dostupné, veď ich zobrazuje stránka. O to prísnejšie sa
 * kontroluje, čo sa dnu pustí:
 *
 *   • typ sa neurčuje podľa prípony ani podľa toho, čo tvrdí prehliadač,
 *     ale podľa skutočného obsahu (`getimagesize`) — inak by sa dal pod
 *     názvom „fotka.jpg“ prepašovať skript,
 *   • názov súboru zahodíme a vyrobíme vlastný, takže sa nedá siahnuť
 *     mimo priečinka ani prepísať cudzí súbor,
 *   • prípona vzniká z rozpoznaného typu, nikdy nie zo vstupu.
 */

const MEDIA_MAX_BYTES = 6 * 1024 * 1024;   // 6 MB
const MEDIA_MAX_STRANA = 2400;             // px — väčšie zmenšíme

/** Povolené typy: rozpoznaný typ → prípona. */
const MEDIA_TYPY = [
    IMAGETYPE_JPEG => 'jpg',
    IMAGETYPE_PNG  => 'png',
    IMAGETYPE_WEBP => 'webp',
    IMAGETYPE_GIF  => 'gif',
];

$cfg = pedia_config();
$mediaDir = rtrim((string) $cfg['site_root'], '/') . '/media';
$me = Auth::requireUser();

/** Zoznam nahratých obrázkov, najnovšie hore. */
function media_zoznam(string $dir): array
{
    if (!is_dir($dir)) {
        return [];
    }
    $out = [];
    foreach (glob($dir . '/*') ?: [] as $p) {
        if (!is_file($p)) {
            continue;
        }
        $out[] = [
            'file'    => basename($p),
            'url'     => '/media/' . rawurlencode(basename($p)),
            'size'    => filesize($p) ?: 0,
            'created' => date('c', (int) filemtime($p)),
        ];
    }
    usort($out, static fn ($a, $b) => strcmp($b['created'], $a['created']));
    return $out;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
    pedia_ok(['items' => media_zoznam($mediaDir)]);
}

pedia_require_method('POST');
Auth::requireCsrf();

// ── Mazanie ──────────────────────────────────────────────────────────────
if (($_POST['action'] ?? '') === 'delete' || (pedia_input()['action'] ?? '') === 'delete') {
    $in = $_POST ?: pedia_input();
    // basename() — bez neho by sa dalo cez „../“ mazať mimo priečinka.
    $file = basename((string) ($in['file'] ?? ''));
    if ($file === '' || !preg_match('/^[0-9a-f]{16}\.(jpg|png|webp|gif)$/', $file)) {
        pedia_fail('Neplatný názov súboru.', 422, 'bad_file');
    }
    $path = $mediaDir . '/' . $file;
    if (is_file($path)) {
        @unlink($path);
        pedia_log('media', "zmazal $me obrázok $file");
    }
    pedia_ok(['items' => media_zoznam($mediaDir)]);
}

// ── Nahratie ─────────────────────────────────────────────────────────────
$f = $_FILES['file'] ?? null;
if (!is_array($f) || ($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    $duvod = match ((int) ($f['error'] ?? UPLOAD_ERR_NO_FILE)) {
        UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'Súbor je príliš veľký.',
        UPLOAD_ERR_NO_FILE => 'Nevybrali ste žiadny súbor.',
        default => 'Nahrávanie zlyhalo.',
    };
    pedia_fail($duvod, 400, 'upload');
}

if (($f['size'] ?? 0) > MEDIA_MAX_BYTES) {
    pedia_fail('Obrázok môže mať najviac 6 MB.', 413, 'too_large');
}
if (!is_uploaded_file($f['tmp_name'])) {
    pedia_fail('Neplatné nahrávanie.', 400, 'upload');
}

// Typ určujeme z OBSAHU, nie z prípony ani z hlavičky od prehliadača.
$info = @getimagesize($f['tmp_name']);
if (!is_array($info) || !isset(MEDIA_TYPY[$info[2]])) {
    pedia_fail('Túto fotku nevieme otvoriť. Uložte ju ako JPG a skúste to znova.', 415, 'bad_type');
}
$pripona = MEDIA_TYPY[$info[2]];
[$sirka, $vyska] = $info;

if (!is_dir($mediaDir) && !@mkdir($mediaDir, 0755, true) && !is_dir($mediaDir)) {
    pedia_fail('Priečinok pre obrázky sa nedá vytvoriť.', 500, 'fs');
}

$nazov = bin2hex(random_bytes(8)) . '.' . $pripona;
$ciel = $mediaDir . '/' . $nazov;

/*
 * Veľké fotky z mobilu majú kľudne 4000 px a niekoľko MB. Zmenšíme ich —
 * stránka väčšie nepotrebuje a návštevníkom by sa sťahovali zbytočne dlho.
 * Ak knižnica GD na hostingu nie je, uložíme obrázok tak, ako prišiel.
 */
$zmensene = false;
if (function_exists('imagecreatetruecolor') && max($sirka, $vyska) > MEDIA_MAX_STRANA && $pripona !== 'gif') {
    $pomer = MEDIA_MAX_STRANA / max($sirka, $vyska);
    $ns = (int) round($sirka * $pomer);
    $nv = (int) round($vyska * $pomer);

    $zdroj = match ($pripona) {
        'jpg'  => @imagecreatefromjpeg($f['tmp_name']),
        'png'  => @imagecreatefrompng($f['tmp_name']),
        'webp' => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($f['tmp_name']) : false,
        default => false,
    };

    if ($zdroj !== false) {
        $novy = imagecreatetruecolor($ns, $nv);
        // Priehľadnosť sa musí zachovať, inak by PNG dostalo čierne pozadie.
        if ($pripona === 'png' || $pripona === 'webp') {
            imagealphablending($novy, false);
            imagesavealpha($novy, true);
        }
        imagecopyresampled($novy, $zdroj, 0, 0, 0, 0, $ns, $nv, $sirka, $vyska);
        $zmensene = match ($pripona) {
            'jpg'  => imagejpeg($novy, $ciel, 86),
            'png'  => imagepng($novy, $ciel, 6),
            'webp' => function_exists('imagewebp') ? imagewebp($novy, $ciel, 86) : false,
            default => false,
        };
        imagedestroy($novy);
        imagedestroy($zdroj);
    }
}

if (!$zmensene && !@move_uploaded_file($f['tmp_name'], $ciel)) {
    pedia_fail('Obrázok sa nepodarilo uložiť — skontrolujte práva na zápis.', 500, 'write_failed');
}
@chmod($ciel, 0644);

$konecne = @getimagesize($ciel) ?: [$sirka, $vyska];
pedia_log('media', "nahral $me obrázok $nazov");

pedia_ok([
    'file'   => $nazov,
    'url'    => '/media/' . $nazov,
    'width'  => $konecne[0],
    'height' => $konecne[1],
    'size'   => filesize($ciel) ?: 0,
]);
