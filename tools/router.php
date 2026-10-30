<?php
/**
 * Smerovač pre vstavaný PHP server (`php -S`).
 *
 * Vstavaný server nevie o prepisovaní adries, takže by pri otvorení
 * /cennik vrátil 404. Toto robí to isté, čo .htaccess na hostingu:
 * existujúce súbory (vrátane .php) obslúži sám, všetko ostatné pošle
 * do index.html, kde si adresu prevezme aplikácia.
 */

$root = rtrim($_SERVER['DOCUMENT_ROOT'] ?? __DIR__, '/');
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$file = $root . urldecode($path);

// „return false“ znamená: server, obslúž to sám (statika aj spustenie PHP).
if ($path !== '/' && is_file($file)) {
    return false;
}

$index = $root . '/index.html';
if (!is_file($index)) {
    http_response_code(500);
    exit("Chýba index.html — najprv spustite `npm run build`.\n");
}

header('Content-Type: text/html; charset=utf-8');
readfile($index);
