<?php
declare(strict_types=1);

/**
 * Diagnostika nasadenia.
 *
 * Nahraj do koreňa webu a otvor https://mudrmihalikova.sk/diagnostika.php
 * Povie, či je `.htaccess` na mieste a či ho server vôbec číta — to sú dve
 * najčastejšie príčiny toho, že podstránky po obnovení (F5) hádžu 404.
 *
 * PO VYRIEŠENÍ TENTO SÚBOR ZMAŽ. Neprezrádza heslá ani kľúče, ale nie je
 * dôvod nechávať na webe niečo, čo popisuje server.
 */

header('Content-Type: text/html; charset=utf-8');

$root = $_SERVER['DOCUMENT_ROOT'] ?? __DIR__;
$htaccess = rtrim($root, '/') . '/.htaccess';

/** Je modul k dispozícii? Zisťujeme opatrne — funkcia nemusí existovať. */
function modul(string $meno): ?bool
{
    if (function_exists('apache_get_modules')) {
        return in_array($meno, apache_get_modules(), true);
    }
    return null; // nevieme zistiť (PHP beží ako FPM/CGI)
}

/**
 * Číta server .htaccess?
 *
 * Súbor nastavuje premennú PEDIA_HTACCESS. Ak ju tu vidíme, znamená to,
 * že server súbor naozaj spracoval — a teda že problém je inde.
 */
$citaSa = ($_SERVER['PEDIA_HTACCESS'] ?? getenv('PEDIA_HTACCESS') ?: null) !== null;

$r = [];
$r[] = ['Server', $_SERVER['SERVER_SOFTWARE'] ?? 'neznámy', null];
$r[] = ['PHP', PHP_VERSION, version_compare(PHP_VERSION, '8.0', '>=')];
$r[] = ['Koreň webu', $root, is_dir($root)];
$r[] = ['Súbor .htaccess', is_file($htaccess) ? 'je tam (' . filesize($htaccess) . ' B)' : 'CHÝBA', is_file($htaccess)];
$r[] = ['Server ho číta', $citaSa ? 'áno' : 'NIE (alebo chýba mod_env)', $citaSa];

$rew = modul('mod_rewrite');
$r[] = ['mod_rewrite', $rew === null ? 'nedá sa zistiť (PHP nebeží ako modul Apache)' : ($rew ? 'zapnutý' : 'CHÝBA'), $rew];

$r[] = ['index.html', is_file(rtrim($root, '/') . '/index.html') ? 'je tam' : 'CHÝBA', is_file(rtrim($root, '/') . '/index.html')];
$r[] = ['Priečinok api/', is_dir(rtrim($root, '/') . '/api') ? 'je tam' : 'CHÝBA', is_dir(rtrim($root, '/') . '/api')];

$data = rtrim($root, '/') . '/pedia-data';
$r[] = ['Priečinok pedia-data/', is_dir($data) ? 'je tam' : 'CHÝBA', is_dir($data)];
$r[] = ['  ├ config.php', is_file($data . '/config.php') ? 'je tam' : 'CHÝBA', is_file($data . '/config.php')];
$r[] = ['  ├ users.php', is_file($data . '/users.php') ? 'je tam' : 'CHÝBA', is_file($data . '/users.php')];
$r[] = ['  ├ .htaccess', is_file($data . '/.htaccess') ? 'je tam' : 'CHÝBA', is_file($data . '/.htaccess')];
$r[] = ['  └ dá sa zapisovať', is_writable($data) ? 'áno' : 'NIE — publikovanie zlyhá', is_writable($data)];
$r[] = ['Koreň sa dá zapisovať', is_writable($root) ? 'áno' : 'NIE — content.json nevznikne', is_writable($root)];
$r[] = ['content.json', is_file(rtrim($root, '/') . '/content.json') ? 'je tam' : 'zatiaľ nie (vznikne prvým publikovaním)', null];

/*
 * Režim údržby.
 *
 * `udrzba.php` musí byť nahratý, inak by `.htaccess` pri zapnutom režime
 * posielal návštevníkov na neexistujúcu adresu a web by hodil 404 namiesto
 * oznamu. Preto sa kontroluje aj vtedy, keď je režim vypnutý.
 */
$udrzbaStranka = is_file(rtrim($root, '/') . '/udrzba.php');
$udrzbaObrazok = is_file(rtrim($root, '/') . '/udrzba.svg');
$udrzbaZnacka  = is_file(rtrim($root, '/') . '/rezim-udrzby.php');
$r[] = ['udrzba.php', $udrzbaStranka ? 'je tam' : 'CHÝBA — pri zapnutej údržbe by web hodil 404', $udrzbaStranka];
$r[] = ['udrzba.svg', $udrzbaObrazok ? 'je tam' : 'CHÝBA — oznam bude bez ilustrácie', $udrzbaObrazok];
$r[] = ['Režim údržby', $udrzbaZnacka ? 'ZAPNUTÝ — návštevníci vidia oznam' : 'vypnutý', null];

?><!doctype html>
<html lang="sk"><head><meta charset="utf-8"><title>Diagnostika nasadenia</title>
<style>
 body{font:15px/1.6 system-ui,sans-serif;max-width:820px;margin:40px auto;padding:0 20px;color:#1e2a0f}
 h1{font-size:22px;margin-bottom:4px} .sub{color:#6b7a55;margin-bottom:26px}
 table{border-collapse:collapse;width:100%;margin-bottom:28px}
 td{padding:9px 12px;border-bottom:1px solid #e2efc4;vertical-align:top}
 td:first-child{width:210px;color:#516233}
 .ok{color:#2f7d16;font-weight:700} .zle{color:#c62828;font-weight:700} .neut{color:#6b7a55}
 .box{background:#f4fce2;border:1px solid #d5e9a8;border-radius:12px;padding:16px 20px;margin-bottom:18px}
 .box.zla{background:#fef2f2;border-color:#fca5a5}
 code{background:#eef6da;padding:2px 6px;border-radius:5px;font-size:13.5px}
 ol{padding-left:20px} li{margin-bottom:7px}
</style></head><body>
<h1>Diagnostika nasadenia</h1>
<p class="sub">Detská ambulancia · <?= date('d.m.Y H:i') ?></p>

<table>
<?php foreach ($r as [$k, $v, $ok]): ?>
  <tr><td><?= htmlspecialchars($k) ?></td>
      <td class="<?= $ok === null ? 'neut' : ($ok ? 'ok' : 'zle') ?>"><?= htmlspecialchars($v) ?></td></tr>
<?php endforeach; ?>
</table>

<?php if (!is_file($htaccess)): ?>
  <div class="box zla">
    <strong>Toto je príčina.</strong> Súbor <code>.htaccess</code> nie je v koreni webu.
    Začína bodkou, takže ho FTP klienti štandardne nezobrazujú ani neprenášajú.
    <ol>
      <li>FileZilla → <em>Server</em> → <em>Vynútiť zobrazenie skrytých súborov</em></li>
      <li>Nahraj <code>.htaccess</code> z balíka do <code>/web</code></li>
      <li>Rovnako aj <code>/web/pedia-data/.htaccess</code></li>
    </ol>
  </div>
<?php elseif (!$citaSa): ?>
  <div class="box zla">
    <strong>Súbor tam je, ale server ho zrejme nespracúva.</strong>
    Buď má hosting vypnuté <code>AllowOverride</code>, alebo chýba
    <code>mod_env</code> (vtedy je tento riadok planý poplach a chyba je inde).
    Napíš na podporu Websupportu, že potrebuješ <code>.htaccess</code>
    s <code>mod_rewrite</code> pre jednostránkovú aplikáciu.
  </div>
<?php else: ?>
  <div class="box">
    <strong>Základ je v poriadku.</strong> Otvor <code>/cennik</code> a stlač F5.
    Ak sa stránka načíta, hotovo — a tento súbor môžeš zmazať.
  </div>
<?php endif; ?>

<div class="box">
  <strong>Po vyriešení tento súbor zmaž.</strong>
  Heslá ani kľúče neprezrádza, ale popisuje server a na webe nemá čo robiť.
</div>
</body></html>
