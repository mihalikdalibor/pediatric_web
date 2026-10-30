<?php
declare(strict_types=1);

/**
 * Režim údržby — rozhoduje SERVER, nie prehliadač.
 *
 * Predtým o režime rozhodovala až aplikácia v prehliadači: stiahol sa web,
 * stiahol sa content.json a až potom sa stránka prepla na oznam. Návštevník
 * teda chvíľu videl bežný web — presne to, čo sa pri údržbe stať nesmie.
 *
 * Teraz je to takto:
 *   1. Publikovaním so zapnutou údržbou vznikne v koreni webu súbor
 *      `rezim-udrzby.php` (značka, nie stránka).
 *   2. `.htaccess` pri jeho existencii pošle KAŽDÚ požiadavku na stránku sem,
 *      ešte pred akýmkoľvek prepisom na index.html.
 *   3. Tento súbor rozhodne, čo vráti — a rozhodne to na prvý bajt.
 *
 * Kto uvidí web normálne:
 *   • prihlásený správca (aby si mohol novú verziu prezrieť skôr než rodičia),
 *   • ktokoľvek na adrese /admin (inak by sa režim nedal vypnúť).
 *
 * Aplikácia v prehliadači si režim kontroluje aj naďalej. Je to druhá vrstva
 * pre prípad, že by hosting `.htaccess` ignoroval.
 */

@ini_set('display_errors', '0');

$koren = __DIR__;
$index = $koren . '/index.html';

/** Pošle skutočný web a skončí. */
function pedia_posli_web(string $index): void
{
    if (!is_file($index)) {
        http_response_code(500);
        exit('Chýba index.html.');
    }
    header('Content-Type: text/html; charset=utf-8');
    // Nikdy nekešovať: podľa prihlásenia sa vracia raz web, raz oznam.
    header('Cache-Control: no-store, must-revalidate');
    readfile($index);
    exit;
}

/*
 * Konfigurácia sa načítava len kvôli koreňu webu a reláciám. Keby chýbala,
 * nemá zmysel padnúť — údržba je stav, v ktorom sa aj tak niečo opravuje.
 * Pokračujeme s priečinkom tohto súboru, ktorý je koreňom webu.
 */
$bootstrap = __DIR__ . '/api/bootstrap.php';
$maConfig = false;
if (is_file($bootstrap)) {
    require_once $bootstrap;
    if (pedia_find_config() !== null) {
        $cfg = pedia_config();
        $maConfig = true;
        $r = rtrim((string) $cfg['site_root'], '/');
        if ($r !== '' && is_dir($r)) {
            $koren = $r;
            $index = $koren . '/index.html';
        }
    }
}

// Bez značky sa nič nedeje — režim je vypnutý.
if (!is_file($koren . '/rezim-udrzby.php')) {
    pedia_posli_web($index);
}

$cesta = (string) (parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?: '/');

// Administrácia musí byť dostupná vždy, aj neprihlásenému — inak by sa
// zapnutý režim nedal vypnúť.
if ($cesta === '/admin' || str_starts_with($cesta, '/admin/')) {
    pedia_posli_web($index);
}

/*
 * Prihlásený správca vidí web normálne.
 *
 * `currentUser()` zámerne nezakladá reláciu, keď prehliadač nemá cookie —
 * inak by sme počas údržby vyrobili reláciu každému návštevníkovi.
 */
if ($maConfig && class_exists('Auth') && Auth::currentUser() !== null) {
    pedia_posli_web($index);
}

// ── Oznam pre návštevníka ────────────────────────────────────────────────

$obsah = [];
$json = $koren . '/content.json';
if (is_file($json)) {
    $raw = @file_get_contents($json);
    if ($raw !== false) {
        $dek = json_decode($raw, true);
        if (is_array($dek)) {
            $obsah = $dek;
        }
    }
}

/** Bezpečné vytiahnutie textu z obsahu; pri chýbajúcom kľúči vráti náhradu. */
function pedia_text(array $obsah, string $cesta, string $nahrada): string
{
    $uzol = $obsah;
    foreach (explode('.', $cesta) as $kluc) {
        if (!is_array($uzol) || !isset($uzol[$kluc])) {
            return $nahrada;
        }
        $uzol = $uzol[$kluc];
    }
    return is_string($uzol) && $uzol !== '' ? $uzol : $nahrada;
}

function e(string $v): string
{
    return htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

$doktor  = pedia_text($obsah, 'clinic.doctor', 'MUDr. Patrícia Mihalíková');
$podtitul = pedia_text($obsah, 'clinic.tagline', 'Všeobecná ambulancia pre deti a dorast');
$telefon = pedia_text($obsah, 'clinic.phone', '');
$email   = pedia_text($obsah, 'clinic.email', '');
$nadpis  = pedia_text($obsah, 'maintenance.title', 'Pracujeme na stránke');
$text    = pedia_text($obsah, 'maintenance.text',
    'Web je chvíľu mimo prevádzky. Ambulancia funguje bez zmeny — zavolajte nám.');
$sKontaktom = (bool) ($obsah['maintenance']['showContact'] ?? true);

/* Ordinačné hodiny prvého otvoreného dňa — aby rodič videl, že ambulancia ide. */
$hodiny = '';
if ($sKontaktom && isset($obsah['hours']) && is_array($obsah['hours'])) {
    foreach (['pondelok', 'utorok', 'streda', 'stvrtok', 'piatok'] as $den) {
        $d = $obsah['hours'][$den] ?? null;
        if (is_array($d) && !empty($d['open'])) {
            $od = (string) ($d['mFrom'] ?? '');
            $do = (string) ($d['aTo'] ?? '') ?: (string) ($d['mTo'] ?? '');
            if ($od !== '' && $do !== '') {
                $hodiny = "Po–Pia · $od – $do";
            }
            break;
        }
    }
}

/*
 * 503 je tu podstatné: vyhľadávačom hovorí „toto je dočasné, nezahadzuj
 * stránku z indexu“. Obyčajná 200 by ich naučila, že web má tento obsah.
 */
http_response_code(503);
header('Retry-After: 3600');
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store, must-revalidate');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
?>
<!doctype html>
<html lang="sk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title><?= e($nadpis) ?> · <?= e($doktor) ?></title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
/*
  Štýly sú zámerne priamo tu a nie v assets/.
  Táto stránka musí byť hotová na jednu požiadavku; keby si doťahovala
  hárok zo statických súborov, mohol by sa počas nasadzovania meniť
  práve vtedy, keď je oznam potrebný.
*/
@font-face {
  font-family: "Nunito"; font-style: normal; font-weight: 100 900; font-display: swap;
  src: url("/fonts/nunito-latin-ext.woff2") format("woff2");
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF,
    U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020,
    U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
@font-face {
  font-family: "Nunito"; font-style: normal; font-weight: 100 900; font-display: swap;
  src: url("/fonts/nunito-latin.woff2") format("woff2");
}
@font-face {
  font-family: "Inter"; font-style: normal; font-weight: 100 900; font-display: swap;
  src: url("/fonts/inter-latin-ext.woff2") format("woff2");
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF,
    U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020,
    U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
@font-face {
  font-family: "Inter"; font-style: normal; font-weight: 100 900; font-display: swap;
  src: url("/fonts/inter-latin.woff2") format("woff2");
}

* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 3rem 1.25rem;
  font-family: "Inter", ui-sans-serif, system-ui, sans-serif;
  color: #1e2a0f;
  line-height: 1.65;
  background:
    radial-gradient(70rem 40rem at 15% -10%, rgba(163, 219, 46, .18), transparent 60%),
    radial-gradient(55rem 34rem at 90% 10%, rgba(94, 200, 232, .14), transparent 60%),
    #fafaf5;
}

.obal { width: 100%; max-width: 40rem; text-align: center; }

.znacka { display: flex; align-items: center; justify-content: center; gap: .75rem; margin-bottom: 2rem; }
.znak {
  width: 44px; height: 44px; border-radius: 14px; flex-shrink: 0;
  display: grid; place-items: center;
  background: linear-gradient(135deg, #a3db2e 0%, #66c41c 100%);
  box-shadow: 0 6px 18px rgba(102, 196, 28, .4), inset 0 1px 0 rgba(255, 255, 255, .4);
}
.znacka span { text-align: left; line-height: 1.3; }
.znacka b { display: block; font-family: "Nunito", sans-serif; font-weight: 800; font-size: 15px; }
.znacka i { display: block; font-style: normal; font-size: 11px; color: #86946a; font-weight: 500; }

.obrazok {
  border-radius: 32px; overflow: hidden; border: 1px solid #e2efc4; background: #fff;
  box-shadow: 0 6px 30px rgba(30, 42, 15, .08), 0 1px 4px rgba(30, 42, 15, .04);
  margin-bottom: 2rem;
  animation: plavanie 7s ease-in-out infinite;
}
.obrazok img { display: block; width: 100%; height: auto; }
@keyframes plavanie { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }

h1 {
  font-family: "Nunito", sans-serif; font-weight: 900; letter-spacing: -.02em;
  font-size: clamp(1.7rem, 5vw, 2.6rem); line-height: 1.15; margin-bottom: 1rem;
}
.text { color: #516233; font-size: 16px; max-width: 32rem; margin: 0 auto; }

.akcie { margin-top: 2.25rem; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: .75rem; }
.tl {
  display: inline-flex; align-items: center; gap: .5rem;
  border-radius: 999px; padding: .85rem 1.5rem;
  font-size: 14.5px; font-weight: 700; text-decoration: none;
  transition: transform .3s cubic-bezier(.34, 1.56, .64, 1), box-shadow .3s ease;
}
.tl:active { transform: translateY(1px); }
.tl-hlavne {
  color: #fff; background: linear-gradient(135deg, #7bc91e, #66c41c);
  box-shadow: 0 10px 34px rgba(102, 196, 28, .34);
}
.tl-hlavne:hover { transform: translateY(-2px); box-shadow: 0 16px 40px rgba(102, 196, 28, .42); }
.tl-tiche { color: #4f9d14; background: #fff; border: 1px solid #e2efc4; }
.tl-tiche:hover { border-color: #a3db2e; transform: translateY(-2px); }
.hodiny { display: inline-flex; align-items: center; gap: .5rem; font-size: 13.5px; font-weight: 600; color: #86946a; padding: 0 .5rem; }

svg.i { flex-shrink: 0; }

@media (prefers-reduced-motion: reduce) {
  .obrazok { animation: none; }
  .tl { transition: none; }
}
</style>
</head>
<body>
<main class="obal">
  <div class="znacka">
    <span class="znak">
      <svg width="27" height="27" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M16 27C16 27 4 20 4 12.5C4 8.4 7.1 5.5 10.8 5.5C13.2 5.5 15.1 6.8 16 8.7C16.9 6.8 18.8 5.5 21.2 5.5C24.9 5.5 28 8.4 28 12.5C28 20 16 27 16 27Z" fill="#fff" fill-opacity=".96"/>
        <path d="M8 16.5H12L14 12L17.5 21L20 15H24" stroke="#66C41C" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </span>
    <span>
      <b><?= e($doktor) ?></b>
      <i><?= e($podtitul) ?></i>
    </span>
  </div>

  <div class="obrazok">
    <img src="/udrzba.svg" width="520" height="380"
         alt="Ilustrácia medvedíka v bagri — na stránke sa pracuje">
  </div>

  <h1><?= e($nadpis) ?></h1>
  <p class="text"><?= nl2br(e($text)) ?></p>

<?php if ($sKontaktom && ($telefon !== '' || $email !== '')): ?>
  <div class="akcie">
    <?php if ($telefon !== ''): ?>
      <a class="tl tl-hlavne" href="tel:<?= e(preg_replace('/\s+/', '', $telefon) ?? '') ?>">
        <svg class="i" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>
        </svg>
        <?= e($telefon) ?>
      </a>
    <?php endif; ?>
    <?php if ($email !== ''): ?>
      <a class="tl tl-tiche" href="mailto:<?= e($email) ?>">
        <svg class="i" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>
        </svg>
        Napísať e-mail
      </a>
    <?php endif; ?>
    <?php if ($hodiny !== ''): ?>
      <span class="hodiny">
        <svg class="i" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#66C41C" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
        </svg>
        <?= e($hodiny) ?>
      </span>
    <?php endif; ?>
  </div>
<?php endif; ?>
</main>
</body>
</html>
